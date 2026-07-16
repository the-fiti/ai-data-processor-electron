'use client';

import { useState } from 'react';
import { DataItem } from '@/lib/types';

interface DataViewerProps {
  items: DataItem[];
  onExport?: () => void;
}

export default function DataViewer({ items, onExport }: DataViewerProps) {
  const [viewMode, setViewMode] = useState<'list' | 'table'>('list');
  const [selectedItem, setSelectedItem] = useState<DataItem | null>(null);

  if (items.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p>표시할 데이터가 없습니다</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4">
      {/* 헤더 */}
      <div className="flex items-center justify-between bg-white p-4 rounded-lg border border-gray-200">
        <div className="text-sm font-medium text-gray-700">
          총 {items.length}개 항목
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('list')}
            className={`px-3 py-1 text-sm rounded ${
              viewMode === 'list'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            리스트
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`px-3 py-1 text-sm rounded ${
              viewMode === 'table'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            테이블
          </button>
          {onExport && (
            <button
              onClick={onExport}
              className="px-3 py-1 text-sm rounded bg-green-600 text-white hover:bg-green-700"
            >
              내보내기
            </button>
          )}
        </div>
      </div>

      {/* 리스트 뷰 */}
      {viewMode === 'list' && (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {items.map((item, idx) => (
            <div
              key={idx}
              onClick={() => setSelectedItem(item)}
              className="p-4 bg-white rounded-lg border border-gray-200 hover:border-blue-400 cursor-pointer hover:shadow-sm transition"
            >
              <h4 className="font-semibold text-sm text-gray-900">
                {item.title}
              </h4>
              {item.category && (
                <p className="text-xs text-blue-600 font-medium mt-1">
                  📁 {item.category}
                </p>
              )}
              {item.price && (
                <p className="text-xs text-green-600 font-medium mt-1">
                  💰 {item.price}
                </p>
              )}
              <p className="text-xs text-gray-600 mt-2 line-clamp-2">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* 테이블 뷰 */}
      {viewMode === 'table' && (
        <div className="overflow-x-auto bg-white rounded-lg border border-gray-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="px-4 py-3 text-left font-semibold text-gray-900">
                  제목
                </th>
                <th className="px-4 py-3 text-left font-semibold text-gray-900">
                  카테고리
                </th>
                <th className="px-4 py-3 text-left font-semibold text-gray-900">
                  설명
                </th>
                <th className="px-4 py-3 text-left font-semibold text-gray-900">
                  가격
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr
                  key={idx}
                  className="border-b hover:bg-blue-50 cursor-pointer"
                  onClick={() => setSelectedItem(item)}
                >
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {item.title}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {item.category || '-'}
                  </td>
                  <td className="px-4 py-3 text-gray-600 max-w-xs truncate">
                    {item.description}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {item.price || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 상세 뷰 모달 */}
      {selectedItem && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="bg-white rounded-lg max-w-2xl w-full max-h-96 overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold text-gray-900">
                {selectedItem.title}
              </h3>
              <button
                onClick={() => setSelectedItem(null)}
                className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
              >
                ×
              </button>
            </div>

            <div className="space-y-3">
              {selectedItem.category && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase">
                    카테고리
                  </p>
                  <p className="text-gray-900">{selectedItem.category}</p>
                </div>
              )}

              {selectedItem.description && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase">
                    설명
                  </p>
                  <p className="text-gray-900">{selectedItem.description}</p>
                </div>
              )}

              {selectedItem.price && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase">
                    가격
                  </p>
                  <p className="text-gray-900 font-semibold">
                    {selectedItem.price}
                  </p>
                </div>
              )}

              {selectedItem.url && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase">
                    URL
                  </p>
                  <a
                    href={selectedItem.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline break-all"
                  >
                    {selectedItem.url}
                  </a>
                </div>
              )}

              {selectedItem.imageUrl && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase">
                    이미지
                  </p>
                  <img
                    src={selectedItem.imageUrl}
                    alt={selectedItem.title}
                    className="max-w-full h-auto rounded border border-gray-200"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
