import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, type ScanPayload } from '../api';
import {
  downloadMarkdown,
  downloadPdf,
  markdownToHtml,
  suggestBaseName,
} from '../exportDocs';
import { buildOpenApi, buildPostman, downloadJson } from '../lib/extraExports';
import {
  apiKey,
  coverageScore,
  diffSnapshots,
  loadSnapshot,
  pageKey,
  saveSnapshot,
  type ScanDiff,
} from '../lib/snapshot';

type MapFilter = 'all' | 'frontend' | 'backend' | 'graph' | 'changed';

function vscodeHref(root: string, file: string, line?: number): string {
  const abs = `${root.replace(/\\/g, '/')}/${file}`.replace(/\/+/g, '/');
  const path = abs.startsWith('/') ? abs : `/${abs}`;
  return `vscode://file${path}${line ? `:${line}` : ''}`;
}

export function WorkspacePage() {
  const [scan, setScan] = useState<ScanPayload | null>(null);
  const [markdown, setMarkdown] = useState('');
  const [outputPath, setOutputPath] = useState('');
  const [projectPath, setProjectPath] = useState('');
  const [busy, setBusy] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [previewMode, setPreviewMode] = useState<'rendered' | 'source'>('rendered');
  const [query, setQuery] = useState('');
  const [mapFilter, setMapFilter] = useState<MapFilter>('all');
  const [diff, setDiff] = useState<ScanDiff | null>(null);

  const htmlPreview = useMemo(
    () => (markdown ? markdownToHtml(markdown) : ''),
    [markdown],
  );

  const hasContent = (data: ScanPayload) =>
    (data.routes?.length ?? 0) + (data.pages?.length ?? 0) + (data.components?.length ?? 0) > 0;

  const applyScan = useCallback((data: ScanPayload, softOnly = false) => {
    const normalized: ScanPayload = {
      ...data,
      pages: data.pages ?? [],
      components: data.components ?? [],
      callGraph: data.callGraph ?? [],
      packages: data.packages ?? [],
    };
    const prev = loadSnapshot(normalized.root);
    const nextDiff = diffSnapshots(prev, normalized);
    setDiff(prev ? nextDiff : null);
    saveSnapshot(normalized);

    setScan(normalized);
    setProjectPath(normalized.root || normalized.cwd || '');
    const soft = (normalized.warnings ?? []).filter(Boolean);
    if (softOnly || hasContent(normalized)) {
      setWarnings(soft.slice(0, 5));
      if (!softOnly) setError(null);
    } else {
      setWarnings([]);
    }
  }, []);

  async function onOpen() {
    const cwd = projectPath.trim();
    if (!cwd) {
      setError('Paste an absolute project path first (run `pwd` in that repo).');
      return;
    }
    setBusy(true);
    setError(null);
    setWarnings([]);
    setMarkdown('');
    setOutputPath('');
    try {
      const data = await api.openProject(cwd);
      applyScan(data, true);
      if (!hasContent(data)) {
        setError(
          (data.warnings?.join('\n') || 'No frontend or backend routes found.') +
            `\n\nActive project: ${data.root}\nFiles scanned: ${data.scannedFiles.length}`,
        );
        setWarnings([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setScan(null);
      setWarnings([]);
    } finally {
      setBusy(false);
    }
  }

  async function onGenerate() {
    const cwd = projectPath.trim();
    if (!cwd) {
      setError('Paste an absolute project path, then Generate.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const data = await api.generate(cwd);
      applyScan(data.result, true);
      setMarkdown(data.markdown);
      setOutputPath(data.outputPath);
      setPreviewMode('rendered');
      if (!hasContent(data.result)) {
        setError(
          `Empty doc — nothing found under:\n${data.cwd}\n\nFiles: ${data.result.scannedFiles.length}`,
        );
        setWarnings([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setWarnings([]);
    } finally {
      setBusy(false);
    }
  }

  const baseName = suggestBaseName(scan?.root || projectPath, outputPath);
  const coverage = scan ? coverageScore(scan) : null;

  const q = query.trim().toLowerCase();
  const addedApi = useMemo(() => new Set(diff?.addedApi ?? []), [diff]);
  const removedApi = useMemo(() => new Set(diff?.removedApi ?? []), [diff]);
  const addedPages = useMemo(() => new Set(diff?.addedPages ?? []), [diff]);
  const removedPages = useMemo(() => new Set(diff?.removedPages ?? []), [diff]);

  const filteredPages = useMemo(() => {
    if (!scan) return [];
    return (scan.pages ?? []).filter((p) => {
      if (mapFilter === 'backend') return false;
      if (mapFilter === 'changed' && !addedPages.has(pageKey(p.path))) return false;
      if (!q) return true;
      return (
        p.path.toLowerCase().includes(q) ||
        (p.title || '').toLowerCase().includes(q) ||
        p.sourceFile.toLowerCase().includes(q) ||
        p.framework.toLowerCase().includes(q)
      );
    });
  }, [scan, mapFilter, q, addedPages]);

  const filteredRoutes = useMemo(() => {
    if (!scan) return [];
    return (scan.routes ?? []).filter((r) => {
      if (mapFilter === 'frontend') return false;
      const key = apiKey(r.method, r.path);
      if (mapFilter === 'changed' && !addedApi.has(key)) return false;
      if (!q) return true;
      return (
        r.path.toLowerCase().includes(q) ||
        r.method.toLowerCase().includes(q) ||
        (r.summary || '').toLowerCase().includes(q) ||
        r.sourceFile.toLowerCase().includes(q)
      );
    });
  }, [scan, mapFilter, q, addedApi]);

  function exportOpenApi() {
    if (!scan) return;
    downloadJson(buildOpenApi(scan, baseName, ''), `${baseName}.openapi.json`);
  }

  function exportPostman() {
    if (!scan) return;
    downloadJson(buildPostman(scan, baseName), `${baseName}.postman.json`);
  }

  return (
    <div className="workspace">
      <header className="page-hero">
        <p className="eyebrow">Workspace</p>
        <h1>
          Docu<span className="accent">Snap</span>
        </h1>
        <p className="lede">
          Scan any stack — Express, Nest, Next, Laravel, FastAPI, Django, monorepos — for{' '}
          <strong>UI pages</strong>, <strong>APIs</strong>, auth/schema hints, and page→API edges.
          Export Markdown, PDF, OpenAPI, or Postman.
        </p>
        <p className="hero-links">
          New here? Read the <Link to="/docs">full guide</Link>.
        </p>
      </header>

      <div className="toolbar">
        <input
          className="path-input"
          value={projectPath}
          onChange={(e) => setProjectPath(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') void onOpen();
          }}
          placeholder="/Users/you/code/my-app"
          title="Absolute path to the project you want to document"
        />
        <button type="button" className="btn" disabled={busy} onClick={() => void onOpen()}>
          {busy ? 'Scanning…' : 'Scan project'}
        </button>
        <button type="button" className="btn primary" disabled={busy} onClick={() => void onGenerate()}>
          Generate docs
        </button>
      </div>

      <p className="hint">
        Use an absolute folder path (<code>pwd</code>). Each <strong>Scan</strong> is compared to the
        previous snapshot for this project so added/removed routes show up under{' '}
        <strong>Changed</strong>.
      </p>

      {error && <pre className="error-box">{error}</pre>}
      {!error && warnings.length > 0 && (
        <pre className="warn-box">
          {warnings.join('\n')}
          {scan && scan.warnings.length > warnings.length
            ? `\n…and ${scan.warnings.length - warnings.length} more`
            : ''}
        </pre>
      )}

      {diff?.hasChanges && (
        <div className="change-banner">
          <strong>Changes since last scan</strong>
          <span>
            API +{diff.addedApi.length} / −{diff.removedApi.length}
            {' · '}
            Pages +{diff.addedPages.length} / −{diff.removedPages.length}
          </span>
          <button type="button" className="btn tiny" onClick={() => setMapFilter('changed')}>
            Show changed
          </button>
        </div>
      )}

      {scan && (
        <div className="insight-row">
          <div className="insight">
            <span className="insight-label">API</span>
            <strong>{scan.routes.length}</strong>
          </div>
          <div className="insight">
            <span className="insight-label">Pages</span>
            <strong>{scan.pages?.length ?? 0}</strong>
          </div>
          <div className="insight">
            <span className="insight-label">Components</span>
            <strong>{scan.components?.length ?? 0}</strong>
          </div>
          <div className="insight">
            <span className="insight-label">Models</span>
            <strong>{scan.models.length}</strong>
          </div>
          <div className="insight" title="fetch/axios edges from UI to APIs">
            <span className="insight-label">Call edges</span>
            <strong>{scan.callGraph?.length ?? 0}</strong>
          </div>
          <div className="insight" title="Routes that include a summary/description">
            <span className="insight-label">Doc coverage</span>
            <strong>{coverage?.percent ?? 0}%</strong>
          </div>
          <div className="insight wide" title={scan.root}>
            <span className="insight-label">Project</span>
            <strong className="truncate">{scan.root}</strong>
          </div>
        </div>
      )}

      <div className="toolbar map-tools">
        <input
          className="path-input search-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter path, method, source…"
          disabled={!scan}
        />
        <div className="preview-toggle">
          {([
            ['all', 'All'],
            ['frontend', 'Frontend'],
            ['backend', 'Backend'],
            ['graph', 'Call graph'],
            ['changed', 'Changed'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`btn tiny ${mapFilter === id ? 'active' : ''}`}
              disabled={!scan}
              onClick={() => setMapFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {(scan || markdown) && (
        <div className="toolbar export-bar">
          {markdown ? (
            <>
              <button type="button" className="btn" onClick={() => void navigator.clipboard.writeText(markdown)}>
                Copy markdown
              </button>
              <button type="button" className="btn" onClick={() => downloadMarkdown(markdown, `${baseName}.md`)}>
                Download .md
              </button>
              <button
                type="button"
                className="btn"
                disabled={pdfBusy}
                onClick={() => {
                  void (async () => {
                    setPdfBusy(true);
                    try {
                      await downloadPdf(markdown, `${baseName}.pdf`);
                    } catch (err) {
                      setError(err instanceof Error ? `PDF failed: ${err.message}` : 'PDF failed');
                    } finally {
                      setPdfBusy(false);
                    }
                  })();
                }}
              >
                {pdfBusy ? 'Building PDF…' : 'Download PDF'}
              </button>
            </>
          ) : null}
          {scan && scan.routes.length > 0 ? (
            <>
              <button type="button" className="btn" onClick={exportOpenApi}>
                Export OpenAPI
              </button>
              <button type="button" className="btn" onClick={exportPostman}>
                Export Postman
              </button>
            </>
          ) : null}
          {markdown ? (
            <span className="preview-toggle">
              <button
                type="button"
                className={`btn tiny ${previewMode === 'rendered' ? 'active' : ''}`}
                onClick={() => setPreviewMode('rendered')}
              >
                Formatted
              </button>
              <button
                type="button"
                className={`btn tiny ${previewMode === 'source' ? 'active' : ''}`}
                onClick={() => setPreviewMode('source')}
              >
                Source
              </button>
            </span>
          ) : null}
        </div>
      )}

      {outputPath && (
        <p className="hint ok-hint">
          Wrote <code>{outputPath}</code>
        </p>
      )}

      <div className="layout-2">
        <section className="panel">
          <div className="panel-head">
            Project map
            <small>{scan ? `${filteredPages.length + filteredRoutes.length} shown` : 'scan first'}</small>
          </div>
          <div className="panel-body">
            {!scan && (
              <p className="empty">
                Paste a path and <strong>Scan project</strong>. DocuSnap indexes UI pages + HTTP APIs
                together. See <Link to="/docs">Docs</Link> for the full workflow.
              </p>
            )}
            {scan && !hasContent(scan) && (
              <p className="empty">Nothing matched under <code>{scan.root}</code>.</p>
            )}

            {mapFilter === 'changed' && diff && (
              <div className="diff-lists">
                {diff.removedApi.length > 0 && (
                  <p className="muted small">
                    Removed API: {diff.removedApi.slice(0, 12).map((k) => <code key={k}>{k}</code>)}
                    {diff.removedApi.length > 12 ? ` +${diff.removedApi.length - 12}` : ''}
                  </p>
                )}
                {diff.removedPages.length > 0 && (
                  <p className="muted small">
                    Removed pages: {diff.removedPages.slice(0, 12).map((k) => <code key={k}>{k}</code>)}
                  </p>
                )}
              </div>
            )}

            {scan && (scan.packages?.length ?? 0) > 1 && mapFilter !== 'graph' && (
              <>
                <p className="section-label">Monorepo packages</p>
                <ul className="pkg-list">
                  {scan.packages!.map((p) => (
                    <li key={p.root}>
                      <code>{p.name}</code>
                      <span className="muted small">
                        {p.routes} api · {p.pages} pages
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {mapFilter === 'graph' && scan && (
              <>
                <p className="section-label">Page → API call graph</p>
                {(scan.callGraph?.length ?? 0) === 0 ? (
                  <p className="empty">No fetch/axios string literals found yet.</p>
                ) : (
                  <div className="table-scroll">
                    <table className="route-table">
                      <thead>
                        <tr>
                          <th className="col-path">From page</th>
                          <th className="col-path">Calls</th>
                          <th className="col-method">Method</th>
                          <th className="col-source">Source</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(scan.callGraph ?? []).slice(0, 200).map((l, i) => (
                          <tr key={`${l.fromPage}-${l.toPath}-${i}`}>
                            <td className="col-path">
                              <code className="path-cell">{l.fromPage}</code>
                            </td>
                            <td className="col-path">
                              <code className="path-cell">{l.toPath}</code>
                            </td>
                            <td className="col-method">
                              <code className="method">{l.method || '—'}</code>
                            </td>
                            <td className="col-source">
                              <a
                                className="muted small source-cell"
                                href={vscodeHref(scan.root, l.sourceFile, l.sourceLine)}
                                title="Open in VS Code"
                              >
                                {l.sourceFile}
                                {l.sourceLine ? `:${l.sourceLine}` : ''}
                              </a>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}

            {filteredPages.length > 0 && mapFilter !== 'graph' && (
              <>
                <p className="section-label">Frontend pages</p>
                <div className="table-scroll">
                  <table className="route-table">
                    <thead>
                      <tr>
                        <th className="col-path">Path</th>
                        <th className="col-kind">Kind</th>
                        <th className="col-source">Source</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPages.map((p) => {
                        const key = pageKey(p.path);
                        const badge = addedPages.has(key) ? 'new' : removedPages.has(key) ? 'gone' : null;
                        return (
                          <tr key={`page-${p.path}-${p.sourceFile}`} className={badge ? `row-${badge}` : undefined}>
                            <td className="col-path">
                              <code className="path-cell" title={p.path}>
                                {p.path}
                              </code>
                              {badge ? <span className={`chg ${badge}`}>{badge}</span> : null}
                              {p.title ? (
                                <div className="muted small path-meta" title={p.title}>
                                  {p.title}
                                </div>
                              ) : null}
                            </td>
                            <td className="col-kind">
                              <code className="method">{p.framework}</code>
                            </td>
                            <td className="col-source">
                              <span className="muted small source-cell" title={p.sourceFile}>
                                {p.sourceFile}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {filteredRoutes.length > 0 && mapFilter !== 'graph' && (
              <>
                <p className="section-label">Backend API</p>
                <div className="table-scroll">
                  <table className="route-table">
                    <thead>
                      <tr>
                        <th className="col-method">Method</th>
                        <th className="col-path">Path</th>
                        <th className="col-kind">Stack</th>
                        <th className="col-source">Source</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRoutes.map((r) => {
                        const src = `${r.sourceFile}${r.sourceLine ? `:${r.sourceLine}` : ''}`;
                        const key = apiKey(r.method, r.path);
                        const badge = addedApi.has(key) ? 'new' : removedApi.has(key) ? 'gone' : null;
                        return (
                          <tr key={`${key}-${src}`} className={badge ? `row-${badge}` : undefined}>
                            <td className="col-method">
                              <code className="method">{r.method}</code>
                            </td>
                            <td className="col-path">
                              <code className="path-cell" title={r.path}>
                                {r.path}
                              </code>
                              {badge ? <span className={`chg ${badge}`}>{badge}</span> : null}
                              {r.auth ? (
                                <div className="muted small path-meta" title={r.auth}>
                                  {r.auth}
                                </div>
                              ) : r.summary ? (
                                <div className="muted small path-meta" title={r.summary}>
                                  {r.summary}
                                </div>
                              ) : null}
                            </td>
                            <td className="col-kind">
                              <code className="method">{r.framework || '—'}</code>
                            </td>
                            <td className="col-source">
                              <a
                                className="muted small source-cell"
                                href={vscodeHref(scan!.root, r.sourceFile, r.sourceLine)}
                                title={src}
                              >
                                {src}
                              </a>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {scan && (scan.components?.length ?? 0) > 0 && mapFilter !== 'backend' && mapFilter !== 'graph' && (
              <p className="muted small comp-note">
                Indexed <strong>{scan.components.length}</strong> UI components in the generated markdown.
              </p>
            )}
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            Documentation preview
            <small title={outputPath || ''}>{outputPath || 'generate to preview'}</small>
          </div>
          <div className="panel-body">
            {!markdown ? (
              <p className="empty">
                Click <strong>Generate docs</strong> for a full Markdown reference (frontend + backend).
                Then export <code>.md</code>, PDF, OpenAPI, or Postman.
              </p>
            ) : previewMode === 'rendered' ? (
              <div className="md-rendered" dangerouslySetInnerHTML={{ __html: htmlPreview }} />
            ) : (
              <pre className="md-preview">{markdown}</pre>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
