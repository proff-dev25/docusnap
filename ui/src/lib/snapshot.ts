import type { ScanPayload } from '../api';

export type RouteSnap = { key: string; method?: string; path: string; kind: 'api' | 'page' };

export type ProjectSnapshot = {
  root: string;
  at: string;
  api: string[];
  pages: string[];
};

export type ScanDiff = {
  addedApi: string[];
  removedApi: string[];
  addedPages: string[];
  removedPages: string[];
  hasChanges: boolean;
};

const PREFIX = 'docusnap.snapshot.v1:';

function storageKey(root: string): string {
  return PREFIX + root;
}

export function apiKey(method: string, path: string): string {
  return `${method} ${path}`;
}

export function pageKey(path: string): string {
  return path;
}

export function loadSnapshot(root: string): ProjectSnapshot | null {
  try {
    const raw = localStorage.getItem(storageKey(root));
    if (!raw) return null;
    return JSON.parse(raw) as ProjectSnapshot;
  } catch {
    return null;
  }
}

export function saveSnapshot(scan: ScanPayload): ProjectSnapshot {
  const snap: ProjectSnapshot = {
    root: scan.root,
    at: scan.generatedAt || new Date().toISOString(),
    api: (scan.routes ?? []).map((r) => apiKey(r.method, r.path)),
    pages: (scan.pages ?? []).map((p) => pageKey(p.path)),
  };
  try {
    localStorage.setItem(storageKey(scan.root), JSON.stringify(snap));
  } catch {
    /* ignore quota */
  }
  return snap;
}

export function diffSnapshots(prev: ProjectSnapshot | null, scan: ScanPayload): ScanDiff {
  const nextApi = new Set((scan.routes ?? []).map((r) => apiKey(r.method, r.path)));
  const nextPages = new Set((scan.pages ?? []).map((p) => pageKey(p.path)));
  const prevApi = new Set(prev?.api ?? []);
  const prevPages = new Set(prev?.pages ?? []);

  const addedApi = [...nextApi].filter((k) => !prevApi.has(k)).sort();
  const removedApi = [...prevApi].filter((k) => !nextApi.has(k)).sort();
  const addedPages = [...nextPages].filter((k) => !prevPages.has(k)).sort();
  const removedPages = [...prevPages].filter((k) => !nextPages.has(k)).sort();

  return {
    addedApi,
    removedApi,
    addedPages,
    removedPages,
    hasChanges:
      addedApi.length + removedApi.length + addedPages.length + removedPages.length > 0 &&
      prev != null,
  };
}

export function coverageScore(scan: ScanPayload): {
  documented: number;
  total: number;
  percent: number;
} {
  const total = scan.routes?.length ?? 0;
  const documented = (scan.routes ?? []).filter((r) => {
    const s = (r.summary || '').trim();
    return s.length > 8 && !s.startsWith('—');
  }).length;
  return {
    documented,
    total,
    percent: total ? Math.round((documented / total) * 100) : 0,
  };
}
