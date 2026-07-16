// Supabase 클라이언트 및 데이터베이스 작업

import { createClient } from '@supabase/supabase-js';
import { ProcessedData } from './types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// 처리된 데이터 저장
export async function saveProcessedData(data: ProcessedData): Promise<string | null> {
  try {
    const { data: result, error } = await supabase
      .from('processed_data')
      .insert([
        {
          name: data.name,
          source: data.source,
          source_url: data.sourceUrl,
          file_name: data.fileName,
          status: data.status,
          error_message: data.errorMessage,
          items_count: data.dataCount,
          items: data.items,
          created_at: new Date().toISOString(),
        },
      ])
      .select();

    if (error) {
      console.error('데이터 저장 오류:', error);
      return null;
    }

    return result?.[0]?.id || null;
  } catch (error) {
    console.error('Supabase 저장 오류:', error);
    return null;
  }
}

// 처리된 데이터 조회
export async function getProcessedData(id: string): Promise<ProcessedData | null> {
  try {
    const { data, error } = await supabase
      .from('processed_data')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('데이터 조회 오류:', error);
      return null;
    }

    return {
      id: data.id,
      name: data.name,
      createdAt: data.created_at,
      dataCount: data.items_count,
      items: data.items || [],
      source: data.source,
      sourceUrl: data.source_url,
      fileName: data.file_name,
      status: data.status,
      errorMessage: data.error_message,
    };
  } catch (error) {
    console.error('Supabase 조회 오류:', error);
    return null;
  }
}

// 모든 처리 데이터 조회
export async function getAllProcessedData(): Promise<ProcessedData[]> {
  try {
    const { data, error } = await supabase
      .from('processed_data')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('데이터 목록 조회 오류:', error);
      return [];
    }

    return (data || []).map(item => ({
      id: item.id,
      name: item.name,
      createdAt: item.created_at,
      dataCount: item.items_count,
      items: item.items || [],
      source: item.source,
      sourceUrl: item.source_url,
      fileName: item.file_name,
      status: item.status,
      errorMessage: item.error_message,
    }));
  } catch (error) {
    console.error('Supabase 목록 조회 오류:', error);
    return [];
  }
}

// 데이터 삭제
export async function deleteProcessedData(id: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('processed_data')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('데이터 삭제 오류:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Supabase 삭제 오류:', error);
    return false;
  }
}

// 데이터 업데이트
export async function updateProcessedData(id: string, updates: Partial<ProcessedData>): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('processed_data')
      .update({
        name: updates.name,
        status: updates.status,
        error_message: updates.errorMessage,
        items: updates.items,
        items_count: updates.dataCount,
      })
      .eq('id', id);

    if (error) {
      console.error('데이터 업데이트 오류:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Supabase 업데이트 오류:', error);
    return false;
  }
}

// 테이블 생성 스키마 (참고용)
export const databaseSchema = `
CREATE TABLE IF NOT EXISTS processed_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  source VARCHAR(50) NOT NULL,
  source_url VARCHAR(1024),
  file_name VARCHAR(255),
  status VARCHAR(50) DEFAULT 'processing',
  error_message TEXT,
  items_count INTEGER DEFAULT 0,
  items JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS processed_data_created_at_idx ON processed_data(created_at DESC);
CREATE INDEX IF NOT EXISTS processed_data_status_idx ON processed_data(status);
`;
