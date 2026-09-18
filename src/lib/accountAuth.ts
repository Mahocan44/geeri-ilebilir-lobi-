import { db, doc, getDoc, getDocFromCache, setDoc, updateDoc, serverTimestamp } from '../firebase';
import { UserProfile, UserStats } from '../types';

export interface AccountDoc {
  uid: string;
  username: string;
  normalizedUsername: string;
  passwordHash: string;
  createdAt: any;
  lastLoginAt: any;
}

/**
 * Normalizes username to a safe, deterministic key
 * Preserves Turkish characters while removing irregular symbols
 */
export function normalizeUsername(name: string): string {
  if (!name) return '';
  return name
    .trim()
    .toLowerCase()
    .replace(/[\s\.\,\-\_\/\\]+/g, '_')
    .replace(/[^a-z0-9_çğıöşü]/g, '');
}

/**
 * Securely hashes the password with salt using Web Crypto API SHA-256
 */
export async function hashPassword(password: string, salt: string = 'bulu_accessible_v2_salt'): Promise<string> {
  const normalizedPw = password.trim();
  const data = new TextEncoder().encode(`${normalizedPw}:${salt}:${normalizedPw.length}`);
  
  if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
    try {
      const buffer = await window.crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(buffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (e) {
      console.warn('SubtleCrypto error, falling back to deterministic digest:', e);
    }
  }

  // Fallback hash implementation for environments without SubtleCrypto
  let hash1 = 0x811c9dc5;
  let hash2 = 0x5bf03635;
  const str = `${normalizedPw}:${salt}`;
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    hash1 = Math.imul(hash1 ^ code, 0x01000193);
    hash2 = Math.imul(hash2 ^ (code + i), 0x5bd1e995);
  }
  return `h_${Math.abs(hash1).toString(16)}_${Math.abs(hash2).toString(16)}`;
}

/**
 * Initial empty stats for a new user
 */
const initialUserStats: UserStats = {
  totalPlayed: 0,
  totalWon: 0,
  byGameType: {
    'Tombala': { played: 0, won: 0 },
    'Katil Kim': { played: 0, won: 0 },
    'Amiral Batti': { played: 0, won: 0 },
    'Sesli Pist': { played: 0, won: 0 },
    'Bilgi Yarisi': { played: 0, won: 0 },
    '21 (Blackjack)': { played: 0, won: 0 },
    'Krallik Savaslari': { played: 0, won: 0 },
    'Bereketli Ciftlik': { played: 0, won: 0 }
  },
  recentHistory: []
};

export interface AuthResult {
  success: boolean;
  user?: UserProfile;
  isNewAccount?: boolean;
  error?: string;
}

/**
 * Authenticates an existing account with username + password,
 * or registers a brand new account if username does not exist yet.
 */
