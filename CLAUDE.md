# CLAUDE.md

## Project Overview
A simple AI chatbot web app with a character-selection feature. Users pick a "character"
(persona) from a list, then chat with it. Characters are defined in a JSON config file and
rendered in the UI automatically — no code changes needed to add a new character.

## Tech Stack
- Frontend: Vue 3 (Composition API), Vite, plain CSS (no framework/component library), npm
- Backend: Express.js, npm
- AI Provider: OpenAI API (official `openai` SDK), used with real token-by-token streaming
- No database, no auth, no persisted chat history

## Project Structure (monorepo)
```
/frontend                 Vue 3 + Vite app
/backend                  Express API server
  /characters.json        Single JSON file, array of all character definitions
  /public/avatars/        Character avatar images, served statically by Express
  /logs/chat.log          Append-only log of user prompts and bot responses
```

## Environment Variables (backend/.env)
All OpenAI-related config is environment-driven — nothing hardcoded:
- `OPENAI_API_KEY`
- `OPENAI_BASE_URL`
- `OPENAI_MODEL`
- `PORT`

Temperature is per-character, not environment-driven — see Character System below.

The API key is never exposed to the frontend. All OpenAI calls happen server-side; the
frontend only talks to the Express backend.

## Character System
Characters live in one file: `backend/characters.json`, an array of objects:
```json
[
  {
    "id": "generic",
    "name": "Assistant",
    "description": "A helpful, general-purpose AI assistant.",
    "systemPrompt": "You are a helpful, friendly, general-purpose assistant.",
    "avatar": "generic.png",
    "temperature": 0.7
  },
  {
    "id": "wizard",
    "name": "Merlin the Wizard",
    "description": "A wise old wizard who speaks in riddles.",
    "systemPrompt": "You are Merlin, an ancient wizard who speaks only in riddles...",
    "avatar": "wizard.png",
    "temperature": 1.0
  }
]
```
- `description` is user-facing (shown in the character picker UI).
- `systemPrompt` is sent to OpenAI as the system message — never shown to the user.
- `avatar` is an image filename resolved against `backend/public/avatars/`, served
  statically and referenced by the frontend.
- `temperature` is the OpenAI sampling temperature used for that character's replies —
  set per character instead of globally, since a wizard and a strict assistant call for
  different creativity levels.
- The **first character in the array is the default**, auto-selected on page load —
  acting as the generic/no-persona option.
- Backend exposes `GET /api/characters` for the frontend to fetch the full list.
- Adding a character = adding an entry to `characters.json` + dropping in an avatar file;
  no frontend code changes required.

## Chat / Streaming
- Session persistence: conversation history (per character) is kept in the browser's
  `sessionStorage`, so it survives a page refresh but clears when the tab/browser closes.
  Nothing is stored server-side for the purpose of restoring a session — the chat log
  (see Logging) is an audit trail, not a restore mechanism.
- Real streaming: the backend proxies OpenAI's streaming response to the frontend so the
  assistant's reply appears token-by-token, not as a single block.
- Suggested endpoint: `POST /api/chat` (character id + message history in the body),
  responding with a streamed body the frontend reads incrementally.

## Logging
- Every user prompt and every bot response is logged server-side to a local file:
  `backend/logs/chat.log`, JSON Lines format (one JSON object per line), append-only.
- Each entry includes: timestamp, character id, role (`user` or `assistant`), and content.
- Logging happens regardless of the no-persistence rule for conversation state — logs are
  an audit trail, not something the app reads back to restore a session.

## Explicit Non-Goals (for now)
- No authentication / user accounts
- No database / persisted history
- No component library — plain CSS only

## Working Style
- Confirm significant architectural or scope decisions with the user before implementing
  — do not assume.
- Keep all OpenAI config (model, temperature, base URL) in `.env`, never hardcoded.
