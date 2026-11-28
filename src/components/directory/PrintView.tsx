'use client';
import { useState } from 'react';
import { Printer } from 'lucide-react';
import type { TesterProfile } from '@/types';

type PrintType = 'mt' | 'officer';

function buildPrintData(testers: TesterProfile[], type: PrintType) {
  const post = type === 'mt' ? 'Meter Tester' : 'Officer (Meter Testing)';
  return [...testers]
    .filter((t) => t.post === post)
    .sort((a, b) => a.pbs.localeCompare(b.pbs) || new Date(a.joiningDate).getTime() - new Date(b.joiningDate).getTime());
}

function PrintTable({ testers, type }: { testers: TesterProfile[]; type: PrintType }) {
  const rows = buildPrintData(testers, type);
  const title = type === 'mt' ? 'Meter Tester' : 'Officer (Meter Testing)';

  const rowspanMap = new Map<string, number>();
  rows.forEach((r) => { rowspanMap.set(r.pbs, (rowspanMap.get(r.pbs) ?? 0) + 1); });

  const handlePrint = () => {
    const printContent = document.getElementById(`print-area-${type}`);
    if (!printContent) return;
    const win = window.open('', '_blank', 'width=1000,height=700');
    if (!win) return;
    win.document.write(`<html><head><title>PBS MT Directory — ${title}</title><style>
      * { margin:0; padding:0; box-sizing:border-box; }
      body { font-family:Arial,sans-serif; font-size:10px; color:#000; padding:12px; }
      h2 { text-align:center; font-size:13px; margin-bottom:3px; }
      p.sub { text-align:center; font-size:9px; margin-bottom:10px; color:#555; }
      table { width:100%; border-collapse:collapse; }
      th,td { border:1px solid #999; padding:3px 5px; vertical-align:middle; }
      th { background:#e8e8e8; font-weight:bold; text-align:center; }
      td.sl,td.seniority { text-align:center; }
      td.pbs { background:#f5f5f5; font-weight:600; text-align:center; }
      @media print { body { -webkit-print-color-adjust:exact; } }
    </style></head><body>${printContent.innerHTML}</body></html>`);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); }, 400);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="sticky top-0 z-10 bg-bg-card border-b border-border px-4 py-2.5 flex items-center justify-between shrink-0">
        <div>
          <span className="text-sm font-bold text-text-primary">{title}</span>
          <span className="ml-2 text-xs text-text-secondary">{rows.length} জন</span>
        </div>
        <button onClick={handlePrint}
          className="flex items-center gap-1.5 bg-accent-blue hover:bg-blue-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors">
          <Printer size={13} /> Save
        </button>
      </div>

      <div className="flex-1 min-h-0 overflow-auto">
        <style>{`.print-tbl::-webkit-scrollbar{height:5px}.print-tbl::-webkit-scrollbar-track{background:#1c1d20}.print-tbl::-webkit-scrollbar-thumb{background:#3b4049;border-radius:3px}`}</style>
        <div className="print-tbl overflow-auto">

          {/* Hidden print area */}
          <div id={`print-area-${type}`} style={{ display: 'none' }}>
            <h2>{type === 'mt' ? 'সকল PBS-এর MT-দের তালিকা' : 'সকল PBS-এর Officer-MT-দের তালিকা'}</h2>
            <p className="sub">pbsMT.pages.dev</p>
            <table>
              <thead>
                <tr>
                  <th style={{width:'28px'}}>SL</th>
                  <th>PBS Name</th>
                  <th>Name</th>
                  <th>Mobile</th>
                  <th>Office</th>
                  <th>Joining Date</th>
                  <th>Seniority</th>
                  <th>Own District</th>
                  <th>Transfer Choice</th>
                </tr>
              </thead>
              <tbody>
                {(() => {
                  const seen = new Set<string>();
                  let s = 0;
                  return rows.map((r) => {
                    s++;
                    const isFirst = !seen.has(r.pbs) && (() => { seen.add(r.pbs); return true; })();
                    const span = rowspanMap.get(r.pbs) ?? 1;
                    const transfer = [r.transferChoice1, r.transferChoice2, r.transferChoice3].filter(Boolean).join(', ');
                    return (
                      <tr key={r._id}>
                        <td className="sl">{s}</td>
                        {isFirst && <td className="pbs" rowSpan={span}>{r.pbs}</td>}
                        <td>{r.fullName}</td>
                        <td>{r.mobileNumber}</td>
                        <td>{r.office}</td>
                        <td>{r.joiningDate ? new Date(r.joiningDate).toLocaleDateString('en-GB') : '—'}</td>
                        <td className="seniority">{r.seniority ?? '—'}</td>
                        <td>{r.ownDistrict}</td>
                        <td>{transfer || '—'}</td>
                      </tr>
                    );
                  });
                })()}
              </tbody>
            </table>
          </div>

          {/* Visible dark table */}
          <table className="min-w-max w-full text-xs">
            <thead className="sticky top-0 bg-bg-card border-b border-border z-10">
              <tr className="text-xs text-text-secondary uppercase tracking-wide">
                <th className="px-3 py-2.5 text-center w-10">SL</th>
                <th className="px-3 py-2.5 text-left whitespace-nowrap">PBS Name</th>
                <th className="px-3 py-2.5 text-left whitespace-nowrap">Name</th>
                <th className="px-3 py-2.5 text-left whitespace-nowrap">Mobile</th>
                <th className="px-3 py-2.5 text-left whitespace-nowrap">Office</th>
                <th className="px-3 py-2.5 text-left whitespace-nowrap">Joining Date</th>
                <th className="px-3 py-2.5 text-center whitespace-nowrap">Seniority</th>
                <th className="px-3 py-2.5 text-left whitespace-nowrap">Own District</th>
                <th className="px-3 py-2.5 text-left whitespace-nowrap">Transfer Choice</th>
              </tr>
            </thead>
            <tbody>
              {(() => {
                const seen = new Set<string>();
                let s = 0;
                return rows.map((r, i) => {
                  s++;
                  const isFirst = !seen.has(r.pbs) && (() => { seen.add(r.pbs); return true; })();
                  const span = rowspanMap.get(r.pbs) ?? 1;
                  const transfer = [r.transferChoice1, r.transferChoice2, r.transferChoice3].filter(Boolean).join(', ');
                  return (
                    <tr key={r._id} className={`border-b border-border ${i % 2 === 0 ? '' : 'bg-bg-card/40'}`}>
                      <td className="px-3 py-2 text-center text-text-secondary tabular-nums">{s}</td>
                      {isFirst && (
                        <td rowSpan={span} className="px-3 py-2 font-semibold text-accent-blue whitespace-nowrap align-middle border-r border-border bg-accent-blue/5">
                          {r.pbs}
                        </td>
                      )}
                      <td className="px-3 py-2 text-text-primary whitespace-nowrap">{r.fullName}</td>
                      <td className="px-3 py-2 text-text-secondary tabular-nums whitespace-nowrap">{r.mobileNumber}</td>
                      <td className="px-3 py-2 text-text-secondary whitespace-nowrap">{r.office}</td>
                      <td className="px-3 py-2 text-text-secondary tabular-nums whitespace-nowrap">
                        {r.joiningDate ? new Date(r.joiningDate).toLocaleDateString('en-GB') : '—'}
                      </td>
                      <td className="px-3 py-2 text-center text-violet-400 font-bold tabular-nums">
                        {r.seniority != null ? `#${r.seniority}` : '—'}
                      </td>
                      <td className="px-3 py-2 text-text-secondary whitespace-nowrap">{r.ownDistrict}</td>
                      <td className="px-3 py-2 text-text-secondary">{transfer || '—'}</td>
                    </tr>
                  );
                });
              })()}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function PrintView({ testers }: { testers: TesterProfile[] }) {
  const [printTab, setPrintTab] = useState<PrintType>('mt');
  const mtCount      = testers.filter((t) => t.post === 'Meter Tester').length;
  const officerCount = testers.filter((t) => t.post === 'Officer (Meter Testing)').length;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="sticky top-0 z-20 bg-bg-card border-b border-border flex shrink-0">
        <button onClick={() => setPrintTab('mt')}
          className={`flex-1 py-2 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
            printTab === 'mt' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-text-secondary'
          }`}>
          Meter Tester
          <span className={`px-1.5 py-0.5 rounded-full text-xs ${printTab === 'mt' ? 'bg-blue-900/40 text-blue-400' : 'bg-bg-elevated text-text-secondary'}`}>
            {mtCount}
          </span>
        </button>
        <button onClick={() => setPrintTab('officer')}
          className={`flex-1 py-2 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
            printTab === 'officer' ? 'text-emerald-400 border-b-2 border-emerald-400' : 'text-text-secondary'
          }`}>
          Officer-MT
          <span className={`px-1.5 py-0.5 rounded-full text-xs ${printTab === 'officer' ? 'bg-emerald-900/40 text-emerald-400' : 'bg-bg-elevated text-text-secondary'}`}>
            {officerCount}
          </span>
        </button>
      </div>
      <div className="flex-1 min-h-0 overflow-hidden">
        <PrintTable testers={testers} type={printTab} />
      </div>
    </div>
  );
}