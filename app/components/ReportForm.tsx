'use client';

import React, { useState } from 'react';
import type { ChickenReport, EggVolume } from '../types/report';
import { reportService } from '../services/reportService';
import { useTranslation, type Language } from '../i18n/translations';

interface ReportFormProps {
  onSubmit: (report: ChickenReport) => Promise<void>;
  isSubmitting: boolean;
  userName?: string;
  language: Language;
}

export const ReportForm: React.FC<ReportFormProps> = ({ onSubmit, isSubmitting, userName = '', language }) => {
  const t = useTranslation(language);
  
  const [formData, setFormData] = useState({
    name: userName,
    eggVolumes: {
      size0: '' as any,
      size1: '' as any,
      size2: '' as any,
      size3: '' as any,
      size4: '' as any,
      size5: '' as any,
    } as EggVolume,
    feedVolumeKg: '' as any,
    deadChickenVolume: '' as any,
    sickChickenCount: '' as any,
    sickChickenCause: '',
    currentChickenCount: '' as any,
  });

  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<string | null>(null);

  const handleEggVolumeChange = (size: keyof EggVolume, value: number) => {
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
    const toNumber = (val: any) => {
      if (val === '' || val === null || val === undefined) return 0;
      return Number(val);
    };
    
    const report: ChickenReport = {
      name: formData.name.trim(),
      timestamp: new Date().toISOString(),
      eggVolumes: {
        size0: toNumber(formData.eggVolumes.size0),
        size1: toNumber(formData.eggVolumes.size1),
        size2: toNumber(formData.eggVolumes.size2),
        size3: toNumber(formData.eggVolumes.size3),
        size4: toNumber(formData.eggVolumes.size4),
        size5: toNumber(formData.eggVolumes.size5),
      },
      feedVolumeKg: toNumber(formData.feedVolumeKg),
      deadChickenVolume: toNumber(formData.deadChickenVolume),
      currentChickenCount: toNumber(formData.currentChickenCount),
      sickChickenCount: toNumber(formData.sickChickenCount),
      sickChickenCause: formData.sickChickenCause.trim(),
    };

    console.log('Submitting report:', report);
    await onSubmit(report);
  };

  const resetForm = () => {
    setFormData({
      name: userName,
      eggVolumes: {
        size0: '' as any,
        size1: '' as any,
        size2: '' as any,
        size3: '' as any,
        size4: '' as any,
        size5: '' as any,
      },
      feedVolumeKg: '' as any,
      deadChickenVolume: '' as any,
      sickChickenCount: '' as any,
      sickChickenCause: '',
      currentChickenCount: '' as any,
    });
    setConnectionStatus(null);
  };

  const testConnection = async () => {
    setTestingConnection(true);
    setConnectionStatus(null);
    
    try {
      const result = await reportService.testConnection();
      if (result.success) {
        setConnectionStatus('✅ Connection successful! Google Apps Script is reachable.');
      } else {
        setConnectionStatus(`❌ Connection failed: ${result.message}`);
        console.error('Connection test details:', result.details);
      }
    } catch (error) {
      setConnectionStatus(`❌ Connection error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setTestingConnection(false);
    }
  };

  const testPostRequest = async () => {
    setTestingConnection(true);
    setConnectionStatus(null);
    
    try {
      // Create a minimal test report
      const testReport: ChickenReport = {
        name: 'Test User',
        timestamp: new Date().toISOString(),
        eggVolumes: {
          size0: 1,
          size1: 2,
          size2: 3,
          size3: 4,
          size4: 5,
          size5: 6,
        },
        feedVolumeKg: 10.5,
        deadChickenVolume: 0,
        currentChickenCount: 100,
        sickChickenCount: 0,
        sickChickenCause: '',
      };

      console.log('Testing POST request with data:', testReport);
      const result = await reportService.submitReport(testReport);
      
      if (result.success) {
        setConnectionStatus('✅ POST test successful! Report was saved to Google Sheets.');
      } else {
        setConnectionStatus(`❌ POST test failed: ${result.message}`);
      }
    } catch (error) {
      setConnectionStatus(`❌ POST test error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setTestingConnection(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800">{t.fromtitle}</h2>
      </div>
      
      {/* Connection Status */}
      {connectionStatus && (
        <div className={`mb-4 p-3 rounded-lg text-sm ${
          connectionStatus.includes('✅') 
            ? 'bg-green-50 text-green-800 border border-green-200' 
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {connectionStatus}
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Reporter Name */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
            {t.reporterName} <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
            placeholder={t.enterYourName}
            required
          />
        </div>

        {/* Egg Volumes by Size */}
        <div>
          <h3 className="text-lg font-semibold text-gray-700 mb-3">{t.eggCollection}</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {(['size0', 'size1', 'size2', 'size3', 'size4', 'size5'] as const).map((size) => (
              <div key={size}>
                <label htmlFor={size} className="block text-sm font-medium text-gray-600 mb-1">
                  {t.sizeEggs.replace('{size}', size.replace('size', ''))}
                </label>
                <input
                  type="number"
                  id={size}
                  value={formData.eggVolumes[size]}
                  onChange={(e) => handleEggVolumeChange(size, e.target.value === '' ? '' as any : parseInt(e.target.value))}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Feed Volume */}
        <div>
          <label htmlFor="feedVolume" className="block text-sm font-medium text-gray-700 mb-2">
            {t.feedVolumeKg}
          </label>
          <input
            type="number"
            id="feedVolume"
            value={formData.feedVolumeKg}
            onChange={(e) => setFormData(prev => ({ ...prev, feedVolumeKg: e.target.value === '' ? '' as any : parseFloat(e.target.value) }))}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
          />
        </div>

        {/* Dead Chicken Volume */}
        <div>
          <label htmlFor="deadChicken" className="block text-sm font-medium text-gray-700 mb-2">
            {t.deadChickenCount}
          </label>
          <input
            type="number"
            id="deadChicken"
            value={formData.deadChickenVolume}
            onChange={(e) => setFormData(prev => ({ ...prev, deadChickenVolume: e.target.value === '' ? '' as any : parseInt(e.target.value) }))}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
          />
        </div>

        {/* Sick Chicken Count */}
        <div>
          <label htmlFor="sickChicken" className="block text-sm font-medium text-gray-700 mb-2">
            {t.sickChickenCount}
          </label>
          <input
            type="number"
            id="sickChicken"
            value={formData.sickChickenCount}
            onChange={(e) => setFormData(prev => ({ ...prev, sickChickenCount: e.target.value === '' ? '' as any : parseInt(e.target.value) }))}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
            placeholder=""
          />
        </div>

        {/* Sick Chicken Cause */}
        <div>
          <label htmlFor="sickChickenCause" className="block text-sm font-medium text-gray-700 mb-2">
            {t.sickChickenCause}
          </label>
          <input
            type="text"
            id="sickChickenCause"
            value={formData.sickChickenCause}
            onChange={(e) => setFormData(prev => ({ ...prev, sickChickenCause: e.target.value }))}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
            placeholder=""
          />
        </div>

        {/* Current Chicken Count
        <div>
          <label htmlFor="currentChickens" className="block text-sm font-medium text-gray-700 mb-2">
            {t.currentChickenPopulation}
          </label>
          <input
            type="number"
            id="currentChickens"
            min="0"
            value={formData.currentChickenCount}
            onChange={(e) => setFormData(prev => ({ ...prev, currentChickenCount: parseInt(e.target.value) || 0 }))}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
            placeholder="0"
            required
          />
        </div> */}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting || !formData.name.trim()}
          className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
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
      </form>
    </div>
  );
};