// shared print helper
export function openPrintWindow(title: string, tableHtml: string) {
  const win = window.open('', '_blank', 'width=900,height=700');
  if (!win) return;
  win.document.write(`
    <html><head>
      <title>${title}</title>
      <style>
        * { margin:0; padding:0; box-sizing:border-box; }
        body { font-family: Arial, sans-serif; font-size: 11px; color: #000; padding: 16px; }
        h2 { text-align:center; font-size:14px; margin-bottom:4px; }
        p.sub { text-align:center; font-size:10px; color:#555; margin-bottom:12px; }
        table { width:100%; border-collapse:collapse; }
        th,td { border:1px solid #aaa; padding:4px 6px; vertical-align:middle; }
        th { background:#e0e0e0; font-weight:bold; text-align:center; }
        td.c { text-align:center; }
        td.pbs { background:#f5f5f5; font-weight:600; text-align:center; }
        @media print { body { -webkit-print-color-adjust:exact; } }
      </style>
    </head><body>
      ${tableHtml}
    </body></html>
  `);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 400);
}