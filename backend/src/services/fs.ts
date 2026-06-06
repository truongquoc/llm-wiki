import fs from 'fs/promises';
import path from 'path';

const WIKI_DIR = path.join(__dirname, '../../data/wiki');

export async function listDomains() {
  try {
    const entries = await fs.readdir(WIKI_DIR, { withFileTypes: true });
    return entries.filter(e => e.isDirectory()).map(e => e.name);
  } catch (error) {
    return [];
  }
}

export async function listPages(domain: string) {
  const domainPath = path.join(WIKI_DIR, domain);
  try {
    const entries = await fs.readdir(domainPath, { withFileTypes: true });
    return entries.filter(e => e.isFile() && e.name.endsWith('.md')).map(e => e.name.replace('.md', ''));
  } catch (error) {
    return [];
  }
}

export async function getPage(domain: string, slug: string) {
  const filePath = path.join(WIKI_DIR, domain, `${slug}.md`);
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    return content;
  } catch (error) {
    return null;
  }
}

export async function writePage(domain: string, slug: string, content: string) {
  const domainPath = path.join(WIKI_DIR, domain);
  await fs.mkdir(domainPath, { recursive: true });
  const filePath = path.join(domainPath, `${slug}.md`);
  await fs.writeFile(filePath, content, 'utf-8');
}
