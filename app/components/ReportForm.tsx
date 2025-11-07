'use client';

import React, { useState, useEffect } from 'react';
import type { ChickenReport, EggVolume } from '../types/report';
import { useTranslation, type Language } from '../i18n/translations';

interface ReportFormProps {
  onSubmit: (report: ChickenReport) => Promise<void>;
  isSubmitting: boolean;
  userName?: string;
  farmName?: string;
  language: Language;
  onReset?: () => void;
}

export const ReportForm: React.FC<ReportFormProps> = ({ onSubmit, isSubmitting, userName = '', farmName = '', language, onReset }) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const t = useTranslation(language) as any; // Type assertion with safe fallbacks to handle runtime issues
  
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

  // Save farm name to localStorage when it changes
  useEffect(() => {
    if (typeof window !== 'undefined' && formData.name) {
      localStorage.setItem('farmName', formData.name);
    }
  }, [formData.name]);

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
              <div className="flex-1 p-4 text-lg border border-gray-300 rounded-lg bg-gray-50 text-gray-900">
                {formData.name || (t.enterFarmName || 'กรอกชื่อฟาร์ม')}
              </div>
              <button
                type="button"
                onClick={handleEditFarmName}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm whitespace-nowrap"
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
        <button
          type="submit"
          disabled={isSubmitting || !formData.name.trim()}
          className="w-full bg-green-600 text-white py-4 px-4 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium text-xl"
        >
          {isSubmitting ? (
            <div className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {t.submitting}
            </div>
          ) : (
            t.submitReport
          )}
        </button>
      </div>
    </form>
  );
};