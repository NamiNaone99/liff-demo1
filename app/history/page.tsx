'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useLiff } from '../hooks/useLiff';
import { reportService } from '../services/reportService';
import { useTranslation } from '../i18n/translations';
import type { ChickenReport } from '../types/report';

export default function HistoryPage() {
  const liffId = process.env.NEXT_PUBLIC_LIFF_ID || '2006542421-voR2aynL';
  const { isReady, isLoggedIn, profile, login } = useLiff(liffId);
  
  const [reports, setReports] = useState<ChickenReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [consecutiveDays, setConsecutiveDays] = useState(0);
  const [farmName, setFarmName] = useState<string>('');
  const [language] = useState<'th' | 'en'>('th');
  const [error, setError] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasCachedData, setHasCachedData] = useState(false);

  const t = useTranslation(language);

  // App version for cache invalidation - could be build timestamp or version
  const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION || '0.1.0';
  const VERSION_KEY = 'app_version';

  // Handler functions for button clicks
  const handleRefresh = () => loadHistory(true);
  const handleRetry = () => loadHistory(false);

  // Local storage keys
  const getStorageKey = (userId: string) => `history_${userId}`;
  const getFarmNameKey = (userId: string) => `farmName_${userId}`;

  // Check and clear cache if version changed
  const checkVersionAndClearCache = useCallback(() => {
    try {
      const storedVersion = localStorage.getItem(VERSION_KEY);
      if (storedVersion !== APP_VERSION) {
        console.log(`App version changed from ${storedVersion} to ${APP_VERSION}, clearing cache...`);
        // Clear all history and farm name data
        const keys = Object.keys(localStorage);
        keys.forEach(key => {
          if (key.startsWith('history_') || key.startsWith('farmName_')) {
            localStorage.removeItem(key);
            console.log(`Cleared cache key: ${key}`);
          }
        });
        localStorage.setItem(VERSION_KEY, APP_VERSION);
        return true; // Cache was cleared
      }
      console.log('App version unchanged, cache intact');
      return false; // Cache intact
    } catch (error) {
      console.error('Error checking version:', error);
      return false;
    }
  }, []);

  // Load data from localStorage
  const loadFromCache = useCallback((userId: string) => {
    try {
      // Check version first
      const cacheCleared = checkVersionAndClearCache();
      if (cacheCleared) {
        setHasCachedData(false);
        return false;
      }

      const cachedData = localStorage.getItem(getStorageKey(userId));
      const cachedFarmName = localStorage.getItem(getFarmNameKey(userId));
      
      if (cachedData) {
        const parsed = JSON.parse(cachedData);
        setReports(parsed.reports || []);
        setConsecutiveDays(parsed.consecutiveDays || 0);
        setHasCachedData(true);
        setLoading(false); // Don't show main loading if we have cached data
        console.log('Loaded from cache:', parsed.reports?.length, 'reports');
      }
      
      if (cachedFarmName) {
        setFarmName(cachedFarmName);
      }

      return !!cachedData; // Return true if we had cached data
    } catch (error) {
      console.error('Failed to load from cache:', error);
      setHasCachedData(false);
      return false;
    }
  }, [checkVersionAndClearCache]);

  // Save data to localStorage
  const saveToCache = useCallback((userId: string, reports: ChickenReport[], consecutiveDays: number, farmName: string) => {
    try {
      const dataToStore = {
        reports,
        consecutiveDays,
        timestamp: new Date().toISOString()
      };
      localStorage.setItem(getStorageKey(userId), JSON.stringify(dataToStore));
      
      if (farmName) {
        localStorage.setItem(getFarmNameKey(userId), farmName);
      }
    } catch (error) {
      console.error('Failed to save to cache:', error);
    }
  }, []);

  const loadHistory = useCallback(async (showRefreshAnimation = false) => {
    if (!profile?.userId) {
      console.log('No user ID available for loading history');
      return;
    }
    
    // Load from cache immediately if available and not forcing refresh
    if (!showRefreshAnimation) {
      const hadCachedData = loadFromCache(profile.userId);
      if (!hadCachedData) {
        setLoading(true); // Only show main loading if no cached data
      }
    }
    
    if (showRefreshAnimation) {
      setIsRefreshing(true);
    } else if (!hasCachedData) {
      setLoading(true); // Only show loading if no cached data
    }
    
    setError('');
    console.log('Loading history for user:', profile.userId);
    
    try {
      const result = await reportService.getReportHistory(profile.userId);
      console.log('History result:', result);
      
      if (result.success && result.reports) {
        setReports(result.reports as ChickenReport[]);
        setConsecutiveDays(result.consecutiveDays || 0);
        setError('');
        console.log('Loaded', result.reports.length, 'reports');
        
        // Save to cache
        saveToCache(profile.userId, result.reports as ChickenReport[], result.consecutiveDays || 0, farmName);
        setHasCachedData(true);
      } else {
        console.error('Failed to load history:', result.message);
        setError(result.message || 'Failed to load history');
        if (!hasCachedData) {
          setReports([]);
          setConsecutiveDays(0);
        }
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      console.error('Failed to load history:', error);
      setError(errorMessage);
      if (!hasCachedData) {
        setReports([]);
        setConsecutiveDays(0);
      }
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [profile?.userId, loadFromCache, saveToCache, farmName, hasCachedData]);

  const loadFarmName = useCallback(async () => {
    if (!profile?.userId) return;
    
    try {
      const result = await reportService.getFarmName(profile.userId);
      if (result.success && result.farmName) {
        setFarmName(result.farmName);
        localStorage.setItem(getFarmNameKey(profile.userId), result.farmName);
      }
    } catch (error) {
      console.error('Failed to load farm name:', error);
    }
  }, [profile?.userId]);

  useEffect(() => {
    if (isReady && isLoggedIn && profile?.userId) {
      loadHistory();
      loadFarmName();
    }
  }, [isReady, isLoggedIn, profile?.userId, loadHistory, loadFarmName]);

  if (!isReady) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-md p-6 max-w-md w-full">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full mx-auto mb-4 flex items-center justify-center animate-pulse">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">{t.loading}</h2>
            <p className="text-gray-600">{t.pleaseWait}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-md p-6 max-w-md w-full">
          <div className="text-center">
            <div className="w-16 h-16 bg-yellow-100 rounded-full mx-auto mb-4 flex items-center justify-center">
              <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              {t.pleaseLogin}
            </h2>
            <p className="text-gray-600 mb-4">
              {t.needLoginToViewHistory}
            </p>
            <button
              onClick={login}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
            >
              {t.login}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(language === 'th' ? 'th-TH' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTotalEggs = (eggVolumes: ChickenReport['eggVolumes']) => {
    return Object.values(eggVolumes).reduce((sum, val) => sum + val, 0);
  };

  return (
    <div className="min-h-screen bg-gray-100 relative">
      {/* Top Loading Bar */}
      {isRefreshing && (
        <div className="fixed top-0 left-0 right-0 z-50">
          <div className="h-1 bg-blue-200">
            <div className="h-full bg-gradient-to-r from-blue-500 to-green-500 animate-pulse">
              <div className="h-full bg-white opacity-30 animate-ping"></div>
            </div>
          </div>
          <div className="bg-blue-50 border-b border-blue-200 px-4 py-2">
            <div className="max-w-6xl mx-auto flex items-center justify-center space-x-2">
              <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-sm text-blue-700 font-medium animate-pulse">{t.refreshing}</span>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className={`bg-white shadow-sm border-b transition-all duration-300 ${isRefreshing ? 'mt-12' : ''}`}>
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M9 11H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm2-7h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z"/>
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-gray-800">
                📊 {t.reportHistory}
              </h1>
            </div>
            <Link
              href="/"
              className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors text-sm"
            >
              {t.backToHome}
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        {/* User Info Card */}
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg shadow-md p-6 mb-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">
                {farmName || profile?.displayName || 'Farmer'}
              </h2>
              <p className="text-green-100">
                {t.welcomeBack}
              </p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold">{consecutiveDays}</div>
              <div className="text-green-100">
                {t.consecutiveDays}
              </div>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">{t.totalReports}</p>
                <p className="text-3xl font-bold text-gray-800">{reports.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm2 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/>
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">{t.thisMonth}</p>
                <p className="text-3xl font-bold text-gray-800">
                  {reports.filter(r => {
                    const reportDate = new Date(r.timestamp);
                    const now = new Date();
                    return reportDate.getMonth() === now.getMonth() && reportDate.getFullYear() === now.getFullYear();
                  }).length}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M9 11H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm2-7h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z"/>
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">{t.latestReport}</p>
                <p className="text-lg font-bold text-gray-800">
                  {reports.length > 0 
                    ? new Date(reports[0].timestamp).toLocaleDateString(language === 'th' ? 'th-TH' : 'en-US', { month: 'short', day: 'numeric' })
                    : '-'}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Reports List */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <h2 className="text-xl font-bold text-gray-800">
                {t.reportHistory}
              </h2>
              {hasCachedData && !isRefreshing && (
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full flex items-center space-x-1 animate-fade-in">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                  <span>{t.cachedData}</span>
                </span>
              )}
              {isRefreshing && (
                <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full flex items-center space-x-1 animate-fade-in">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></div>
                  <span>{t.refreshing}</span>
                </span>
              )}
            </div>
            <button
              onClick={handleRefresh}
              disabled={loading || isRefreshing}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors text-sm flex items-center gap-2"
            >
              {isRefreshing && (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              )}
              {loading ? t.loading : isRefreshing ? t.loadingHistory : t.refresh}
            </button>
          </div>

          {error ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-red-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-red-600 mb-4">{t.error}: {error}</p>
              <button
                onClick={handleRetry}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
              >
                {t.tryAgain}
              </button>
            </div>
          ) : loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
              <p className="text-gray-600 mt-4">{t.loadingHistory}</p>
            </div>
          ) : reports.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-gray-600">{t.noReportHistory}</p>
              <Link
                href="/"
                className="inline-block mt-4 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                {t.submitFirstReport}
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {reports.map((report, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-lg text-gray-800">{report.name}</h3>
                      <p className="text-sm text-gray-500">{formatDate(report.timestamp)}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-green-600">{getTotalEggs(report.eggVolumes)}</div>
                      <div className="text-xs text-gray-500">{t.totalEggs}</div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    <div>
                      <span className="text-gray-600">{t.feed}:</span>
                      <span className="ml-1 font-medium text-gray-800">{report.feedVolumeKg} kg</span>
                    </div>
                    <div>
                      <span className="text-gray-600">{t.dead}:</span>
                      <span className="ml-1 font-medium text-gray-800">{report.deadChickenVolume}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">{t.sick}:</span>
                      <span className="ml-1 font-medium text-gray-800">{report.sickChickenCount}</span>
                    </div>
                    {/* Show sick chicken causes if any */}
                    {report.sickChickenCauses && Array.isArray(report.sickChickenCauses) && report.sickChickenCauses.length > 0 && (
                      <div className="col-span-full">
                        <span className="text-gray-600">{t.sickCauses}:</span>
                        <div className="ml-1 text-sm text-gray-700">
                          {report.sickChickenCauses.join(', ')}
                        </div>
                      </div>
                    )}
                    <div>
                      <span className="text-gray-600">{t.total}:</span>
                      <span className="ml-1 font-medium text-gray-800">{report.currentChickenCount}</span>
                    </div>
                  </div>

                  {/* Egg sizes breakdown */}
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-2 text-xs">
                      {Object.entries(report.eggVolumes).map(([size, count]) => (
                        <div key={size} className="text-center">
                          <div className="text-gray-600">{t.size} {size.replace('size', '')}</div>
                          <div className="font-bold text-gray-800">{count}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-8">
        <div className="max-w-6xl mx-auto px-4 py-4 text-center">
          <p className="text-gray-500 text-sm">
            {t.chickenFarmManagementSystem}
          </p>
        </div>
      </footer>
    </div>
  );
}
