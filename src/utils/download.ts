export type AdGatedDownloadRequest = {
  title?: string;
  action: () => void | Promise<void>;
};

export function downloadBlobNow(blob: Blob, filename: string) {
  const a = document.createElement('a');
  const url = URL.createObjectURL(blob);
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadUrlNow(url: string, filename?: string) {
  const a = document.createElement('a');
  a.href = url;
  if (filename) a.download = filename;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.click();
}

export function requestAdGatedDownload(req: AdGatedDownloadRequest) {
  window.dispatchEvent(new CustomEvent<AdGatedDownloadRequest>('uthub:ad-gated-download', { detail: req }));
}

export function requestAdGatedBlobDownload(blob: Blob, filename: string, title?: string) {
  requestAdGatedDownload({
    title,
    action: () => downloadBlobNow(blob, filename),
  });
}

export function requestAdGatedUrlDownload(url: string, filename?: string, title?: string) {
  requestAdGatedDownload({
    title,
    action: () => downloadUrlNow(url, filename),
  });
}
