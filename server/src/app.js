import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import api from './routes/api.js';
import { tratarErro } from './middlewares/errors.js';

const app = express();
app.use(cors({origin:process.env.CLIENT_ORIGIN?.split(',') || true}));
app.use(express.json());
app.use('/api',api);
const pastaAtual = path.dirname(fileURLToPath(import.meta.url));
const pastaSite = path.resolve(pastaAtual, '../../client/dist');
app.use(express.static(pastaSite));
app.use(tratarErro);

app.listen(Number(process.env.PORT || 3001),()=>console.log('API executando.'));
