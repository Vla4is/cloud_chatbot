import { Router } from 'express';
import { getPublicCharacters } from '../lib/characters.js';

export const charactersRouter = Router();

charactersRouter.get('/', (req, res) => {
  res.json(getPublicCharacters());
});
