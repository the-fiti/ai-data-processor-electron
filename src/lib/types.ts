// AI 데이터 처리 프로그램 타입 정의

export interface DataItem {
  id?: string;
  title: string;
  description: string;
  category?: string;
  price?: number | string;
  url?: string;
  imageUrl?: string;
  metadata?: Record<string, any>;
  processedAt?: string;
  rawData?: Record<string, any>;
}

export interface ProcessedData {
  id: string;
  name: string;
  createdAt: string;
  dataCount: number;
  items: DataItem[];
  source: 'file' | 'web';
  sourceUrl?: string;
  fileName?: string;
  status: 'processing' | 'completed' | 'failed';
  errorMessage?: string;
}

export interface CrawlOptions {
  url: string;
  selector?: string;
  attributes?: string[];
}

export interface FileData {
  name: string;
  type: 'excel' | 'csv';
  data: DataItem[];
}

export interface AIProcessingOptions {
  action: 'clean' | 'categorize' | 'enhance' | 'generate' | 'extract';
  field?: string;
  template?: string;
}

export interface AIProcessingResult {
  original: DataItem;
  processed: DataItem;
  changes: string[];
}
