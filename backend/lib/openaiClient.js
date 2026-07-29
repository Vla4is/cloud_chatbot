import OpenAI from 'openai';

// Falls back to a placeholder so the server can boot before OPENAI_API_KEY is set;
// the OpenAI SDK throws at construction time otherwise, taking down unrelated routes too.
export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'not-set',
  baseURL: process.env.OPENAI_BASE_URL || undefined,
});
