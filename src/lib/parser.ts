// 파일 파싱 - Excel, CSV 처리

import { DataItem } from './types';

// CSV 수동 파싱 (papaparse 대체)
export function parseCSV(csvText: string): Record<string, string>[] {
  const lines = csvText.trim().split('\n');
  if (lines.length === 0) return [];

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const data: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',');
    const row: Record<string, string> = {};

    headers.forEach((header, index) => {
      row[header] = values[index]?.trim() || '';
    });

    data.push(row);
  }

  return data;
}

// Excel 파일 읽기 (클라이언트 사이드에서 처리됨)
export async function parseExcelFile(file: File): Promise<Record<string, string>[]> {
  const XLSX = require('xlsx');
  const arrayBuffer = await file.arrayBuffer();
  const workbook = XLSX.read(arrayBuffer, { type: 'array' });
  const worksheet = workbook.Sheets[workbook.SheetNames[0]];
  const data = XLSX.utils.sheet_to_json(worksheet);
  return data;
}

// CSV 파일 읽기
export async function parseCSVFile(file: File): Promise<Record<string, string>[]> {
  const text = await file.text();
  return parseCSV(text);
}

// 파일 데이터를 DataItem 형식으로 변환
export function transformToDataItems(
  rawData: Record<string, string>[],
  fieldMapping?: Record<string, string>
): DataItem[] {
  return rawData.map(row => {
    const item: DataItem = {
      title: '',
      description: '',
    };

    // 필드 매핑이 있으면 사용, 없으면 자동 감지
    if (fieldMapping) {
      Object.entries(fieldMapping).forEach(([dataField, fileField]) => {
        if (dataField === 'title') item.title = row[fileField.toLowerCase()] || '';
        if (dataField === 'description') item.description = row[fileField.toLowerCase()] || '';
        if (dataField === 'category') item.category = row[fileField.toLowerCase()] || '';
        if (dataField === 'price') item.price = row[fileField.toLowerCase()] || '';
        if (dataField === 'url') item.url = row[fileField.toLowerCase()] || '';
        if (dataField === 'imageUrl') item.imageUrl = row[fileField.toLowerCase()] || '';
      });
    } else {
      // 자동 감지
      const keys = Object.keys(row);

      for (const key of keys) {
        const lowerKey = key.toLowerCase();
        if (lowerKey.includes('제목') || lowerKey.includes('name') || lowerKey.includes('상품명')) {
          item.title = row[key];
        } else if (lowerKey.includes('설명') || lowerKey.includes('description') || lowerKey.includes('내용')) {
          item.description = row[key];
        } else if (lowerKey.includes('카테고리') || lowerKey.includes('category') || lowerKey.includes('분류')) {
          item.category = row[key];
        } else if (lowerKey.includes('가격') || lowerKey.includes('price') || lowerKey.includes('금액')) {
          item.price = row[key];
        } else if (lowerKey.includes('url') || lowerKey.includes('링크') || lowerKey.includes('웹')) {
          item.url = row[key];
        } else if (lowerKey.includes('이미지') || lowerKey.includes('image') || lowerKey.includes('사진')) {
          item.imageUrl = row[key];
        }
      }

      // 제목이 없으면 첫 번째 필드 사용
      if (!item.title && keys.length > 0) {
        item.title = row[keys[0]];
      }
    }

    item.metadata = row;
    return item;
  });
}

// 파일 타입 감지
export function detectFileType(fileName: string): 'excel' | 'csv' | 'unknown' {
  const ext = fileName.split('.').pop()?.toLowerCase();
  if (ext === 'xlsx' || ext === 'xls') return 'excel';
  if (ext === 'csv') return 'csv';
  return 'unknown';
}

// 데이터를 CSV로 변환
export function exportToCSV(items: DataItem[]): string {
  if (items.length === 0) return '';

  // 모든 가능한 필드 추출
  const allFields = new Set<string>();
  items.forEach(item => {
    if (item.title) allFields.add('제목');
    if (item.description) allFields.add('설명');
    if (item.category) allFields.add('카테고리');
    if (item.price) allFields.add('가격');
    if (item.url) allFields.add('URL');
    if (item.imageUrl) allFields.add('이미지URL');
  });

  const fields = Array.from(allFields);
  const header = fields.join(',');
  const rows = items.map(item => {
    return fields.map(field => {
      let value = '';
      if (field === '제목') value = item.title;
      if (field === '설명') value = item.description;
      if (field === '카테고리') value = item.category || '';
      if (field === '가격') value = String(item.price || '');
      if (field === 'URL') value = item.url || '';
      if (field === '이미지URL') value = item.imageUrl || '';

      // CSV 이스케이프
      if (value.includes(',') || value.includes('"') || value.includes('\n')) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return value;
    }).join(',');
  });

  return [header, ...rows].join('\n');
}
