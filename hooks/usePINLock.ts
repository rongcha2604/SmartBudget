import { useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';

export const usePINLock = () => {
  const [appPIN, setAppPIN] = useLocalStorage<string | null>('appPIN', null);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [showPINSetup, setShowPINSetup] = useState(false);

  // Check if app should be locked on mount
  useEffect(() => {
    if (appPIN) {
      setIsLocked(true);
    }
  }, []); // Only run on mount

  // PIN Lock when app is minimized or closed
  useEffect(() => {
    if (!appPIN) return; // Only lock if PIN is set

    const handleVisibilityChange = () => {
      if (document.hidden) {
        // App is hidden (tab switched, minimized, or app sent to background)
        setIsLocked(true);
      }
    };

    const handleBeforeUnload = () => {
      // App is being closed (before tab/window closes)
      setIsLocked(true);
    };

    // Listen to visibility changes (tab switched, minimized, backgrounded)
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Listen to beforeunload (closing tab/window)
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [appPIN]); // Re-run if PIN changes

  const handleSetPIN = useCallback((pin: string) => {
    setAppPIN(pin);
    setShowPINSetup(false);
  }, [setAppPIN]);

  const handleUnlock = useCallback(() => {
    setIsLocked(false);
  }, []);

  const handleDisablePIN = useCallback(() => {
    setAppPIN(null);
  }, [setAppPIN]);

  const handleEnablePIN = useCallback(() => {
    setShowPINSetup(true);
  }, []);

  return {
    appPIN,
    setAppPIN,
    isLocked,
    showPINSetup,
    setShowPINSetup,
    handleSetPIN,
    handleUnlock,
    handleDisablePIN,
    handleEnablePIN,
  };
};

