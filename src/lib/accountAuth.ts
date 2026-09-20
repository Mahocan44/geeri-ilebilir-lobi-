import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  serverTimestamp, 
  getDocFromCache 
} from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile } from '../types';
import { DEFAULT_USER_STATS } from './userStats';

export interface AccountDoc {
  uid: string;
  username: string;
  normalizedUsername: string;
  passwordHash: string;
  createdAt: any;
  lastLoginAt: any;
}

export interface AuthResult {
  success: boolean;
  user?: UserProfile;
  error?: string;
  isNewAccount?: boolean;
}

/**
 * Normalizes username for consistent, case-insensitive, and collision-free matching
 * Converts Turkish specific letters: İ->i, I->ı, Ş->ş, etc.
 */
export function normalizeUsername(name: string): string {
  if (!name) return '';
  return name
    .trim()
    .toLocaleLowerCase('tr-TR')
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_çğıöşü]/g, '');
}

/**
 * Fast client-side WebCrypto SHA-256 hash
 */
export async function hashPassword(password: string, salt: string = 'bulu_salt_2025'): Promise<string> {
  const enc = new TextEncoder();
  const data = enc.encode(`${password}:${salt}`);
  
  if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
    try {
      const hashBuf = await window.crypto.subtle.digest('SHA-256', data);
      const hashArr = Array.from(new Uint8Array(hashBuf));
      return hashArr.map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (e) {
      console.warn('SubtleCrypto error, falling back to simple hash:', e);
    }
  }

  // Fallback deterministic hash if subtle crypto fails
  let hash = 0;
  const str = `${password}:${salt}`;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return `h_${Math.abs(hash).toString(16)}`;
}

/**
 * Ensures legacy/stale local accounts prior to database reset are cleared once
 */
export function purgeLegacyAuthCacheIfNeeded() {
  try {
    const CLEANUP_KEY = 'bulu_auth_cleanup_v3';
    if (localStorage.getItem(CLEANUP_KEY) !== 'true') {
      console.log('Clearing legacy local auth cache for fresh database synchronization...');
      localStorage.removeItem('bulu_guest_user');
      // Remove any legacy bulu_account_* keys
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.startsWith('bulu_account_') || key === 'bulu_last_username')) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(k => localStorage.removeItem(k));
      localStorage.setItem(CLEANUP_KEY, 'true');
    }
  } catch (e) {
    console.warn('Local storage purge warning:', e);
  }
}

/**
 * Authenticates an existing account OR registers a brand new account.
 * Synchronizes profiles and strictly enforces username uniqueness:
 * - In 'register' mode: if username already exists in Firestore accounts or users, rejects duplicate registration.
 * - In 'login' mode: if username does not exist, rejects login and prompts user to register first.
 */
