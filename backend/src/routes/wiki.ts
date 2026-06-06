import { Router } from 'express';
import { listDomains, listPages, getPage } from '../services/fs';

const router = Router();

router.get('/domains', async (req, res) => {
  const domains = await listDomains();
  res.json({ domains });
});

router.get('/domains/:domain/pages', async (req, res) => {
  const pages = await listPages(req.params.domain);
  res.json({ pages });
});

router.get('/domains/:domain/pages/:slug', async (req, res) => {
  const { domain, slug } = req.params;
  const content = await getPage(domain, slug);
  if (content === null) {
    res.status(404).json({ error: 'Page not found' });
  } else {
    res.json({ content });
  }
});

export default router;
