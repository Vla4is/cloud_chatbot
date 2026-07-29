import { Router } from 'express';
import { openai } from '../lib/openaiClient.js';
import { getCharacterById } from '../lib/characters.js';
import { logMessage } from '../lib/logger.js';

export const chatRouter = Router();

chatRouter.post('/', async (req, res) => {
  const { characterId, messages } = req.body;

  const character = getCharacterById(characterId);
  if (!character) {
    return res.status(400).json({ error: `Unknown characterId: ${characterId}` });
  }
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'messages must be a non-empty array' });
  }

  const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user');
  if (lastUserMessage) {
    await logMessage({ characterId, role: 'user', content: lastUserMessage.content });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  let assembled = '';

  // TEMP DEBUG LOGGER - delete this line once the API issue is diagnosed
  console.log('[DEBUG] calling OpenAI with', {
    model: process.env.OPENAI_MODEL,
    baseURL: process.env.OPENAI_BASE_URL,
    apiKeySet: Boolean(process.env.OPENAI_API_KEY),
    characterId,
    messageCount: messages.length,
  });

  try {
    const stream = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL,
      temperature: Number(process.env.OPENAI_TEMPERATURE),
      messages: [{ role: 'system', content: character.systemPrompt }, ...messages],
      stream: true,
    });

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content || '';
      if (delta) {
        assembled += delta;
        res.write(`data: ${JSON.stringify({ delta })}\n\n`);
      }
    }

    // TEMP DEBUG LOGGER - delete this line once the API issue is diagnosed
    console.log('[DEBUG] OpenAI response complete, length:', assembled.length);

    await logMessage({ characterId, role: 'assistant', content: assembled });
    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    // TEMP DEBUG LOGGER - the line below is more verbose than the permanent one below it
    console.error('[DEBUG] OpenAI error status/message:', err.status, err.message);
    console.error('OpenAI streaming error:', err);
    res.write(`data: ${JSON.stringify({ error: 'Something went wrong talking to OpenAI.' })}\n\n`);
    res.end();
  }
});
