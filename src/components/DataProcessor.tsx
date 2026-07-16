'use client';

import { useState } from 'react';
import {
  cleanData,
  categorizeData,
  enhanceDescription,
  generateMissingFields,
} from '@/lib/ai';
import { DataItem } from '@/lib/types';

interface DataProcessorProps {
  items: DataItem[];
  onProcessed: (items: DataItem[]) => void;
  onLoading?: (loading: boolean) => void;
}

export default function DataProcessor({
  items,
  onProcessed,
  onLoading,
}: DataProcessorProps) {
  const [selectedOps, setSelectedOps] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [progress, setProgress] = useState<string>('');

  const operations = [
    { id: 'clean', label: '데이터 정제', desc: '오타 수정 및 형식 정규화' },
    { id: 'categorize', label: '자동 분류', desc: '카테고리 자동 지정' },
    { id: 'enhance', label: '설명 개선', desc: '상품 설명 확장 및 개선' },
    { id: 'generate', label: '누락 정보 생성', desc: '빠진 필드 자동 생성' },
  ];

  function toggleOperation(id: string) {
    setSelectedOps(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  }

  async function handleProcess() {
    if (selectedOps.length === 0) {
      alert('처리 옵션을 최소 하나 선택해주세요');
      return;
    }

    setIsProcessing(true);
    onLoading?.(true);
    let processedItems = [...items];

    try {
      for (const op of selectedOps) {
        setProgress(`처리 중: ${operations.find(o => o.id === op)?.label}`);

        let results;
        if (op === 'clean') {
          results = await cleanData(processedItems);
        } else if (op === 'categorize') {
          results = await categorizeData(processedItems);
        } else if (op === 'enhance') {
          results = await enhanceDescription(processedItems);
        } else if (op === 'generate') {
          results = await generateMissingFields(processedItems);
        } else {
          continue;
        }

        processedItems = results.map(r => r.processed);
      }

      setProgress('');
      onProcessed(processedItems);
      setSelectedOps([]);
    } catch (error) {
      setProgress('');
      console.error('처리 오류:', error);
      alert('처리 중 오류가 발생했습니다');
    } finally {
      setIsProcessing(false);
      onLoading?.(false);
    }
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="w-full bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-semibold mb-4">AI 데이터 처리</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
        {operations.map(op => (
          <label
            key={op.id}
            className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
          >
            <input
              type="checkbox"
              checked={selectedOps.includes(op.id)}
              onChange={() => toggleOperation(op.id)}
              disabled={isProcessing}
              className="mt-1 w-4 h-4"
            />
            <div className="flex-1">
              <p className="font-medium text-sm">{op.label}</p>
              <p className="text-xs text-gray-500">{op.desc}</p>
            </div>
          </label>
        ))}
      </div>

      {progress && (
        <div className="mb-4 p-3 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium">
          {progress}
        </div>
      )}

      <button
        onClick={handleProcess}
        disabled={isProcessing || selectedOps.length === 0}
        className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-400 transition font-medium"
      >
        {isProcessing ? '처리 중...' : 'AI로 처리하기'}
      </button>

      <p className="text-xs text-gray-500 mt-3">
        선택한 작업이 순서대로 진행됩니다. 아이템: {items.length}개
      </p>
    </div>
  );
}
