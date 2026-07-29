import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CHARACTERS_PATH = path.join(__dirname, '..', 'characters.json');

function loadCharacters() {
  const raw = readFileSync(CHARACTERS_PATH, 'utf-8');
  return JSON.parse(raw);
}

export function getPublicCharacters() {
  return loadCharacters().map(({ id, name, description, avatar }) => ({
    id,
    name,
    description,
    avatar: `/avatars/${avatar}`,
  }));
}

export function getCharacterById(id) {
  return loadCharacters().find((c) => c.id === id);
}

export function getDefaultCharacter() {
  return loadCharacters()[0];
}
