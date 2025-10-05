'use client';

import React, { useState } from 'react';
import type { ChickenReport, EggVolume } from '../types/report';
import { reportService } from '../services/reportService';

interface ReportFormProps {
  onSubmit: (report: ChickenReport) => Promise<void>;
  isSubmitting: boolean;
  userName?: string;
}

export const ReportForm: React.FC<ReportFormProps> = ({ onSubmit, isSubmitting, userName = '' }) => {
  const [formData, setFormData] = useState({
    name: userName,
    eggVolumes: {
      size0: 0,
      size1: 0,
      size2: 0,
      size3: 0,
      size4: 0,
      size5: 0,
    } as EggVolume,
    feedVolumeKg: 0,
    deadChickenVolume: 0,
    currentChickenCount: 0,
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
    
    const report: ChickenReport = {
      name: formData.name,
      timestamp: new Date().toISOString(),
      eggVolumes: formData.eggVolumes,
      feedVolumeKg: formData.feedVolumeKg,
      deadChickenVolume: formData.deadChickenVolume,
      currentChickenCount: formData.currentChickenCount,
    };

    await onSubmit(report);
  };

  const resetForm = () => {
    setFormData({
      name: userName,
      eggVolumes: {
        size0: 0,
        size1: 0,
        size2: 0,
        size3: 0,
        size4: 0,
        size5: 0,
      },
      feedVolumeKg: 0,
      deadChickenVolume: 0,
      currentChickenCount: 0,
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
        <h2 className="text-xl font-bold text-gray-800">Daily Chicken Farm Report</h2>
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={testConnection}
            disabled={testingConnection}
            className="text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded-lg hover:bg-blue-200 disabled:opacity-50 transition-colors"
          >
            {testingConnection ? 'Testing...' : 'Test GET'}
          </button>
          <button
            type="button"
            onClick={testPostRequest}
            disabled={testingConnection}
            className="text-sm bg-green-100 text-green-700 px-3 py-1 rounded-lg hover:bg-green-200 disabled:opacity-50 transition-colors"
          >
            {testingConnection ? 'Testing...' : 'Test POST'}
          </button>
          <button
            type="button"
            onClick={resetForm}
            className="text-sm text-gray-500 hover:text-gray-700 underline"
          >
            Reset Form
          </button>
        </div>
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
      
      {/* Configuration Info */}
      <div className="mb-4 p-3 bg-gray-50 rounded-lg text-sm">
        <p className="text-gray-600">
          <span className="font-medium">Apps Script URL:</span> {reportService.getConfiguredUrl() || 'Not configured'}
        </p>
        <p className="text-gray-600 mt-1">
          <span className="font-medium">Status:</span> {reportService.isConfigured() ? '✅ Configured' : '❌ Not configured'}
        </p>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Reporter Name */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
            Reporter Name
          </label>
          <input
            type="text"
            id="name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter your name"
            required
          />
        </div>

        {/* Egg Volumes by Size */}
        <div>
          <h3 className="text-lg font-semibold text-gray-700 mb-3">Egg Collection (by size)</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {(['size0', 'size1', 'size2', 'size3', 'size4', 'size5'] as const).map((size) => (
              <div key={size}>
                <label htmlFor={size} className="block text-sm font-medium text-gray-600 mb-1">
                  Size {size.replace('size', '')} Eggs
                </label>
                <input
                  type="number"
                  id={size}
                  min="0"
                  value={formData.eggVolumes[size]}
                  onChange={(e) => handleEggVolumeChange(size, parseInt(e.target.value) || 0)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Feed Volume */}
        <div>
          <label htmlFor="feedVolume" className="block text-sm font-medium text-gray-700 mb-2">
            Feed Volume (kg)
          </label>
          <input
            type="number"
            id="feedVolume"
            min="0"
            step="0.1"
            value={formData.feedVolumeKg}
            onChange={(e) => setFormData(prev => ({ ...prev, feedVolumeKg: parseFloat(e.target.value) || 0 }))}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="0.0"
            required
          />
        </div>

        {/* Dead Chicken Volume */}
        <div>
          <label htmlFor="deadChicken" className="block text-sm font-medium text-gray-700 mb-2">
            Dead Chicken Count
          </label>
          <input
            type="number"
            id="deadChicken"
            min="0"
            value={formData.deadChickenVolume}
            onChange={(e) => setFormData(prev => ({ ...prev, deadChickenVolume: parseInt(e.target.value) || 0 }))}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="0"
            required
          />
        </div>

        {/* Current Chicken Count */}
        <div>
          <label htmlFor="currentChickens" className="block text-sm font-medium text-gray-700 mb-2">
            Current Chicken Count
          </label>
          <input
            type="number"
            id="currentChickens"
            min="0"
            value={formData.currentChickenCount}
            onChange={(e) => setFormData(prev => ({ ...prev, currentChickenCount: parseInt(e.target.value) || 0 }))}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="0"
            required
          />
        </div>

        {/* Summary */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Report Summary</h4>
          <div className="text-sm text-gray-600 space-y-1">
            <p>Total Eggs: {Object.values(formData.eggVolumes).reduce((sum, count) => sum + count, 0)}</p>
            <p>Feed Used: {formData.feedVolumeKg} kg</p>
            <p>Deaths: {formData.deadChickenVolume}</p>
            <p>Living Chickens: {formData.currentChickenCount}</p>
          </div>
        </div>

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
              Submitting Report...
            </div>
          ) : (
            'Submit Daily Report'
          )}
        </button>
      </form>
    </div>
  );
};