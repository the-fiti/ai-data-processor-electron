'use client';

import { useState } from 'react';
import { crawlWebsite, isValidURL } from '@/lib/crawler';
import { DataItem } from '@/lib/types';

interface URLCrawlerProps {
  onDataLoaded: (items: DataItem[]) => void;
  onLoading?: (loading: boolean) => void;
}

export default function URLCrawler({ onDataLoaded, onLoading }: URLCrawlerProps) {
  const [url, setUrl] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  async function handleCrawl(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!url.trim()) {
      setError('URL을 입력해주세요');
      return;
    }

    if (!isValidURL(url)) {
      setError('유효한 URL이 아닙니다. (예: https://example.com)');
      return;
    }

    setIsLoading(true);
    onLoading?.(true);

    try {
      const items = await crawlWebsite(url);

      if (items.length === 0) {
        setError('웹사이트에서 데이터를 추출할 수 없습니다.');
      } else {
        onDataLoaded(items);
        setUrl('');
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'URL 크롤링 오류 (CORS 문제일 수 있습니다)';
      setError(message);
      console.error('크롤링 오류:', err);
    } finally {
      setIsLoading(false);
      onLoading?.(false);
    }
  }

  return (
    <div className="w-full">
      <form onSubmit={handleCrawl} className="flex gap-2">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com"
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={isLoading}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition font-medium"
        >
          {isLoading ? '크롤링 중...' : '크롤링'}
        </button>
      </form>

      {error && (
        <p className="mt-3 text-sm text-red-600 font-medium">
          ✗ {error}
        </p>
      )}
    </div>
  );
}
