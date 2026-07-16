import { useState } from 'react';
import FileUploader from './components/FileUploader';
import URLCrawler from './components/URLCrawler';
import DataProcessor from './components/DataProcessor';
import DataViewer from './components/DataViewer';
import ExportButton from './components/ExportButton';

export default function App() {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('file');
  const [dataSource, setDataSource] = useState('');

  function handleDataLoaded(items) {
    setData(items);
    setDataSource(activeTab === 'file' ? '파일 업로드' : '웹 크롤링');
  }

  function handleProcessed(items) {
    setData(items);
  }

  function handleExport() {
    // 내보내기는 ExportButton 컴포넌트에서 처리
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* 헤더 */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            🤖 AI 데이터 처리 도구
          </h1>
          <p className="text-gray-600 text-lg">
            홈페이지 데이터와 엑셀 파일을 AI로 간편하게 처리하세요
          </p>
        </div>

        {/* 메인 콘텐츠 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 왼쪽: 입력 영역 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 탭 */}
            <div className="flex gap-2 bg-white p-1 rounded-lg border border-gray-200">
              <button
                onClick={() => setActiveTab('file')}
                className={`flex-1 px-4 py-2 rounded font-medium transition ${
                  activeTab === 'file'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                📄 파일 업로드
              </button>
              <button
                onClick={() => setActiveTab('web')}
                className={`flex-1 px-4 py-2 rounded font-medium transition ${
                  activeTab === 'web'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                🌐 웹 크롤링
              </button>
            </div>

            {/* 입력 섹션 */}
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              {activeTab === 'file' ? (
                <FileUploader
                  onDataLoaded={handleDataLoaded}
                  onLoading={setIsLoading}
                />
              ) : (
                <URLCrawler
                  onDataLoaded={handleDataLoaded}
                  onLoading={setIsLoading}
                />
              )}
            </div>

            {/* 데이터 프로세서 */}
            {data.length > 0 && (
              <DataProcessor
                items={data}
                onProcessed={handleProcessed}
                onLoading={setIsLoading}
              />
            )}

            {/* 로딩 상태 */}
            {isLoading && (
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="flex items-center gap-3">
                  <div className="animate-spin">⚙️</div>
                  <p className="text-blue-900 font-medium">처리 중입니다...</p>
                </div>
              </div>
            )}
          </div>

          {/* 오른쪽: 정보 패널 */}
          <div className="space-y-6">
            {/* 상태 카드 */}
            <div className="bg-white p-6 rounded-lg border border-gray-200 sticky top-4">
              <h3 className="text-lg font-semibold mb-4 text-gray-900">
                📊 처리 상태
              </h3>

              <div className="space-y-3">
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase">
                    데이터 소스
                  </p>
                  <p className="text-gray-900 font-medium">
                    {dataSource || '(선택 대기)'}
                  </p>
                </div>

                <div className="pt-3 border-t">
                  <p className="text-xs font-semibold text-gray-500 uppercase">
                    항목 수
                  </p>
                  <p className="text-3xl font-bold text-blue-600">
                    {data.length}
                  </p>
                </div>

                <div className="pt-3 border-t">
                  <p className="text-xs font-semibold text-gray-500 uppercase mb-2">
                    완성도
                  </p>
                  <div className="space-y-2">
                    {data.length > 0 && (
                      <>
                        <ProgressBar
                          label="제목"
                          value={
                            (data.filter(d => d.title).length / data.length) *
                            100
                          }
                        />
                        <ProgressBar
                          label="설명"
                          value={
                            (data.filter(d => d.description).length /
                              data.length) *
                            100
                          }
                        />
                        <ProgressBar
                          label="카테고리"
                          value={
                            (data.filter(d => d.category).length / data.length) *
                            100
                          }
                        />
                        <ProgressBar
                          label="가격"
                          value={
                            (data.filter(d => d.price).length / data.length) *
                            100
                          }
                        />
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* 내보내기 버튼 */}
              {data.length > 0 && (
                <div className="mt-6 pt-6 border-t space-y-2">
                  <ExportButton items={data} />
                </div>
              )}
            </div>

            {/* 팁 */}
            <div className="bg-amber-50 p-4 rounded-lg border border-amber-200 text-sm">
              <p className="font-semibold text-amber-900 mb-2">💡 팁</p>
              <ul className="space-y-1 text-amber-800 text-xs">
                <li>• 파일은 Excel 또는 CSV 형식</li>
                <li>• 헤더 행을 포함해주세요</li>
                <li>• AI 처리는 개수가 많을수록 오래 걸립니다</li>
                <li>• 처리 결과는 CSV/JSON으로 다운로드</li>
              </ul>
            </div>
          </div>
        </div>

        {/* 데이터 뷰어 */}
        {data.length > 0 && (
          <div className="mt-12 bg-white p-6 rounded-lg border border-gray-200">
            <DataViewer items={data} onExport={handleExport} />
          </div>
        )}
      </div>
    </main>
  );
}

function ProgressBar({ label, value }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-gray-600">{label}</span>
        <span className="font-semibold text-gray-900">{Math.round(value)}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}
