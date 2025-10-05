'use client';

import { useState, useEffect, useCallback } from 'react';
import { liff } from '@line/liff';
import type { LiffHookReturn, LiffProfile, LiffContext, LiffData } from '../types/liff';

export const useLiff = (liffId: string): LiffHookReturn => {
  const [isReady, setIsReady] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [profile, setProfile] = useState<LiffProfile | null>(null);
  const [context, setContext] = useState<LiffContext | null>(null);
  const [data, setData] = useState<LiffData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Initialize LIFF
  useEffect(() => {
    const initLiff = async () => {
      try {
        setLoading(true);
        setError(null);

        await liff.init({ liffId });
        setIsReady(true);

        const loggedIn = liff.isLoggedIn();
        setIsLoggedIn(loggedIn);

        // Get LIFF data
        const liffData: LiffData = {
          os: liff.getOS() as 'ios' | 'android' | 'web',
          language: liff.getLanguage(),
          version: liff.getVersion(),
          lineVersion: liff.getLineVersion() || undefined,
          isInClient: liff.isInClient(),
          isLoggedIn: loggedIn,
          accessToken: loggedIn ? liff.getAccessToken() || undefined : undefined,
        };
        setData(liffData);

        // Get context
        const liffContext = liff.getContext();
        if (liffContext) {
          setContext(liffContext as LiffContext);
        }

        // Get profile if logged in
        if (loggedIn) {
          try {
            const userProfile = await liff.getProfile();
            setProfile(userProfile as LiffProfile);
          } catch (profileError) {
            console.warn('Could not get profile:', profileError);
          }
        }
      } catch (err) {
        console.error('LIFF initialization failed:', err);
        setError(err instanceof Error ? err.message : 'LIFF initialization failed');
      } finally {
        setLoading(false);
      }
    };

    if (liffId && !isReady) {
      initLiff();
    }
  }, [liffId, isReady]);

  // Login function
  const login = useCallback(async () => {
    if (!isReady) {
      throw new Error('LIFF is not ready');
    }

    try {
      setLoading(true);
      setError(null);

      if (!liff.isLoggedIn()) {
        liff.login();
      } else {
        // Already logged in, just fetch profile
        const userProfile = await liff.getProfile();
        setProfile(userProfile as LiffProfile);
        setIsLoggedIn(true);
      }
    } catch (err) {
      console.error('Login failed:', err);
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }, [isReady]);

  // Logout function
  const logout = useCallback(async () => {
    if (!isReady) {
      throw new Error('LIFF is not ready');
    }

    try {
      setLoading(true);
      setError(null);

      liff.logout();
      setIsLoggedIn(false);
      setProfile(null);
      
      // Update data to reflect logged out state
      if (data) {
        setData({
          ...data,
          isLoggedIn: false,
          accessToken: undefined,
        });
      }
    } catch (err) {
      console.error('Logout failed:', err);
      setError(err instanceof Error ? err.message : 'Logout failed');
    } finally {
      setLoading(false);
    }
  }, [isReady, data]);

  // Send message function
  const sendMessage = useCallback(async (message: string) => {
    if (!isReady) {
      throw new Error('LIFF is not ready');
    }

    if (!liff.isInClient()) {
      throw new Error('This feature is only available in LINE client');
    }

    try {
      await liff.sendMessages([
        {
          type: 'text',
          text: message,
        },
      ]);
    } catch (err) {
      console.error('Send message failed:', err);
      throw new Error(err instanceof Error ? err.message : 'Send message failed');
    }
  }, [isReady]);

  // Open window function
  const openWindow = useCallback((url: string, external = false) => {
    if (!isReady) {
      throw new Error('LIFF is not ready');
    }

    if (external) {
      liff.openWindow({
        url,
        external: true,
      });
    } else {
      liff.openWindow({
        url,
        external: false,
      });
    }
  }, [isReady]);

  // Close window function
  const closeWindow = useCallback(() => {
    if (!isReady) {
      throw new Error('LIFF is not ready');
    }

    liff.closeWindow();
  }, [isReady]);

  return {
    liff: isReady ? liff : null,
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
  };
};