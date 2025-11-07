'use client';

import React, { useState, useEffect } from 'react';
import type { ChickenReport, EggVolume } from '../types/report';
import { useTranslation, type Language } from '../i18n/translations';
import { reportService } from '../services/reportService';

interface ReportFormProps {
  onSubmit: (report: ChickenReport) => Promise<void>;
  isSubmitting: boolean;
  isSuccess?: boolean;
  userName?: string;
  farmName?: string;
  language: Language;
  recentReports?: ChickenReport[];
  userId?: string;
}

export const ReportForm: React.FC<ReportFormProps> = ({ onSubmit, isSubmitting, isSuccess = false, userName = '', farmName = '', language, recentReports = [], userId }) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const t = useTranslation(language) as any; // Type assertion with safe fallbacks to handle runtime issues

  // Calendar helper functions for 7-day view
  const generateLast7Days = () => {
    const days = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      days.push(date);
    }
    
    return days;
  };

  const hasReportOnDate = (date: Date) => {
    // Use local timezone date string to avoid UTC conversion issues
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    return recentReports.some(report => {
      const reportDate = new Date(report.timestamp);
      const reportDateStr = `${reportDate.getFullYear()}-${String(reportDate.getMonth() + 1).padStart(2, '0')}-${String(reportDate.getDate()).padStart(2, '0')}`;
      return reportDateStr === dateStr;
    });
  };
  
  // Get saved farm name from localStorage or use provided farmName
  const getSavedFarmName = () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('farmName') || farmName || userName;
    }
    return farmName || userName;
  };
  
  // Check if this is first time (no saved farm name)
  const isFirstTime = () => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('farmName');
      return !saved || saved.trim() === '';
    }
    return !farmName;
  };
  
  const [formData, setFormData] = useState({
    name: getSavedFarmName(),
    eggVolumes: {
      sizeS: '' as string | number,
      sizeM: '' as string | number,
      sizeL: '' as string | number,
      damaged: '' as string | number,
    },
    feedVolumeKg: '' as string | number,
    deadChickenVolume: '' as string | number,
    sickChickenCount: '' as string | number,
    sickChickenCauses: [] as string[],
    currentChickenCount: '' as string | number,
  });

  // Farm name editing state
  const [isEditingFarmName, setIsEditingFarmName] = useState(isFirstTime());
  const [tempFarmName, setTempFarmName] = useState('');
  const [fetchedFarmName, setFetchedFarmName] = useState('');
  const [isFetchingFarmName, setIsFetchingFarmName] = useState(false);

  // Save farm name to localStorage when it changes
  useEffect(() => {
    if (typeof window !== 'undefined' && formData.name) {
      localStorage.setItem('farmName', formData.name);
    }
  }, [formData.name]);

  // Fetch farm name from Google Sheets when component mounts
  useEffect(() => {
    const fetchFarmNameFromSheet = async () => {
      if (!userId || formData.name || fetchedFarmName) return; // Don't fetch if we already have a name
      
      setIsFetchingFarmName(true);
      try {
        const result = await reportService.getFarmName(userId);
        if (result.success && result.farmName) {
          const farmNameString = result.farmName.toString();
          setFetchedFarmName(farmNameString);
          setFormData(prev => ({ ...prev, name: farmNameString }));
        }
      } catch (error) {
        console.error('Failed to fetch farm name from Google Sheets:', error);
      } finally {
        setIsFetchingFarmName(false);
      }
    };

    fetchFarmNameFromSheet();
  }, [userId, formData.name, fetchedFarmName]);

  // Handle edit farm name
  const handleEditFarmName = () => {
    setTempFarmName(formData.name);
    setIsEditingFarmName(true);
  };

  // Handle save farm name
  const handleSaveFarmName = () => {
    if (tempFarmName.trim()) {
      setFormData(prev => ({ ...prev, name: tempFarmName.trim() }));
      setIsEditingFarmName(false);
    }
  };

  // Handle cancel edit farm name
  const handleCancelEditFarmName = () => {
    setTempFarmName('');
    setIsEditingFarmName(false);
  };

  const handleEggVolumeChange = (size: keyof EggVolume, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      eggVolumes: {
        ...prev.eggVolumes,
        [size]: value,
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Helper to convert value to number with default 0
    const toNumber = (val: string | number) => {
      if (val === '' || val === null || val === undefined) return 0;
      return Number(val);
    };
    
    const report: ChickenReport = {
      name: formData.name.trim(),
      timestamp: new Date().toISOString(),
      eggVolumes: {
        sizeS: toNumber(formData.eggVolumes.sizeS),
        sizeM: toNumber(formData.eggVolumes.sizeM),
        sizeL: toNumber(formData.eggVolumes.sizeL),
        damaged: toNumber(formData.eggVolumes.damaged),
      },
      feedVolumeKg: toNumber(formData.feedVolumeKg),
      deadChickenVolume: toNumber(formData.deadChickenVolume),
      currentChickenCount: toNumber(formData.currentChickenCount),
      sickChickenCount: toNumber(formData.sickChickenCount),
      sickChickenCauses: formData.sickChickenCauses,
    };

    console.log('Submitting report:', report);
    await onSubmit(report);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 7-Day Calendar View */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {t.past7Days}
          </h3>
        </div>
        
        <div className="grid grid-cols-7 gap-2">
          {generateLast7Days().map((date, index) => {
            const hasReport = hasReportOnDate(date);
            const isToday = date.toDateString() === new Date().toDateString();
            const dayNames = language === 'th' 
              ? ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส']
              : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            
            return (
              <div
                key={index}
                className={`
                  text-center p-3 rounded-lg border transition-all
                  ${isToday 
                    ? 'border-blue-500 bg-blue-50 text-blue-700' 
                    : hasReport 
                    ? 'border-green-500 bg-green-50 text-green-700' 
                    : 'border-gray-200 bg-gray-50 text-gray-400'
                  }
                `}
              >
                <div className="text-xs font-medium mb-1">
                  {dayNames[date.getDay()]}
                </div>
                <div className="text-lg font-bold">
                  {date.getDate()}
                </div>
                {hasReport && (
                  <div className="w-2 h-2 bg-green-500 rounded-full mx-auto mt-1"></div>
                )}
              </div>
            );
          })}
        </div>
        
        <div className="flex items-center justify-center space-x-4 text-xs text-gray-600 mt-4">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-green-50 border border-green-500 rounded"></div>
            <span>{t.dayWithReport}</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-blue-50 border border-blue-500 rounded"></div>
            <span>{t.todayReport}</span>
          </div>
        </div>
      </div>

      {/* Farm Name Card */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-800">{t.fromtitle}</h2>
        </div>
        
        {/* Farm Name */}
        <div>
          <label className="block text-base font-medium text-gray-700 mb-2">
            {t.farmName || 'ชื่อฟาร์ม'} <span className="text-red-500">*</span>
          </label>
          
          {isEditingFarmName ? (
            // Editing mode
            <div className="space-y-3">
              <input
                type="text"
                value={tempFarmName}
                onChange={(e) => setTempFarmName(e.target.value)}
                className="w-full p-4 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                placeholder={t.enterFarmName || 'กรอกชื่อฟาร์ม'}
                required
                autoFocus
              />
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={handleSaveFarmName}
                  disabled={!tempFarmName.trim()}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors text-sm"
                >
                  {t.saveFarmName || 'บันทึก'}
                </button>
                <button
                  type="button"
                  onClick={handleCancelEditFarmName}
                  className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors text-sm"
                >
                  {t.cancelEdit || 'ยกเลิก'}
                </button>
              </div>
            </div>
          ) : (
            // Display mode
            <div className="flex items-center space-x-3">
              <div className="flex-1 p-4 text-lg border border-gray-300 rounded-lg bg-gray-50 text-gray-900 relative">
                {isFetchingFarmName ? (
                  <div className="flex items-center space-x-2 text-gray-500">
                    <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <span>{t.loadingFarmName || 'กำลังโหลดชื่อฟาร์ม...'}</span>
                  </div>
                ) : (
                  formData.name || (t.enterFarmName || 'กรอกชื่อฟาร์ม')
                )}
              </div>
              <button
                type="button"
                onClick={handleEditFarmName}
                disabled={isFetchingFarmName}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors text-sm whitespace-nowrap"
              >
                {t.editFarmName || 'แก้ไขชื่อฟาร์ม'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Egg Information Card */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-semibold text-gray-700 mb-2">{t.eggInfoTitle || 'Egg Information'}</h3>
        <p className="text-sm text-gray-600 mb-4">{t.eggCollectionTitle || 'Number of Eggs Collected by Size'}</p>
        <div className="grid grid-cols-2 gap-4">
          {(['sizeS', 'sizeM', 'sizeL', 'damaged'] as const).map((size) => (
            <div key={size}>
              <label htmlFor={size} className="block text-base font-medium text-gray-600 mb-1">
                {size === 'damaged' ? (t.damagedEggs || 'Damaged Eggs') : (t.sizeEggs?.replace('{size}', size.replace('size', '')) || `Size ${size.replace('size', '')} Eggs`)}
              </label>
              <input
                type="number"
                id={size}
                min="0"
                value={formData.eggVolumes[size]}
                onChange={(e) => handleEggVolumeChange(size, e.target.value === '' ? '' : parseInt(e.target.value))}
                className="w-full p-3 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Chicken Information Card */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-semibold text-gray-700 mb-4">{t.chickenInfoTitle || 'Chicken Information'}</h3>

        {/* Feed Volume */}
        <div className="mb-4">
          <label htmlFor="feedVolume" className="block text-base font-medium text-gray-700 mb-2">
            {t.feedVolumeKg || 'Feed Volume (kg)'}
          </label>
          <input
            type="number"
            id="feedVolume"
            min="0"
            step="0.1"
            value={formData.feedVolumeKg}
            onChange={(e) => setFormData(prev => ({ ...prev, feedVolumeKg: e.target.value === '' ? '' : parseFloat(e.target.value) }))}
            className="w-full p-4 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
          />
        </div>

        {/* Dead Chicken Volume */}
        <div className="mb-4">
          <label htmlFor="deadChicken" className="block text-base font-medium text-gray-700 mb-2">
            {t.deadChickenCount}
          </label>
          <input
            type="number"
            id="deadChicken"
            min="0"
            value={formData.deadChickenVolume}
            onChange={(e) => setFormData(prev => ({ ...prev, deadChickenVolume: e.target.value === '' ? '' : parseInt(e.target.value) }))}
            className="w-full p-4 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
          />
        </div>

        {/* Sick Chicken Count */}
        <div className="mb-4">
          <label htmlFor="sickChicken" className="block text-base font-medium text-gray-700 mb-2">
            {t.sickChickenCount}
          </label>
          <input
            type="number"
            id="sickChicken"
            min="0"
            value={formData.sickChickenCount}
            onChange={(e) => setFormData(prev => ({ ...prev, sickChickenCount: e.target.value === '' ? '' : parseInt(e.target.value) }))}
            className="w-full p-4 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
            placeholder=""
          />
        </div>

        {/* Sick Chicken Cause */}
        <div>
          <label className="block text-lg font-semibold text-gray-700 mb-3">
            {t.sickChickenCauses || 'Cause of Sick Chickens'}
          </label>
          <div className="space-y-3">
            {[
              { key: 'respiratory', label: t.sickChickenCauseOptions?.respiratory || 'Respiratory system' },
              { key: 'digestive', label: t.sickChickenCauseOptions?.digestive || 'Digestive system' },
              { key: 'behavioral', label: t.sickChickenCauseOptions?.behavioral || 'Behavioral issues' },
              { key: 'neurological', label: t.sickChickenCauseOptions?.neurological || 'Neurological issues' },
              { key: 'unknown', label: t.sickChickenCauseOptions?.unknown || 'Unknown cause' },
            ].map((option) => (
              <label key={option.key} className="flex items-start cursor-pointer">
                
                <input
                  type="checkbox"
                  checked={formData.sickChickenCauses.includes(option.label)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setFormData(prev => ({
                        ...prev,
                        sickChickenCauses: [...prev.sickChickenCauses, option.label]
                      }));
                    } else {
                      setFormData(prev => ({
                        ...prev,
                        sickChickenCauses: prev.sickChickenCauses.filter(c => c !== option.label)
                      }));
                    }
                  }}
                  className="mt-1 h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="ml-3 text-base text-gray-700">{option.label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Submit Button Card */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="relative">
          <button
            type="submit"
            disabled={isSubmitting || isSuccess || !formData.name.trim()}
            className={`w-full py-4 px-4 rounded-lg font-medium text-xl transition-all duration-300 ${
              isSuccess
                ? 'bg-green-500 text-white cursor-not-allowed transform scale-[1.02] shadow-lg'
                : isSubmitting 
                ? 'bg-blue-500 text-white cursor-not-allowed transform scale-[0.98]' 
                : !formData.name.trim()
                ? 'bg-gray-400 text-white cursor-not-allowed'
                : 'bg-green-600 text-white hover:bg-green-700 hover:shadow-lg active:transform active:scale-[0.98]'
            }`}
          >
            {isSuccess ? (
              <div className="flex items-center justify-center space-x-3">
                <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center animate-bounce">
                  <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="animate-pulse">{t.success}!</span>
              </div>
            ) : isSubmitting ? (
              <div className="flex items-center justify-center space-x-3">
                <div className="relative">
                  <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                  <div className="absolute inset-0 w-6 h-6 border-3 border-transparent border-t-white rounded-full animate-pulse"></div>
                </div>
                <span className="animate-pulse">{t.submitting}</span>
                <div className="flex space-x-1">
                  <div className="w-1 h-1 bg-white rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
                  <div className="w-1 h-1 bg-white rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                  <div className="w-1 h-1 bg-white rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center space-x-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
                <span>{t.submitReport}</span>
              </div>
            )}
          </button>
          
          {/* Loading progress bar */}
          {isSubmitting && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-200 rounded-b-lg overflow-hidden">
              <div className="h-full bg-white animate-pulse"></div>
            </div>
          )}
        </div>
      </div>
    </form>
  );
};