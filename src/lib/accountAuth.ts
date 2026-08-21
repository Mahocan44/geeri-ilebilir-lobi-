import { db, doc, getDoc, setDoc, updateDoc, serverTimestamp } from '../firebase';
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
    const accountSnap = await getDoc(accountDocRef);

    if (accountSnap.exists()) {
      // Existing Account -> Verify Password
      const accountData = accountSnap.data() as AccountDoc;
      if (accountData.passwordHash !== inputPasswordHash) {
        return {
          success: false,
          error: 'Bu kullanıcı adı kayıtlı ancak girdiğiniz şifre hatalı! Lütfen şifrenizi kontrol edip tekrar deneyin.'
        };
      }

      // Password matches! Retrieve or update user profile
      const userSnap = await getDoc(userDocRef);
      let userProfile: UserProfile;

      if (userSnap.exists()) {
        userProfile = userSnap.data() as UserProfile;
        // Update last seen and display name if changed casing
        await updateDoc(userDocRef, {
          displayName: username,
          lastSeen: serverTimestamp()
        });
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
        await setDoc(userDocRef, {
          ...userProfile,
          lastSeen: serverTimestamp()
        });
      }

      // Update account last login
      await updateDoc(accountDocRef, {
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
    return {
      success: false,
      error: 'Giriş yapılırken bir bağlantı hatası oluştu: ' + (error?.message || 'Lütfen tekrar deneyin.')
    };
  }
}
