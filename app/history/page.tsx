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

  const t = useTranslation(language);

  const loadHistory = useCallback(async () => {
    if (!profile?.userId) {
      console.log('No user ID available for loading history');
      return;
    }
    
    setLoading(true);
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
      } else {
        console.error('Failed to load history:', result.message);
        setError(result.message || 'Failed to load history');
        setReports([]);
        setConsecutiveDays(0);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      console.error('Failed to load history:', error);
      setError(errorMessage);
      setReports([]);
      setConsecutiveDays(0);
    } finally {
      setLoading(false);
    }
  }, [profile?.userId]);

  const loadFarmName = useCallback(async () => {
    if (!profile?.userId) return;
    
    try {
      const result = await reportService.getFarmName(profile.userId);
      if (result.success && result.farmName) {
        setFarmName(result.farmName);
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
              {language === 'th' ? 'กรุณาเข้าสู่ระบบ' : 'Please Login'}
            </h2>
            <p className="text-gray-600 mb-4">
              {language === 'th' ? 'คุณต้องเข้าสู่ระบบเพื่อดูประวัติการส่งรายงาน' : 'You need to login to view your report history'}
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
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M9 11H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm2-7h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z"/>
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-gray-800">
                {language === 'th' ? '📊 ประวัติการส่งรายงาน' : '📊 Report History'}
              </h1>
            </div>
            <Link
              href="/"
              className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors text-sm"
            >
              {language === 'th' ? 'กลับหน้าหลัก' : 'Back to Home'}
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
                {language === 'th' ? 'ยินดีต้อนรับกลับมา!' : 'Welcome back!'}
              </p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold">{consecutiveDays}</div>
              <div className="text-green-100">
                {language === 'th' ? 'วันติดต่อกัน' : 'Consecutive Days'}
              </div>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">{language === 'th' ? 'จำนวนรายงานทั้งหมด' : 'Total Reports'}</p>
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
                <p className="text-gray-600 text-sm">{language === 'th' ? 'รายงานเดือนนี้' : 'This Month'}</p>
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
                <p className="text-gray-600 text-sm">{language === 'th' ? 'รายงานล่าสุด' : 'Latest Report'}</p>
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
            <h2 className="text-xl font-bold text-gray-800">
              {language === 'th' ? 'ประวัติการส่งรายงาน' : 'Report History'}
            </h2>
            <div className="flex space-x-2">
              <button
                onClick={loadHistory}
                disabled={loading}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors text-sm"
              >
                {loading 
                  ? (language === 'th' ? 'กำลังโหลด...' : 'Loading...') 
                  : (language === 'th' ? '🔄 รีเฟรช' : '🔄 Refresh')}
              </button>
              <button
                onClick={() => {
                  console.log('Manual debug - User ID:', profile?.userId);
                  console.log('Profile:', profile);
                  console.log('Reports:', reports);
                }}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                {language === 'th' ? '🔍 ดีบัก' : '🔍 Debug'}
              </button>
              <button
                onClick={async () => {
                  console.log('Testing Google Apps Script connection...');
                  try {
                    const result = await reportService.testConnection();
                    console.log('Connection test result:', result);
                    alert(`Connection Test Result:\nSuccess: ${result.success}\nMessage: ${result.message}`);
                  } catch (error) {
                    console.error('Connection test failed:', error);
                    alert(`Connection test failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
                  }
                }}
                className="bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition-colors text-sm"
              >
                {language === 'th' ? '🧪 ทดสอบ' : '🧪 Test'}
              </button>
            </div>
          </div>

          {error ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-red-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-red-600 mb-4">{language === 'th' ? 'เกิดข้อผิดพลาด:' : 'Error:'} {error}</p>
              <button
                onClick={loadHistory}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
              >
                {language === 'th' ? 'ลองอีกครั้ง' : 'Try Again'}
              </button>
            </div>
          ) : loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
              <p className="text-gray-600 mt-4">{language === 'th' ? 'กำลังโหลดประวัติ...' : 'Loading history...'}</p>
            </div>
          ) : reports.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-gray-600">{language === 'th' ? 'ยังไม่มีประวัติการส่งรายงาน' : 'No report history yet'}</p>
              <Link
                href="/"
                className="inline-block mt-4 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                {language === 'th' ? 'ส่งรายงานแรก' : 'Submit Your First Report'}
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
                      <div className="text-xs text-gray-500">{language === 'th' ? 'ไข่ทั้งหมด' : 'Total Eggs'}</div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    <div>
                      <span className="text-gray-600">{language === 'th' ? 'อาหาร:' : 'Feed:'}</span>
                      <span className="ml-1 font-medium text-gray-800">{report.feedVolumeKg} kg</span>
                    </div>
                    <div>
                      <span className="text-gray-600">{language === 'th' ? 'ไก่ตาย:' : 'Dead:'}</span>
                      <span className="ml-1 font-medium text-gray-800">{report.deadChickenVolume}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">{language === 'th' ? 'ไก่ป่วย:' : 'Sick:'}</span>
                      <span className="ml-1 font-medium text-gray-800">{report.sickChickenCount}</span>
                    </div>
                    {/* Show sick chicken causes if any */}
                    {report.sickChickenCauses && Array.isArray(report.sickChickenCauses) && report.sickChickenCauses.length > 0 && (
                      <div className="col-span-full">
                        <span className="text-gray-600">{language === 'th' ? 'สาเหตุไก่ป่วย:' : 'Sick causes:'}</span>
                        <div className="ml-1 text-sm text-gray-700">
                          {report.sickChickenCauses.join(', ')}
                        </div>
                      </div>
                    )}
                    <div>
                      <span className="text-gray-600">{language === 'th' ? 'ไก่ทั้งหมด:' : 'Total:'}</span>
                      <span className="ml-1 font-medium text-gray-800">{report.currentChickenCount}</span>
                    </div>
                  </div>

                  {/* Egg sizes breakdown */}
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-2 text-xs">
                      {Object.entries(report.eggVolumes).map(([size, count]) => (
                        <div key={size} className="text-center">
                          <div className="text-gray-600">{language === 'th' ? 'เบอร์' : 'Size'} {size.replace('size', '')}</div>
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
            {language === 'th' ? 'ระบบจัดการฟาร์มไก่' : 'Chicken Farm Management System'}
          </p>
        </div>
      </footer>
    </div>
  );
}
