'use client';

import { useState } from 'react';
import { parseExcelFile, parseCSVFile, transformToDataItems } from '@/lib/parser';
import { DataItem } from '@/lib/types';

interface FileUploaderProps {
  onDataLoaded: (items: DataItem[]) => void;
  onLoading?: (loading: boolean) => void;
}

export default function FileUploader({ onDataLoaded, onLoading }: FileUploaderProps) {
  const [fileName, setFileName] = useState<string>('');
  const [error, setError] = useState<string>('');

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    onLoading?.(true);

    try {
      const ext = file.name.split('.').pop()?.toLowerCase();
      let rawData;

      if (ext === 'xlsx' || ext === 'xls') {
        rawData = await parseExcelFile(file);
      } else if (ext === 'csv') {
        rawData = await parseCSVFile(file);
      } else {
        throw new Error('지원하지 않는 파일 형식입니다. (Excel, CSV 지원)');
      }

      const items = transformToDataItems(rawData);
      setFileName(file.name);
      onDataLoaded(items);
    } catch (err) {
      const message = err instanceof Error ? err.message : '파일 처리 오류';
      setError(message);
      console.error('파일 처리 오류:', err);
    } finally {
      onLoading?.(false);
    }
  }

  return (
    <div className="w-full">
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-gray-400 transition">
        <label className="cursor-pointer block">
          <div className="text-center">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              stroke="currentColor"
              fill="none"
              viewBox="0 0 48 48"
            >
              <path
                d="M28 8H12a4 4 0 00-4 4v20a4 4 0 004 4h24a4 4 0 004-4V20m-14-8v16m-5-5l5 5 5-5"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <p className="mt-2 text-sm font-medium text-gray-900">
              엑셀 또는 CSV 파일을 업로드하세요
            </p>
            <p className="text-xs text-gray-500 mt-1">
              또는 클릭하여 파일을 선택합니다
            </p>
          </div>
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      </div>

      {fileName && (
        <p className="mt-3 text-sm text-green-600 font-medium">
          ✓ {fileName} 로드됨
        </p>
      )}

      {error && (
        <p className="mt-3 text-sm text-red-600 font-medium">
          ✗ {error}
        </p>
      )}
    </div>
  );
}
