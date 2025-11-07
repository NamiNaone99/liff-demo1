'use client';

import React from 'react';
import type { LiffContext, LiffData } from '../types/liff';
import { useTranslation } from '../i18n/translations';

interface LiffInfoProps {
  context: LiffContext | null;
  data: LiffData | null;
  loading: boolean;
  language: 'en' | 'th';
}

export const LiffInfo: React.FC<LiffInfoProps> = ({ context, data, loading, language }) => {
  const t = useTranslation(language);
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">{t.liffInformation}</h2>
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-gray-50 rounded-lg p-3">
              <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const getContextTypeDisplay = (type: string) => {
    switch (type) {
      case 'utou':
        return '1-on-1 Chat';
      case 'room':
        return 'Multi-person Chat';
      case 'group':
        return 'Group Chat';
      case 'square_chat':
        return 'Square Chat';
      case 'external':
        return 'External Browser';
      default:
        return type;
    }
  };

  const getViewTypeDisplay = (viewType: string) => {
    switch (viewType) {
      case 'compact':
        return 'Compact (50% height)';
      case 'tall':
        return 'Tall (75% height)';
      case 'full':
        return 'Full (100% height)';
      default:
        return viewType;
    }
  };

  const getOSDisplay = (os: string) => {
    switch (os) {
      case 'ios':
        return 'iOS';
      case 'android':
        return 'Android';
      case 'web':
        return 'Web Browser';
      default:
        return os;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4">{t.liffInformation}</h2>
      
      {/* LIFF Data */}
      {data && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-3">Environment</h3>
          <div className="grid grid-cols-1 gap-3">
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">Platform</span>
                <span className="text-sm text-gray-800">{getOSDisplay(data.os)}</span>
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">Language</span>
                <span className="text-sm text-gray-800">{data.language}</span>
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">{t.liffSdkVersion}</span>
                <span className="text-sm text-gray-800">{data.version}</span>
              </div>
            </div>
            {data.lineVersion && (
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-600">LINE App Version</span>
                  <span className="text-sm text-gray-800">{data.lineVersion}</span>
                </div>
              </div>
            )}
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">In LINE Client</span>
                <span className={`text-sm font-medium ${data.isInClient ? 'text-green-600' : 'text-red-600'}`}>
                  {data.isInClient ? 'Yes' : 'No'}
                </span>
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">Login Status</span>
                <span className={`text-sm font-medium ${data.isLoggedIn ? 'text-green-600' : 'text-red-600'}`}>
                  {data.isLoggedIn ? 'Logged In' : 'Not Logged In'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* {t.contextInformation} */}
      {context && (
        <div>
          <h3 className="text-lg font-semibold text-gray-700 mb-3">Context</h3>
          <div className="grid grid-cols-1 gap-3">
            <div className="bg-blue-50 rounded-lg p-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">Chat Type</span>
                <span className="text-sm text-blue-700 font-medium">{getContextTypeDisplay(context.type)}</span>
              </div>
            </div>
            <div className="bg-blue-50 rounded-lg p-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">View Type</span>
                <span className="text-sm text-blue-700 font-medium">{getViewTypeDisplay(context.viewType)}</span>
              </div>
            </div>
            {context.userId && (
              <div className="bg-blue-50 rounded-lg p-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-600">Context User ID</span>
                  <span className="text-sm text-blue-700 font-mono">{context.userId}</span>
                </div>
              </div>
            )}
            {context.utouId && (
              <div className="bg-blue-50 rounded-lg p-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-600">Chat ID</span>
                  <span className="text-sm text-blue-700 font-mono">{context.utouId}</span>
                </div>
              </div>
            )}
            {context.roomId && (
              <div className="bg-blue-50 rounded-lg p-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-600">Room ID</span>
                  <span className="text-sm text-blue-700 font-mono">{context.roomId}</span>
                </div>
              </div>
            )}
            {context.groupId && (
              <div className="bg-blue-50 rounded-lg p-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-600">Group ID</span>
                  <span className="text-sm text-blue-700 font-mono">{context.groupId}</span>
                </div>
              </div>
            )}
            {context.squareChatId && (
              <div className="bg-blue-50 rounded-lg p-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-600">Square Chat ID</span>
                  <span className="text-sm text-blue-700 font-mono">{context.squareChatId}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {!context && !data && (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-gray-500">{t.liffInformationNotAvailable}</p>
        </div>
      )}
    </div>
  );
};