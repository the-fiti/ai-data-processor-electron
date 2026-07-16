'use client';

import { DataItem } from '@/lib/types';
import { exportToCSV } from '@/lib/parser';

interface ExportButtonProps {
  items: DataItem[];
  fileName?: string;
}

export default function ExportButton({
  items,
  fileName = 'data',
}: ExportButtonProps) {
  function handleExportCSV() {
    const csv = exportToCSV(items);
    downloadFile(csv, `${fileName}.csv`, 'text/csv');
  }

  function handleExportJSON() {
    const json = JSON.stringify(items, null, 2);
    downloadFile(json, `${fileName}.json`, 'application/json');
  }

  function downloadFile(content: string, name: string, type: string) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="flex gap-2">
      <button
        onClick={handleExportCSV}
        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium text-sm"
      >
        📥 CSV로 내보내기
      </button>
      <button
        onClick={handleExportJSON}
        className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium text-sm"
      >
        📥 JSON으로 내보내기
      </button>
    </div>
  );
}
