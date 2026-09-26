// Mobile & APK Optimization Utilities (Haptics, Device Detection, Screen WakeLock)
import { useState, useEffect } from 'react';

/**
 * Detects if the current client is running inside an Android APK (Capacitor/Cordova/WebView)
 * or on a mobile touchscreen device.
 */
export function isRunningInMobileOrApk(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;

  // 1. Android Native TTS Bridge presence indicates custom Android APK wrapper
  if (window.AndroidTTS) return true;

  // 2. Capacitor / Cordova native container
  if ((window as any).Capacitor?.isNativePlatform?.() || (window as any).cordova) return true;

  // 3. User agent check
  const ua = navigator.userAgent || '';
  const isMobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|wv/i.test(ua);

  // 4. Touch points and screen width
  const hasTouch = (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) || ('ontouchstart' in window);
  const isNarrowScreen = window.innerWidth <= 840;

  return (isMobileUA || (hasTouch && isNarrowScreen));
}

export type HapticType = 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error' | 'turn';

/**
 * Provides tactile vibration feedback for Android APK and mobile browsers
 */
export function triggerHaptic(type: HapticType = 'light') {
  if (typeof window === 'undefined' || typeof navigator === 'undefined' || !navigator.vibrate) return;

  try {
    switch (type) {
      case 'light':
        navigator.vibrate(25);
        break;
      case 'medium':
        navigator.vibrate(50);
        break;
      case 'heavy':
        navigator.vibrate(90);
        break;
      case 'turn':
        // Double pulse for turn notice
        navigator.vibrate([60, 40, 100]);
        break;
      case 'success':
        // Upbeat victory rhythm
        navigator.vibrate([40, 50, 60, 50, 120]);
        break;
      case 'warning':
        navigator.vibrate([70, 50, 70]);
        break;
      case 'error':
        // Strong double buzz
        navigator.vibrate([120, 60, 160]);
        break;
      default:
        navigator.vibrate(30);
    }
  } catch (e) {
    // Non-critical vibration fallback
  }
}

/**
 * Screen WakeLock Controller to prevent device sleep during active gameplay
 * Battery & Heat Optimized: Automatically releases lock when app is hidden / screen off
 */
class WakeLockController {
  private sentinel: any = null;
  private isDesired: boolean = false;
  private isListeningVisibility: boolean = false;

  constructor() {
    this.setupVisibilityListener();
  }

  private setupVisibilityListener() {
    if (typeof document === 'undefined' || this.isListeningVisibility) return;
    this.isListeningVisibility = true;

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        // App is in background or phone screen turned off -> release wake lock to prevent battery drain & overheating
        if (this.sentinel) {
          try {
            this.sentinel.release();
          } catch (e) {}
          this.sentinel = null;
        }
      } else if (document.visibilityState === 'visible') {
        // App returned to foreground -> re-request wake lock if still in active gameplay
        if (this.isDesired && !this.sentinel) {
          this.requestLock();
        }
      }
    });
  }

  public async requestLock() {
    this.isDesired = true;
    if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) return;
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;

    try {
      if (!this.sentinel) {
        this.sentinel = await (navigator as any).wakeLock.request('screen');
        this.sentinel.addEventListener('release', () => {
          this.sentinel = null;
        });
      }
    } catch (e) {
      console.debug('WakeLock request notice:', e);
    }
  }

  public releaseLock() {
    this.isDesired = false;
    if (this.sentinel) {
      try {
        this.sentinel.release();
      } catch (e) {}
      this.sentinel = null;
    }
  }
}

export const wakeLockController = new WakeLockController();

/**
 * React hook that monitors whether mobile/APK layout should be active,
 * taking into account screen size, device type, and user preference.
 */
export function useDeviceMode() {
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const pref = localStorage.getItem('bulu_force_mobile_layout');
    if (pref === 'true') return true;
    if (pref === 'false') return false;
    return isRunningInMobileOrApk() || window.innerWidth < 840;
  });

  useEffect(() => {
    const handleResize = () => {
      const pref = localStorage.getItem('bulu_force_mobile_layout');
      if (pref === 'true') {
        setIsMobile(true);
        return;
      }
      if (pref === 'false') {
        setIsMobile(false);
        return;
      }
      setIsMobile(isRunningInMobileOrApk() || window.innerWidth < 840);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  const toggleMobileMode = (forceState?: boolean) => {
    const nextState = forceState !== undefined ? forceState : !isMobile;
    setIsMobile(nextState);
    localStorage.setItem('bulu_force_mobile_layout', nextState ? 'true' : 'false');
    triggerHaptic('medium');
  };

  return { isMobile, toggleMobileMode };
}
