import * as pdfjsLib from 'pdfjs-dist';

let workerSet = false;

export function ensurePdfWorker(): void {
  if (workerSet) return;
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
  workerSet = true;
}

export { pdfjsLib };
