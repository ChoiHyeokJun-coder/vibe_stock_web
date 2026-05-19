import React, { useState, useEffect } from 'react';
import { X, Key, Save } from 'lucide-react';

/**
 * API 키 설정 모달 컴포넌트
 */
const SettingsModal = ({ isOpen, onClose }) => {
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [finnhubApiKey, setFinnhubApiKey] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    // localStorage에서 저장된 API 키 불러오기
    const savedGeminiKey = localStorage.getItem('gemini_api_key');
    const savedFinnhubKey = localStorage.getItem('finnhub_api_key');
    
    if (savedGeminiKey) {
      setGeminiApiKey(savedGeminiKey);
    }
    if (savedFinnhubKey) {
      setFinnhubApiKey(savedFinnhubKey);
    }
    if (savedGeminiKey || savedFinnhubKey) {
      setIsSaved(true);
    }
  }, [isOpen]);

  const handleSave = () => {
    let saved = false;
    
    if (geminiApiKey.trim()) {
      localStorage.setItem('gemini_api_key', geminiApiKey.trim());
      saved = true;
    }
    if (finnhubApiKey.trim()) {
      localStorage.setItem('finnhub_api_key', finnhubApiKey.trim());
      saved = true;
    }
    
    if (saved) {
      setIsSaved(true);
      setTimeout(() => {
        onClose();
      }, 500);
    }
  };

  const handleClear = () => {
    localStorage.removeItem('gemini_api_key');
    localStorage.removeItem('finnhub_api_key');
    setGeminiApiKey('');
    setFinnhubApiKey('');
    setIsSaved(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6 relative">
        {/* 닫기 버튼 */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
        >
          <X size={24} />
        </button>

        {/* 헤더 */}
        <div className="flex items-center gap-3 mb-6">
          <Key className="text-blue-400" size={28} />
          <h2 className="text-2xl font-bold text-white">API 설정</h2>
        </div>

        {/* 설명 */}
        <div className="mb-6 p-4 bg-gray-700 rounded-lg">
          <p className="text-sm text-gray-300 mb-2">
            AI 주식 분석을 위해 Google Gemini API 키가 필요합니다.
          </p>
          <a
            href="https://aistudio.google.com/app/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:text-blue-300 text-sm underline"
          >
            → Google AI Studio에서 무료 API 키 발급받기
          </a>
        </div>

        {/* Gemini API 키 입력 */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Gemini API Key (필수)
          </label>
          <input
            type="password"
            value={geminiApiKey}
            onChange={(e) => setGeminiApiKey(e.target.value)}
            placeholder="AIzaSy..."
            className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Finnhub API 키 입력 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Finnhub API Key (선택 - 실제 데이터용)
          </label>
          <input
            type="password"
            value={finnhubApiKey}
            onChange={(e) => setFinnhubApiKey(e.target.value)}
            placeholder="무료 키: finnhub.io에서 발급"
            className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
          <a
            href="https://finnhub.io/register"
            target="_blank"
            rel="noopener noreferrer"
            className="text-green-400 hover:text-green-300 text-xs underline mt-1 inline-block"
          >
            → Finnhub 무료 API 키 발급받기
          </a>
        </div>

        {/* 저장 상태 표시 */}
        {isSaved && (
          <div className="mb-4 p-3 bg-green-900 bg-opacity-30 border border-green-500 rounded-lg">
            <p className="text-green-400 text-sm">✓ API 키가 저장되었습니다</p>
          </div>
        )}

        {/* 버튼 그룹 */}
        <div className="flex gap-3">
          <button
            onClick={handleSave}
            disabled={!geminiApiKey.trim()}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
          >
            <Save size={18} />
            저장
          </button>
          <button
            onClick={handleClear}
            className="px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white font-medium rounded-lg transition-colors"
          >
            초기화
          </button>
        </div>

        {/* 보안 안내 */}
        <p className="mt-4 text-xs text-gray-400 text-center">
          API 키는 브라우저의 localStorage에 안전하게 저장됩니다.
        </p>
      </div>
    </div>
  );
};

export default SettingsModal;