export async function authenticateOrRegisterAccount(
  rawUsername: string,
  rawPassword: string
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
    return { success: false, error: 'Geçerli bir kullanıcı adı giriniz.' };
  }

  const deterministicUid = `u_${normalized}`;
  const accountDocRef = doc(db, 'accounts', `acc_${normalized}`);
  const userDocRef = doc(db, 'users', deterministicUid);

  try {
    const inputPasswordHash = await hashPassword(password);
    
    // Safely attempt to fetch account document, falling back to cache or local account storage if offline
    let accountSnap: any = null;
    let isOffline = false;

    try {
      accountSnap = await getDoc(accountDocRef);
    } catch (fetchErr: any) {
      const errMsg = fetchErr?.message || '';
      if (errMsg.includes('offline') || errMsg.includes('Failed to get document')) {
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

    // If still offline and no snapshot from Firestore cache, check local storage for existing session/account credentials
    if (isOffline && (!accountSnap || !accountSnap.exists())) {
      const localStoredUser = localStorage.getItem('bulu_guest_user');
      const localAccountData = localStorage.getItem(`bulu_account_${normalized}`);
      
      if (localAccountData) {
        try {
          const parsedAccount = JSON.parse(localAccountData);
          if (parsedAccount.passwordHash === inputPasswordHash) {
            const userProfile: UserProfile = {
              uid: deterministicUid,
              displayName: username,
              photoURL: '',
              email: '',
              stats: initialUserStats
            };
            return {
              success: true,
              user: userProfile,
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

      // If local session already matches deterministic UID, allow instant offline re-entry
      if (localStoredUser) {
        try {
          const parsed = JSON.parse(localStoredUser);
          if (parsed?.uid === deterministicUid) {
            return {
              success: true,
              user: {
                uid: deterministicUid,
                displayName: username,
                photoURL: parsed.photoURL || '',
                email: parsed.email || '',
                stats: initialUserStats
              },
              isNewAccount: false
            };
          }
        } catch (e) {}
      }

      // If user is offline on first attempt, save locally and allow entry so user is not blocked
      const offlineUserProfile: UserProfile = {
        uid: deterministicUid,
        displayName: username,
        photoURL: '',
        email: '',
        stats: initialUserStats
      };
      localStorage.setItem(`bulu_account_${normalized}`, JSON.stringify({
        uid: deterministicUid,
        username,
        normalizedUsername: normalized,
        passwordHash: inputPasswordHash
      }));
      return {
        success: true,
        user: offlineUserProfile,
        isNewAccount: true
      };
    }

    if (accountSnap && accountSnap.exists()) {
      // Existing Account -> Verify Password
      const accountData = accountSnap.data() as AccountDoc;
      if (accountData.passwordHash !== inputPasswordHash) {
        return {
          success: false,
          error: 'Bu kullanıcı adı kayıtlı ancak girdiğiniz şifre hatalı! Lütfen şifrenizi kontrol edip tekrar deneyin.'
        };
      }

      // Save locally to support future offline mode
      try {
        localStorage.setItem(`bulu_account_${normalized}`, JSON.stringify({
          uid: deterministicUid,
          username,
          normalizedUsername: normalized,
          passwordHash: inputPasswordHash
        }));
      } catch (e) {}

      // Password matches! Retrieve or update user profile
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
        // Update last seen and display name if changed casing (non-blocking)
        updateDoc(userDocRef, {
          displayName: username,
          lastSeen: serverTimestamp()
        }).catch(() => {});
        userProfile.displayName = username;
      } else {
        // Create user document if missing
        userProfile = {
          uid: deterministicUid,
          displayName: username,
          photoURL: '',
          email: '',
          stats: initialUserStats
        };
        setDoc(userDocRef, {
          ...userProfile,
          lastSeen: serverTimestamp()
        }).catch(() => {});
      }

      // Update account last login non-blocking
      updateDoc(accountDocRef, {
        lastLoginAt: serverTimestamp(),
        username: username
      }).catch(() => {});

      return {
        success: true,
        user: userProfile,
        isNewAccount: false
      };
    } else {
      // New Account -> Register
      const newAccount: AccountDoc = {
        uid: deterministicUid,
        username: username,
        normalizedUsername: normalized,
        passwordHash: inputPasswordHash,
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp()
      };

      // Save locally as well
      try {
        localStorage.setItem(`bulu_account_${normalized}`, JSON.stringify({
          uid: deterministicUid,
          username,
          normalizedUsername: normalized,
          passwordHash: inputPasswordHash
        }));
      } catch (e) {}

      await setDoc(accountDocRef, newAccount);

      const newUserProfile: UserProfile = {
        uid: deterministicUid,
        displayName: username,
        photoURL: '',
        email: '',
        stats: initialUserStats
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
  } catch (error: any) {
    console.error('Account auth error:', error);
    const msg = error?.message || '';

    // If still caught an unexpected offline error, fallback to offline local profile so the user can play
    if (msg.includes('offline') || msg.includes('Failed to get document') || msg.includes('unavailable')) {
      const offlineUser: UserProfile = {
        uid: deterministicUid,
        displayName: username,
        photoURL: '',
        email: '',
        stats: initialUserStats
      };
      return {
        success: true,
        user: offlineUser,
        isNewAccount: false
      };
    }

    return {
      success: false,
      error: 'Giriş yapılırken bir bağlantı hatası oluştu: ' + (error?.message || 'Lütfen tekrar deneyin.')
    };
  }
}

/**
 * Creates an instant guest session with a generated or custom name
 * Standard pattern in mobile games (Play as Guest) with zero friction
 */
export async function createQuickGuestSession(customGuestName?: string): Promise<AuthResult> {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const name = (customGuestName && customGuestName.trim().length >= 2) 
    ? customGuestName.trim() 
    : `Misafir_${randomSuffix}`;

  const normalized = normalizeUsername(name);
  const guestUid = `g_${normalized}_${Date.now()}`;

  const guestProfile: UserProfile = {
    uid: guestUid,
    displayName: name,
    photoURL: '',
    email: '',
    stats: initialUserStats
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

