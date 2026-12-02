import { marked } from 'marked';

/** Trigger a browser download for a text/markdown blob (.md). */
export function downloadMarkdown(markdown: string, filename = 'API_README.md'): void {
  const name = filename.toLowerCase().endsWith('.md') ? filename : `${filename}.md`;
  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
  triggerDownload(blob, name);
}

/** Convert markdown → HTML for the in-app preview. */
export function markdownToHtml(markdown: string): string {
  return marked.parse(markdown, { async: false, gfm: true, breaks: false }) as string;
}

const PDF_CSS = `
  .docusnap-pdf {
    font-family: "Source Sans 3", "Segoe UI", Helvetica, Arial, sans-serif;
    font-size: 11px;
    line-height: 1.55;
    color: #1a1f1c;
    background: #ffffff;
    padding: 8px 4px 24px;
    width: 720px;
    text-align: left;
  }
  .docusnap-pdf h1 {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 22px;
    margin: 0 0 12px;
    padding-bottom: 8px;
    border-bottom: 3px solid #d4a373;
    color: #1a1f1c;
    page-break-after: avoid;
  }
  .docusnap-pdf h2 {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 16px;
    margin: 22px 0 8px;
    padding-top: 8px;
    border-top: 1px solid #e5e7eb;
    color: #243028;
    page-break-after: avoid;
  }
  .docusnap-pdf h3 {
    font-size: 13px;
    margin: 16px 0 6px;
    color: #2d5a48;
    page-break-after: avoid;
  }
  .docusnap-pdf h4 {
    font-size: 12px;
    margin: 10px 0 4px;
    color: #3d4f45;
    page-break-after: avoid;
  }
  .docusnap-pdf p, .docusnap-pdf li {
    margin: 4px 0;
    color: #2a332e;
  }
  .docusnap-pdf blockquote {
    margin: 10px 0;
    padding: 8px 12px;
    border-left: 3px solid #d4a373;
    background: #faf6f1;
    color: #4a5560;
  }
  .docusnap-pdf table {
    width: 100%;
    border-collapse: collapse;
    margin: 8px 0 14px;
    font-size: 10px;
    page-break-inside: avoid;
  }
  .docusnap-pdf th, .docusnap-pdf td {
    border: 1px solid #d7ddd9;
    padding: 5px 7px;
    text-align: left;
    vertical-align: top;
    word-break: break-word;
  }
  .docusnap-pdf th {
    background: #f3f6f4;
    font-weight: 700;
    color: #334038;
  }
  .docusnap-pdf code {
    font-family: "IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace;
    font-size: 9.5px;
    background: #f1f4f2;
    padding: 1px 4px;
    border-radius: 3px;
    color: #1f3d32;
  }
  .docusnap-pdf pre {
    background: #171e1b;
    color: #d7e6dc;
    padding: 10px 12px;
    overflow-x: auto;
    border-radius: 6px;
    font-size: 9px;
    line-height: 1.45;
    page-break-inside: avoid;
    white-space: pre-wrap;
    word-break: break-word;
  }
  .docusnap-pdf pre code {
    background: transparent;
    color: inherit;
    padding: 0;
  }
  .docusnap-pdf hr {
    border: none;
    border-top: 1px solid #e5e7eb;
    margin: 16px 0;
  }
  .docusnap-pdf ul { padding-left: 18px; margin: 6px 0; }
  .docusnap-pdf strong { color: #1a1f1c; }
  .docusnap-pdf a { color: #8a5a2b; text-decoration: none; }
`;

/**
 * Download a real .pdf that mirrors the formatted markdown (HTML → PDF).
 */
export async function downloadPdf(
  markdown: string,
  filename = 'API_README.pdf',
): Promise<void> {
  const name = filename.toLowerCase().endsWith('.pdf') ? filename : `${filename}.pdf`;

  const host = document.createElement('div');
  host.setAttribute('aria-hidden', 'true');
  host.style.cssText =
    'position:fixed;left:-10000px;top:0;width:740px;pointer-events:none;opacity:0;';

  const style = document.createElement('style');
  style.textContent = PDF_CSS;
  host.appendChild(style);

  const root = document.createElement('div');
  root.className = 'docusnap-pdf';
  root.innerHTML = markdownToHtml(markdown);
  host.appendChild(root);
  document.body.appendChild(host);

  try {
    const { default: html2pdf } = await import('html2pdf.js');
    await html2pdf()
      .set({
        margin: [10, 10, 12, 10],
        filename: name,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff',
          windowWidth: 740,
        },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['css', 'legacy'], avoid: ['h2', 'h3', 'h4', 'pre', 'tr', 'blockquote'] },
        enableLinks: false,
      } as Record<string, unknown>)
      .from(root)
      .save();
  } finally {
    host.remove();
  }
}

export function suggestBaseName(projectRoot: string, outputPath: string): string {
  if (outputPath) {
    const base = outputPath.split(/[/\\]/).pop() || 'API_README.md';
    return base.replace(/\.md$/i, '');
  }
  const folder = projectRoot.split(/[/\\]/).filter(Boolean).pop() || 'API_README';
  return `${folder}-API`;
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