export async function authenticateOrRegisterAccount(
  rawUsername: string,
  rawPassword: string,
  mode: 'login' | 'register' = 'login'
): Promise<AuthResult> {
  const username = rawUsername.trim();
  const password = rawPassword.trim();

  if (!username) {
    return { success: false, error: 'Lütfen bir kullanıcı adı girin.' };
  }

  if (username.length < 2) {
    return { success: false, error: 'Kullanıcı adı en az 2 karakter olmalıdır.' };
  }

  if (!password) {
    return { success: false, error: 'Lütfen profiliniz için bir şifre girin.' };
  }

  if (password.length < 3) {
    return { success: false, error: 'Şifreniz en az 3 karakter olmalıdır.' };
  }

  const normalized = normalizeUsername(username);
  if (!normalized) {
    return { success: false, error: 'Geçerli bir kullanıcı adı giriniz (sadece harf, rakam ve alt çizgi).' };
  }

  const deterministicUid = `u_${normalized}`;
  const accountDocRef = doc(db, 'accounts', `acc_${normalized}`);
  const userDocRef = doc(db, 'users', deterministicUid);

  try {
    const inputPasswordHash = await hashPassword(password);
    
    // Safely attempt to fetch account document, falling back to cache if offline
    let accountSnap: any = null;
    let isOffline = false;

    try {
      accountSnap = await getDoc(accountDocRef);
    } catch (fetchErr: any) {
      const errMsg = fetchErr?.message || '';
      if (errMsg.includes('offline') || errMsg.includes('Failed to get document') || errMsg.includes('unavailable')) {
        isOffline = true;
        try {
          accountSnap = await getDocFromCache(accountDocRef);
        } catch (cacheErr) {
          console.warn('Cache fallback also failed or empty:', cacheErr);
        }
      } else {
        throw fetchErr;
      }
    }

    const accountExistsInCloud = !!(accountSnap && accountSnap.exists());
    const localAccountData = localStorage.getItem(`bulu_account_${normalized}`);
    const accountExists = accountExistsInCloud || !!localAccountData;

    // =========================================================================
    // 1. REGISTER MODE: Enforce Strict Username Uniqueness
    // =========================================================================
    if (mode === 'register') {
      if (accountExists) {
        return {
          success: false,
          error: `"${username}" kullanıcı adı zaten kayıtlı! Bu kullanıcı adını başka bir oyuncu kullanıyor. Lütfen farklı bir kullanıcı adı seçin veya hesabınız varsa "Giriş Yap" sekmesini kullanın.`
        };
      }

      // Also double-check if a user profile exists with this UID
      let existingUserSnap: any = null;
      try {
        existingUserSnap = await getDoc(userDocRef);
      } catch (e) {}

      if (existingUserSnap && existingUserSnap.exists()) {
        return {
          success: false,
          error: `"${username}" kullanıcı adı zaten kullanımda! Lütfen farklı bir kullanıcı adı seçin.`
        };
      }

      // Create new account document
      const newAccount: AccountDoc = {
        uid: deterministicUid,
        username: username,
        normalizedUsername: normalized,
        passwordHash: inputPasswordHash,
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp()
      };

      // Save locally to support offline fast-resume
      try {
        localStorage.setItem(`bulu_account_${normalized}`, JSON.stringify({
          uid: deterministicUid,
          username,
          normalizedUsername: normalized,
          passwordHash: inputPasswordHash
        }));
      } catch (e) {}

      // Write to Firestore accounts & users
      await setDoc(accountDocRef, newAccount);

      const newUserProfile: UserProfile = {
        uid: deterministicUid,
        displayName: username,
        photoURL: '',
        email: '',
        stats: DEFAULT_USER_STATS
      };

      await setDoc(userDocRef, {
        ...newUserProfile,
        lastSeen: serverTimestamp()
      });

      return {
        success: true,
        user: newUserProfile,
        isNewAccount: true
      };
    }

    // =========================================================================
    // 2. LOGIN MODE: Synchronize Credentials and Profile
    // =========================================================================
    if (!accountExists) {
      return {
        success: false,
        error: `"${username}" kullanıcı adına ait kayıtlı bir hesap bulunamadı! Lütfen adınızı doğru yazdığınızdan emin olun veya "Yeni Kayıt Ol" sekmesinden yeni bir profil oluşturun.`
      };
    }

    // Retrieve password hash from cloud account or local offline account
    let storedPasswordHash = '';
    if (accountExistsInCloud) {
      const accountData = accountSnap.data() as AccountDoc;
      storedPasswordHash = accountData.passwordHash;
    } else if (localAccountData) {
      try {
        const parsedLocal = JSON.parse(localAccountData);
        storedPasswordHash = parsedLocal.passwordHash;
      } catch (e) {}
    }

    if (storedPasswordHash && storedPasswordHash !== inputPasswordHash) {
      return {
        success: false,
        error: 'Girdiğiniz şifre hatalı! Lütfen şifrenizi kontrol edip tekrar deneyin.'
      };
    }

    // Save locally for future offline mode
    try {
      localStorage.setItem(`bulu_account_${normalized}`, JSON.stringify({
        uid: deterministicUid,
        username,
        normalizedUsername: normalized,
        passwordHash: inputPasswordHash
      }));
    } catch (e) {}

    // Retrieve or synchronize user profile
    let userSnap: any = null;
    try {
      userSnap = await getDoc(userDocRef);
    } catch (uErr) {
      try {
        userSnap = await getDocFromCache(userDocRef);
      } catch (cErr) {}
    }

    let userProfile: UserProfile;

    if (userSnap && userSnap.exists()) {
      userProfile = userSnap.data() as UserProfile;
      // Synchronize display name casing and last seen timestamp
      updateDoc(userDocRef, {
        displayName: username,
        lastSeen: serverTimestamp()
      }).catch(() => {});
      userProfile.displayName = username;
    } else {
      // Re-create user document if it was accidentally missing
      userProfile = {
        uid: deterministicUid,
        displayName: username,
        photoURL: '',
        email: '',
        stats: DEFAULT_USER_STATS
      };
      setDoc(userDocRef, {
        ...userProfile,
        lastSeen: serverTimestamp()
      }).catch(() => {});
    }

    // Update account last login
    if (accountExistsInCloud) {
      updateDoc(accountDocRef, {
        lastLoginAt: serverTimestamp(),
        username: username
      }).catch(() => {});
    }

    return {
      success: true,
      user: userProfile,
      isNewAccount: false
    };

  } catch (error: any) {
    console.error('Account auth error:', error);
    const msg = error?.message || '';

    // If caught an offline network error during login and we have matching local storage, allow entry
    if (msg.includes('offline') || msg.includes('Failed to get document') || msg.includes('unavailable')) {
      const localAccountData = localStorage.getItem(`bulu_account_${normalized}`);
      if (localAccountData) {
        try {
          const parsed = JSON.parse(localAccountData);
          const inputPasswordHash = await hashPassword(password);
          if (parsed.passwordHash === inputPasswordHash) {
            const offlineUser: UserProfile = {
              uid: deterministicUid,
              displayName: username,
              photoURL: '',
              email: '',
              stats: DEFAULT_USER_STATS
            };
            return {
              success: true,
              user: offlineUser,
              isNewAccount: false
            };
          } else {
            return {
              success: false,
              error: 'Çevrimdışı mod: Bu kullanıcı adı kayıtlı ancak şifre eşleşmedi.'
            };
          }
        } catch (e) {}
      }
    }

    return {
      success: false,
      error: 'İşlem gerçekleştirilirken bir hata oluştu: ' + (error?.message || 'Lütfen bağlantınızı kontrol edip tekrar deneyin.')
    };
  }
}

