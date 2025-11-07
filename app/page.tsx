'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useLiff } from './hooks/useLiff';
import { UserProfile } from './components/UserProfile';
import { LiffInfo } from './components/LiffInfo';
import { ReportForm } from './components/ReportForm';
import { reportService } from './services/reportService';
import type { ChickenReport } from './types/report';
import { useTranslation, type Language } from './i18n/translations';

export default function Home() {
  const liffId = process.env.NEXT_PUBLIC_LIFF_ID || '2006542421-voR2aynL';
  const {
    isReady,
    isLoggedIn,
    profile,
    context,
    data,
    error,
    loading,
    login,
    logout,
    sendMessage,
    openWindow,
    closeWindow,
  } = useLiff(liffId);

  const [messageText, setMessageText] = useState('Hello from LIFF app!');
  const [sendingMessage, setSendingMessage] = useState(false);
  const [submittingReport, setSubmittingReport] = useState(false);
  const [reportSubmitSuccess, setReportSubmitSuccess] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [isDevMode, setIsDevMode] = useState(false);
  const [language, setLanguage] = useState<Language>('th');
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [consecutiveDays, setConsecutiveDays] = useState(1);
  const [farmName, setFarmName] = useState<string>('');
  const [formKey, setFormKey] = useState(0); // Key to force form reset
  const [recentReports, setRecentReports] = useState<ChickenReport[]>([]);
  
  const t = useTranslation(language);

  // Comprehensive cache management
  const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION || '0.1.0';
  const VERSION_KEY = 'app_version';
  const CONSECUTIVE_DAYS_KEY = 'consecutive_days';
  const LANGUAGE_KEY = 'user_language';

  // Cache utility functions
  const getCacheKey = (userId: string, dataType: string) => `${dataType}_${userId}`;
  
  const checkVersionAndClearCache = useCallback(() => {
    try {
      const storedVersion = localStorage.getItem(VERSION_KEY);
      if (storedVersion !== APP_VERSION) {
        console.log(`App version changed from ${storedVersion} to ${APP_VERSION}, clearing all cache...`);
        const keys = Object.keys(localStorage);
        keys.forEach(key => {
          if (key.startsWith('history_') || 
              key.startsWith('farmName_') || 
              key.startsWith('recentReports_') ||
              key.startsWith('consecutive_days') ||
              key.startsWith('user_language')) {
            localStorage.removeItem(key);
          }
        });
        localStorage.setItem(VERSION_KEY, APP_VERSION);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error checking version:', error);
      return false;
    }
  }, [APP_VERSION]);

  // Load all cached data immediately
  const loadAllCachedData = useCallback((userId: string) => {
    try {
      // Check version first
      const cacheCleared = checkVersionAndClearCache();
      if (cacheCleared) {
        return false;
      }

      let hasAnyCache = false;

      // Load farm name from cache
      const cachedFarmName = localStorage.getItem(getCacheKey(userId, 'farmName'));
      if (cachedFarmName) {
        setFarmName(cachedFarmName);
        hasAnyCache = true;
        console.log('Loaded farm name from cache:', cachedFarmName);
      }

      // Load recent reports from cache
      const cachedRecentReports = localStorage.getItem(getCacheKey(userId, 'recentReports'));
      if (cachedRecentReports) {
        const parsedReports = JSON.parse(cachedRecentReports);
        setRecentReports(parsedReports);
        hasAnyCache = true;
        console.log('Loaded recent reports from cache:', parsedReports.length, 'reports');
      }

      // Load consecutive days from cache
      const cachedConsecutiveDays = localStorage.getItem(CONSECUTIVE_DAYS_KEY);
      if (cachedConsecutiveDays) {
        setConsecutiveDays(parseInt(cachedConsecutiveDays, 10));
        hasAnyCache = true;
        console.log('Loaded consecutive days from cache:', cachedConsecutiveDays);
      }

      // Load language preference from cache
      const cachedLanguage = localStorage.getItem(LANGUAGE_KEY) as Language;
      if (cachedLanguage && (cachedLanguage === 'th' || cachedLanguage === 'en')) {
        setLanguage(cachedLanguage);
        hasAnyCache = true;
        console.log('Loaded language from cache:', cachedLanguage);
      }

      return hasAnyCache;
    } catch (error) {
      console.error('Failed to load cached data:', error);
      return false;
    }
  }, [checkVersionAndClearCache]);

  // Save data to cache
  const saveToCacheAsync = useCallback((userId: string, dataType: string, data: string | number | ChickenReport[]) => {
    try {
      if (dataType === 'language') {
        localStorage.setItem(LANGUAGE_KEY, data as string);
      } else if (dataType === 'consecutiveDays') {
        localStorage.setItem(CONSECUTIVE_DAYS_KEY, data.toString());
      } else {
        localStorage.setItem(getCacheKey(userId, dataType), typeof data === 'string' ? data : JSON.stringify(data));
      }
      console.log(`Cached ${dataType}:`, data);
    } catch (error) {
      console.error(`Failed to cache ${dataType}:`, error);
    }
  }, []);

  const loadFarmName = useCallback(async () => {
    if (!profile?.userId) return;
    
    try {
      const result = await reportService.getFarmName(profile.userId);
      if (result.success && result.farmName) {
        setFarmName(result.farmName);
        // Cache the farm name
        saveToCacheAsync(profile.userId, 'farmName', result.farmName);
      }
    } catch (error) {
      console.error('Failed to load farm name:', error);
    }
  }, [profile?.userId, saveToCacheAsync]);

  const loadRecentReports = useCallback(async () => {
    if (!profile?.userId) return;
    
    try {
      const result = await reportService.getReportHistory(profile.userId);
      if (result.success && result.reports) {
        // Get last 7 days of reports
        const last7Days = result.reports.slice(0, 7) as ChickenReport[];
        setRecentReports(last7Days);
        // Cache the recent reports
        saveToCacheAsync(profile.userId, 'recentReports', last7Days);
      }
    } catch (error) {
      console.error('Failed to load recent reports:', error);
    }
  }, [profile?.userId, saveToCacheAsync]);

  // Load farm name and recent reports when user logs in
  useEffect(() => {
    if (isLoggedIn && profile?.userId) {
      // First load from cache immediately (this sets state directly)
      const hasCache = loadAllCachedData(profile.userId);
      
      // Then fetch fresh data in background
      loadFarmName();
      loadRecentReports();
      
      if (hasCache) {
        console.log('Loaded data from cache, fetching fresh data in background');
      }
    }
  }, [isLoggedIn, profile?.userId, loadFarmName, loadRecentReports, loadAllCachedData]);

  // Save language preference when it changes
  useEffect(() => {
    if (profile?.userId) {
      saveToCacheAsync(profile.userId, 'language', language);
    }
  }, [language, profile?.userId, saveToCacheAsync]);

  const handleSendMessage = async () => {
    try {
      setSendingMessage(true);
      await sendMessage(messageText);
      alert('Message sent successfully!');
    } catch (err) {
      alert(`Failed to send message: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setSendingMessage(false);
    }
  };

  const handleOpenLineApp = () => {
    openWindow('https://line.me/', true);
  };

  const handleReportSubmit = async (report: ChickenReport) => {
    try {
      setSubmittingReport(true);
      setReportSubmitSuccess(false);
      const result = await reportService.submitReport(report, profile?.userId);
      
      if (result.success) {
        // Show success state briefly before popup
        setSubmittingReport(false);
        setReportSubmitSuccess(true);
        
        // Reload recent reports to update the calendar
        loadRecentReports();
        
        // Wait a moment to show success animation
        setTimeout(() => {
          // Set consecutive days from the response
          const newConsecutiveDays = result.consecutiveDays || 1;
          setConsecutiveDays(newConsecutiveDays);
          // Cache the consecutive days
          if (profile?.userId) {
            saveToCacheAsync(profile.userId, 'consecutiveDays', newConsecutiveDays);
          }
          setShowSuccessPopup(true);
          setReportSubmitSuccess(false);
        }, 1000);
        
        // Optionally send notification via LINE if in client
        if (data?.isInClient && isLoggedIn) {
          try {
            await sendMessage(`Daily farm report submitted: ${report.name} at ${new Date(report.timestamp).toLocaleString()}`);
          } catch (lineErr) {
            console.warn('Could not send LINE notification:', lineErr);
          }
        }
      } else {
        setSubmittingReport(false);
        alert(`Failed to submit report: ${result.message}`);
      }
    } catch (err) {
      setSubmittingReport(false);
      alert(`Error submitting report: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-md p-6 max-w-md w-full">
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full mx-auto mb-4 flex items-center justify-center">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">{t.liffError}</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              {t.retry}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Success Popup Modal with Backdrop Blur */}
      {showSuccessPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Blurred Backdrop - Click to close */}
          <div 
            className="absolute inset-0 backdrop-blur-md bg-white/30"
            onClick={() => setShowSuccessPopup(false)}
          ></div>
          
          {/* Confetti Animation */}
          <div className="confetti-container">
            {[...Array(50)].map((_, i) => (
              <div
                key={i}
                className="confetti"
                style={{
                  left: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 3}s`,
                  backgroundColor: ['#FFC700', '#FF0080', '#7928CA', '#FF4D4D', '#00DFD8', '#10B981'][Math.floor(Math.random() * 6)],
                }}
              />
            ))}
          </div>
          
          {/* Modal Content */}
          <div className="bg-white rounded-2xl shadow-2xl p-10 max-w-lg w-full animate-scale-bounce relative z-10">
            <div className="text-center">
              {/* Success Icon with pulse animation */}
              <div className="w-32 h-32 bg-gradient-to-br from-green-400 to-green-600 rounded-full mx-auto mb-6 flex items-center justify-center animate-pulse-scale shadow-lg">
                <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              
              {/* Success Message */}
              <h2 className="text-6xl font-bold text-gray-800 mb-6 animate-slide-up">
                {t.successTitle}
              </h2>
              
              {/* Consecutive Days Message */}
              <p className="text-4xl font-bold text-green-600 mb-8 animate-slide-up-delay leading-relaxed">
                {t.consecutiveDaysMessage.replace('{days}', consecutiveDays.toString())}
              </p>
              
              {/* Action Buttons */}
              <div className="flex flex-col space-y-4">
                <button
                  onClick={() => {
                    setShowSuccessPopup(false);
                    window.location.reload();
                  }}
                  className="bg-gradient-to-r from-green-500 to-green-600 text-white px-8 py-4 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 font-bold text-lg shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  {t.submitAnotherReport}
                </button>
                <button
                  onClick={() => {
                    setShowSuccessPopup(false);
                    // Reset form by incrementing key to force re-render
                    setFormKey(prev => prev + 1);
                  }}
                  className="bg-gray-100 text-gray-700 px-8 py-4 rounded-xl hover:bg-gray-200 transition-all duration-300 font-bold text-lg transform hover:scale-105"
                >
                  {t.close}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {/* Logo - Hide when in LINE client */}
              {!data?.isInClient && (
                <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63h2.386c.349 0 .63.285.63.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63.349 0 .631.285.631.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.627.63H5.547v1.125h1.359c.346 0 .627.285.627.63 0 .344-.281.629-.627.629H5.547v1.125h1.756c.345 0 .627.285.627.629 0 .344-.282.629-.627.629z"/>
                  </svg>
                </div>
              )}
              <h1 className="text-2xl font-bold text-gray-800">{t.appTitle}</h1>
            </div>
            <div className="flex items-center space-x-2">
              {/* Language Toggle */}
              <button
                onClick={() => setLanguage(language === 'en' ? 'th' : 'en')}
                className="px-3 py-1 rounded-lg text-sm font-medium bg-blue-100 text-blue-700 hover:bg-blue-200 transition-colors"
              >
                {language === 'en' ? 'TH' : 'EN'}
              </button>
              
              {/* History Link */}
              {isLoggedIn && (
                <a
                  href="/history"
                  className="px-3 py-2 rounded-lg text-sm font-medium bg-purple-100 text-purple-700 hover:bg-purple-200 transition-colors"
                >
                  📊 {t.reportHistory}
                </a>
              )}

              {/* Dev Mode Toggle */}

              {/* Login/Logout Buttons - Hide when in LINE client */}
              {!data?.isInClient && (
                <>
                  {isLoggedIn ? (
                    <button
                      onClick={logout}
                      className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm"
                    >
                      {t.logout}
                    </button>
                  ) : (
                    <button
                      onClick={login}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm"
                    >
                      {t.login}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* Visitor Mode - Report Only */}
        {!isDevMode && (
          <>
            {/* Login Required Message */}
            {!isLoggedIn ? (
              <div className="bg-white rounded-lg shadow-md p-8 mb-6 text-center">
                <div className="w-24 h-24 bg-green-100 rounded-full mx-auto mb-6 flex items-center justify-center">
                  <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <h2 className="text-3xl font-bold text-gray-800 mb-4">
                  {t.pleaseLogin}
                </h2>
                <p className="text-xl text-gray-600 mb-6">
                  {language === 'th' 
                    ? 'คุณต้องเข้าสู่ระบบผ่าน LINE เพื่อใช้งานแบบฟอร์มรายงานฟาร์มไก่' 
                    : 'You need to login with LINE to access the chicken farm report form'}
                </p>
                {/* Login Button - Hide when in LINE client */}
                {!data?.isInClient && (
                  <button
                    onClick={login}
                    className="bg-green-600 text-white px-8 py-4 rounded-lg hover:bg-green-700 transition-colors text-xl font-semibold inline-flex items-center space-x-2"
                  >
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63h2.386c.349 0 .63.285.63.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63.349 0 .631.285.631.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.627.63H5.547v1.125h1.359c.346 0 .627.285.627.63 0 .344-.281.629-.627.629H5.547v1.125h1.756c.345 0 .627.285.627.629 0 .344-.282.629-.627.629z"/>
                    </svg>
                    <span>{t.login}</span>
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Welcome Message for Logged In Users */}
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                  <h2 className="text-xl font-bold text-gray-800 mb-2">{t.dailyFarmReport}</h2>
                  <p className="text-gray-600">
                    {t.welcomeMessage}
                  </p>
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    {farmName && (
                      <p className="text-lg font-bold text-green-600 mb-1">
                        🏡 {farmName}
                      </p>
                    )}
                    {profile?.displayName && (
                      <p className="text-sm text-gray-600">
                        {t.loggedInAs} {profile.displayName}
                      </p>
                    )}
                  </div>
                </div>

                {/* Daily Report Form - Visitor Mode */}
                {isReady && (
                  <ReportForm 
                    key={formKey}
                    onSubmit={handleReportSubmit} 
                    isSubmitting={submittingReport}
                    isSuccess={reportSubmitSuccess}
                    userName={profile?.displayName || ''}
                    farmName={farmName}
                    language={language}
                    recentReports={recentReports}
                    userId={profile?.userId}
                  />
                )}
              </>
            )}
          </>
        )}

        {/* Dev Mode - All Information */}
        {isDevMode && (
          <>
            {/* User Profile Section */}
            <UserProfile profile={profile} loading={loading} language={language} />

            {/* LIFF Information Section */}
            <LiffInfo context={context} data={data} loading={loading} language={language} />

            {/* Daily Report Form - Dev Mode */}
            {isReady && (
              <ReportForm 
                key={formKey}
                onSubmit={handleReportSubmit} 
                isSubmitting={submittingReport}
                isSuccess={reportSubmitSuccess}
                userName={profile?.displayName || ''}
                farmName={farmName}
                language={language}
                recentReports={recentReports}
                userId={profile?.userId}
              />
            )}

            {/* Actions Section */}
            {isReady && (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">{t.liffActions}</h2>
                
                {/* Send Message */}
                {data?.isInClient && isLoggedIn && (
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-700 mb-3">{t.sendMessageToChat}</h3>
                    <div className="space-y-3">
                      <textarea
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        placeholder={t.enterYourMessage}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-gray-900"
                        rows={3}
                      />
                      <button
                        onClick={handleSendMessage}
                        disabled={sendingMessage || !messageText.trim()}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                      >
                        {sendingMessage ? t.sending : t.sendMessage}
                      </button>
                    </div>
                  </div>
                )}

                {/* Other Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    onClick={handleOpenLineApp}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-center"
                  >
                    {t.openLineApp}
                  </button>
                  <button
                    onClick={closeWindow}
                    className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors text-center"
                  >
                    {t.closeLiffWindow}
                  </button>
                </div>
              </div>
            )}

            {/* Status Indicators */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">{t.status}</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className={`w-4 h-4 rounded-full mx-auto mb-2 ${isReady ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <p className="text-sm text-gray-600">{t.liffReady}</p>
                </div>
                <div className="text-center">
                  <div className={`w-4 h-4 rounded-full mx-auto mb-2 ${isLoggedIn ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <p className="text-sm text-gray-600">{t.loggedIn}</p>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-8">
        <div className="max-w-4xl mx-auto px-4 py-4 text-center">
          <p className="text-gray-500 text-sm">
            LIFF Demo App - Built with Next.js and LINE Frontend Framework
          </p>
        </div>
      </footer>
    </div>
  );
}