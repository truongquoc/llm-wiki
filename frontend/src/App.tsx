import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { MarkdownRenderer } from './components/MarkdownRenderer';

function App() {
  const [activeDomain, setActiveDomain] = useState('dashboard');
  const [domains, setDomains] = useState<string[]>([]);
  const [pages, setPages] = useState<string[]>([]);

  const fetchDomains = () => {
    fetch('http://localhost:3001/api/wiki/domains')
      .then(res => res.json())
      .then(data => setDomains(data.domains || []));
  };

  useEffect(() => {
    fetchDomains();
  }, []);
  const [activePage, setActivePage] = useState<string | null>(null);
  const [content, setContent] = useState<string>('');
  
  const [ingestMode, setIngestMode] = useState<'text' | 'url' | 'pdf'>('text');
  const [ingestText, setIngestText] = useState('');
  const [ingestUrl, setIngestUrl] = useState('');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  
  const [isIngesting, setIsIngesting] = useState(false);

  useEffect(() => {
    if (activeDomain && activeDomain !== 'dashboard') {
      fetch(`http://localhost:3001/api/wiki/domains/${activeDomain}/pages`)
        .then(res => res.json())
        .then(data => {
          setPages(data.pages || []);
          if (data.pages && data.pages.length > 0) {
            setActivePage(data.pages[0]);
          } else {
            setActivePage(null);
            setContent(`# ${activeDomain}\n\nNo pages exist in this domain yet. Use the ingest tool below to add some knowledge!`);
          }
        });
    }
  }, [activeDomain]);

  useEffect(() => {
    if (activeDomain && activePage && activeDomain !== 'dashboard') {
      fetch(`http://localhost:3001/api/wiki/domains/${activeDomain}/pages/${activePage}`)
        .then(res => res.json())
        .then(data => {
          if (data.content) setContent(data.content);
        });
    }
  }, [activeDomain, activePage]);

  const handleIngest = async () => {
    setIsIngesting(true);
    try {
      let res;
      if (ingestMode === 'text') {
        if (!ingestText.trim()) return setIsIngesting(false);
        res = await fetch('http://localhost:3001/api/ingest/text', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: ingestText })
        });
      } else if (ingestMode === 'url') {
        if (!ingestUrl.trim()) return setIsIngesting(false);
        res = await fetch('http://localhost:3001/api/ingest/url', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: ingestUrl })
        });
      } else if (ingestMode === 'pdf') {
        if (!pdfFile) return setIsIngesting(false);
        const formData = new FormData();
        formData.append('file', pdfFile);
        res = await fetch('http://localhost:3001/api/ingest/pdf', {
          method: 'POST',
          body: formData
        });
      }
      
      if (!res) throw new Error("No response");

      const data = await res.json();
      if (data.success) {
        alert(`Successfully updated wiki! Domain: ${data.domain}, Concept: ${data.slug}`);
        setActiveDomain(data.domain);
        setActivePage(data.slug);
        setIngestText('');
        setIngestUrl('');
        setPdfFile(null);
        fetchDomains();
      } else {
        alert('Error: ' + data.error);
      }
    } catch (err) {
      alert('Failed to ingest data. Check console.');
    } finally {
      setIsIngesting(false);
    }
  };

  return (
    <div className="app-container">
      <Sidebar domains={domains} activeDomain={activeDomain} setActiveDomain={setActiveDomain} />
      
      <main className="main-content flex-1 flex flex-col h-full overflow-hidden">
        {activeDomain === 'dashboard' ? (
          <div className="dashboard-view p-8">
            <h1 className="text-4xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">Knowledge Ingestion</h1>
            <p className="text-gray-400 mb-6">Choose an ingestion source. The LLM will route it, extract concepts, and merge it into the wiki.</p>
            
            <div className="flex gap-4 mb-6">
              <button 
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${ingestMode === 'text' ? 'bg-indigo-600 text-white' : 'bg-[#17191f] text-gray-400 hover:text-white'}`}
                onClick={() => setIngestMode('text')}
              >Raw Text</button>
              <button 
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${ingestMode === 'url' ? 'bg-indigo-600 text-white' : 'bg-[#17191f] text-gray-400 hover:text-white'}`}
                onClick={() => setIngestMode('url')}
              >Web URL</button>
              <button 
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${ingestMode === 'pdf' ? 'bg-indigo-600 text-white' : 'bg-[#17191f] text-gray-400 hover:text-white'}`}
                onClick={() => setIngestMode('pdf')}
              >PDF Upload</button>
            </div>

            {ingestMode === 'text' && (
              <textarea
                className="w-full h-64 p-4 rounded-xl glass-panel text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-4"
                placeholder="Paste raw information here..."
                value={ingestText}
                onChange={(e) => setIngestText(e.target.value)}
              />
            )}

            {ingestMode === 'url' && (
              <input
                type="url"
                className="w-full p-4 rounded-xl glass-panel text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-4"
                placeholder="https://example.com/article"
                value={ingestUrl}
                onChange={(e) => setIngestUrl(e.target.value)}
              />
            )}

            {ingestMode === 'pdf' && (
              <div className="w-full p-8 border-2 border-dashed border-[#2a2d36] rounded-xl flex items-center justify-center mb-4">
                <input
                  type="file"
                  accept="application/pdf"
                  className="text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
                  onChange={(e) => setPdfFile(e.target.files ? e.target.files[0] : null)}
                />
              </div>
            )}

            <button
              onClick={handleIngest}
              disabled={isIngesting || (ingestMode === 'text' && !ingestText) || (ingestMode === 'url' && !ingestUrl) || (ingestMode === 'pdf' && !pdfFile)}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white font-semibold transition-all disabled:opacity-50"
            >
              {isIngesting ? 'Processing (3-Layer Loop)...' : 'Ingest & Update Wiki'}
            </button>
          </div>
        ) : (
          <div className="wiki-view flex h-full">
            <div className="w-64 border-r border-[#2a2d36] pr-4 mr-6 overflow-y-auto hidden md:block">
              <h3 className="text-xs uppercase tracking-widest text-gray-500 font-semibold mb-4 pl-2">Pages</h3>
              {pages.map(page => (
                <div
                  key={page}
                  className={`p-2 mb-1 rounded cursor-pointer transition-colors ${activePage === page ? 'bg-indigo-500/10 text-indigo-400' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                  onClick={() => setActivePage(page)}
                >
                  {page}
                </div>
              ))}
              {pages.length === 0 && <div className="text-sm text-gray-600 pl-2">No pages found.</div>}
            </div>
            <div className="flex-1 overflow-y-auto pb-20">
              <MarkdownRenderer 
                content={content} 
                onLinkClick={(href) => {
                  const cleanSlug = href.replace(/\.md$/, '');
                  if (pages.includes(cleanSlug)) {
                    setActivePage(cleanSlug);
                  } else {
                    alert(`The page "${cleanSlug}" does not exist yet. Please ingest information to create it!`);
                  }
                }}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
