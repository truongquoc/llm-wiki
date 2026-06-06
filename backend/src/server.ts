import express from 'express';
import cors from 'cors';
import wikiRoutes from './routes/wiki';
import ingestRoutes from './routes/ingest';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/wiki', wikiRoutes);
app.use('/api/ingest', ingestRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`LLM Wiki Backend running on http://localhost:${PORT}`);
});
