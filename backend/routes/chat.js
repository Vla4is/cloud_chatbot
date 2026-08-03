import { Router } from 'express';
import { openai } from '../lib/openaiClient.js';
import { getCharacterById } from '../lib/characters.js';
// import { logMessage } from '../lib/logger.js'; // re-enable to restore chat logging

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

  // Chat logging disabled — see logMessage calls below if re-enabling.
  // const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user');
  // if (lastUserMessage) {
  //   await logMessage({ characterId, role: 'user', content: lastUserMessage.content });
  // }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  let assembled = '';

  try {
    const isReasoningModel = /^gpt-5/.test(process.env.OPENAI_MODEL);

    const stream = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL,
      temperature: character.temperature,
      max_completion_tokens: Number(process.env.OPENAI_MAX_TOKENS),
      ...(isReasoningModel ? { reasoning_effort: 'none' } : {}),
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

    // await logMessage({ characterId, role: 'assistant', content: assembled });
    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    console.error('OpenAI streaming error:', err);
    res.write(`data: ${JSON.stringify({ error: 'Something went wrong talking to OpenAI.' })}\n\n`);
    res.end();
  }
});
