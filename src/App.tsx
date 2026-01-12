import { useState, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
/* import html2pdf from 'html2pdf.js'; */
import { saveAs } from 'file-saver';
import {
  FileUp,
  FileText,
  Eye,
  Trash2,
  Copy,
  PenLine,
  Github,
  FileType,
  Maximize,
  Minimize
} from 'lucide-react';
import './index.css';

function App() {
  const [markdown, setMarkdown] = useState<string>('# Welcome to MDWeb\n\nStart typing or upload a markdown file to preview it here.');
  const [activeTab, setActiveTab] = useState<'write' | 'upload'>('write');
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    if (file.name.endsWith('.md') || file.name.endsWith('.txt') || file.type === 'text/markdown' || file.type === 'text/plain') {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result;
        if (typeof text === 'string') {
          setMarkdown(text);
          setActiveTab('write'); // Switch to write mode to show content
        }
      };
      reader.readAsText(file);
    } else {
      alert('Please upload a valid Markdown (.md) or Text (.txt) file.');
    }
  };

  /* const handleDownloadPDF = () => {
    const element = previewRef.current;
    if (!element) return;

    const opt = {
      margin: 1,
      filename: 'document.pdf',
      image: { type: 'jpeg' as const, quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'in' as const, format: 'letter' as const, orientation: 'portrait' as const }
    };

    html2pdf().set(opt).from(element).save();
  }; */

  const handleDownloadWord = () => {
    const element = previewRef.current;
    if (!element) return;

    // Fetch the global styles to inject into the Word document
    // We are constructing a simple HTML document that Word can interpret
    const content = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
             body { font-family: 'Inter', sans-serif; color: #000; line-height: 1.6; }
             h1, h2, h3, h4, h5, h6 { color: #000; border-bottom: 1px solid #ccc; padding-bottom: 0.3em; }
             a { color: #0066cc; text-decoration: none; }
             code { background-color: #f6f8fa; padding: 0.2em 0.4em; border-radius: 3px; font-family: monospace; }
             pre { background-color: #f6f8fa; padding: 16px; overflow: auto; border-radius: 6px; }
             blockquote { border-left: 0.25em solid #dfe2e5; color: #6a737d; padding: 0 1em; }
             table { border-collapse: collapse; width: 100%; margin: 1em 0; }
             th, td { border: 1px solid #dfe2e5; padding: 6px 13px; }
             th { background-color: #f2f2f2; font-weight: 600; }
          </style>
        </head>
        <body>
          ${element.innerHTML}
        </body>
        </html>
     `;

    const blob = new Blob([content], { type: 'application/msword;charset=utf-8' });
    saveAs(blob, 'document.doc');
  };

  return (
    <div className="app-container" style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem', height: '100vh', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '2rem' }}>

      {/* Header */}
      <header className="glass-panel" style={{ padding: '1rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'var(--primary-color)', padding: '0.5rem', borderRadius: '8px', color: '#000' }}>
            <FileText size={24} />
          </div>
          <h1 style={{ margin: 0, fontSize: '1.5rem', background: 'linear-gradient(to right, #fff, #888)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            MDWeb <span style={{ fontSize: '0.8rem', opacity: 0.6, fontWeight: 'normal' }}>Premium Markdown Viewer</span>
          </h1>
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn" onClick={() => setMarkdown('')} title="Clear">
            <Trash2 size={18} />
          </button>
          <a href="https://github.com" target="_blank" rel="noreferrer" className="btn">
            <Github size={18} />
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ display: 'grid', gridTemplateColumns: isFullScreen ? '1fr' : '1fr 1fr', gap: '2rem', flex: 1, minHeight: 0 }}>

        {/* Editor / Input Section */}
        <div className="glass-panel" style={{ display: isFullScreen ? 'none' : 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: '1rem' }}>
            <button
              className={`btn ${activeTab === 'write' ? 'btn-primary' : ''}`}
              onClick={() => setActiveTab('write')}
            >
              <PenLine size={16} /> Editor
            </button>
            <button
              className={`btn ${activeTab === 'upload' ? 'btn-primary' : ''}`}
              onClick={() => setActiveTab('upload')}
            >
              <FileUp size={16} /> Upload
            </button>
          </div>

          <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
            {activeTab === 'write' ? (
              <textarea
                value={markdown}
                onChange={(e) => setMarkdown(e.target.value)}
                style={{
                  width: '100%',
                  height: '100%',
                  background: 'transparent',
                  color: 'var(--text-primary)',
                  border: 'none',
                  padding: '1.5rem',
                  resize: 'none',
                  fontSize: '1rem',
                  fontFamily: '"JetBrains Mono", monospace',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
                placeholder="# Start typing..."
              />
            ) : (
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                style={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '1.5rem',
                  background: dragActive ? 'rgba(88, 166, 255, 0.1)' : 'transparent',
                  transition: 'background 0.2s',
                  border: dragActive ? '2px dashed var(--primary-color)' : 'none'
                }}
              >
                <div style={{ padding: '2rem', borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }}>
                  <FileUp size={48} color="var(--primary-color)" />
                </div>
                <div style={{ textAlign: 'center' }}>
                  <h3 style={{ margin: '0 0 0.5rem 0' }}>Drag & Drop your Markdown file</h3>
                  <p style={{ color: 'var(--text-secondary)', margin: 0 }}>OR</p>
                </div>
                <button className="btn btn-primary" onClick={() => fileInputRef.current?.click()}>
                  Browse Files
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  style={{ display: 'none' }}
                  accept=".md,.txt"
                  onChange={handleChange}
                />
              </div>
            )}
          </div>
        </div>

        {/* Preview Section */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, color: 'var(--primary-color)' }}>
              <Eye size={18} /> Live Preview
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {/* <button
                className="btn"
                style={{ padding: '0.4rem', fontSize: '0.8rem' }}
                onClick={handleDownloadPDF}
                title="Download as PDF"
              >
                <FileDown size={16} /> PDF
              </button> */}
              <button
                className="btn"
                style={{ padding: '0.4rem', fontSize: '0.8rem' }}
                onClick={() => setIsFullScreen(!isFullScreen)}
                title={isFullScreen ? "Exit Full Screen" : "Full Screen"}
              >
                {isFullScreen ? <Minimize size={16} /> : <Maximize size={16} />}
              </button>
              <button
                className="btn"
                style={{ padding: '0.4rem', fontSize: '0.8rem' }}
                onClick={handleDownloadWord}
                title="Download as Word"
              >
                <FileType size={16} /> Word
              </button>
              <div style={{ width: '1px', background: 'var(--border-color)', height: '1.5rem', margin: '0 0.2rem' }}></div>
              <button
                className="btn"
                style={{ padding: '0.4rem' }}
                onClick={() => {
                  navigator.clipboard.writeText(markdown);
                }}
                title="Copy Markdown Source"
              >
                <Copy size={16} />
              </button>
            </div>
          </div>

          <div
            ref={previewRef}
            className="markdown-body"
            style={{
              flex: 1,
              padding: '2rem',
              overflowY: 'auto',
              background: 'rgba(13, 17, 23, 0.5)'
            }}
          >
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {markdown}
            </ReactMarkdown>
          </div>
        </div>

      </main>
    </div>
  );
}

export default App;
