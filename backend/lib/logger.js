import { appendFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOG_PATH = path.join(__dirname, '..', 'logs', 'chat.log');

export async function logMessage({ characterId, role, content }) {
  const entry = {
    timestamp: new Date().toISOString(),
    characterId,
    role,
    content,
  };
  await appendFile(LOG_PATH, JSON.stringify(entry) + '\n', 'utf-8');
}
