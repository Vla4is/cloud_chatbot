import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { charactersRouter } from './routes/characters.js';
import { chatRouter } from './routes/chat.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

app.use(cors());
app.use(express.json());

app.use('/avatars', express.static(path.join(__dirname, 'public', 'avatars')));

app.use('/api/characters', charactersRouter);
app.use('/api/chat', chatRouter);

// Production: serve the built frontend (run `npm run build` in frontend/ first)
app.use(express.static(path.join(__dirname, '..', 'frontend', 'dist')));

const port = process.env.PORT || 3001;
app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});
