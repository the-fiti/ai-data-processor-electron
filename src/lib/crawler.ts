// 웹 크롤링 유틸리티

import { DataItem } from './types';

// 클라이언트 사이드에서 fetch로 크롤링 (CORS 제약 있음)
export async function crawlWebsite(url: string): Promise<DataItem[]> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const html = await response.text();
    const items = extractDataFromHTML(html);
    return items;
  } catch (error) {
    console.error('크롤링 오류:', error);
    throw error;
  }
}

// HTML에서 데이터 추출
export function extractDataFromHTML(html: string): DataItem[] {
  const items: DataItem[] = [];

  // 간단한 정규식으로 상품 정보 추출
  // 더 정교한 파싱은 서버에서 cheerio 사용

  // h1, h2, h3 태그에서 제목 추출
  const titleRegex = /<h[1-3][^>]*>(.*?)<\/h[1-3]>/gi;
  let match;

  while ((match = titleRegex.exec(html)) !== null) {
    const cleanText = match[1].replace(/<[^>]*>/g, '').trim();
    if (cleanText) {
      items.push({
        title: cleanText,
        description: '',
      });
    }
  }

  // p 태그에서 설명 추출
  const descRegex = /<p[^>]*>(.*?)<\/p>/gi;
  let i = 0;

  while ((match = descRegex.exec(html)) !== null && i < items.length) {
    const cleanText = match[1].replace(/<[^>]*>/g, '').trim();
    if (cleanText && items[i]) {
      items[i].description = cleanText;
      i++;
    }
  }

  // 가격 패턴 추출 (숫자 + 원/달러)
  const priceRegex = /[\$₩][\s]?[\d,]+|[\d,]+[\s]?원/gi;
  const prices = html.match(priceRegex);

  if (prices && items.length > 0) {
    items.forEach((item, idx) => {
      if (idx < prices.length) {
        item.price = prices[idx];
      }
    });
  }

  return items.filter(item => item.title);
}

// 서버 사이드 크롤링 (Node.js에서만 사용 가능)
export async function crawlWebsiteServer(
  url: string,
  selectors?: { title?: string; description?: string; price?: string }
): Promise<DataItem[]> {
  try {
    // 서버 사이드에서는 cheerio 사용 (선택적)
    // 여기서는 기본 구현만 제공
    const response = await fetch(url);
    const html = await response.text();

    if (selectors) {
      return extractDataWithSelectors(html, selectors);
    }

    return extractDataFromHTML(html);
  } catch (error) {
    console.error('서버 크롤링 오류:', error);
    throw error;
  }
}

// CSS 셀렉터를 사용한 데이터 추출
export function extractDataWithSelectors(
  html: string,
  _selectors?: { title?: string; description?: string; price?: string }
): DataItem[] {
  const items: DataItem[] = [];

  // 간단한 HTML 파싱
  // 실제로는 cheerio 라이브러리 사용 권장

  try {
    // 예: data-* 속성 추출
    const dataRegex = /data-title="([^"]*)"/gi;
    let match;

    while ((match = dataRegex.exec(html)) !== null) {
      items.push({
        title: match[1],
        description: '',
      });
    }
  } catch (error) {
    console.error('셀렉터 추출 오류:', error);
  }

  return items;
}

// 메타데이터 추출
export function extractMetadata(html: string): Record<string, string> {
  const metadata: Record<string, string> = {};

  // title 태그
  const titleMatch = html.match(/<title[^>]*>(.*?)<\/title>/i);
  if (titleMatch) {
    metadata['pageTitle'] = titleMatch[1];
  }

  // description 메타 태그
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  if (descMatch) {
    metadata['pageDescription'] = descMatch[1];
  }

  // og:image
  const imageMatch = html.match(/<meta\s+property="og:image"\s+content="([^"]*)"/i);
  if (imageMatch) {
    metadata['ogImage'] = imageMatch[1];
  }

  // canonical URL
  const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);
  if (canonicalMatch) {
    metadata['canonical'] = canonicalMatch[1];
  }

  return metadata;
}

// URL 검증
export function isValidURL(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

// 상대 URL을 절대 URL로 변환
export function makeAbsoluteURL(baseURL: string, relativeURL: string): string {
  if (relativeURL.startsWith('http')) return relativeURL;
  if (relativeURL.startsWith('//')) return 'https:' + relativeURL;

  try {
    const base = new URL(baseURL);
    return new URL(relativeURL, base).toString();
  } catch {
    return relativeURL;
  }
}
