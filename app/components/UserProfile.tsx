'use client';

import React from 'react';
import Image from 'next/image';
import { useTranslation } from '../i18n/translations';
import type { LiffProfile } from '../types/liff';

interface UserProfileProps {
  profile: LiffProfile | null;
  loading: boolean;
  language: 'en' | 'th';
}

export const UserProfile: React.FC<UserProfileProps> = ({ profile, loading, language }) => {
  const t = useTranslation(language);
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">{t.userProfile}</h2>
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-gray-200 rounded-full animate-pulse"></div>
          <div className="flex-1">
            <div className="h-4 bg-gray-200 rounded animate-pulse mb-2"></div>
            <div className="h-3 bg-gray-200 rounded animate-pulse w-2/3"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">{t.userProfile}</h2>
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <p className="text-gray-500">{t.pleaseLoginToViewProfile}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4">{t.userProfile}</h2>
      <div className="flex items-center space-x-4 mb-4">
        <div className="relative w-16 h-16">
          {profile.pictureUrl ? (
            <Image
              src={profile.pictureUrl}
              alt={profile.displayName}
              fill
              className="rounded-full object-cover"
            />
          ) : (
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
          )}
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-800">{profile.displayName}</h3>
          <p className="text-sm text-gray-500">{t.userId}: {profile.userId}</p>
        </div>
      </div>
      
      {profile.statusMessage && (
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-sm text-gray-600">
            <span className="font-medium">{t.status}:</span> {profile.statusMessage}
          </p>
        </div>
      )}
      
      <div className="grid grid-cols-1 gap-3 mt-4">
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-600">{t.displayName}</span>
            <span className="text-sm text-gray-800">{profile.displayName}</span>
          </div>
        </div>
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-600">{t.userId}</span>
            <span className="text-sm text-gray-800 font-mono">{profile.userId}</span>
          </div>
        </div>
      </div>
    </div>
  );
};