/**
 * Creates an instant guest session with a generated or custom name.
 * Also verifies that the custom guest name does not impersonate an already registered account!
 */
export async function createQuickGuestSession(customGuestName?: string): Promise<AuthResult> {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const trimmed = customGuestName ? customGuestName.trim() : '';
  const isCustom = trimmed.length >= 2;
  const name = isCustom ? trimmed : `Misafir_${randomSuffix}`;
  const normalized = normalizeUsername(name);

  // If custom name provided, check if it collides with a registered account
  if (isCustom && normalized) {
    try {
      const accountDocRef = doc(db, 'accounts', `acc_${normalized}`);
      const accSnap = await getDoc(accountDocRef);
      if (accSnap && accSnap.exists()) {
        return {
          success: false,
          error: `"${name}" kullanıcı adı kayıtlı bir oyuncuya aittir. Lütfen şifrenizle giriş yapın veya farklı bir misafir adı belirleyin.`
        };
      }
    } catch (e) {}
  }

  const guestUid = `g_${normalized}_${Date.now()}`;

  const guestProfile: UserProfile = {
    uid: guestUid,
    displayName: name,
    photoURL: '',
    email: '',
    stats: DEFAULT_USER_STATS
  };

  try {
    const userDocRef = doc(db, 'users', guestUid);
    setDoc(userDocRef, {
      ...guestProfile,
      lastSeen: serverTimestamp()
    }).catch(() => {});
  } catch (e) {}

  return {
    success: true,
    user: guestProfile,
    isNewAccount: true
  };
}
