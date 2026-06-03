import { useState, useRef, useCallback, useEffect } from 'react';
import { PDFDocument, rgb, degrees } from 'pdf-lib';
import { useApp } from '../context/AppContext';
import { ModernToolWrapper as ToolWrapper } from '../components/tools/ModernToolWrapper';
import { ensurePdfWorker, pdfjsLib } from '../lib/pdfjsSetup';
import { downloadBlobNow, requestAdGatedBlobDownload, requestAdGatedDownload } from '../utils/download';

function downloadBlob(blob: Blob, name: string) {
  requestAdGatedBlobDownload(blob, name, 'Download');
}

function pdfBytesBlobPart(bytes: Uint8Array) {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function useBlobUrl() {
  const [url, setUrl] = useState<string | null>(null);
  const urlRef = useRef<string | null>(null);

  const setFromBlob = useCallback((blob: Blob | null) => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    const next = blob ? URL.createObjectURL(blob) : null;
    urlRef.current = next;
    setUrl(next);
  }, []);

  useEffect(() => {
    return () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  return { url, setFromBlob };
}

function fileInputClass(darkMode: boolean) {
  return `block w-full text-sm ${darkMode ? 'text-gray-300 file:bg-gray-700 file:text-white' : 'text-gray-600 file:bg-gray-100'} file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:font-medium`;
}

// ——— PDF ———
export function PDFMerge() {
  const { darkMode } = useApp();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const { url: outUrl, setFromBlob: setOutFromBlob } = useBlobUrl();

  const onFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    setErr('');
    setBusy(true);
    setOutBlob(null);
    setOutFromBlob(null);
    try {
      const out = await PDFDocument.create();
      for (let i = 0; i < files.length; i++) {
        const buf = await files[i].arrayBuffer();
        const src = await PDFDocument.load(buf);
        const idx = src.getPageIndices();
        const pages = await out.copyPages(src, idx);
        pages.forEach(p => out.addPage(p));
      }
      const bytes = await out.save();
      const blob = new Blob([pdfBytesBlobPart(bytes)], { type: 'application/pdf' });
      setOutBlob(blob);
      setOutFromBlob(blob);
    } catch {
      setErr('Could not merge PDFs. Check files are valid PDFs.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolWrapper title="PDF Merge" icon="📎">
      <p className={`text-sm mb-3 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Select multiple PDFs in order. They are combined in the browser (no upload to any server).</p>
      <input type="file" accept="application/pdf" multiple className={fileInputClass(darkMode)} onChange={onFiles} disabled={busy} />
      {busy && <p className="text-sm text-purple-500 mt-2">Working…</p>}
      {err && <p className="text-sm text-red-500 mt-2">{err}</p>}
      {outUrl && (
        <div className="mt-4 space-y-3">
          <div className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Preview</div>
          <iframe title="Merged PDF preview" src={outUrl} className={`w-full h-96 rounded-xl border ${darkMode ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-white'}`} />
          <button type="button" onClick={() => outBlob && downloadBlob(outBlob, 'merged.pdf')} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium">
            Download merged PDF
          </button>
        </div>
      )}
    </ToolWrapper>
  );
}

export function PDFSplit() {
  const { darkMode } = useApp();
  const [range, setRange] = useState('1-1');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [outName, setOutName] = useState('split.pdf');
  const { url: outUrl, setFromBlob: setOutFromBlob } = useBlobUrl();

  const parseRange = (s: string, max: number): number[] | null => {
    const t = s.trim();
    const m = /^(\d+)\s*-\s*(\d+)$/.exec(t);
    if (!m) return null;
    const a = parseInt(m[1], 10);
    const b = parseInt(m[2], 10);
    if (a < 1 || b < a || b > max) return null;
    return Array.from({ length: b - a + 1 }, (_, i) => a - 1 + i);
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setErr('');
    setBusy(true);
    setOutBlob(null);
    setOutFromBlob(null);
    try {
      const buf = await f.arrayBuffer();
      const src = await PDFDocument.load(buf);
      const n = src.getPageCount();
      const indices = parseRange(range, n);
      if (!indices) {
        setErr(`Enter range like 1-${n} (document has ${n} pages).`);
        setBusy(false);
        return;
      }
      const out = await PDFDocument.create();
      const pages = await out.copyPages(src, indices);
      pages.forEach(p => out.addPage(p));
      const bytes = await out.save();
      const name = f.name.replace(/\.pdf$/i, '') + `-pages-${range.replace(/\s/g, '')}.pdf`;
      const blob = new Blob([pdfBytesBlobPart(bytes)], { type: 'application/pdf' });
      setOutName(name);
      setOutBlob(blob);
      setOutFromBlob(blob);
    } catch {
      setErr('Could not split PDF.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolWrapper title="PDF Split" icon="✂️">
      <p className={`text-sm mb-3 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Extract a page range into a new PDF (1-based pages, e.g. 2-5).</p>
      <label className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Page range</label>
      <input value={range} onChange={e => setRange(e.target.value)} className={`mt-1 mb-3 w-full px-3 py-2 rounded-xl border text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300'}`} />
      <input type="file" accept="application/pdf" className={fileInputClass(darkMode)} onChange={onFile} disabled={busy} />
      {busy && <p className="text-sm text-purple-500 mt-2">Working…</p>}
      {err && <p className="text-sm text-red-500 mt-2">{err}</p>}
      {outUrl && (
        <div className="mt-4 space-y-3">
          <div className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Preview</div>
          <iframe title="Split PDF preview" src={outUrl} className={`w-full h-96 rounded-xl border ${darkMode ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-white'}`} />
          <button type="button" onClick={() => outBlob && downloadBlob(outBlob, outName)} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium">
            Download split PDF
          </button>
        </div>
      )}
    </ToolWrapper>
  );
}

export function ImageToPDF() {
  const { darkMode } = useApp();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const { url: outUrl, setFromBlob: setOutFromBlob } = useBlobUrl();

  const onFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    setErr('');
    setBusy(true);
    setOutBlob(null);
    setOutFromBlob(null);
    try {
      const pdf = await PDFDocument.create();
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const bytes = await file.arrayBuffer();
        let img;
        if (file.type === 'image/png' || file.name.toLowerCase().endsWith('.png')) {
          img = await pdf.embedPng(bytes);
        } else {
          img = await pdf.embedJpg(bytes);
        }
        const { width, height } = img.scale(1);
        const page = pdf.addPage([width, height]);
        page.drawImage(img, { x: 0, y: 0, width, height });
      }
      const out = await pdf.save();
      const blob = new Blob([pdfBytesBlobPart(out)], { type: 'application/pdf' });
      setOutBlob(blob);
      setOutFromBlob(blob);
    } catch {
      setErr('Use PNG or JPG/JPEG images.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolWrapper title="JPG to PDF" icon="🖼️">
      <p className={`text-sm mb-3 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>One image per page. PNG or JPEG supported.</p>
      <input type="file" accept="image/png,image/jpeg" multiple className={fileInputClass(darkMode)} onChange={onFiles} disabled={busy} />
      {busy && <p className="text-sm text-purple-500 mt-2">Working…</p>}
      {err && <p className="text-sm text-red-500 mt-2">{err}</p>}
      {outUrl && (
        <div className="mt-4 space-y-3">
          <div className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Preview</div>
          <iframe title="Images PDF preview" src={outUrl} className={`w-full h-96 rounded-xl border ${darkMode ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-white'}`} />
          <button type="button" onClick={() => outBlob && downloadBlob(outBlob, 'images.pdf')} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium">
            Download PDF
          </button>
        </div>
      )}
    </ToolWrapper>
  );
}

export function PDFToImage() {
  const { darkMode } = useApp();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setErr('');
    requestAdGatedDownload({
      title: 'Download',
      action: async () => {
        setBusy(true);
        try {
          ensurePdfWorker();
          const data = new Uint8Array(await f.arrayBuffer());
          const pdf = await pdfjsLib.getDocument({ data }).promise;
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const scale = 2;
            const viewport = page.getViewport({ scale });
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            await page.render({ canvas, canvasContext: ctx, viewport }).promise;
            await new Promise<void>(resolve => {
              canvas.toBlob(blob => {
                if (blob) downloadBlobNow(blob, `page-${i}.png`);
                resolve();
              }, 'image/png');
            });
          }
        } catch {
          setErr('Could not render PDF. Try another file.');
        } finally {
          setBusy(false);
        }
      },
    });
  };

  return (
    <ToolWrapper title="PDF to JPG" icon="📸">
      <p className={`text-sm mb-3 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Each page downloads as PNG (lossless). Processing runs in your browser.</p>
      <input type="file" accept="application/pdf" className={fileInputClass(darkMode)} onChange={onFile} disabled={busy} />
      {busy && <p className="text-sm text-purple-500 mt-2">Rendering pages…</p>}
      {err && <p className="text-sm text-red-500 mt-2">{err}</p>}
    </ToolWrapper>
  );
}

export function PDFWatermark() {
  const { darkMode } = useApp();
  const [text, setText] = useState('CONFIDENTIAL');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [outName, setOutName] = useState('watermarked.pdf');
  const { url: outUrl, setFromBlob: setOutFromBlob } = useBlobUrl();

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f || !text.trim()) return;
    setErr('');
    setBusy(true);
    setOutBlob(null);
    setOutFromBlob(null);
    try {
      const buf = await f.arrayBuffer();
      const pdf = await PDFDocument.load(buf);
      const pages = pdf.getPages();
      for (const page of pages) {
        const { width, height } = page.getSize();
        page.drawText(text, {
          x: width * 0.2,
          y: height * 0.5,
          size: 36,
          color: rgb(0.75, 0.75, 0.75),
          opacity: 0.35,
          rotate: degrees(-35),
        });
      }
      const out = await pdf.save();
      const name = f.name.replace(/\.pdf$/i, '') + '-watermarked.pdf';
      const blob = new Blob([pdfBytesBlobPart(out)], { type: 'application/pdf' });
      setOutName(name);
      setOutBlob(blob);
      setOutFromBlob(blob);
    } catch {
      setErr('Could not watermark PDF.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolWrapper title="PDF Watermark" icon="🔏">
      <input value={text} onChange={e => setText(e.target.value)} placeholder="Watermark text" className={`w-full px-3 py-2 rounded-xl border text-sm mb-3 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300'}`} />
      <input type="file" accept="application/pdf" className={fileInputClass(darkMode)} onChange={onFile} disabled={busy} />
      {busy && <p className="text-sm text-purple-500 mt-2">Working…</p>}
      {err && <p className="text-sm text-red-500 mt-2">{err}</p>}
      {outUrl && (
        <div className="mt-4 space-y-3">
          <div className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Preview</div>
          <iframe title="Watermarked PDF preview" src={outUrl} className={`w-full h-96 rounded-xl border ${darkMode ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-white'}`} />
          <button type="button" onClick={() => outBlob && downloadBlob(outBlob, outName)} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium">
            Download watermarked PDF
          </button>
        </div>
      )}
    </ToolWrapper>
  );
}

export function PDFRotate() {
  const { darkMode } = useApp();
  const [angle, setAngle] = useState<90 | 180 | 270>(90);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [outName, setOutName] = useState('rotated.pdf');
  const { url: outUrl, setFromBlob: setOutFromBlob } = useBlobUrl();

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setErr('');
    setBusy(true);
    setOutBlob(null);
    setOutFromBlob(null);
    try {
      const buf = await f.arrayBuffer();
      const pdf = await PDFDocument.load(buf);
      for (const page of pdf.getPages()) {
        const cur = page.getRotation().angle;
        page.setRotation(degrees((cur + angle) % 360));
      }
      const out = await pdf.save();
      const name = f.name.replace(/\.pdf$/i, '') + '-rotated.pdf';
      const blob = new Blob([pdfBytesBlobPart(out)], { type: 'application/pdf' });
      setOutName(name);
      setOutBlob(blob);
      setOutFromBlob(blob);
    } catch {
      setErr('Could not rotate PDF.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolWrapper title="PDF Rotate" icon="🔃">
      <div className="flex flex-wrap gap-2 mb-3">
        {([90, 180, 270] as const).map(a => (
          <button key={a} type="button" onClick={() => setAngle(a)} className={`px-4 py-2 rounded-xl text-sm font-medium ${angle === a ? 'bg-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-200' : 'bg-gray-100 text-gray-700'}`}>
            {a}°
          </button>
        ))}
      </div>
      <input type="file" accept="application/pdf" className={fileInputClass(darkMode)} onChange={onFile} disabled={busy} />
      {busy && <p className="text-sm text-purple-500 mt-2">Working…</p>}
      {err && <p className="text-sm text-red-500 mt-2">{err}</p>}
      {outUrl && (
        <div className="mt-4 space-y-3">
          <div className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Preview</div>
          <iframe title="Rotated PDF preview" src={outUrl} className={`w-full h-96 rounded-xl border ${darkMode ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-white'}`} />
          <button type="button" onClick={() => outBlob && downloadBlob(outBlob, outName)} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium">
            Download rotated PDF
          </button>
        </div>
      )}
    </ToolWrapper>
  );
}

// ——— Image (canvas) ———
function useImageToCanvas() {
  const [src, setSrc] = useState<string | null>(null);
  const [natural, setNatural] = useState({ w: 0, h: 0 });

  const loadFile = useCallback((file: File) => {
    const url = URL.createObjectURL(file);
    setSrc(prev => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
    const im = new Image();
    im.onload = () => setNatural({ w: im.naturalWidth, h: im.naturalHeight });
    im.src = url;
  }, []);

  return { src, natural, loadFile, clearSrc: () => setSrc(p => { if (p) URL.revokeObjectURL(p); return null; }) };
}

export function ImageCompressor() {
  const { darkMode } = useApp();
  const { src, natural, loadFile } = useImageToCanvas();
  const [q, setQ] = useState(0.82);
  const [busy, setBusy] = useState(false);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const { url: outUrl, setFromBlob: setOutFromBlob } = useBlobUrl();

  const make = useCallback(() => {
    if (!src) return;
    setBusy(true);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(
        blob => {
          setBusy(false);
          if (!blob) return;
          setOutBlob(blob);
          setOutFromBlob(blob);
        },
        'image/jpeg',
        q
      );
    };
    img.src = src;
  }, [q, src, setOutFromBlob]);

  useEffect(() => {
    if (!src) return;
    setOutBlob(null);
    setOutFromBlob(null);
    const t = window.setTimeout(make, 250);
    return () => window.clearTimeout(t);
  }, [make, q, src, setOutFromBlob]);

  return (
    <ToolWrapper title="Image Compressor" icon="🗜️">
      <input
        type="file"
        accept="image/*"
        className={fileInputClass(darkMode)}
        onChange={e => {
          const f = e.target.files?.[0];
          if (!f) return;
          loadFile(f);
        }}
      />
      {natural.w > 0 && <p className={`text-xs mt-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{natural.w}×{natural.h}px</p>}
      <label className={`mt-3 block text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>JPEG quality: {Math.round(q * 100)}%</label>
      <input type="range" min={0.3} max={0.95} step={0.01} value={q} onChange={e => setQ(parseFloat(e.target.value))} className="w-full" />
      {src && (
        <div className="mt-4 space-y-3">
          <div className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Preview</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className={`rounded-xl border p-3 ${darkMode ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-white'}`}>
              <div className={`text-xs mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Original</div>
              <img src={src} alt="" className="max-h-56 w-auto rounded-lg mx-auto block" />
            </div>
            <div className={`rounded-xl border p-3 ${darkMode ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-white'}`}>
              <div className={`text-xs mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Compressed</div>
              {busy && <div className="text-sm text-purple-500">Working…</div>}
              {outUrl && !busy && <img src={outUrl} alt="" className="max-h-56 w-auto rounded-lg mx-auto block" />}
            </div>
          </div>
          <button type="button" onClick={() => outBlob && downloadBlob(outBlob, 'compressed.jpg')} disabled={!outBlob || busy} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium disabled:opacity-50">
            Download JPEG
          </button>
        </div>
      )}
    </ToolWrapper>
  );
}

export function ImageResizer() {
  const { darkMode } = useApp();
  const { src, natural, loadFile } = useImageToCanvas();
  const [w, setW] = useState('');
  const [h, setH] = useState('');
  const [lock, setLock] = useState(true);
  const [busy, setBusy] = useState(false);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [outSize, setOutSize] = useState<{ w: number; h: number } | null>(null);
  const { url: outUrl, setFromBlob: setOutFromBlob } = useBlobUrl();

  const getDims = useCallback(() => {
    if (!src) return;
    let nw = parseInt(w, 10);
    let nh = parseInt(h, 10);
    if (!nw && !nh) return;
    if (lock && natural.w) {
      if (nw && !nh) nh = Math.round((nw / natural.w) * natural.h);
      if (nh && !nw) nw = Math.round((nh / natural.h) * natural.w);
    }
    if (!nw || !nh) return;
    return { nw, nh };
  }, [h, lock, natural.h, natural.w, src, w]);

  const make = useCallback(() => {
    const dims = getDims();
    if (!src || !dims) return;
    setBusy(true);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = dims.nw;
      canvas.height = dims.nh;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, dims.nw, dims.nh);
      canvas.toBlob(blob => {
        setBusy(false);
        if (!blob) return;
        setOutSize({ w: dims.nw, h: dims.nh });
        setOutBlob(blob);
        setOutFromBlob(blob);
      }, 'image/png');
    };
    img.src = src;
  }, [getDims, setOutFromBlob, src]);

  useEffect(() => {
    if (!src) return;
    setOutBlob(null);
    setOutFromBlob(null);
    setOutSize(null);
    const t = window.setTimeout(make, 250);
    return () => window.clearTimeout(t);
  }, [h, lock, make, src, w, setOutFromBlob]);

  return (
    <ToolWrapper title="Image Resizer" icon="📐">
      <input type="file" accept="image/*" className={fileInputClass(darkMode)} onChange={e => { const f = e.target.files?.[0]; if (f) { loadFile(f); setW(String('')); setH(String('')); } }} />
      {natural.w > 0 && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <input placeholder="Width" value={w} onChange={e => setW(e.target.value)} className={`px-3 py-2 rounded-xl border text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300'}`} />
          <input placeholder="Height" value={h} onChange={e => setH(e.target.value)} className={`px-3 py-2 rounded-xl border text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300'}`} />
        </div>
      )}
      <label className={`flex items-center gap-2 mt-2 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
        <input type="checkbox" checked={lock} onChange={e => setLock(e.target.checked)} /> Lock aspect ratio
      </label>
      {src && (
        <div className="mt-4 space-y-3">
          <div className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Preview</div>
          <div className={`rounded-xl border p-3 ${darkMode ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-white'}`}>
            {busy && <div className="text-sm text-purple-500">Working…</div>}
            {outUrl && !busy && <img src={outUrl} alt="" className="max-h-64 w-auto rounded-lg mx-auto block" />}
            {outSize && <div className={`text-xs mt-2 text-center ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{outSize.w}×{outSize.h}px</div>}
          </div>
          <button type="button" onClick={() => outBlob && outSize && downloadBlob(outBlob, `resized-${outSize.w}x${outSize.h}.png`)} disabled={!outBlob || busy} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium disabled:opacity-50">
            Download PNG
          </button>
        </div>
      )}
    </ToolWrapper>
  );
}

export function ImageConverter() {
  const { darkMode } = useApp();
  const { src, loadFile } = useImageToCanvas();
  const [fmt, setFmt] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [busy, setBusy] = useState(false);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const { url: outUrl, setFromBlob: setOutFromBlob } = useBlobUrl();

  const make = useCallback(() => {
    if (!src) return;
    setBusy(true);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(blob => {
        setBusy(false);
        if (!blob) return;
        setOutBlob(blob);
        setOutFromBlob(blob);
      }, fmt, 0.92);
    };
    img.src = src;
  }, [fmt, setOutFromBlob, src]);

  useEffect(() => {
    if (!src) return;
    setOutBlob(null);
    setOutFromBlob(null);
    const t = window.setTimeout(make, 200);
    return () => window.clearTimeout(t);
  }, [fmt, make, src, setOutFromBlob]);

  return (
    <ToolWrapper title="Image Converter" icon="🔄">
      <input type="file" accept="image/*" className={fileInputClass(darkMode)} onChange={e => e.target.files?.[0] && loadFile(e.target.files[0])} />
      <select value={fmt} onChange={e => setFmt(e.target.value as typeof fmt)} className={`mt-3 w-full px-3 py-2 rounded-xl border text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300'}`}>
        <option value="image/png">PNG</option>
        <option value="image/jpeg">JPEG</option>
        <option value="image/webp">WebP</option>
      </select>
      {src && (
        <div className="mt-4 space-y-3">
          <div className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Preview</div>
          <div className={`rounded-xl border p-3 ${darkMode ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-white'}`}>
            {busy && <div className="text-sm text-purple-500">Working…</div>}
            {outUrl && !busy && <img src={outUrl} alt="" className="max-h-64 w-auto rounded-lg mx-auto block" />}
          </div>
          <button
            type="button"
            onClick={() => {
              if (!outBlob) return;
              const ext = fmt === 'image/png' ? 'png' : fmt === 'image/jpeg' ? 'jpg' : 'webp';
              downloadBlob(outBlob, `converted.${ext}`);
            }}
            disabled={!outBlob || busy}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium disabled:opacity-50"
          >
            Download
          </button>
        </div>
      )}
    </ToolWrapper>
  );
}

export function ImageCropper() {
  const { darkMode } = useApp();
  const { src, natural, loadFile } = useImageToCanvas();
  const [left, setLeft] = useState(0);
  const [top, setTop] = useState(0);
  const [cw, setCw] = useState(100);
  const [ch, setCh] = useState(100);
  const [busy, setBusy] = useState(false);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const { url: outUrl, setFromBlob: setOutFromBlob } = useBlobUrl();

  const l = clamp(left, 0, 99);
  const t = clamp(top, 0, 99);
  const w = clamp(cw, 1, 100 - l);
  const h = clamp(ch, 1, 100 - t);

  const make = useCallback(() => {
    if (!src || !natural.w) return;
    setBusy(true);
    const sx = Math.round((l / 100) * natural.w);
    const sy = Math.round((t / 100) * natural.h);
    const sw = Math.max(1, Math.round((w / 100) * natural.w));
    const sh = Math.max(1, Math.round((h / 100) * natural.h));
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = sw;
      canvas.height = sh;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
      canvas.toBlob(blob => {
        setBusy(false);
        if (!blob) return;
        setOutBlob(blob);
        setOutFromBlob(blob);
      }, 'image/png');
    };
    img.src = src;
  }, [h, l, natural.h, natural.w, setOutFromBlob, src, t, w]);

  useEffect(() => {
    if (!src || !natural.w) return;
    setOutBlob(null);
    setOutFromBlob(null);
    const tt = window.setTimeout(make, 200);
    return () => window.clearTimeout(tt);
  }, [ch, cw, left, make, natural.w, src, top, setOutFromBlob]);

  return (
    <ToolWrapper title="Image Cropper" icon="✂️">
      <input type="file" accept="image/*" className={fileInputClass(darkMode)} onChange={e => e.target.files?.[0] && loadFile(e.target.files[0])} />
      {natural.w > 0 && (
        <div className="mt-3 space-y-2 text-sm">
          <div className="grid grid-cols-2 gap-2">
            <label className={darkMode ? 'text-gray-300' : 'text-gray-700'}>Left % <input type="number" value={left} min={0} max={99} onChange={e => setLeft(+e.target.value)} className={`w-full mt-1 px-2 py-1 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600' : ''}`} /></label>
            <label className={darkMode ? 'text-gray-300' : 'text-gray-700'}>Top % <input type="number" value={top} min={0} max={99} onChange={e => setTop(+e.target.value)} className={`w-full mt-1 px-2 py-1 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600' : ''}`} /></label>
            <label className={darkMode ? 'text-gray-300' : 'text-gray-700'}>Width % <input type="number" value={cw} min={1} max={100} onChange={e => setCw(+e.target.value)} className={`w-full mt-1 px-2 py-1 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600' : ''}`} /></label>
            <label className={darkMode ? 'text-gray-300' : 'text-gray-700'}>Height % <input type="number" value={ch} min={1} max={100} onChange={e => setCh(+e.target.value)} className={`w-full mt-1 px-2 py-1 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600' : ''}`} /></label>
          </div>
        </div>
      )}
      {src && (
        <div className="mt-4 space-y-3">
          <div className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Live preview</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className={`rounded-xl border p-3 ${darkMode ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-white'}`}>
              <div className={`text-xs mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Crop area</div>
              <div className="relative mx-auto max-w-md">
                <img src={src} alt="" className="w-full rounded-lg block" />
                <div className="absolute inset-0 pointer-events-none">
                  <div
                    style={{ left: `${l}%`, top: `${t}%`, width: `${w}%`, height: `${h}%`, boxShadow: '0 0 0 9999px rgba(0,0,0,0.35)' }}
                    className="absolute border-2 border-purple-500 rounded-md"
                  />
                </div>
              </div>
            </div>
            <div className={`rounded-xl border p-3 ${darkMode ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-white'}`}>
              <div className={`text-xs mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Cropped output</div>
              {busy && <div className="text-sm text-purple-500">Working…</div>}
              {outUrl && !busy && <img src={outUrl} alt="" className="w-full max-w-md mx-auto rounded-lg block" />}
            </div>
          </div>
          <button type="button" onClick={() => outBlob && downloadBlob(outBlob, 'cropped.png')} disabled={!outBlob || busy} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium disabled:opacity-50">
            Download crop
          </button>
        </div>
      )}
    </ToolWrapper>
  );
}

export function ColorPicker() {
  const { darkMode } = useApp();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { src, loadFile } = useImageToCanvas();
  const [hex, setHex] = useState('#000000');

  useEffect(() => {
    if (!src || !canvasRef.current) return;
    const c = canvasRef.current;
    const img = new Image();
    img.onload = () => {
      const maxW = 320;
      const scale = Math.min(1, maxW / img.naturalWidth);
      c.width = img.naturalWidth * scale;
      c.height = img.naturalHeight * scale;
      const ctx = c.getContext('2d')!;
      ctx.drawImage(img, 0, 0, c.width, c.height);
    };
    img.src = src;
  }, [src]);

  const pick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    const rect = c.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) * (c.width / rect.width));
    const y = Math.floor((e.clientY - rect.top) * (c.height / rect.height));
    const [r, g, b] = ctx.getImageData(x, y, 1, 1).data;
    const h = '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
    setHex(h);
  };

  return (
    <ToolWrapper title="Color Picker" icon="🎨">
      <input type="file" accept="image/*" className={fileInputClass(darkMode)} onChange={e => e.target.files?.[0] && loadFile(e.target.files[0])} />
      {src && (
        <>
          <p className={`text-sm mt-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Click image to sample color.</p>
          <canvas ref={canvasRef} onClick={pick} className="mt-2 max-w-full rounded-xl border cursor-crosshair border-gray-600" />
          <div className="mt-3 flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl border shadow-inner" style={{ backgroundColor: hex }} />
            <div>
              <div className={`font-mono font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{hex.toUpperCase()}</div>
              <button
                type="button"
                onClick={() => requestAdGatedDownload({ title: 'Copy HEX', action: () => navigator.clipboard.writeText(hex) })}
                className="text-sm text-purple-500"
              >
                Copy HEX
              </button>
            </div>
          </div>
        </>
      )}
    </ToolWrapper>
  );
}

export function MemeGenerator() {
  const { darkMode } = useApp();
  const [top, setTop] = useState('TOP TEXT');
  const [bottom, setBottom] = useState('BOTTOM TEXT');
  const [memeFile, setMemeFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const render = () => {
    const f = memeFile;
    if (!f) return;
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      const w = 800;
      const h = Math.round((img.naturalHeight / img.naturalWidth) * w);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, w, h);
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 4;
      ctx.fillStyle = 'white';
      ctx.font = `bold ${Math.round(w / 12)}px Impact, sans-serif`;
      ctx.textAlign = 'center';
      const drawT = (t: string, y: number) => {
        ctx.strokeText(t, w / 2, y);
        ctx.fillText(t, w / 2, y);
      };
      drawT(top.toUpperCase(), Math.round(h * 0.12));
      drawT(bottom.toUpperCase(), h - Math.round(h * 0.06));
      canvas.toBlob(blob => {
        if (blob) downloadBlob(blob, 'meme.png');
        URL.revokeObjectURL(url);
      }, 'image/png');
    };
    img.src = url;
  };

  return (
    <ToolWrapper title="Meme Generator" icon="😂">
      <input type="file" accept="image/*" className={fileInputClass(darkMode)} onChange={e => { const f = e.target.files?.[0] || null; setMemeFile(f); if (f) setPreview(URL.createObjectURL(f)); }} />
      {preview && <img src={preview} alt="" className="mt-2 max-h-40 rounded-lg mx-auto" />}
      <input value={top} onChange={e => setTop(e.target.value)} placeholder="Top text" className={`mt-2 w-full px-3 py-2 rounded-xl border text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300'}`} />
      <input value={bottom} onChange={e => setBottom(e.target.value)} placeholder="Bottom text" className={`mt-2 w-full px-3 py-2 rounded-xl border text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300'}`} />
      <button type="button" onClick={render} disabled={!memeFile} className="mt-3 w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium disabled:opacity-50">
        Download meme
      </button>
    </ToolWrapper>
  );
}

export function TwitterHeader() {
  const { darkMode } = useApp();
  const [title, setTitle] = useState('Your Name');
  const [sub, setSub] = useState('@handle · bio line');
  const [c1, setC1] = useState('#6366f1');
  const [c2, setC2] = useState('#8b5cf6');

  const download = () => {
    const W = 1500;
    const H = 500;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'white';
    ctx.font = 'bold 72px system-ui, sans-serif';
    ctx.fillText(title, 80, H / 2 - 20);
    ctx.font = '32px system-ui, sans-serif';
    ctx.globalAlpha = 0.9;
    ctx.fillText(sub, 80, H / 2 + 40);
    canvas.toBlob(blob => blob && downloadBlob(blob, 'twitter-header.png'), 'image/png');
  };

  return (
    <ToolWrapper title="Twitter Header Generator" icon="🐦">
      <p className={`text-sm mb-3 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>1500×500 PNG, ready for X / Twitter header.</p>
      <input value={title} onChange={e => setTitle(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-sm mb-2 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300'}`} />
      <input value={sub} onChange={e => setSub(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-sm mb-2 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300'}`} />
      <div className="flex gap-4">
        <label className="text-sm flex items-center gap-2">Color A <input type="color" value={c1} onChange={e => setC1(e.target.value)} /></label>
        <label className="text-sm flex items-center gap-2">Color B <input type="color" value={c2} onChange={e => setC2(e.target.value)} /></label>
      </div>
      <button type="button" onClick={download} className="mt-4 w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium">
        Download PNG
      </button>
    </ToolWrapper>
  );
}

export function ImageToWebP() {
  const { darkMode } = useApp();
  const { src, loadFile } = useImageToCanvas();
  const [busy, setBusy] = useState(false);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const { url: outUrl, setFromBlob: setOutFromBlob } = useBlobUrl();

  const make = useCallback(() => {
    if (!src) return;
    setBusy(true);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext('2d')!.drawImage(img, 0, 0);
      canvas.toBlob(blob => {
        setBusy(false);
        if (!blob) return;
        setOutBlob(blob);
        setOutFromBlob(blob);
      }, 'image/webp', 0.9);
    };
    img.src = src;
  }, [setOutFromBlob, src]);

  useEffect(() => {
    if (!src) return;
    setOutBlob(null);
    setOutFromBlob(null);
    const t = window.setTimeout(make, 200);
    return () => window.clearTimeout(t);
  }, [make, src, setOutFromBlob]);

  return (
    <ToolWrapper title="Image to WebP" icon="🔄">
      <input type="file" accept="image/*" className={fileInputClass(darkMode)} onChange={e => e.target.files?.[0] && loadFile(e.target.files[0])} />
      {src && (
        <div className="mt-4 space-y-3">
          <div className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Preview</div>
          <div className={`rounded-xl border p-3 ${darkMode ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-white'}`}>
            {busy && <div className="text-sm text-purple-500">Working…</div>}
            {outUrl && !busy && <img src={outUrl} alt="" className="max-h-64 w-auto rounded-lg mx-auto block" />}
          </div>
          <button type="button" onClick={() => outBlob && downloadBlob(outBlob, 'image.webp')} disabled={!outBlob || busy} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium disabled:opacity-50">
            Download WebP
          </button>
        </div>
      )}
    </ToolWrapper>
  );
}

export function JPGtoPNG() {
  const { darkMode } = useApp();
  const { src, loadFile } = useImageToCanvas();
  const [busy, setBusy] = useState(false);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const { url: outUrl, setFromBlob: setOutFromBlob } = useBlobUrl();

  const make = useCallback(() => {
    if (!src) return;
    setBusy(true);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext('2d')!.drawImage(img, 0, 0);
      canvas.toBlob(blob => {
        setBusy(false);
        if (!blob) return;
        setOutBlob(blob);
        setOutFromBlob(blob);
      }, 'image/png');
    };
    img.src = src;
  }, [setOutFromBlob, src]);

  useEffect(() => {
    if (!src) return;
    setOutBlob(null);
    setOutFromBlob(null);
    const t = window.setTimeout(make, 200);
    return () => window.clearTimeout(t);
  }, [make, src, setOutFromBlob]);

  return (
    <ToolWrapper title="JPG to PNG" icon="🖼️">
      <input type="file" accept="image/jpeg" className={fileInputClass(darkMode)} onChange={e => e.target.files?.[0] && loadFile(e.target.files[0])} />
      {src && (
        <div className="mt-4 space-y-3">
          <div className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Preview</div>
          <div className={`rounded-xl border p-3 ${darkMode ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-white'}`}>
            {busy && <div className="text-sm text-purple-500">Working…</div>}
            {outUrl && !busy && <img src={outUrl} alt="" className="max-h-64 w-auto rounded-lg mx-auto block" />}
          </div>
          <button type="button" onClick={() => outBlob && downloadBlob(outBlob, 'converted.png')} disabled={!outBlob || busy} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium disabled:opacity-50">
            Download PNG
          </button>
        </div>
      )}
    </ToolWrapper>
  );
}

export function SVGConverter() {
  const { darkMode } = useApp();
  const [err, setErr] = useState('');
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const { url: outUrl, setFromBlob: setOutFromBlob } = useBlobUrl();
  const [busy, setBusy] = useState(false);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setErr('');
    setOutBlob(null);
    setOutFromBlob(null);
    setBusy(true);
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const w = img.naturalWidth || 800;
      const h = img.naturalHeight || 600;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(blob => {
        URL.revokeObjectURL(url);
        setBusy(false);
        if (blob) {
          setOutBlob(blob);
          setOutFromBlob(blob);
        } else setErr('Could not convert (complex SVG may not render in browser).');
      }, 'image/png');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setBusy(false);
      setErr('Invalid SVG file.');
    };
    img.src = url;
  };

  return (
    <ToolWrapper title="SVG Converter" icon="📐">
      <p className={`text-sm mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Rasterizes SVG to PNG in your browser. Very large or external-linked SVGs may fail.</p>
      <input type="file" accept="image/svg+xml,.svg" className={fileInputClass(darkMode)} onChange={onFile} />
      {err && <p className="text-sm text-red-500 mt-2">{err}</p>}
      {outUrl && (
        <div className="mt-4 space-y-3">
          <div className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Preview</div>
          <div className={`rounded-xl border p-3 ${darkMode ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-white'}`}>
            {busy && <div className="text-sm text-purple-500">Working…</div>}
            {!busy && <img src={outUrl} alt="" className="max-h-64 w-auto rounded-lg mx-auto block" />}
          </div>
          <button type="button" onClick={() => outBlob && downloadBlob(outBlob, 'svg-export.png')} disabled={!outBlob || busy} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium disabled:opacity-50">
            Download PNG
          </button>
        </div>
      )}
    </ToolWrapper>
  );
}
