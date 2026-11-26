import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { toNodeHandler } from 'better-auth/node';
import { auth } from './lib/auth';

const app = express();
const PORT = process.env.PORT || 8081;

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  })
);

// Better Auth route handler for Express (mounted before body parsers)
app.all('/api/auth/*splat', toNodeHandler(auth));

app.use(express.json());

app.get('/', (_, res) => {
  res.send('I am alive');
});

app.get('/health', (_, res) => {
  res.status(200).json({ status: 'OK' });
});

app.listen(PORT, () => {
  console.log(`Server is running on Port : ${PORT}`);
});
