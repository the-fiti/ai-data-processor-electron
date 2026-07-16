// Gemini API를 이용한 AI 데이터 처리

import { GoogleGenerativeAI } from '@google/generative-ai';
import { DataItem, AIProcessingResult } from './types';

const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY || '');

async function getModel() {
  return genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
}

// 데이터 정제 - 오타 수정, 형식 정규화
export async function cleanData(items: DataItem[]): Promise<AIProcessingResult[]> {
  const model = await getModel();
  const results: AIProcessingResult[] = [];

  for (const item of items) {
    const prompt = `다음 상품 정보를 정제해줘. 오타를 수정하고, 일관된 형식으로 만들어줘.
제목: ${item.title}
설명: ${item.description}
카테고리: ${item.category || '(없음)'}
가격: ${item.price || '(없음)'}

정제된 내용을 JSON 형식으로 반환해줘:
{
  "title": "정제된 제목",
  "description": "정제된 설명",
  "category": "카테고리",
  "notes": ["변경 사항 1", "변경 사항 2"]
}`;

    try {
      const response = await model.generateContent(prompt);
      const text = response.response.text();
      const jsonMatch = text.match(/\{[\s\S]*\}/);

      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        const processed: DataItem = {
          ...item,
          title: parsed.title || item.title,
          description: parsed.description || item.description,
          category: parsed.category || item.category,
        };

        results.push({
          original: item,
          processed,
          changes: parsed.notes || [],
        });
      }
    } catch (error) {
      console.error('데이터 정제 오류:', error);
      results.push({
        original: item,
        processed: item,
        changes: [],
      });
    }
  }

  return results;
}

// 카테고리 자동 분류
export async function categorizeData(items: DataItem[]): Promise<AIProcessingResult[]> {
  const model = await getModel();
  const results: AIProcessingResult[] = [];

  for (const item of items) {
    const prompt = `다음 상품을 가장 적절한 카테고리로 분류해줘.
제목: ${item.title}
설명: ${item.description}

가능한 카테고리: 전자제품, 의류, 식품, 책, 스포츠, 가정용품, 뷰티, 기타

JSON 형식으로 답해줘:
{
  "category": "분류된 카테고리",
  "confidence": 0.95,
  "reason": "분류 이유"
}`;

    try {
      const response = await model.generateContent(prompt);
      const text = response.response.text();
      const jsonMatch = text.match(/\{[\s\S]*\}/);

      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        const processed: DataItem = {
          ...item,
          category: parsed.category || item.category,
        };

        results.push({
          original: item,
          processed,
          changes: [`카테고리 분류: ${parsed.category} (신뢰도: ${parsed.confidence})`],
        });
      }
    } catch (error) {
      console.error('분류 오류:', error);
      results.push({
        original: item,
        processed: item,
        changes: [],
      });
    }
  }

  return results;
}

// 상품 설명 개선 및 확장
export async function enhanceDescription(items: DataItem[]): Promise<AIProcessingResult[]> {
  const model = await getModel();
  const results: AIProcessingResult[] = [];

  for (const item of items) {
    const prompt = `다음 상품 설명을 더 매력적이고 자세하게 개선해줘.
현재 설명: ${item.description}
카테고리: ${item.category || '(없음)'}

개선된 설명은:
- 상품의 주요 특징을 강조
- 고객 이점을 명확히
- 약 50-100 단어 길이
- SEO 친화적

JSON 형식으로 반환해줘:
{
  "enhancedDescription": "개선된 설명",
  "keyPoints": ["특징1", "특징2", "특징3"]
}`;

    try {
      const response = await model.generateContent(prompt);
      const text = response.response.text();
      const jsonMatch = text.match(/\{[\s\S]*\}/);

      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        const processed: DataItem = {
          ...item,
          description: parsed.enhancedDescription || item.description,
        };

        results.push({
          original: item,
          processed,
          changes: ['설명 개선 완료'],
        });
      }
    } catch (error) {
      console.error('설명 개선 오류:', error);
      results.push({
        original: item,
        processed: item,
        changes: [],
      });
    }
  }

  return results;
}

// 누락된 정보 생성
export async function generateMissingFields(items: DataItem[]): Promise<AIProcessingResult[]> {
  const model = await getModel();
  const results: AIProcessingResult[] = [];

  for (const item of items) {
    const missingFields: string[] = [];
    if (!item.category) missingFields.push('카테고리');
    if (!item.description) missingFields.push('설명');
    if (!item.price) missingFields.push('가격대');

    if (missingFields.length === 0) {
      results.push({
        original: item,
        processed: item,
        changes: ['정보 완전함'],
      });
      continue;
    }

    const prompt = `다음 정보를 바탕으로 ${missingFields.join(', ')}을 생성해줘.
제목: ${item.title}
현재 설명: ${item.description || '(없음)'}
현재 카테고리: ${item.category || '(없음)'}
현재 가격: ${item.price || '(없음)'}

JSON 형식으로 반환해줘:
{
  "category": "추천 카테고리",
  "description": "추천 설명",
  "priceRange": "추천 가격대 (예: 10,000-50,000원)"
}`;

    try {
      const response = await model.generateContent(prompt);
      const text = response.response.text();
      const jsonMatch = text.match(/\{[\s\S]*\}/);

      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        const processed: DataItem = {
          ...item,
          category: parsed.category || item.category,
          description: parsed.description || item.description,
          price: parsed.priceRange || item.price,
        };

        results.push({
          original: item,
          processed,
          changes: [`생성된 필드: ${missingFields.join(', ')}`],
        });
      }
    } catch (error) {
      console.error('필드 생성 오류:', error);
      results.push({
        original: item,
        processed: item,
        changes: [],
      });
    }
  }

  return results;
}

// 일괄 처리 함수
export async function processDataWithAI(
  items: DataItem[],
  operations: ('clean' | 'categorize' | 'enhance' | 'generate')[]
): Promise<DataItem[]> {
  let currentItems = [...items];

  for (const op of operations) {
    let results: AIProcessingResult[] = [];

    switch (op) {
      case 'clean':
        results = await cleanData(currentItems);
        break;
      case 'categorize':
        results = await categorizeData(currentItems);
        break;
      case 'enhance':
        results = await enhanceDescription(currentItems);
        break;
      case 'generate':
        results = await generateMissingFields(currentItems);
        break;
    }

    currentItems = results.map(r => r.processed);
  }

  return currentItems;
}
