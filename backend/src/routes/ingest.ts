import { Router } from 'express';
import multer from 'multer';
const pdfParse = require('pdf-parse');
import axios from 'axios';
import * as cheerio from 'cheerio';
import { processIngestion } from '../services/llm';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// 1. Raw Text Ingestion
router.post('/text', async (req, res) => {
  const { text } = req.body;
  if (!text) {
    res.status(400).json({ error: 'Raw text is required in the body' });
    return;
  }
  try {
    const result = await processIngestion(text);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to process ingestion' });
  }
});

// 2. URL Ingestion
router.post('/url', async (req, res) => {
  const { url } = req.body;
  if (!url) {
    res.status(400).json({ error: 'URL is required in the body' });
    return;
  }
  try {
    // Fetch the webpage
    const response = await axios.get(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36' }
    });
    const $ = cheerio.load(response.data);
    
    // Remove unwanted elements
    $('script, style, noscript, nav, footer, iframe, img').remove();
    const rawText = $('body').text().replace(/\s+/g, ' ').trim();
    
    if (!rawText) throw new Error("Could not extract readable text from URL.");
    
    // Truncate text to avoid massive token limits
    const truncatedText = rawText.slice(0, 15000); 
    
    const result = await processIngestion(truncatedText);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to process URL ingestion' });
  }
});

// 3. PDF Ingestion
router.post('/pdf', upload.single('file'), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'No file uploaded' });
    return;
  }
  try {
    const data = await pdfParse(req.file.buffer);
    const rawText = data.text;
    
    if (!rawText) throw new Error("Could not extract text from PDF.");
    
    // Truncate text to avoid massive token limits
    const truncatedText = rawText.slice(0, 15000); 
    const result = await processIngestion(truncatedText);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to process PDF ingestion' });
  }
});

// Fallback for older frontend
router.post('/', async (req, res) => {
  const { text } = req.body;
  if (!text) {
    res.status(400).json({ error: 'Raw text is required in the body' });
    return;
  }
  try {
    const result = await processIngestion(text);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to process ingestion' });
  }
});

export default router;
