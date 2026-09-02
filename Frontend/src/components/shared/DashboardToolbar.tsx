"use client";

import { useState } from "react";

/**
 * Period filter + report export, shared by every dashboard that has a dated
 * dataset to filter. The caller owns the data: it passes `buildRows`, which is
 * only invoked at export time, so nothing is computed until the user asks.
 */
export function DashboardToolbar({
  months,
  onMonthsChange,
  buildRows,
  reportTitle,
  fileBase = "avicena-report",
}: {
  months: number;
  onMonthsChange: (m: number) => void;
  buildRows: () => string[][];
  reportTitle: string;
  fileBase?: string;
}) {
  const [open, setOpen] = useState(false);

  const fileName = (ext: string) =>
    `${fileBase}-${new Date().toISOString().slice(0, 10)}.${ext}`;

  const triggerDownload = (blob: Blob, name: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const escapeHtml = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const exportCSV = () => {
    // Leading BOM so Excel opens the Arabic columns in UTF-8.
    const csv =
      "﻿" +
      buildRows()
        .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
        .join("\r\n");
    triggerDownload(
      new Blob([csv], { type: "text/csv;charset=utf-8;" }),
      fileName("csv"),
    );
    setOpen(false);
  };

  const exportExcel = () => {
    const body = buildRows()
      .map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(String(c))}</td>`).join("")}</tr>`)
      .join("");
    const html = `<html dir="rtl"><head><meta charset="utf-8" /></head><body><table border="1">${body}</table></body></html>`;
    triggerDownload(
      new Blob([html], { type: "application/vnd.ms-excel;charset=utf-8;" }),
      fileName("xls"),
    );
    setOpen(false);
  };

  const exportPrint = () => {
    const body = buildRows()
      .map(
        (r) =>
          `<tr>${r
            .map((c) => `<td style="border:1px solid #ccc;padding:8px">${escapeHtml(String(c))}</td>`)
            .join("")}</tr>`,
      )
      .join("");
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(
      `<html dir="rtl"><head><meta charset="utf-8" /><title>${escapeHtml(reportTitle)}</title><style>body{font-family:sans-serif;padding:24px}h1{font-size:20px}table{width:100%;border-collapse:collapse}</style></head><body><h1>${escapeHtml(reportTitle)}</h1><table>${body}</table><scr` +
        `ipt>window.onload=function(){window.print()}</scr` +
        `ipt></body></html>`,
    );
    w.document.close();
    setOpen(false);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <span className="material-symbols-outlined text-on-surface-variant">calendar_month</span>
        <label htmlFor="period" className="text-caption text-on-surface-variant">
          الفترة:
        </label>
        <select
          id="period"
          value={months}
          onChange={(e) => onMonthsChange(Number(e.target.value))}
          className="rounded-xl border border-outline-variant bg-white px-3 py-2 text-label-md outline-none focus:border-primary"
        >
          <option value={3}>آخر 3 أشهر</option>
          <option value={6}>آخر 6 أشهر</option>
          <option value={12}>آخر 12 شهرًا</option>
        </select>
      </div>

      <div className="relative">
        <button
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-1.5 rounded-xl border border-outline-variant bg-white px-4 py-2.5 text-label-md font-medium text-on-surface transition-colors hover:bg-surface-container-low"
        >
          <span className="material-symbols-outlined text-[20px]">download</span>
          تصدير تقرير
          <span className="material-symbols-outlined text-[18px]">expand_more</span>
        </button>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <div className="absolute left-0 z-20 mt-2 w-48 overflow-hidden rounded-xl border border-outline-variant/60 bg-white py-1 shadow-card-hover">
              <ExportItem icon="table_view" label="CSV" onClick={exportCSV} />
              <ExportItem icon="grid_on" label="Excel (.xls)" onClick={exportExcel} />
              <ExportItem icon="print" label="طباعة / PDF" onClick={exportPrint} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function ExportItem({
  icon,
  label,
  onClick,
}: {
  icon: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-2 px-4 py-2.5 text-right text-label-md text-on-surface transition-colors hover:bg-surface-container-low"
    >
      <span className="material-symbols-outlined text-[20px] text-on-surface-variant">{icon}</span>
      {label}
    </button>
  );
}
