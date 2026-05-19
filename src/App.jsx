import React, { useState } from 'react';
import { Settings, TrendingUp, BarChart3 } from 'lucide-react';
import SettingsModal from './components/SettingsModal';
import ScreeningTab from './components/ScreeningTab';
import BacktestingTab from './components/BacktestingTab';
import { fetchTopStocksByVolume } from './services/marketData';
import { analyzeStocksInBatches } from './services/aiScoring';

function App() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('screening'); // 'screening' or 'backtesting'
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState('');
  const [rankedStocks, setRankedStocks] = useState([]);
  const [error, setError] = useState('');

  const handleStartScan = async () => {
    // API 키 확인
    const apiKey = localStorage.getItem('gemini_api_key');
    if (!apiKey) {
      setError('Gemini API 키를 먼저 설정해주세요.');
      setIsSettingsOpen(true);
      return;
    }

    setIsScanning(true);
    setError('');
    setRankedStocks([]);

    try {
      // 1단계: 시장 데이터 수집
      setScanProgress('📊 거래량 상위 50개 종목 데이터 수집 중...');
      const stocksData = await fetchTopStocksByVolume(50);
      console.log(`${stocksData.length}개 종목 데이터 수집 완료`);

      // 2단계: AI 분석
      setScanProgress('🤖 AI 분석 진행 중... (1-2분 소요)');
      const analyzedStocks = await analyzeStocksInBatches(stocksData, apiKey, 25);
      console.log('AI 분석 완료');

      // 3단계: 결과 저장
      setScanProgress('✅ 분석 완료!');
      setRankedStocks(analyzedStocks);

      setTimeout(() => setScanProgress(''), 2000);
    } catch (err) {
      console.error('스캔 중 오류:', err);
      setError(err.message || '분석 중 오류가 발생했습니다.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleDownloadReport = () => {
    if (rankedStocks.length === 0) {
      setError('다운로드할 리포트가 없습니다. 먼저 스캔을 실행해주세요.');
      return;
    }
    downloadMarkdownReport(rankedStocks);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* 헤더 */}
      <header className="bg-gray-800 border-b border-gray-700 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <TrendingUp className="text-blue-400" size={32} />
              <div>
                <h1 className="text-2xl font-bold text-white">AI Stock Research</h1>
                <p className="text-sm text-gray-400">Powered by Minervini & Tudor Jones Strategy</p>
              </div>
            </div>
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            >
              <Settings size={20} />
              <span className="hidden sm:inline">설정</span>
            </button>
          </div>
        </div>
      </header>

      {/* 메인 컨텐츠 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 탭 메뉴 */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('screening')}
            className={`flex items-center gap-2 px-6 py-3 font-medium rounded-lg transition-colors ${
              activeTab === 'screening'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            <TrendingUp size={20} />
            실시간 스크리닝
          </button>
          <button
            onClick={() => setActiveTab('backtesting')}
            className={`flex items-center gap-2 px-6 py-3 font-medium rounded-lg transition-colors ${
              activeTab === 'backtesting'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            <BarChart3 size={20} />
            백테스팅
          </button>
        </div>

        {/* 탭 컨텐츠 */}
        {activeTab === 'screening' ? (
          <ScreeningTab
            isScanning={isScanning}
            scanProgress={scanProgress}
            rankedStocks={rankedStocks}
            error={error}
            onStartScan={handleStartScan}
          />
        ) : (
          <BacktestingTab />
        )}
      </main>

      {/* 푸터 */}
      <footer className="bg-gray-800 border-t border-gray-700 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-gray-400">
            <p className="mb-2">
              <strong>면책 조항:</strong> 본 앱은 AI 기반 분석 도구로 참고용이며, 투자 권유가 아닙니다.
            </p>
            <p>
              실제 투자 결정은 본인의 판단과 책임 하에 이루어져야 합니다.
            </p>
            <p className="mt-4 text-gray-500">
              Powered by Google Gemini AI | Built with React + Vite
            </p>
          </div>
        </div>
      </footer>

      {/* 설정 모달 */}
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </div>
  );
}

export default App;
