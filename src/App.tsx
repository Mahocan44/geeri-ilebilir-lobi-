import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  auth, 
  db, 
  googleProvider, 
  signInWithPopup, 
  signInWithRedirect,
  getRedirectResult,
  signInAnonymously,
  updateProfile,
  signOut, 
  onAuthStateChanged, 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  serverTimestamp, 
  where,
  or,
  deleteDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  limit,
  User,
  handleFirestoreError,
  OperationType
} from './firebase';
import { UserProfile, Room, Message, Invitation, Friendship, PrivateMessage, GameType } from './types';
import { LogIn, LogOut, Plus, MessageSquare, Users, Gamepad2, Send, X, Search, UserPlus, Bell, Check, Trash2, User as UserIcon, UserCheck, MessageCircle, Home, ChevronLeft, Settings, Volume2, Lock, Eye, EyeOff, ShieldCheck, AlertCircle, KeyRound, Sparkles, Bot, Zap, Smartphone, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { authenticateOrRegisterAccount, createQuickGuestSession, purgeLegacyAuthCacheIfNeeded } from './lib/accountAuth';
import TombalaGame from './components/TombalaGame';
import { KatilKimGame } from './components/KatilKimGame';
import BattleshipGame from './components/BattleshipGame';
import { SesliPistGame } from './components/SesliPistGame';
import { TriviaGame } from './components/TriviaGame';
import { TwentyOneGame } from './components/TwentyOneGame';
import { KingdomBattleGame } from './components/KingdomBattleGame';
import { FarmGame } from './components/FarmGame';
import { MemoryGame } from './components/MemoryGame';
import { KaranlikMasaGame } from './components/KaranlikMasaGame';
import RoomSettingsModal from './components/RoomSettingsModal';
import { AccessibilitySettingsModal } from './components/AccessibilitySettingsModal';
import { ProfileStatsSection } from './components/ProfileStatsSection';
import VoiceChatBar from './components/VoiceChatBar';
import { MobileLobbyHub } from './components/MobileLobbyHub';
import { MobileBottomNav } from './components/MobileBottomNav';
import { EnterRoomPinModal } from './components/EnterRoomPinModal';
import { FriendInviteModal } from './components/FriendInviteModal';
import { wakeLockController, triggerHaptic, isRunningInMobileOrApk } from './lib/mobileApkUtils';
import { announce as globalAnnounce, getChatTtsEnabled } from './lib/announcer';
import { soundEffects } from './lib/soundEffects';
import { recordUserGameResult, calculateStatsSummary } from './lib/userStats';
import { requestBotAIComment, speakAsBot, subscribeBotSpeaking, subscribeBotTyping } from './lib/botAiService';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [friendships, setFriendships] = useState<Friendship[]>([]);
  const [allPrivateMessages, setAllPrivateMessages] = useState<PrivateMessage[]>([]);
  const [activeRoom, setActiveRoom] = useState<Room | null>(null);
  const [activeFriend, setActiveFriend] = useState<UserProfile | null>(null);
  const [currentView, setCurrentView] = useState<'lobby' | 'friends' | 'profile'>('lobby');
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [newPrivateMessage, setNewPrivateMessage] = useState('');
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomGameType, setNewRoomGameType] = useState<GameType>('Genel');
  const [isCreatingRoom, setIsCreatingRoom] = useState(false);
  const [isNewRoomPrivate, setIsNewRoomPrivate] = useState(false);
  const [newRoomPin, setNewRoomPin] = useState('1234');
  const [isNewRoomListed, setIsNewRoomListed] = useState(true);
  const [pinModalRoom, setPinModalRoom] = useState<Room | null>(null);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isRoomSettingsOpen, setIsRoomSettingsOpen] = useState(false);
  const [isInvitationsOpen, setIsInvitationsOpen] = useState(false);
  const [isAccessibilityModalOpen, setIsAccessibilityModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [guestName, setGuestName] = useState(() => {
    try {
      const saved = localStorage.getItem('bulu_last_username');
      if (saved) return saved;
      const stored = localStorage.getItem('bulu_guest_user');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.displayName) return parsed.displayName;
      }
    } catch (e) {}
    return '';
  });
  const [guestPassword, setGuestPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [rememberMe, setRememberMe] = useState(true);
  const [authErrorMessage, setAuthErrorMessage] = useState<string | null>(null);
  const [authSuccessMessage, setAuthSuccessMessage] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [announcementAssertiveness, setAnnouncementAssertiveness] = useState<'polite' | 'assertive'>('assertive');
  const [activeTypingBots, setActiveTypingBots] = useState<string[]>([]);
  const [activeSpeakingBots, setActiveSpeakingBots] = useState<string[]>([]);
  const announceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const announce = (
    msg: string,
    assertiveness: 'polite' | 'assertive' = 'assertive',
    enableTts?: boolean
  ) => {
    if (announceTimeoutRef.current) clearTimeout(announceTimeoutRef.current);
    setAnnouncement(msg);
    setAnnouncementAssertiveness(assertiveness);
    globalAnnounce(msg, assertiveness, enableTts);
    announceTimeoutRef.current = setTimeout(() => setAnnouncement(''), 4000);
  };

  useEffect(() => {
    const unsubSpeaking = subscribeBotSpeaking((botName, isSpeaking) => {
      setActiveSpeakingBots(prev => isSpeaking ? Array.from(new Set([...prev, botName])) : prev.filter(b => b !== botName));
    });
    const unsubTyping = subscribeBotTyping((botName, isTyping) => {
      setActiveTypingBots(prev => isTyping ? Array.from(new Set([...prev, botName])) : prev.filter(b => b !== botName));
      if (isTyping) {
        announce(`${botName} cevap hazırlıyor...`, 'polite', false);
      }
    });
    return () => {
      unsubSpeaking();
      unsubTyping();
    };
  }, []);
  const roomChatContainerRef = useRef<HTMLDivElement>(null);
  const privateChatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Purge legacy local storage accounts if database was cleaned
    purgeLegacyAuthCacheIfNeeded();

    // Check if user returned from Google Redirect login
    getRedirectResult(auth).then((result) => {
      if (result?.user) {
        setUser(result.user);
        announce(`Hoş geldiniz, ${result.user.displayName || 'Oyuncu'}!`);
      }
    }).catch((err) => {
      console.warn('Redirect login result check:', err);
    });

    // Check if user is stored locally in localStorage (offline/APK fast restore)
    const storedUser = localStorage.getItem('bulu_guest_user');
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        if (parsed?.uid && parsed?.displayName) {
          setUser(parsed as any);
        }
      } catch (e) {
        console.warn('Local user restore error:', e);
      }
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        localStorage.setItem('bulu_guest_user', JSON.stringify({
          uid: firebaseUser.uid,
          displayName: firebaseUser.displayName || 'Oyuncu',
          email: firebaseUser.email || '',
          photoURL: firebaseUser.photoURL || ''
        }));
        try {
          const userDoc = doc(db, 'users', firebaseUser.uid);
          await setDoc(userDoc, {
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName || 'İsimsiz Oyuncu',
            photoURL: firebaseUser.photoURL || '',
            email: firebaseUser.email || '',
            lastSeen: serverTimestamp()
          }, { merge: true });
        } catch (dbErr) {
          console.warn('User profile sync error:', dbErr);
        }
        announce('Giriş yapıldı. Hoş geldiniz, ' + (firebaseUser.displayName || 'Oyuncu'));
      } else {
        const currentLocal = localStorage.getItem('bulu_guest_user');
        if (!currentLocal) {
          setUser(null);
          setActiveRoom(null);
          announce('Çıkış yapıldı.');
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const activeRoomRef = useRef<Room | null>(null);
  useEffect(() => {
    activeRoomRef.current = activeRoom;
  }, [activeRoom]);

  // Check if a room is stale or deserted (completely abandoned with no humans for > 15 mins, or inactive for > 45 mins)
  const isRoomStale = useCallback((r: Room): boolean => {
    // If this client is currently in this room, it is NEVER stale
    if (activeRoomRef.current?.id === r.id) return false;

    const now = Date.now();
    const humanPlayers = (r.players || []).filter(pId => !(r.botIds || []).includes(pId));
    
    // Check if there is an active ongoing game
    const hasActiveGame = !!(
      (r.twentyOneState && r.twentyOneState.phase !== 'game_finished') ||
      (r.farmState && r.farmState.phase !== 'waiting' && r.farmState.phase !== 'game_finished') ||
      (r.battleshipState && r.battleshipState.phase !== 'finished' && !r.battleshipState.winner) ||
      (r.tombalaState && r.tombalaState.isPlaying) ||
      (r.katilKimState && r.katilKimState.phase !== 'waiting' && r.katilKimState.phase !== 'finished') ||
      (r.triviaState && r.triviaState.stage !== 'waiting' && r.triviaState.stage !== 'game_finished') ||
      (r.sesliPistState && r.sesliPistState.status === 'playing') ||
      (r.kingdomBattleState && r.kingdomBattleState.phase !== 'waiting' && r.kingdomBattleState.phase !== 'game_finished') ||
      (r.memoryGameState && r.memoryGameState.stage !== 'waiting' && r.memoryGameState.stage !== 'game_finished')
    );

    // If game is actively ongoing, never consider it stale unless inactive for > 60 minutes
    const lastActive = r.lastActiveAt || r.createdAtEpoch || (r.createdAt?.toMillis ? r.createdAt.toMillis() : null);
    const elapsedMs = lastActive ? now - lastActive : 0;

    // If no human players at all:
    if (humanPlayers.length === 0) {
      // Allow at least 10 minutes grace period
      if (lastActive && elapsedMs > 600000) return true;
      return false;
    }

    if (hasActiveGame) {
      return elapsedMs > 3600000; // 60 minutes for active game
    }

    if (lastActive) {
      // In waiting/playing: 45 minutes of complete inactivity
      if (elapsedMs > 2700000) return true;
    }

    return false;
  }, []);

  // Automatic & Manual cleaner for empty, stale or deserted rooms
  const purgeEmptyAndDesertedRooms = async (roomsToCheck?: Room[]) => {
    try {
      const list = roomsToCheck || rooms;
      let count = 0;
      for (const r of list) {
        if (r.id !== activeRoomRef.current?.id && isRoomStale(r)) {
          try {
            await deleteDoc(doc(db, 'rooms', r.id));
            count++;
            console.log(`Otomatik kapatılan sahipsiz/inaktif masa: ${r.name} (${r.id})`);
          } catch (delErr) {
            console.warn(`Masa silinemedi (${r.id}):`, delErr);
          }
        }
      }
      return count;
    } catch (err) {
      console.warn('Boş odaları temizleme genel hatası:', err);
      return 0;
    }
  };

  const handleManualPurgeRooms = async () => {
    announce('Boş ve terk edilmiş masalar kontrol ediliyor...');
    const count = await purgeEmptyAndDesertedRooms();
    if (count > 0) {
      soundEffects.playCardFlip();
      announce(`Terk edilmiş ve kimsenin oynamadığı ${count} masa başarıyla kapatıldı.`);
    } else {
      announce('Tüm masalar kontrol edildi. Şu anda kapatılması gereken boş masa bulunmuyor.');
    }
  };

  // Lobby rooms query
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'rooms'), orderBy('createdAt', 'desc'), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const rawRooms = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Room));
      
      // Filter non-stale rooms for display
      const activeRoomsList = rawRooms.filter(r => !isRoomStale(r));
      setRooms(activeRoomsList);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'rooms');
      console.error('Rooms snapshot error:', error);
    });

    // Periodic sweep every 2 minutes for truly deserted rooms (> 15-45 mins inactive)
    const intervalId = setInterval(() => {
      purgeEmptyAndDesertedRooms();
    }, 120000);

    return () => {
      unsubscribe();
      clearInterval(intervalId);
    };
  }, [user, isRoomStale]);

  // Dedicated realtime listener for the currently active room document
  useEffect(() => {
    if (!activeRoom?.id || !user) return;

    const roomDocRef = doc(db, 'rooms', activeRoom.id);
    const unsubscribe = onSnapshot(roomDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = { id: docSnap.id, ...docSnap.data() } as Room;
        setActiveRoom(prev => {
          if (!prev || JSON.stringify(prev) !== JSON.stringify(data)) {
            return data;
          }
          return prev;
        });
      } else {
        // Document was explicitly deleted
        setActiveRoom(null);
        announce('Bulunduğunuz masa kapatıldı.');
      }
    }, (error) => {
      console.warn('Active room sync error:', error);
    });

    return () => unsubscribe();
  }, [activeRoom?.id, user]);

  // Reliable Heartbeat mechanism: every 30s writes heartbeat for active room
  useEffect(() => {
    if (!activeRoom?.id || !user) return;

    const roomId = activeRoom.id;
    // Send immediate heartbeat on join/enter
    updateDoc(doc(db, 'rooms', roomId), {
      lastActiveAt: Date.now()
    }).catch(() => {});

    const interval = setInterval(() => {
      updateDoc(doc(db, 'rooms', roomId), {
        lastActiveAt: Date.now()
      }).catch(() => {});
    }, 30000);

    return () => clearInterval(interval);
  }, [activeRoom?.id, user?.uid]);

  // Window unload / tab close listener to clean up or remove player immediately
  useEffect(() => {
    const handleUnload = () => {
      const currentActive = activeRoomRef.current;
      if (!currentActive || !user) return;
      const humanPlayers = (currentActive.players || []).filter(pId => !(currentActive.botIds || []).includes(pId));
      const remainingHumans = humanPlayers.filter(pId => pId !== user.uid);
      if (currentActive.createdBy === user.uid || remainingHumans.length === 0) {
        deleteDoc(doc(db, 'rooms', currentActive.id)).catch(() => {});
      } else {
        updateDoc(doc(db, 'rooms', currentActive.id), {
          players: arrayRemove(user.uid),
          lastActiveAt: Date.now()
        }).catch(() => {});
      }
    };

    window.addEventListener('beforeunload', handleUnload);
    return () => {
      window.removeEventListener('beforeunload', handleUnload);
    };
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'users'), limit(35));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersData = snapshot.docs.map(doc => doc.data() as UserProfile);
      setAllUsers(usersData);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'users');
      console.error('Users snapshot error:', error);
    });
    return () => unsubscribe();
  }, [user]);

  // Wake lock management for active games
  useEffect(() => {
    if (activeRoom) {
      wakeLockController.requestLock();
    } else {
      wakeLockController.releaseLock();
    }
    return () => {
      wakeLockController.releaseLock();
    };
  }, [activeRoom]);

  // Listen for game completion in active room and automatically record stats
  const recordedGameSessionRef = useRef<string | null>(null);

  useEffect(() => {
    if (!user || !activeRoom) {
      recordedGameSessionRef.current = null;
      return;
    }

    const { gameType, id: roomId, name: roomName } = activeRoom;
    let isFinished = false;
    let isWon = false;
    let sessionId = '';

    if (gameType === 'Tombala' && activeRoom.tombalaState?.tombalaWinner) {
      isFinished = true;
      const winnerName = activeRoom.tombalaState.tombalaWinner;
      const myDisplayName = user.displayName || 'Oyuncu';
      isWon = winnerName === myDisplayName || winnerName === user.uid;
      sessionId = `tombala_${roomId}_${winnerName}`;
    } else if (gameType === 'Katil Kim' && activeRoom.katilKimState?.phase === 'finished') {
      isFinished = true;
      const winnerSide = activeRoom.katilKimState.winner;
      sessionId = `katilkim_${roomId}_${winnerSide}_${activeRoom.katilKimState.dayCount}`;
      isWon = false; // base played stat
    } else if (gameType === 'Amiral Batti' && activeRoom.battleshipState?.phase === 'finished') {
      isFinished = true;
      const winnerId = activeRoom.battleshipState.winner;
      isWon = winnerId === user.uid;
      sessionId = `battleship_${roomId}_${winnerId}`;
    } else if (gameType === 'Sesli Pist' && activeRoom.sesliPistState?.status === 'finished') {
      isFinished = true;
      const winnerId = activeRoom.sesliPistState.winner;
      isWon = winnerId === user.uid;
      sessionId = `seslipist_${roomId}_${winnerId}`;
    } else if (gameType === 'Bilgi Yarisi' && activeRoom.triviaState?.stage === 'game_finished') {
      isFinished = true;
      const winnerIds = activeRoom.triviaState.winnerIds || [];
      isWon = winnerIds.includes(user.uid);
      sessionId = `trivia_${roomId}_${activeRoom.triviaState.totalQuestions}`;
    }

    if (isFinished && sessionId && recordedGameSessionRef.current !== sessionId) {
      recordedGameSessionRef.current = sessionId;
      recordUserGameResult(user.uid, gameType, isWon, sessionId, roomName);
    }
  }, [user, activeRoom]);

  const prevActiveRoomIdRef = useRef<string | null>(null);
  const prevRoomPlayersRef = useRef<string[]>([]);
  const prevRoomBotsRef = useRef<string[]>([]);

  useEffect(() => {
    if (!activeRoom) {
      prevActiveRoomIdRef.current = null;
      prevRoomPlayersRef.current = [];
      prevRoomBotsRef.current = [];
      return;
    }

    const currentPlayers = activeRoom.players || [];
    const currentBots = activeRoom.botIds || [];

    // If switching or entering room fresh, record initial members without false announcement
    if (prevActiveRoomIdRef.current !== activeRoom.id) {
      prevActiveRoomIdRef.current = activeRoom.id;
      prevRoomPlayersRef.current = currentPlayers;
      prevRoomBotsRef.current = currentBots;
      return;
    }

    // Check new human players joining
    const newlyJoined = currentPlayers.filter(id => !(prevRoomPlayersRef.current || []).includes(id));
    newlyJoined.forEach(playerId => {
      if (playerId !== user?.uid) {
        const found = allUsers.find(u => u.uid === playerId);
        const name = found?.displayName || (activeRoom.createdBy === playerId ? activeRoom.creatorName : 'Bir oyuncu');
        globalAnnounce(`${name} masaya giriş yaptı.`, 'assertive');
        soundEffects.playJoin();
      }
    });

    // Check human players leaving
    const leftPlayers = (prevRoomPlayersRef.current || []).filter(id => !currentPlayers.includes(id));
    leftPlayers.forEach(playerId => {
      if (playerId !== user?.uid) {
        const found = allUsers.find(u => u.uid === playerId);
        const name = found?.displayName || 'Bir oyuncu';
        globalAnnounce(`${name} masadan ayrıldı.`, 'polite');
        soundEffects.playLeave();
      }
    });

    // Check bots added
    const newlyAddedBots = currentBots.filter(id => !(prevRoomBotsRef.current || []).includes(id));
    newlyAddedBots.forEach(botId => {
      const botName = activeRoom.botNames?.[botId] || `Bot ${botId.split('_')[1]}`;
      globalAnnounce(`${botName} masaya eklendi.`, 'polite');
    });

    prevRoomPlayersRef.current = currentPlayers;
    prevRoomBotsRef.current = currentBots;
  }, [activeRoom, allUsers, user?.uid]);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'invitations'), 
      or(where('toId', '==', user.uid), where('fromId', '==', user.uid)),
      orderBy('timestamp', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const invitesData = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as Invitation))
        .filter(inv => inv.toId === user.uid && inv.status === 'pending');
      setInvitations(invitesData);
      if (invitesData.length > 0) {
        announce(`Yeni bir oyun davetiniz var: ${invitesData[0].roomName}`);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'invitations');
      console.error('Invitations snapshot error:', error);
    });
    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'friendships'),
      or(where('user1Id', '==', user.uid), where('user2Id', '==', user.uid))
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const friendsData = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as Friendship));
      setFriendships(friendsData);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'friendships');
      console.error('Friendships snapshot error:', error);
    });
    return () => unsubscribe();
  }, [user]);

  const prevPrivateMessageIdsRef = useRef<Set<string>>(new Set());
  const initialPrivateMessagesLoadedRef = useRef<boolean>(false);

  // Global private messages subscription for the authenticated user
  useEffect(() => {
    if (!user) {
      setAllPrivateMessages([]);
      prevPrivateMessageIdsRef.current = new Set();
      initialPrivateMessagesLoadedRef.current = false;
      return;
    }

    const q = query(
      collection(db, 'privateMessages'), 
      or(where('fromId', '==', user.uid), where('toId', '==', user.uid)),
      orderBy('timestamp', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PrivateMessage));
      setAllPrivateMessages(msgsData);

      // Real-time audio and screen reader announcement for new private messages
      if (initialPrivateMessagesLoadedRef.current) {
        const newlyReceived = msgsData.filter(m => !prevPrivateMessageIdsRef.current.has(m.id) && m.toId === user.uid);
        newlyReceived.forEach(msg => {
          const sender = allUsers.find(u => u.uid === msg.fromId);
          const senderName = sender?.displayName || 'Bir kullanıcı';
          announce(`${senderName} size özel bir mesaj gönderdi: "${msg.text}"`);
          soundEffects.playJoin();
        });
      } else {
        initialPrivateMessagesLoadedRef.current = true;
      }

      prevPrivateMessageIdsRef.current = new Set(msgsData.map(m => m.id));
      if (privateChatContainerRef.current) {
        privateChatContainerRef.current.scrollTop = privateChatContainerRef.current.scrollHeight;
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'privateMessages');
      console.error('Private messages snapshot error:', error);
    });

    return () => unsubscribe();
  }, [user?.uid, allUsers]);

  const markMessagesAsReadFromUser = async (senderUid: string) => {
    if (!user) return;
    const unreadFromSender = allPrivateMessages.filter(m => m.toId === user.uid && m.fromId === senderUid && !m.read);
    for (const msg of unreadFromSender) {
      try {
        await updateDoc(doc(db, 'privateMessages', msg.id), { read: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `privateMessages/${msg.id}`);
        console.error('Error marking private message as read:', err);
      }
    }
  };

  const openPrivateChatWithUser = (targetUser: UserProfile) => {
    setActiveFriend(targetUser);
    setCurrentView('friends');
    markMessagesAsReadFromUser(targetUser.uid);
    announce(`${targetUser.displayName} ile özel sohbet açıldı.`);
  };

  // Auto mark messages as read when activeFriend is open in friends view
  useEffect(() => {
    if (activeFriend && currentView === 'friends' && user) {
      markMessagesAsReadFromUser(activeFriend.uid);
    }
  }, [activeFriend?.uid, currentView, allPrivateMessages, user?.uid]);

  const seenRoomMessageIdsRef = useRef<Set<string>>(new Set());
  const initialMessagesLoadedRef = useRef<boolean>(false);

  useEffect(() => {
    if (!activeRoom) {
      initialMessagesLoadedRef.current = false;
      seenRoomMessageIdsRef.current.clear();
      return;
    }
    initialMessagesLoadedRef.current = false;
    seenRoomMessageIdsRef.current.clear();

    const q = query(collection(db, 'rooms', activeRoom.id, 'messages'), orderBy('timestamp', 'asc'), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const messagesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message));
      setMessages(messagesData);
      if (roomChatContainerRef.current) {
        roomChatContainerRef.current.scrollTop = roomChatContainerRef.current.scrollHeight;
      }

      // Chat TTS & Screen Reader Live Announcements:
      if (initialMessagesLoadedRef.current) {
        const newlyReceived = messagesData.filter(m => !seenRoomMessageIdsRef.current.has(m.id));
        newlyReceived.forEach(msg => {
          seenRoomMessageIdsRef.current.add(msg.id);
          if (msg.senderId !== user?.uid) {
            const isBot = msg.senderName.includes('🤖') || (activeRoom.botIds || []).some(bId => msg.senderName.includes(activeRoom.botNames?.[bId] || ''));
            const cleanSender = msg.senderName.replace('🤖', '').trim();
            const announceMessage = isBot 
              ? `Bot ${cleanSender}: ${msg.text}` 
              : `${cleanSender}: ${msg.text}`;
            
            // Audio cue for incoming message
            soundEffects.playMessageReceived();

            // Pass announcement with ASSERTIVE priority so Screen Readers (TalkBack, NVDA, VoiceOver, JAWS)
            // announce immediately without being delayed or swallowed
            if (isBot) {
              announce(announceMessage, 'assertive', false);
              if (getChatTtsEnabled()) {
                speakAsBot(cleanSender, announceMessage);
              }
            } else {
              announce(announceMessage, 'assertive', getChatTtsEnabled());
            }
          }
        });
      } else {
        messagesData.forEach(m => seenRoomMessageIdsRef.current.add(m.id));
        initialMessagesLoadedRef.current = true;
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `rooms/${activeRoom.id}/messages`);
      console.error('Messages snapshot error:', error);
    });
    return () => unsubscribe();
  }, [activeRoom?.id, user?.uid]);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setAuthErrorMessage(null);
    setAuthSuccessMessage(null);
    announce('Google ile giriş penceresi açılıyor...');
    
    // Check if running in mobile WebView/APK where Google Auth restricts webview login (Disallowed User-Agent 403)
    const isMobileOrApkEnv = isRunningInMobileOrApk();

    try {
      // First attempt standard popup
      const result = await signInWithPopup(auth, googleProvider);
      if (result?.user) {
        soundEffects.playLevelUp();
        announce(`Google ile giriş yapıldı. Hoş geldiniz, ${result.user.displayName || 'Oyuncu'}!`);
      }
    } catch (error: any) {
      const code = error?.code || '';
      const msg = error?.message || '';
      console.warn('Google popup auth status:', code, msg);

      // If user simply closed the popup, cancel quietly
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        announce('Giriş işlemi iptal edildi.');
        setIsLoggingIn(false);
        return;
      }

      // If in mobile WebView or popup is blocked, attempt redirect flow
      if (isMobileOrApkEnv || code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
        try {
          announce('Yönlendirmeli giriş başlatılıyor...');
          await signInWithRedirect(auth, googleProvider);
          return; // Browser will navigate
        } catch (redirectErr: any) {
          console.warn('Google redirect attempt failed:', redirectErr);
        }
      }

      // If Google sign-in fails due to WebView security restriction (Google 403 disallowed_useragent)
      // Provide a helpful, clear fallback so user is never stranded
      const isWebViewRestriction = msg.includes('disallowed_useragent') || 
                                   code === 'auth/disallowed-user-agent' || 
                                   code === 'auth/web-storage-unsupported' ||
                                   isMobileOrApkEnv;

      if (isWebViewRestriction) {
        const guidanceMsg = 'Google güvenlik politikası mobil APK/WebView içinde doğrudan hesap bağlamayı sınırlandırmaktadır. Lütfen yukarıdaki "Tek Tıkla Hızlı Oyna" veya "Kullanıcı Adı ile Giriş" seçeneğini kullanın; tüm oyunlar ve sohbetler eksiksiz çalışmaktadır.';
        setAuthErrorMessage(guidanceMsg);
        announce(guidanceMsg);
        soundEffects.playBuzzer();
      } else {
        const fallbackMsg = `Google ile giriş yapılamadı (${error?.message || 'Bağlantı hatası'}). Lütfen kullanıcı adınızla giriş yapmayı deneyin.`;
        setAuthErrorMessage(fallbackMsg);
        announce(fallbackMsg);
        soundEffects.playBuzzer();
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Instant Guest Entry (Standard Mobile Gaming Feature)
  const handleQuickPlay = async () => {
    setIsLoggingIn(true);
    setAuthErrorMessage(null);
    setAuthSuccessMessage(null);
    triggerHaptic('light');
    announce('Hızlı misafir oturumu hazırlanıyor...');

    try {
      const authResult = await createQuickGuestSession(guestName.trim() || undefined);
      if (authResult.success && authResult.user) {
        const guestUser = authResult.user;
        const userSession = {
          uid: guestUser.uid,
          displayName: guestUser.displayName || 'Oyuncu',
          photoURL: '',
          email: ''
        };

        if (rememberMe) {
          localStorage.setItem('bulu_guest_user', JSON.stringify(userSession));
        }
        localStorage.setItem('bulu_last_username', guestUser.displayName);

        setUser(userSession as any);
        soundEffects.playLevelUp();
        triggerHaptic('success');
        announce(`Hoş geldiniz ${guestUser.displayName}! Hızlı oturum ile oyuna bağlandınız.`);
      } else {
        throw new Error(authResult.error || 'Misafir oturumu açılamadı');
      }
    } catch (err: any) {
      console.error('Quick play error:', err);
      const errTxt = err?.message || 'Misafir girişi başlatılırken bir sorun oluştu. Lütfen kullanıcı adınızı yazıp giriş yapın.';
      setAuthErrorMessage(errTxt);
      announce(errTxt);
      soundEffects.playBuzzer();
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleGuestLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthErrorMessage(null);
    setAuthSuccessMessage(null);
    const chosenName = guestName.trim();
    const chosenPassword = guestPassword.trim();

    if (!chosenName) {
      const msg = 'Lütfen kullanıcı / oyuncu adınızı girin.';
      setAuthErrorMessage(msg);
      announce(msg);
      soundEffects.playBuzzer();
      triggerHaptic('warning');
      document.getElementById('guest-name-input')?.focus({ preventScroll: true });
      return;
    }

    if (chosenName.length < 2) {
      const msg = 'Kullanıcı adınız en az 2 karakter olmalıdır.';
      setAuthErrorMessage(msg);
      announce(msg);
      soundEffects.playBuzzer();
      triggerHaptic('warning');
      document.getElementById('guest-name-input')?.focus({ preventScroll: true });
      return;
    }

    if (!chosenPassword) {
      const msg = authMode === 'register' 
        ? 'Lütfen hesabınızı korumak için en az 3 karakterli bir şifre belirleyin.' 
        : 'Lütfen profil şifrenizi girin.';
      setAuthErrorMessage(msg);
      announce(msg);
      soundEffects.playBuzzer();
      triggerHaptic('warning');
      document.getElementById('guest-password-input')?.focus({ preventScroll: true });
      return;
    }

    if (chosenPassword.length < 3) {
      const msg = 'Şifreniz en az 3 karakter uzunluğunda olmalıdır.';
      setAuthErrorMessage(msg);
      announce(msg);
      soundEffects.playBuzzer();
      triggerHaptic('warning');
      document.getElementById('guest-password-input')?.focus({ preventScroll: true });
      return;
    }

    setIsLoggingIn(true);
    triggerHaptic('light');
    announce(`${chosenName} hesabı doğrulanıyor, lütfen bekleyin...`);
    
    // Save last entered username
    try {
      localStorage.setItem('bulu_last_username', chosenName);
    } catch (e) {}

    try {
      const authResult = await authenticateOrRegisterAccount(chosenName, chosenPassword, authMode);

      if (!authResult.success || !authResult.user) {
        const errorText = authResult.error || 'Giriş yapılamadı. Lütfen şifrenizi kontrol edip tekrar deneyin.';
        setAuthErrorMessage(errorText);
        announce(errorText);
        soundEffects.playBuzzer();
        triggerHaptic('error');
        setIsLoggingIn(false);
        return;
      }

      const verifiedUser = authResult.user;
      const userSession = {
        uid: verifiedUser.uid,
        displayName: verifiedUser.displayName || chosenName,
        photoURL: verifiedUser.photoURL || '',
        email: verifiedUser.email || ''
      };

      // Save user session locally for APK & persistent login if rememberMe is enabled
      if (rememberMe) {
        localStorage.setItem('bulu_guest_user', JSON.stringify(userSession));
      } else {
        sessionStorage.setItem('bulu_guest_user', JSON.stringify(userSession));
        localStorage.removeItem('bulu_guest_user');
      }

      setUser(userSession as any);
      setGuestPassword('');
      setAuthErrorMessage(null);
      triggerHaptic('success');

      if (authResult.isNewAccount) {
        soundEffects.playLevelUp();
        announce(`Tebrikler ${chosenName}! Profiliniz başarıyla oluşturuldu ve şifrenizle koruma altına alındı.`);
      } else {
        soundEffects.playCardFlip();
        announce(`Tekrar hoş geldiniz, ${chosenName}! Profiliniz, arkadaş listeniz ve istatistikleriniz yüklendi.`);
      }
    } catch (authError: any) {
      console.error('Login error:', authError);
      const errMsg = 'Bağlantı hatası oluştu. Çevrimdışı modda oturumunuz kaydedildi, oyuna giriş yapabilirsiniz.';
      setAuthErrorMessage(errMsg);
      announce(errMsg);
      soundEffects.playBuzzer();
      triggerHaptic('error');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    localStorage.removeItem('bulu_guest_user');
    if (activeRoom && user) {
      const humanPlayers = (activeRoom.players || []).filter(pId => !(activeRoom.botIds || []).includes(pId));
      const remainingHumans = humanPlayers.filter(pId => pId !== user.uid);
      if (activeRoom.createdBy === user.uid || remainingHumans.length === 0) {
        try {
          await deleteDoc(doc(db, 'rooms', activeRoom.id));
        } catch (error) {
          console.error('Oda silme hatası:', error);
        }
      } else {
        try {
          await updateDoc(doc(db, 'rooms', activeRoom.id), {
            players: arrayRemove(user.uid)
          });
        } catch (error) {
          console.error('Odadan ayrılma hatası:', error);
        }
      }
    }
    try {
      await signOut(auth);
    } catch (e) {
      console.warn('Signout warning:', e);
    }
    setUser(null);
    setActiveRoom(null);
    announce('Çıkış yapıldı.');
  };

  const createRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    soundEffects.playUiClick();
    if (!newRoomName.trim() || !user) return;
    try {
      const now = Date.now();
      const roomData = {
        name: newRoomName.trim(),
        gameType: newRoomGameType,
        createdBy: user.uid,
        creatorName: user.displayName || 'Oyuncu',
        createdAt: serverTimestamp(),
        createdAtEpoch: now,
        lastActiveAt: now,
        status: 'waiting',
        players: [user.uid],
        isPrivate: isNewRoomPrivate,
        isPasswordProtected: isNewRoomPrivate,
        accessType: isNewRoomPrivate ? 'password' : 'public',
        roomPin: isNewRoomPrivate ? (newRoomPin.trim() || '1234') : null,
        password: isNewRoomPrivate ? (newRoomPin.trim() || '1234') : null,
        isListed: isNewRoomListed
      };
      const docRef = await addDoc(collection(db, 'rooms'), roomData);
      setNewRoomName('');
      setNewRoomGameType('Genel');
      setIsNewRoomPrivate(false);
      setNewRoomPin('1234');
      setIsNewRoomListed(true);
      setIsCreatingRoom(false);
      setActiveRoom({ id: docRef.id, ...roomData } as Room);
      announce(`${newRoomName} odası oluşturuldu ve giriş yapıldı.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'rooms');
      announce('Oda oluşturulamadı. Lütfen yetkilerinizi kontrol edin.');
    }
  };

  const handleAttemptJoinRoom = (targetRoom: Room, bypassPin = false) => {
    const isCreator = targetRoom.createdBy === user?.uid;
    const isAlreadyPlayer = (targetRoom.players || []).includes(user?.uid || '');
    const isProtected = !!targetRoom.isPrivate || !!targetRoom.isPasswordProtected;

    if (isProtected && !isCreator && !isAlreadyPlayer && !bypassPin) {
      setPinModalRoom(targetRoom);
      return;
    }
    joinRoom(targetRoom);
  };

  const joinRoom = async (room: Room) => {
    soundEffects.playUiClick();
    if (activeRoom && activeRoom.id !== room.id && user) {
      const humanPlayers = (activeRoom.players || []).filter(pId => !(activeRoom.botIds || []).includes(pId));
      const remainingHumans = humanPlayers.filter(pId => pId !== user.uid);
      if (activeRoom.createdBy === user.uid || remainingHumans.length === 0) {
        try {
          await deleteDoc(doc(db, 'rooms', activeRoom.id));
        } catch (error) {
          console.error('Oda silme hatası:', error);
        }
      } else {
        try {
          await updateDoc(doc(db, 'rooms', activeRoom.id), {
            players: arrayRemove(user.uid),
            lastActiveAt: Date.now()
          });
        } catch (error) {
          console.error('Odadan ayrılma hatası:', error);
        }
      }
    }
    
    if (user && !(room.players || []).includes(user.uid)) {
      try {
        await updateDoc(doc(db, 'rooms', room.id), {
          players: arrayUnion(user.uid),
          lastActiveAt: Date.now()
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `rooms/${room.id}`);
        console.error('Odaya katılma hatası:', error);
      }
    } else if (user) {
      updateDoc(doc(db, 'rooms', room.id), {
        lastActiveAt: Date.now()
      }).catch(() => {});
    }
    
    setActiveRoom(room);
    announce(`${room.name} odasına giriş yapıldı.`);
  };

  const leaveRoom = async () => {
    if (activeRoom && user) {
      const humanPlayers = (activeRoom.players || []).filter(pId => !(activeRoom.botIds || []).includes(pId));
      const remainingHumans = humanPlayers.filter(pId => pId !== user.uid);
      if (activeRoom.createdBy === user.uid || remainingHumans.length === 0) {
        try {
          await deleteDoc(doc(db, 'rooms', activeRoom.id));
          announce(`${activeRoom.name} odası kapatıldı.`);
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, `rooms/${activeRoom.id}`);
          console.error('Oda silme hatası:', error);
        }
      } else {
        try {
          await updateDoc(doc(db, 'rooms', activeRoom.id), {
            players: arrayRemove(user.uid)
          });
          announce(`${activeRoom.name} odasından ayrıldınız.`);
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `rooms/${activeRoom.id}`);
          console.error('Odadan ayrılma hatası:', error);
        }
      }
    }
    setActiveRoom(null);
  };

  const sendInvitation = async (targetUser: UserProfile) => {
    if (!user || !activeRoom) return;
    try {
      await addDoc(collection(db, 'invitations'), {
        fromId: user.uid,
        fromName: user.displayName || 'Oyuncu',
        toId: targetUser.uid,
        roomId: activeRoom.id,
        roomName: activeRoom.name,
        status: 'pending',
        timestamp: serverTimestamp()
      });
      announce(`${targetUser.displayName} kullanıcısına davet gönderildi.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'invitations');
      console.error('Davet gönderme hatası:', error);
    }
  };

  const handleInvitation = async (invite: Invitation, status: 'accepted' | 'declined') => {
    try {
      const inviteRef = doc(db, 'invitations', invite.id);
      await setDoc(inviteRef, { status }, { merge: true });
      if (status === 'accepted') {
        const roomRef = doc(db, 'rooms', invite.roomId);
        const roomSnap = await getDoc(roomRef);
        if (roomSnap.exists()) {
          const roomData = { id: roomSnap.id, ...roomSnap.data() } as Room;
          handleAttemptJoinRoom(roomData, true);
          setCurrentView('lobby');
          announce(`${invite.roomName} odasına katıldınız.`);
        }
      }
      setIsInvitationsOpen(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `invitations/${invite.id}`);
      console.error('Davet işleme hatası:', error);
    }
  };

  const sendFriendRequest = async (targetUserId: string) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'friendships'), {
        user1Id: user.uid,
        user2Id: targetUserId,
        status: 'pending',
        timestamp: serverTimestamp()
      });
      announce('Arkadaşlık isteği gönderildi.');
    } catch (error) {
      console.error('Arkadaşlık isteği hatası:', error);
    }
  };

  const acceptFriendRequest = async (friendshipId: string) => {
    try {
      const ref = doc(db, 'friendships', friendshipId);
      await setDoc(ref, { status: 'accepted' }, { merge: true });
      announce('Arkadaşlık isteği kabul edildi.');
    } catch (error) {
      console.error('İstek kabul hatası:', error);
    }
  };

  const sendPrivateMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPrivateMessage.trim() || !user || !activeFriend) return;
    const sentText = newPrivateMessage.trim();
    setNewPrivateMessage('');
    soundEffects.playMessageSent();
    triggerHaptic('light');
    announce(`${activeFriend.displayName} kullanıcısına özel mesajınız gönderildi: "${sentText}"`, 'assertive', true);
    try {
      await addDoc(collection(db, 'privateMessages'), {
        fromId: user.uid,
        toId: activeFriend.uid,
        text: sentText,
        timestamp: serverTimestamp(),
        read: false
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'privateMessages');
      console.error('Özel mesaj hatası:', error);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user || !activeRoom) return;
    const sentText = newMessage.trim();
    setNewMessage('');

    // Instant tactile and audio cue
    soundEffects.playMessageSent();
    triggerHaptic('light');

    try {
      await addDoc(collection(db, 'rooms', activeRoom.id, 'messages'), {
        senderId: user.uid,
        senderName: user.displayName || 'Oyuncu',
        text: sentText,
        timestamp: serverTimestamp()
      });

      // If room has AI bots, trigger character-driven AI response
      const roomBots = activeRoom.botIds || [];
      if (roomBots.length > 0) {
        const roomId = activeRoom.id;
        const currentRoomGameType = activeRoom.gameType;
        const normalizedMsg = sentText.toLowerCase();

        // 1. Check if user directly addressed a specific bot by name or keyword
        let primaryBotId = roomBots.find(bId => {
          const bName = (activeRoom.botNames?.[bId] || '').toLowerCase();
          const firstWord = bName.split(' ')[0]; // e.g. 'ahmet' for 'Ahmet Abi'
          const lastWord = bName.split(' ').slice(-1)[0]; // e.g. 'merlyn' for 'Büyücü Merlyn'
          return bName && (
            normalizedMsg.includes(bName) || 
            (firstWord.length > 2 && normalizedMsg.includes(firstWord)) ||
            (lastWord.length > 2 && normalizedMsg.includes(lastWord))
          );
        });

        const isGroupMention = normalizedMsg.includes('botlar') || 
                               normalizedMsg.includes('herkes') || 
                               normalizedMsg.includes('beyler') || 
                               normalizedMsg.includes('arkadaşlar') ||
                               normalizedMsg.includes('@bot') ||
                               normalizedMsg.includes('sizce') ||
                               normalizedMsg.includes('kim kazanır') ||
                               normalizedMsg.includes('selam') ||
                               normalizedMsg.includes('merhaba');

        // 2. If no specific bot was mentioned, choose one naturally
        if (!primaryBotId) {
          primaryBotId = roomBots[Math.floor(Math.random() * roomBots.length)];
        }

        const primaryBotName = activeRoom.botNames?.[primaryBotId] || 'Bot';

        // Provide immediate assertive feedback to screen reader user:
        announce(`Mesajınız iletildi: "${sentText}". ${primaryBotName} cevap hazırlıyor...`, 'assertive', true);

        // 3. Extract relevant game context if an active game is currently in progress
        const gameContext: Record<string, any> = {
          gameType: currentRoomGameType,
          totalPlayers: (activeRoom.players || []).length,
          totalBots: roomBots.length,
          roomBots: roomBots.map(bId => activeRoom.botNames?.[bId] || bId)
        };

        if (activeRoom.twentyOneState) {
          gameContext.gameDetail = `21 (Blackjack) oynanıyor. Tur: ${activeRoom.twentyOneState.phase || 'aktif'}.`;
        } else if (activeRoom.sesliPistState) {
          gameContext.gameDetail = `Sesli Pişti oynanıyor. Durum: ${activeRoom.sesliPistState.status || 'aktif'}.`;
        } else if (activeRoom.battleshipState) {
          gameContext.gameDetail = `Amiral Battı savaşı sürüyor. Faz: ${activeRoom.battleshipState.phase}.`;
        } else if (activeRoom.katilKimState) {
          gameContext.gameDetail = `Katil Kim gizemi sürüyor. Faz: ${activeRoom.katilKimState.phase}, Tur: ${activeRoom.katilKimState.round}.`;
        } else if (activeRoom.tombalaState) {
          gameContext.gameDetail = `Tombala çekilişi devam ediyor. Son çekilen sayı: ${activeRoom.tombalaState.currentNumber || 'Yok'}.`;
        } else if (activeRoom.triviaState) {
          gameContext.gameDetail = `Bilgi Yarışması mücadelesi. Soru: ${(activeRoom.triviaState.currentQuestionIndex || 0) + 1}.`;
        } else if (activeRoom.kingdomBattleState) {
          const kbState = activeRoom.kingdomBattleState;
          const activePObj = kbState.activePlayerId 
            ? (kbState.players?.[kbState.activePlayerId] || (Array.isArray(kbState.players) ? (kbState.players as any[]).find((p: any) => p?.id === kbState.activePlayerId) : null))
            : null;
          const activePName = activePObj?.displayName || 'Bilinmiyor';
          gameContext.gameDetail = `Krallık Savaşları destansı strateji savaşı. Tur: ${kbState.turnCount || 1}, Faz: ${kbState.phase || 'turn_action'}, Sıra: ${activePName}. Son Olay: ${kbState.lastActionSummary || 'Savaş sürüyor'}.`;
        } else if (activeRoom.farmState) {
          const fState = activeRoom.farmState;
          const farmActiveObj = fState.activePlayerId 
            ? (fState.players?.[fState.activePlayerId] || (Array.isArray(fState.players) ? (fState.players as any[]).find((p: any) => p?.id === fState.activePlayerId) : null))
            : null;
          const farmActiveName = farmActiveObj?.displayName || 'Bilinmiyor';
          gameContext.gameDetail = `Bereketli Çiftlik hasat zamanı. Mevsim: ${fState.season || 'İlkbahar'}, Tur: ${fState.currentTurn || 1}, Sıra: ${farmActiveName}, Faz: ${fState.phase || 'turn_action'}.`;
        }

        // Primary Bot responds immediately with maximum speed
        (async () => {
          try {
            const comment = await requestBotAIComment({
              botName: primaryBotName,
              gameType: currentRoomGameType,
              situation: `Masa sohbetinde ${user.displayName || 'Oyuncu'} şu mesajı yazdı: "${sentText}"`,
              userMessage: sentText,
              actorName: user.displayName || 'Oyuncu',
              actorType: 'human_player',
              humanPlayerName: user.displayName || 'Oyuncu',
              activePlayerName: user.displayName || 'Oyuncu',
              gameContext
            });

            if (comment) {
              await addDoc(collection(db, 'rooms', roomId, 'messages'), {
                senderId: primaryBotId,
                senderName: `🤖 ${primaryBotName}`,
                text: comment,
                timestamp: serverTimestamp()
              });

              // If there are multiple bots in the room and the message was a group question or table banter,
              // have a second bot chime in to create realistic multi-character tabletop dialogue!
              const otherBots = roomBots.filter(bId => bId !== primaryBotId);
              const shouldTriggerSecondBot = otherBots.length > 0 && (isGroupMention ? Math.random() < 0.75 : Math.random() < 0.40);
              
              if (shouldTriggerSecondBot) {
                const secondaryBotId = otherBots[Math.floor(Math.random() * otherBots.length)];
                const secondaryBotName = activeRoom.botNames?.[secondaryBotId] || 'Bot';

                setTimeout(async () => {
                  try {
                    const secondComment = await requestBotAIComment({
                      botName: secondaryBotName,
                      gameType: currentRoomGameType,
                      situation: `Masa sohbetinde ${user.displayName || 'Oyuncu'} "${sentText}" yazdı, masadaki diğer bot ${primaryBotName} de az önce "${comment}" diye cevap verdi.`,
                      userMessage: `${user.displayName || 'Oyuncu'}: "${sentText}" (ve ${primaryBotName}: "${comment}")`,
                      actorName: user.displayName || 'Oyuncu',
                      actorType: 'human_player',
                      humanPlayerName: user.displayName || 'Oyuncu',
                      activePlayerName: user.displayName || 'Oyuncu',
                      gameContext
                    });

                    if (secondComment) {
                      await addDoc(collection(db, 'rooms', roomId, 'messages'), {
                        senderId: secondaryBotId,
                        senderName: `🤖 ${secondaryBotName}`,
                        text: secondComment,
                        timestamp: serverTimestamp()
                      });
                    }
                  } catch (e) {
                    console.warn('Secondary bot reply error:', e);
                  }
                }, 1400);
              }
            }
          } catch (botErr) {
            console.warn('Bot chat reply error:', botErr);
          }
        })();
      }
    } catch (error) {
      console.error('Mesaj gönderme hatası:', error);
    }
  };

  const unreadMessages = allPrivateMessages.filter(m => m.toId === user?.uid && !m.read);
  const totalUnreadCount = unreadMessages.length;

  const unreadBySender = unreadMessages.reduce<Record<string, PrivateMessage[]>>((acc, msg) => {
    if (!acc[msg.fromId]) acc[msg.fromId] = [];
    acc[msg.fromId].push(msg);
    return acc;
  }, {});

  const currentFriendPrivateMessages = allPrivateMessages.filter(m => 
    (m.fromId === user?.uid && m.toId === activeFriend?.uid) || 
    (m.fromId === activeFriend?.uid && m.toId === user?.uid)
  );

  const confirmedFriendUids = (friendships || [])
    .filter(f => f.status === 'accepted')
    .map(f => (f.user1Id === user?.uid ? f.user2Id : f.user1Id));

  const filteredRooms = rooms.filter(room => {
    if (room.isListed === false) {
      const isMine = room.createdBy === user?.uid;
      const amIn = (room.players || []).includes(user?.uid || '');
      if (!isMine && !amIn) return false;
    }
    const rName = (room?.name || '').toLowerCase();
    const rType = (room?.gameType || '').toLowerCase();
    const term = (searchTerm || '').toLowerCase();
    return rName.includes(term) || rType.includes(term);
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex flex-col items-center justify-center p-4 font-sans selection:bg-emerald-500 selection:text-black">
        <div role={announcementAssertiveness === 'assertive' ? 'alert' : 'status'} aria-live={announcementAssertiveness} className="sr-only fixed top-0 left-0">{announcement}</div>
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="max-w-md w-full text-center space-y-5 bg-neutral-900/90 border border-white/10 p-6 sm:p-8 rounded-3xl backdrop-blur-xl shadow-2xl"
        >
          {/* Brand Header */}
          <div className="space-y-1">
            <h1 className="text-4xl sm:text-5xl font-black tracking-tighter text-emerald-400 flex items-center justify-center gap-2">
              <span>BULU</span>
              <span className="text-xs px-2 py-0.5 font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full">
                Mobil APK
              </span>
            </h1>
            <p className="text-sm sm:text-base text-neutral-300 font-medium">Erişilebilir Çok Oyunculu Lobi</p>
          </div>

          {/* Quick Play Action (Mobile Games Best Practice) */}
          <div className="p-4 bg-emerald-950/40 border border-emerald-500/30 rounded-2xl text-left space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-400 font-black text-sm">
                <Zap size={18} aria-hidden="true" />
                <span>Tek Tıkla Hızlı Oyna</span>
              </div>
              <span className="text-[11px] text-emerald-300/80 font-medium">Kayıt Gerektirmez</span>
            </div>
            <p className="text-xs text-neutral-300 leading-relaxed">
              Hesap açmadan saniyeler içinde masalara katılın ve botlarla veya arkadaşlarınızla oynayın.
            </p>
            <button
              type="button"
              onClick={handleQuickPlay}
              disabled={isLoggingIn}
              className="w-full py-3 px-4 bg-emerald-500 hover:bg-emerald-400 text-black font-black rounded-xl text-base flex items-center justify-center gap-2.5 shadow-md shadow-emerald-950/40 active:scale-98 transition-all focus:ring-4 focus:ring-emerald-400 outline-none disabled:opacity-50"
              aria-label="Misafir olarak tek tıkla oyuna başla"
            >
              <Gamepad2 size={20} aria-hidden="true" />
              <span>Hemen Misafir Olarak Başla</span>
            </button>
          </div>

          {/* Divider */}
          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-white/10"></div>
            <span className="flex-shrink mx-3 text-xs uppercase tracking-widest text-neutral-400">veya kalıcı profil</span>
            <div className="flex-grow border-t border-white/10"></div>
          </div>

          {/* Login / Register Tab Selector */}
          <div className="flex p-1 bg-neutral-800/80 border border-white/10 rounded-2xl" role="tablist" aria-label="Giriş veya Kayıt Seçimi">
            <button
              type="button"
              role="tab"
              aria-selected={authMode === 'login'}
              onClick={() => {
                setAuthMode('login');
                setAuthErrorMessage(null);
                triggerHaptic('light');
              }}
              className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all ${
                authMode === 'login'
                  ? 'bg-emerald-500 text-black shadow-md'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Giriş Yap
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={authMode === 'register'}
              onClick={() => {
                setAuthMode('register');
                setAuthErrorMessage(null);
                triggerHaptic('light');
              }}
              className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all ${
                authMode === 'register'
                  ? 'bg-emerald-500 text-black shadow-md'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Yeni Kayıt Ol
            </button>
          </div>

          <form onSubmit={handleGuestLogin} className="space-y-3.5 text-left">
            {/* Error Alert Box */}
            <AnimatePresence>
              {authErrorMessage && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  role="alert"
                  aria-live="assertive"
                  className="p-3 bg-rose-950/90 border border-rose-500/80 rounded-2xl flex items-start gap-2.5 shadow-lg text-left"
                >
                  <AlertCircle className="text-rose-400 shrink-0 mt-0.5" size={18} aria-hidden="true" />
                  <div className="text-xs text-rose-200 font-medium leading-relaxed">
                    {authErrorMessage}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Username Input */}
            <div>
              <label htmlFor="guest-name-input" className="block text-xs font-bold uppercase tracking-wider text-neutral-300 mb-1 flex items-center gap-1.5">
                <UserIcon size={14} className="text-emerald-400" aria-hidden="true" />
                <span>Kullanıcı Adınız</span>
              </label>
              <input
                id="guest-name-input"
                type="text"
                value={guestName}
                onChange={(e) => {
                  setGuestName(e.target.value);
                  if (authErrorMessage) setAuthErrorMessage(null);
                }}
                placeholder="Örn: Mahmut, Can, Kaptan..."
                maxLength={24}
                autoComplete="username"
                className="w-full px-3.5 py-3 bg-neutral-800/90 border border-white/15 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-base"
                aria-label="Kullanıcı adınızı girin"
                aria-required="true"
              />
            </div>

            {/* Password Input */}
            <div>
              <label htmlFor="guest-password-input" className="block text-xs font-bold uppercase tracking-wider text-neutral-300 mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Lock size={14} className="text-emerald-400" aria-hidden="true" />
                  <span>{authMode === 'register' ? 'Şifre Belirleyin' : 'Şifreniz'}</span>
                </span>
                <span className="text-[11px] text-neutral-400 font-normal normal-case">En az 3 karakter</span>
              </label>
              <div className="relative">
                <input
                  id="guest-password-input"
                  type={showPassword ? 'text' : 'password'}
                  value={guestPassword}
                  onChange={(e) => {
                    setGuestPassword(e.target.value);
                    if (authErrorMessage) setAuthErrorMessage(null);
                  }}
                  placeholder={authMode === 'register' ? "Yeni şifre belirleyin..." : "Şifrenizi girin..."}
                  autoComplete={authMode === 'register' ? "new-password" : "current-password"}
                  className="w-full pl-3.5 pr-11 py-3 bg-neutral-800/90 border border-white/15 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-base"
                  aria-label="Profil şifrenizi girin"
                  aria-required="true"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-neutral-400 hover:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
                  title={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
                >
                  {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
            </div>

            {/* Remember Me Toggle */}
            <div className="flex items-center justify-between py-1">
              <label htmlFor="remember-me-toggle" className="flex items-center gap-2 cursor-pointer text-xs text-neutral-300">
                <input
                  id="remember-me-toggle"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-neutral-700 bg-neutral-800 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-neutral-900"
                />
                <span>Bu cihazda beni hatırla (Oto-giriş)</span>
              </label>
              <span className="text-[11px] text-emerald-400 font-medium flex items-center gap-1">
                <ShieldCheck size={13} aria-hidden="true" />
                <span>Çevrimdışı Korumalı</span>
              </span>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3.5 px-6 bg-white text-black hover:bg-neutral-200 rounded-xl font-black text-base flex items-center justify-center gap-2.5 active:scale-98 transition-all focus:ring-4 focus:ring-emerald-400 outline-none disabled:opacity-50 shadow-md"
              aria-label={isLoggingIn ? "Doğrulanıyor..." : authMode === 'register' ? "Hesabı Oluştur ve Giriş Yap" : "Giriş Yap"}
            >
              {isLoggingIn ? (
                <>
                  <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" aria-hidden="true" />
                  <span>Doğrulanıyor...</span>
                </>
              ) : authMode === 'register' ? (
                <>
                  <Sparkles size={18} aria-hidden="true" />
                  <span>Yeni Profil Oluştur</span>
                </>
              ) : (
                <>
                  <LogIn size={18} aria-hidden="true" />
                  <span>{guestName.trim() ? `${guestName.trim()} Olarak Giriş Yap` : 'Giriş Yap'}</span>
                </>
              )}
            </button>
          </form>

          {/* Secondary Google Login Section */}
          <div className="pt-1">
            <button
              type="button"
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="w-full py-2.5 px-4 bg-neutral-800/80 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-white/10 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2.5 active:scale-98 transition-all focus:ring-2 focus:ring-emerald-500 outline-none disabled:opacity-50"
              aria-label="Google hesabı ile giriş yapmayı dene"
            >
              <LogIn size={16} className="text-emerald-400" />
              <span>Google Hesabı ile Giriş Yap (Tarayıcı)</span>
            </button>
          </div>

          <p className="text-[11px] text-neutral-400 leading-relaxed pt-1">
            TalkBack, NVDA ve dokunmatik kontroller ile tam uyumlu, çevrimdışı önbellek destekli mobil yapı.
          </p>
        </motion.div>
      </div>
    );
  }

  const isAnyModalOpen = isCreatingRoom || isInviteModalOpen || isInvitationsOpen || isRoomSettingsOpen;

  return (
    <div className="min-h-screen bg-neutral-950 text-white font-sans flex flex-col">
      <div role={announcementAssertiveness === 'assertive' ? 'alert' : 'status'} aria-live={announcementAssertiveness} className="sr-only fixed top-0 left-0">{announcement}</div>
      
      <div className="flex-1 flex flex-col" aria-hidden={isAnyModalOpen}>
        {/* Header */}
        <header className="border-b border-white/10 bg-neutral-900/50 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <h1 className="text-2xl font-bold text-emerald-500 tracking-tight">BULU</h1>
            <nav className="hidden md:flex items-center gap-1" aria-label="Ana Navigasyon">
              <button 
                onClick={() => {
                  soundEffects.playUiClick();
                  setCurrentView('lobby');
                }}
                className={`relative px-4 py-2 rounded-xl flex items-center gap-2 transition-colors focus:ring-2 focus:ring-emerald-500 focus:outline-none ${currentView === 'lobby' ? 'bg-emerald-500/10 text-emerald-500' : 'text-neutral-400 hover:bg-white/5'}`}
                aria-label={totalUnreadCount > 0 ? `Lobi, ${totalUnreadCount} okunmamış özel mesaj` : 'Lobi'}
                aria-current={currentView === 'lobby' ? 'page' : undefined}
              >
                <Home size={18} aria-hidden="true" />
                <span>Lobi</span>
                {totalUnreadCount > 0 && (
                  <span 
                    className="px-1.5 py-0.5 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center animate-pulse"
                    aria-hidden="true"
                  >
                    {totalUnreadCount}
                  </span>
                )}
              </button>
              <button 
                onClick={() => {
                  soundEffects.playUiClick();
                  setCurrentView('friends');
                }}
                className={`relative px-4 py-2 rounded-xl flex items-center gap-2 transition-colors focus:ring-2 focus:ring-emerald-500 focus:outline-none ${currentView === 'friends' ? 'bg-emerald-500/10 text-emerald-500' : 'text-neutral-400 hover:bg-white/5'}`}
                aria-label={totalUnreadCount > 0 ? `Arkadaşlar, ${totalUnreadCount} okunmamış özel mesaj` : 'Arkadaşlar'}
                aria-current={currentView === 'friends' ? 'page' : undefined}
              >
                <Users size={18} aria-hidden="true" />
                <span>Arkadaşlar</span>
                {totalUnreadCount > 0 && (
                  <span 
                    className="px-1.5 py-0.5 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center"
                    aria-hidden="true"
                  >
                    {totalUnreadCount}
                  </span>
                )}
              </button>
              <button 
                onClick={() => {
                  soundEffects.playUiClick();
                  setCurrentView('profile');
                }}
                className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-colors focus:ring-2 focus:ring-emerald-500 focus:outline-none ${currentView === 'profile' ? 'bg-emerald-500/10 text-emerald-500' : 'text-neutral-400 hover:bg-white/5'}`}
                aria-label="Profil"
                aria-current={currentView === 'profile' ? 'page' : undefined}
              >
                <UserIcon size={18} aria-hidden="true" />
                <span>Profil</span>
              </button>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                soundEffects.playUiClick();
                setIsAccessibilityModalOpen(true);
              }}
              className="p-2 hover:bg-white/10 rounded-full transition-colors focus:ring-2 focus:ring-emerald-500 outline-none text-emerald-400"
              aria-label="Ekran Okuyucu ve Ses Ayarları"
              title="Ekran Okuyucu ve Ses Ayarları"
            >
              <Volume2 size={20} aria-hidden="true" />
            </button>
            <button
              onClick={() => {
                soundEffects.playUiClick();
                setIsInvitationsOpen(true);
              }}
              className="relative p-2 hover:bg-white/10 rounded-full transition-colors focus:ring-2 focus:ring-emerald-500 outline-none"
              aria-label={`Davetler, ${invitations.length} yeni davet`}
            >
              <Bell size={20} aria-hidden="true" />
              {invitations.length > 0 && (
                <span className="absolute top-0 right-0 w-4 h-4 bg-rose-500 text-[10px] font-bold rounded-full flex items-center justify-center" aria-hidden="true">
                  {invitations.length}
                </span>
              )}
            </button>
            <span className="hidden sm:block text-neutral-400 font-medium">{user.displayName}</span>
            <button
              onClick={() => {
                soundEffects.playUiClick();
                handleLogout();
              }}
              className="p-2 hover:bg-white/10 rounded-full transition-colors focus:ring-2 focus:ring-emerald-500 outline-none"
              aria-label="Çıkış yap"
            >
              <LogOut size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 pb-24 md:pb-6 flex flex-col">
        {currentView === 'lobby' && (
          <div className="flex-1 flex flex-col">
            {/* Mobile / APK Dedicated Hub on Mobile screens when not in a game */}
            {!activeRoom && (
              <div className="block md:hidden">
                <MobileLobbyHub
                  user={user}
                  rooms={rooms}
                  allUsers={allUsers}
                  onOpenCreateRoomModal={(gameType) => {
                    if (gameType) setNewRoomGameType(gameType);
                    setIsCreatingRoom(true);
                  }}
                  onJoinRoom={handleAttemptJoinRoom}
                  onOpenSettings={() => setIsAccessibilityModalOpen(true)}
                  onSelectView={setCurrentView}
                  currentView={currentView}
                  unreadPmsCount={totalUnreadCount}
                  pendingFriendRequestsCount={invitations.length}
                />
              </div>
            )}

            {/* Desktop Lobby or Active Room on any device */}
            <div className={`space-y-6 flex-1 flex flex-col ${!activeRoom ? 'hidden md:flex' : 'flex'}`}>
              {/* Unread Private Messages Section in Lobby */}
              {!activeRoom && totalUnreadCount > 0 && (
              <section 
                className="p-4 bg-rose-950/40 border-2 border-rose-500/40 rounded-3xl space-y-3 shadow-xl" 
                aria-labelledby="unread-pms-heading"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-rose-400">
                    <MessageCircle size={22} className="animate-pulse" aria-hidden="true" />
                    <h2 id="unread-pms-heading" className="font-bold text-lg text-white">
                      Okunmamış Özel Mesajlar ({totalUnreadCount})
                    </h2>
                  </div>
                  <span className="text-xs text-rose-300 bg-rose-500/20 px-2.5 py-1 rounded-full font-bold">
                    {Object.keys(unreadBySender).length} Kişiden Mesaj
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(Object.entries(unreadBySender) as [string, PrivateMessage[]][]).map(([senderId, msgs]) => {
                    const sender = allUsers.find(u => u.uid === senderId);
                    const senderName = sender?.displayName || 'Oyuncu';
                    const latestMsg = msgs[msgs.length - 1];

                    return (
                      <div 
                        key={senderId} 
                        className="p-3.5 bg-neutral-900 border border-rose-500/30 rounded-2xl flex items-center justify-between gap-3 hover:border-rose-500/60 transition-all shadow-md"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative shrink-0">
                            <div className="w-10 h-10 bg-rose-500/20 text-rose-400 border border-rose-500/40 rounded-full flex items-center justify-center font-bold text-sm">
                              {senderName[0].toUpperCase()}
                            </div>
                            <span className="absolute -top-1 -right-1 w-3 h-3 bg-rose-500 border-2 border-neutral-900 rounded-full animate-ping" aria-hidden="true" />
                            <span className="absolute -top-1 -right-1 w-3 h-3 bg-rose-500 border-2 border-neutral-900 rounded-full" aria-hidden="true" />
                          </div>
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-white text-sm truncate">{senderName}</span>
                              <span className="text-[10px] px-1.5 py-0.2 bg-rose-500 text-white rounded-full font-black shrink-0">
                                {msgs.length} yeni
                              </span>
                            </div>
                            <p className="text-xs text-neutral-300 truncate italic">
                              "{latestMsg.text}"
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            if (sender) {
                              openPrivateChatWithUser(sender);
                            } else {
                              openPrivateChatWithUser({
                                uid: senderId,
                                displayName: senderName,
                                email: '',
                                photoURL: null
                              });
                            }
                          }}
                          className="shrink-0 px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all focus:ring-2 focus:ring-rose-400 outline-none shadow"
                          aria-label={`${senderName} tarafından gönderilen ${msgs.length} mesajı oku ve cevapla`}
                        >
                          <MessageSquare size={14} aria-hidden="true" />
                          <span>Mesajı Oku</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
              {/* Room List */}
              <section className={`lg:col-span-1 space-y-4 ${activeRoom ? 'hidden lg:block' : 'block'}`} aria-labelledby="rooms-heading">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h2 id="rooms-heading" className="text-xl font-bold">Oyun Odaları</h2>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                      {rooms.length} Aktif
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        soundEffects.playUiClick();
                        handleManualPurgeRooms();
                      }}
                      className="p-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white rounded-xl transition-colors focus:ring-2 focus:ring-emerald-500 outline-none flex items-center gap-1.5 text-xs font-medium border border-white/5"
                      aria-label="Boş ve terk edilmiş masaları temizle"
                      title="Boş masaları otomatik kapat ve temizle"
                    >
                      <Sparkles size={16} className="text-amber-400" />
                      <span className="hidden sm:inline">Masaları Temizle</span>
                    </button>
                    <button
                      onClick={() => {
                        soundEffects.playUiClick();
                        setIsCreatingRoom(true);
                      }}
                      className="p-2 bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-colors focus:ring-2 focus:ring-emerald-500 outline-none flex items-center gap-1 text-sm font-semibold"
                      aria-label="Yeni oda oluştur"
                    >
                      <Plus size={20} />
                      <span className="hidden sm:inline pr-1">Yeni Masa</span>
                    </button>
                  </div>
                </div>

                {/* Accessible Settings Lobby Banner */}
                <button
                  onClick={() => {
                    soundEffects.playUiClick();
                    setIsAccessibilityModalOpen(true);
                  }}
                  className="w-full p-3 bg-neutral-900 hover:bg-neutral-800 border border-emerald-500/30 hover:border-emerald-500/60 rounded-2xl flex items-center justify-between text-left transition-all focus:ring-2 focus:ring-emerald-400 outline-none group"
                  aria-label="Ekran okuyucu ses hızı, seviyesi ve sohbet seslendirme ayarlarını aç"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl">
                      <Volume2 size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white group-hover:text-emerald-300">Ekran Okuyucu ve Ses Ayarları</p>
                      <p className="text-xs text-neutral-400">Konuşma hızı, ses seviyesi ve sohbet seslendirmesi</p>
                    </div>
                  </div>
                  <Settings size={16} className="text-neutral-400 group-hover:text-emerald-400" />
                </button>

                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" size={18} />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      announce(e.target.value ? `Arama yapılıyor: ${e.target.value}` : 'Arama temizlendi');
                    }}
                    placeholder="Oda adı veya oyun türü ara..."
                    className="w-full bg-neutral-900 border border-white/5 rounded-xl pl-10 pr-4 py-2 focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                    aria-label="Oda veya oyun türü ara"
                  />
                </div>

                <div className="space-y-3 overflow-y-auto max-h-[calc(100vh-16rem)] pr-2 custom-scrollbar">
                  {filteredRooms.length === 0 ? (
                    <p className="text-neutral-500 italic p-4 text-center border border-dashed border-white/10 rounded-2xl">
                      {searchTerm ? 'Aramanızla eşleşen oda bulunamadı.' : 'Henüz oda yok. İlk odayı sen oluştur!'}
                    </p>
                  ) : (
                    filteredRooms.map(room => {
                      const isRoomPrivate = !!room.isPrivate || !!room.isPasswordProtected;

                      return (
                        <button
                          key={room.id}
                          onClick={() => handleAttemptJoinRoom(room)}
                          className={`w-full text-left p-4 rounded-2xl border transition-all focus:ring-2 focus:ring-emerald-500 outline-none group ${
                            activeRoom?.id === room.id 
                            ? 'bg-emerald-500/10 border-emerald-500' 
                            : 'bg-neutral-900 border-white/5 hover:border-white/20'
                          }`}
                          aria-label={`${room.name} odası, ${isRoomPrivate ? 'Özel şifreli masa, ' : ''}durum: ${
                            room.status === 'waiting' ? 'Bekliyor' : room.status === 'playing' ? 'Oynanıyor' : 'Bitti'
                          }, kurucu ${room.creatorName || 'Bilinmiyor'}, ${(room.players || []).length} oyuncu var. Katılmak için tıkla.`}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold text-lg group-hover:text-emerald-400 transition-colors">{room.name}</h3>
                              {isRoomPrivate && (
                                <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-extrabold flex items-center gap-1">
                                  <Lock size={10} /> Özel Masa
                                </span>
                              )}
                            </div>
                            <div className="flex flex-col items-end gap-1">
                              <span className="text-[10px] px-1.5 py-0.5 bg-white/5 rounded text-neutral-500 uppercase tracking-widest font-black">{room.gameType}</span>
                              <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                room.status === 'waiting' ? 'bg-amber-500/10 text-amber-500' : 
                                room.status === 'playing' ? 'bg-emerald-500/10 text-emerald-500' : 
                                'bg-rose-500/10 text-rose-500'
                              }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${
                                  room.status === 'waiting' ? 'bg-amber-500 animate-pulse' : 
                                  room.status === 'playing' ? 'bg-emerald-500' : 
                                  'bg-rose-500'
                                }`} />
                                {room.status === 'waiting' ? 'Bekliyor' : room.status === 'playing' ? 'Oynanıyor' : 'Bitti'}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-neutral-400">
                            <div className="flex items-center gap-1.5">
                              <Users size={14} />
                              <span>{(room.players || []).length} / {room.maxPlayers || 10}</span>
                            </div>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </section>

              {/* Active Room / Chat */}
              <section className={`lg:col-span-2 flex flex-col bg-neutral-900 rounded-3xl border border-white/5 overflow-hidden ${!activeRoom ? 'hidden lg:flex items-center justify-center' : 'flex'}`} aria-labelledby="chat-heading">
                {activeRoom ? (
                  <>
                    <div className="p-4 border-b border-white/10 flex items-center justify-between bg-neutral-800/50">
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => setActiveRoom(null)}
                          className="lg:hidden p-2 hover:bg-white/10 rounded-full text-neutral-400 hover:text-white transition-colors"
                          aria-label="Odalara geri dön"
                          title="Odalara geri dön"
                        >
                          <ChevronLeft size={20} />
                        </button>
                        <h2 id="chat-heading" className="font-bold text-lg">{activeRoom.name}</h2>
                      </div>
                      <div className="flex items-center gap-3">
                        {totalUnreadCount > 0 && (
                          <button
                            onClick={() => {
                              const firstSenderId = Object.keys(unreadBySender)[0];
                              const senderObj = allUsers.find(u => u.uid === firstSenderId);
                              if (senderObj) openPrivateChatWithUser(senderObj);
                              else setCurrentView('friends');
                            }}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600/20 text-rose-400 border border-rose-500/30 hover:bg-rose-600/30 rounded-lg transition-colors text-xs font-bold animate-pulse focus:ring-2 focus:ring-rose-500 outline-none"
                            aria-label={`${totalUnreadCount} okunmamış özel mesaj var, okumak için tıkla`}
                          >
                            <MessageSquare size={14} />
                            <span>{totalUnreadCount} Özel Mesaj</span>
                          </button>
                        )}
                        <button
                          onClick={() => setIsInviteModalOpen(true)}
                          className="flex items-center gap-2 px-3 py-1.5 bg-emerald-600/20 text-emerald-500 hover:bg-emerald-600/30 rounded-lg transition-colors text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                          aria-label="Arkadaşlarını davet et"
                        >
                          <UserPlus size={16} />
                          <span className="hidden sm:inline">Davet Et</span>
                        </button>
                        <button 
                          onClick={() => setIsRoomSettingsOpen(true)}
                          className="flex items-center gap-2 px-3 py-1.5 bg-neutral-600/20 text-neutral-400 hover:bg-neutral-600/30 rounded-lg transition-colors text-sm font-bold focus:ring-2 focus:ring-neutral-500 outline-none"
                          aria-label="Masa Ayarları"
                        >
                          <Settings size={16} />
                          <span className="hidden sm:inline">Ayarlar</span>
                        </button>
                      </div>
                    </div>

                    {/* Unread Private Messages In-Room Alert Banner */}
                    {totalUnreadCount > 0 && (
                      <div 
                        className="p-2.5 bg-rose-950/60 border-b border-rose-500/30 flex flex-wrap items-center justify-between gap-2 text-xs"
                        role="status"
                      >
                        <div className="flex items-center gap-2 text-rose-300">
                          <MessageSquare size={14} className="text-rose-400 animate-bounce" aria-hidden="true" />
                          <span className="font-semibold">
                            {totalUnreadCount} okunmamış özel mesajınız var!
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {(Object.entries(unreadBySender) as [string, PrivateMessage[]][]).slice(0, 2).map(([sId, msgs]) => {
                            const sObj = allUsers.find(u => u.uid === sId);
                            const sName = sObj?.displayName || 'Oyuncu';
                            return (
                              <button
                                key={sId}
                                onClick={() => {
                                  if (sObj) openPrivateChatWithUser(sObj);
                                  else openPrivateChatWithUser({ uid: sId, displayName: sName, email: '', photoURL: null });
                                }}
                                className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-bold text-[11px] flex items-center gap-1 transition-colors focus:ring-1 focus:ring-rose-300 outline-none"
                                aria-label={`${sName} tarafından gönderilen ${msgs.length} mesajı oku`}
                              >
                                <span>{sName} ({msgs.length}) Oku</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                  {/* Accessible WebRTC Voice Chat Bar */}
                  <VoiceChatBar roomId={activeRoom.id} roomName={activeRoom.name} user={user} />

                  {activeRoom.gameType === 'Tombala' && (
                    <div className="flex-[2] overflow-hidden border-b border-white/10 min-h-[400px]">
                      <TombalaGame room={activeRoom} user={user} />
                    </div>
                  )}

                  {activeRoom.gameType === 'Katil Kim' && (
                    <div className="flex-[2] overflow-hidden border-b border-white/10 min-h-[400px]">
                      <KatilKimGame room={activeRoom} user={user} allUsers={allUsers} />
                    </div>
                  )}

                  {activeRoom.gameType === 'Amiral Batti' && (
                    <div className="flex-[2] overflow-hidden border-b border-white/10 min-h-[400px]">
                      <BattleshipGame room={activeRoom} user={user} />
                    </div>
                  )}

                  {activeRoom.gameType === 'Sesli Pist' && (
                    <div className="flex-[2] overflow-hidden border-b border-white/10 min-h-[400px]">
                      <SesliPistGame room={activeRoom} user={user} allUsers={allUsers} />
                    </div>
                  )}

                  {activeRoom.gameType === 'Bilgi Yarisi' && (
                    <div className="flex-[2] overflow-hidden border-b border-white/10 min-h-[400px]">
                      <TriviaGame room={activeRoom} user={user} allUsers={allUsers} />
                    </div>
                  )}

                  {activeRoom.gameType === '21 (Blackjack)' && (
                    <div className="flex-[2] overflow-hidden border-b border-white/10 min-h-[400px]">
                      <TwentyOneGame room={activeRoom} user={user} allUsers={allUsers} />
                    </div>
                  )}

                  {activeRoom.gameType === 'Krallik Savaslari' && (
                    <div className="flex-[2] overflow-hidden border-b border-white/10 min-h-[450px]">
                      <KingdomBattleGame room={activeRoom} user={user} allUsers={allUsers} />
                    </div>
                  )}

                  {activeRoom.gameType === 'Bereketli Ciftlik' && (
                    <div className="flex-[2] overflow-hidden border-b border-white/10 min-h-[450px]">
                      <FarmGame room={activeRoom} user={user} allUsers={allUsers} />
                    </div>
                  )}

                  {activeRoom.gameType === 'Hafiza Oyunu' && (
                    <div className="flex-[2] overflow-hidden border-b border-white/10 min-h-[450px]">
                      <MemoryGame room={activeRoom} user={user} allUsers={allUsers} />
                    </div>
                  )}

                  {activeRoom.gameType === 'Karanlik Masa' && (
                    <div className="flex-[2] overflow-y-auto border-b border-white/10 min-h-[500px]">
                      <KaranlikMasaGame room={activeRoom} user={user} allUsers={allUsers} onExit={() => setActiveRoom(null)} />
                    </div>
                  )}

                  <div 
                    ref={roomChatContainerRef} 
                    role="log"
                    aria-live="polite"
                    aria-relevant="additions text"
                    aria-atomic="false"
                    aria-label="Oda sohbet mesaj akışı"
                    tabIndex={0}
                    className={`flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar focus:outline-none focus:ring-1 focus:ring-emerald-500/30 rounded-lg ${activeRoom.gameType === 'Tombala' || activeRoom.gameType === 'Katil Kim' || activeRoom.gameType === 'Sesli Pist' || activeRoom.gameType === 'Bilgi Yarisi' || activeRoom.gameType === '21 (Blackjack)' || activeRoom.gameType === 'Krallik Savaslari' || activeRoom.gameType === 'Bereketli Ciftlik' || activeRoom.gameType === 'Hafiza Oyunu' || activeRoom.gameType === 'Karanlik Masa' ? 'max-h-48' : ''}`}
                  >
                    {messages.map((msg, idx) => {
                      const isMe = msg.senderId === user.uid;
                      const isBot = msg.senderName.includes('🤖') || (activeRoom.botIds || []).some(bId => msg.senderName.includes(activeRoom.botNames?.[bId] || ''));
                      const cleanSender = msg.senderName.replace('🤖', '').trim();
                      const accessibleSender = isMe ? 'Sen' : (isBot ? `Bot ${cleanSender}` : cleanSender);

                      return (
                        <div 
                          key={msg.id || idx} 
                          role="article"
                          tabIndex={0}
                          aria-label={`${accessibleSender}: ${msg.text}`}
                          className={`flex flex-col focus:outline-none focus:ring-2 focus:ring-emerald-500/50 rounded-xl p-1 transition-all ${isMe ? 'items-end' : 'items-start'}`}
                        >
                          <div className="flex items-center gap-1.5 mb-1 px-1">
                            <span className={`text-xs font-semibold ${isBot ? 'text-indigo-400' : 'text-neutral-400'}`}>
                              {msg.senderName}
                            </span>
                            {activeSpeakingBots.some(b => msg.senderName.includes(b)) && (
                              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" title="Sesli konuşuyor" aria-label="Sesli konuşuyor" />
                            )}
                          </div>
                          <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                            isMe 
                            ? 'bg-emerald-600 text-white rounded-tr-none' 
                            : isBot
                            ? 'bg-indigo-950/80 text-indigo-100 border border-indigo-500/30 rounded-tl-none shadow-sm'
                            : 'bg-neutral-800 text-neutral-200 rounded-tl-none'
                          }`}>
                            <span className="sr-only">{accessibleSender}: </span>
                            {msg.text}
                          </div>
                        </div>
                      );
                    })}

                    {/* Live AI Bot Typing and Speaking Statuses */}
                    {activeTypingBots.map(botName => (
                      <div key={`typing-${botName}`} className="flex items-center gap-2 text-xs text-sky-400 bg-sky-950/60 border border-sky-500/30 px-3 py-1.5 rounded-2xl w-fit animate-pulse" role="status" aria-live="polite" aria-label={`${botName} cevap yazıyor`}>
                        <span className="flex gap-1 items-center" aria-hidden="true">
                          <span className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                          <span className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                          <span className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                        </span>
                        <span>🤖 <strong>{botName}</strong> cevap yazıyor...</span>
                      </div>
                    ))}

                    {activeSpeakingBots.map(botName => (
                      <div key={`speaking-${botName}`} className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-3 py-1.5 rounded-2xl w-fit" role="status" aria-live="polite" aria-label={`${botName} sesli konuşuyor`}>
                        <Volume2 size={13} className="animate-pulse text-emerald-400" aria-hidden="true" />
                        <span>🎙️ <strong>{botName}</strong> konuşuyor...</span>
                      </div>
                    ))}
                  </div>

                  {/* Bot Mention & Quick Roleplay Speech Chips */}
                  {activeRoom.botIds && activeRoom.botIds.length > 0 && (
                    <div className="px-3 pt-2 pb-1 bg-neutral-900/90 border-t border-white/5 flex flex-col gap-1.5">
                      {/* Bot Mentions Bar */}
                      <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar text-xs pb-1" aria-label="Botlara hızlı sesleniş">
                        <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
                          <Bot size={12} className="text-sky-400" /> Botlar:
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setNewMessage(prev => `@Botlar ${prev}`.trim());
                            triggerHaptic('light');
                          }}
                          className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-sky-300 border border-sky-500/20 rounded-lg text-xs font-semibold shrink-0 transition-colors"
                        >
                          @Botlar
                        </button>
                        {activeRoom.botIds.map(bId => {
                          const bName = activeRoom.botNames?.[bId] || 'Bot';
                          return (
                            <button
                              key={bId}
                              type="button"
                              onClick={() => {
                                setNewMessage(prev => `@${bName} ${prev}`.trim());
                                triggerHaptic('light');
                              }}
                              className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-white/10 rounded-lg text-xs font-semibold shrink-0 transition-colors flex items-center gap-1"
                            >
                              <span>@{bName}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Quick Chat Phrases */}
                      <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar text-[11px] pb-1">
                        {[
                          'Selam beyler!',
                          'Kim kazanır sizce?',
                          'Taktik verin?',
                          'Güzel hamleydi!',
                          'Pes etmiyorum!'
                        ].map(phrase => (
                          <button
                            key={phrase}
                            type="button"
                            onClick={() => {
                              setNewMessage(phrase);
                              triggerHaptic('light');
                            }}
                            className="px-2 py-0.5 bg-neutral-800/80 hover:bg-neutral-700 text-neutral-300 hover:text-white rounded-full border border-white/5 shrink-0 transition-all text-[11px]"
                          >
                            💬 {phrase}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <form onSubmit={sendMessage} className="p-3 bg-neutral-800/50 border-t border-white/10 flex gap-2">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder={activeRoom.botIds && activeRoom.botIds.length > 0 ? "Botlara veya masaya mesaj yazın (Örn: @Ahmet Abi ne dersin?)..." : "Mesajınızı yazın..."}
                      className="flex-1 bg-neutral-950 border border-white/10 rounded-xl px-4 py-2 focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                      aria-label="Mesaj yaz"
                    />
                    <button
                      type="submit"
                      className="p-2 bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-colors focus:ring-2 focus:ring-emerald-500 outline-none shrink-0"
                      aria-label="Gönder"
                    >
                      <Send size={20} />
                    </button>
                  </form>
                </>
              ) : (
                <div className="text-center space-y-4 p-8">
                  <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto text-emerald-500">
                    <Gamepad2 size={40} />
                  </div>
                  <h2 className="text-2xl font-bold">Bir odaya katılın</h2>
                  <p className="text-neutral-500 max-w-xs mx-auto">Sohbet etmek ve oyun oynamak için soldaki listeden bir oda seçin veya yeni bir tane oluşturun.</p>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
      )}

        {currentView === 'friends' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
            {/* Friends List */}
            <section className={`lg:col-span-1 space-y-4 ${activeFriend ? 'hidden lg:block' : 'block'}`} aria-labelledby="friends-heading">
              <h2 id="friends-heading" className="text-xl font-bold">Arkadaşlar</h2>
              
              <div className="space-y-6">
                {/* Friend Requests */}
                {friendships.filter(f => f.status === 'pending' && f.user2Id === user.uid).length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold text-neutral-500 uppercase tracking-widest">İstekler</h3>
                    {friendships.filter(f => f.status === 'pending' && f.user2Id === user.uid).map(f => {
                      const sender = allUsers.find(u => u.uid === f.user1Id);
                      if (!sender) return null;
                      return (
                        <div key={f.id} className="p-3 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl flex items-center justify-between">
                          <span className="font-medium">{sender.displayName}</span>
                          <button 
                            onClick={() => acceptFriendRequest(f.id)}
                            className="p-1.5 bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors"
                            aria-label={`${sender.displayName} isteğini kabul et`}
                          >
                            <Check size={16} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Friends */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-neutral-500 uppercase tracking-widest">Listem</h3>
                  {friendships.filter(f => f.status === 'accepted').length === 0 ? (
                    <p className="text-sm text-neutral-500 italic">Henüz arkadaşın yok.</p>
                  ) : (
                    friendships.filter(f => f.status === 'accepted').map(f => {
                      const friendId = f.user1Id === user.uid ? f.user2Id : f.user1Id;
                      const friend = allUsers.find(u => u.uid === friendId);
                      if (!friend) return null;
                      const unreadCount = unreadBySender[friend.uid]?.length || 0;

                      return (
                        <button
                          key={f.id}
                          onClick={() => {
                            setActiveFriend(friend);
                            markMessagesAsReadFromUser(friend.uid);
                          }}
                          className={`w-full flex items-center justify-between p-3 rounded-2xl border transition-all ${
                            activeFriend?.uid === friend.uid 
                            ? 'bg-emerald-500/10 border-emerald-500' 
                            : unreadCount > 0 
                              ? 'bg-rose-950/20 border-rose-500/40 hover:border-rose-500/60 shadow-sm' 
                              : 'bg-neutral-900 border-white/5 hover:border-white/10'
                          }`}
                          aria-label={`${friend.displayName || 'Oyuncu'}${unreadCount > 0 ? `, ${unreadCount} okunmamış yeni özel mesajınız var. Okumak için tıklayın.` : ''}`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="relative">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                                unreadCount > 0 
                                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' 
                                : 'bg-neutral-800 text-emerald-500'
                              }`}>
                                {(friend.displayName || 'O')[0].toUpperCase()}
                              </div>
                              {unreadCount > 0 && (
                                <span className="absolute -top-1 -right-1 w-3 h-3 bg-rose-500 border-2 border-neutral-900 rounded-full animate-ping" aria-hidden="true" />
                              )}
                            </div>
                            <div className="text-left">
                              <span className="font-medium block">{friend.displayName || 'Oyuncu'}</span>
                              {unreadCount > 0 && (
                                <span className="text-[11px] font-bold text-rose-400 block animate-pulse">
                                  {unreadCount} yeni mesaj
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {unreadCount > 0 ? (
                              <span className="px-2 py-0.5 bg-rose-500 text-white text-[10px] font-black rounded-full shadow">
                                {unreadCount}
                              </span>
                            ) : (
                              <MessageCircle size={18} className="text-neutral-500" />
                            )}
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>

                {/* All Users (To Add / Message) */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-neutral-500 uppercase tracking-widest">Kullanıcılar</h3>
                  <div className="space-y-2">
                    {allUsers.filter(u => u.uid !== user.uid && !friendships.some(f => (f.user1Id === user.uid && f.user2Id === u.uid) || (f.user1Id === u.uid && f.user2Id === user.uid))).map(u => {
                      const userUnreadCount = unreadBySender[u.uid]?.length || 0;
                      return (
                        <div 
                          key={u.uid} 
                          className={`flex items-center justify-between p-3 border rounded-2xl ${
                            userUnreadCount > 0 
                            ? 'bg-rose-950/20 border-rose-500/40' 
                            : 'bg-neutral-900/50 border-white/5'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="text-sm font-medium">{u.displayName}</span>
                            {userUnreadCount > 0 && (
                              <span className="px-2 py-0.5 bg-rose-500 text-white text-[10px] font-bold rounded-full animate-pulse">
                                {userUnreadCount} yeni mesaj
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {userUnreadCount > 0 && (
                              <button
                                onClick={() => openPrivateChatWithUser(u)}
                                className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-lg transition-colors"
                                aria-label={`${u.displayName} tarafından gönderilen mesajları oku`}
                              >
                                Oku
                              </button>
                            )}
                            <button 
                              onClick={() => sendFriendRequest(u.uid)}
                              className="p-1.5 hover:bg-white/10 rounded-lg text-emerald-500 transition-colors"
                              aria-label={`${u.displayName} arkadaş ekle`}
                            >
                              <UserPlus size={16} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* Private Chat */}
            <section className={`lg:col-span-2 flex flex-col bg-neutral-900 rounded-3xl border border-white/5 overflow-hidden ${!activeFriend ? 'hidden lg:flex items-center justify-center' : 'flex'}`} aria-labelledby="pm-heading">
              {activeFriend ? (
                <>
                  <div className="p-4 border-b border-white/10 flex items-center justify-between bg-neutral-800/50">
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => setActiveFriend(null)}
                        className="lg:hidden p-2 hover:bg-white/10 rounded-full"
                        aria-label="Arkadaşlara geri dön"
                      >
                        <X size={20} />
                      </button>
                      <h2 id="pm-heading" className="font-bold text-lg">{activeFriend.displayName} ile Sohbet</h2>
                    </div>
                  </div>

                  <div ref={privateChatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                    {currentFriendPrivateMessages.length === 0 ? (
                      <div className="text-center py-12 text-neutral-500 text-sm italic">
                        Henüz mesaj yok. İlk mesajı siz gönderin!
                      </div>
                    ) : (
                      currentFriendPrivateMessages.map((msg, idx) => {
                        const isMe = msg.fromId === user.uid;
                        const senderName = isMe ? 'Sen' : activeFriend.displayName;
                        const labelText = `${senderName}: ${msg.text}${isMe && msg.read ? ', görüldü' : ''}`;

                        return (
                          <div 
                            key={msg.id || idx} 
                            role="article"
                            tabIndex={0}
                            aria-label={labelText}
                            className={`flex flex-col focus:outline-none focus:ring-2 focus:ring-emerald-500/50 rounded-xl p-1 transition-all ${isMe ? 'items-end' : 'items-start'}`}
                          >
                            <span className="text-xs font-semibold text-neutral-400 mb-1 px-1">
                              {senderName}
                            </span>
                            <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                              isMe 
                              ? 'bg-emerald-600 text-white rounded-tr-none' 
                              : 'bg-neutral-800 text-neutral-200 rounded-tl-none'
                            }`}>
                              <span className="sr-only">{senderName}: </span>
                              {msg.text}
                            </div>
                            {isMe && msg.read && (
                              <span className="text-[10px] text-emerald-400 mt-0.5 px-1 font-medium">Görüldü</span>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>

                  <form onSubmit={sendPrivateMessage} className="p-4 bg-neutral-800/50 border-t border-white/10 flex gap-2">
                    <input
                      type="text"
                      value={newPrivateMessage}
                      onChange={(e) => setNewPrivateMessage(e.target.value)}
                      placeholder="Özel mesaj yazın..."
                      className="flex-1 bg-neutral-950 border border-white/10 rounded-xl px-4 py-2 focus:ring-2 focus:ring-emerald-500 outline-none"
                      aria-label="Özel mesaj yaz"
                    />
                    <button
                      type="submit"
                      className="p-2 bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-colors focus:ring-2 focus:ring-emerald-500 outline-none"
                      aria-label="Gönder"
                    >
                      <Send size={20} />
                    </button>
                  </form>
                </>
              ) : (
                <div className="text-center space-y-4 p-8">
                  <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto text-emerald-500">
                    <MessageCircle size={40} />
                  </div>
                  <h2 className="text-2xl font-bold">Özel Mesajlaşma</h2>
                  <p className="text-neutral-500 max-w-xs mx-auto">Arkadaşlarınızla özel olarak sohbet etmek için soldaki listeden birini seçin.</p>
                </div>
              )}
            </section>
          </div>
        )}

        {currentView === 'profile' && (() => {
          const currentUserProfile = allUsers.find(u => u.uid === user.uid);
          const currentStats = currentUserProfile?.stats;
          const userSummary = calculateStatsSummary(currentStats);

          return (
            <div className="max-w-4xl mx-auto w-full space-y-6 py-6 px-2 sm:px-4">
              {/* Profile Card Header */}
              <div className="bg-neutral-900 border border-white/10 p-6 sm:p-8 rounded-3xl text-center space-y-4 shadow-xl">
                <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto text-emerald-500 text-4xl font-bold border-2 border-emerald-500/30">
                  {user.displayName?.[0].toUpperCase()}
                </div>
                <div>
                  <h2 className="text-3xl font-bold text-white">{user.displayName}</h2>
                  <p className="text-neutral-400 text-sm mt-1">{user.email}</p>
                </div>
                <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-xl mx-auto">
                  <div className="px-4 py-3 bg-neutral-950/60 rounded-2xl border border-white/5">
                    <p className="text-[11px] text-neutral-400 uppercase font-bold tracking-wider mb-1">Arkadaşlar</p>
                    <p className="text-2xl font-bold text-white">{friendships.filter(f => f.status === 'accepted').length}</p>
                  </div>
                  <div className="px-4 py-3 bg-neutral-950/60 rounded-2xl border border-white/5">
                    <p className="text-[11px] text-neutral-400 uppercase font-bold tracking-wider mb-1">Oynanan</p>
                    <p className="text-2xl font-bold text-emerald-400">{userSummary.totalPlayed}</p>
                  </div>
                  <div className="px-4 py-3 bg-neutral-950/60 rounded-2xl border border-white/5">
                    <p className="text-[11px] text-neutral-400 uppercase font-bold tracking-wider mb-1">Zaferler</p>
                    <p className="text-2xl font-bold text-amber-400">{userSummary.totalWon}</p>
                  </div>
                  <div className="px-4 py-3 bg-neutral-950/60 rounded-2xl border border-white/5">
                    <p className="text-[11px] text-neutral-400 uppercase font-bold tracking-wider mb-1">Kazanma</p>
                    <p className="text-2xl font-bold text-cyan-400">%{userSummary.winRate}</p>
                  </div>
                </div>
              </div>

              {/* Comprehensive Accessible Stats Section */}
              <ProfileStatsSection stats={currentStats} userName={user.displayName || 'Oyuncu'} />
            </div>
          );
        })()}
      </main>

      {/* Mobile Navigation */}
      <nav className="md:hidden border-t border-white/10 bg-neutral-900/80 backdrop-blur-md flex items-center justify-around p-2 sticky bottom-0" aria-label="Mobil Navigasyon">
        <button 
          onClick={() => {
            soundEffects.playUiClick();
            setCurrentView('lobby');
          }}
          className={`relative p-3 rounded-2xl flex flex-col items-center gap-1 focus:ring-2 focus:ring-emerald-500 focus:outline-none ${currentView === 'lobby' ? 'text-emerald-500' : 'text-neutral-500'}`}
          aria-label={totalUnreadCount > 0 ? `Lobi, ${totalUnreadCount} okunmamış özel mesaj` : 'Lobi'}
          aria-current={currentView === 'lobby' ? 'page' : undefined}
        >
          <div className="relative">
            <Home size={20} aria-hidden="true" />
            {totalUnreadCount > 0 && (
              <span className="absolute -top-1 -right-2 px-1 py-0.2 bg-rose-500 text-white text-[9px] font-black rounded-full animate-pulse" aria-hidden="true">
                {totalUnreadCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-bold">Lobi</span>
        </button>
        <button 
          onClick={() => {
            soundEffects.playUiClick();
            setCurrentView('friends');
          }}
          className={`relative p-3 rounded-2xl flex flex-col items-center gap-1 focus:ring-2 focus:ring-emerald-500 focus:outline-none ${currentView === 'friends' ? 'text-emerald-500' : 'text-neutral-500'}`}
          aria-label={totalUnreadCount > 0 ? `Arkadaşlar, ${totalUnreadCount} okunmamış özel mesaj` : 'Arkadaşlar'}
          aria-current={currentView === 'friends' ? 'page' : undefined}
        >
          <div className="relative">
            <Users size={20} aria-hidden="true" />
            {totalUnreadCount > 0 && (
              <span className="absolute -top-1 -right-2 px-1 py-0.2 bg-rose-500 text-white text-[9px] font-black rounded-full" aria-hidden="true">
                {totalUnreadCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-bold">Arkadaşlar</span>
        </button>
        <button 
          onClick={() => {
            soundEffects.playUiClick();
            setCurrentView('profile');
          }}
          className={`p-3 rounded-2xl flex flex-col items-center gap-1 focus:ring-2 focus:ring-emerald-500 focus:outline-none ${currentView === 'profile' ? 'text-emerald-500' : 'text-neutral-500'}`}
          aria-label="Profil"
          aria-current={currentView === 'profile' ? 'page' : undefined}
        >
          <UserIcon size={20} aria-hidden="true" />
          <span className="text-[10px] font-bold">Profil</span>
        </button>
      </nav>
    </div>

    {/* Create Room Modal */}
      <AnimatePresence>
        {isCreatingRoom && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" 
            role="dialog" 
            aria-modal="true" 
            aria-labelledby="modal-heading"
            onClick={() => {
              soundEffects.playUiClick();
              setIsCreatingRoom(false);
            }}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-neutral-900 border border-white/10 p-6 rounded-3xl max-w-md w-full shadow-2xl"
            >
              <h2 id="modal-heading" className="text-2xl font-bold mb-6">Yeni Oda Oluştur</h2>
              <form onSubmit={createRoom} className="space-y-4">
                <div>
                  <label htmlFor="room-name" className="block text-sm font-medium text-neutral-400 mb-1">Oda İsmi</label>
                  <input
                    id="room-name"
                    type="text"
                    autoFocus
                    value={newRoomName}
                    onChange={(e) => setNewRoomName(e.target.value)}
                    placeholder="Örn: Eğlence Odası"
                    className="w-full bg-neutral-950 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="game-type" className="block text-sm font-medium text-neutral-400 mb-1">Oyun Türü</label>
                  <select
                    id="game-type"
                    value={newRoomGameType}
                    onChange={(e) => {
                      soundEffects.playUiClick();
                      setNewRoomGameType(e.target.value as any);
                    }}
                    className="w-full bg-neutral-950 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none"
                  >
                    <option value="Genel">Genel Sohbet</option>
                    <option value="Tombala">Tombala</option>
                    <option value="Katil Kim">Katil Kim</option>
                    <option value="Amiral Batti">Amiral Battı</option>
                    <option value="Sesli Pist">Sesli Pist</option>
                    <option value="Bilgi Yarisi">Bilgi Yarışması (Erişilebilir Trivia)</option>
                    <option value="21 (Blackjack)">21 (Blackjack)</option>
                    <option value="Krallik Savaslari">Krallık Savaşları (Deste İnşa Stratejisi)</option>
                    <option value="Bereketli Ciftlik">🌾 Bereketli Çiftlik (Tarım & Hayvancılık Stratejisi)</option>
                    <option value="Hafiza Oyunu">🧠 Hafıza & Ses Düellosu (Eşleştirme & Ritim Zinciri)</option>
                    <option value="Karanlik Masa">🕵️ Karanlık Masa: Cinayet Büro (Co-op Polisiye)</option>
                  </select>
                </div>

                {/* Masa Gizlilik Seçimi */}
                <div className="space-y-2 pt-1 border-t border-white/5">
                  <span className="block text-sm font-medium text-neutral-400">Masa Gizliliği</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundEffects.playUiClick();
                        setIsNewRoomPrivate(false);
                      }}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                        !isNewRoomPrivate
                          ? 'bg-emerald-500 text-black border-emerald-400 shadow-md font-black'
                          : 'bg-neutral-950 text-neutral-400 border-white/10 hover:bg-neutral-800'
                      }`}
                    >
                      🌐 Herkese Açık
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEffects.playUiClick();
                        setIsNewRoomPrivate(true);
                      }}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                        isNewRoomPrivate
                          ? 'bg-amber-500 text-black border-amber-400 shadow-md font-black'
                          : 'bg-neutral-950 text-neutral-400 border-white/10 hover:bg-neutral-800'
                      }`}
                    >
                      🔒 Özel Masa (PIN)
                    </button>
                  </div>

                  {isNewRoomPrivate && (
                    <div className="p-3 bg-neutral-950/80 rounded-2xl border border-amber-500/20 space-y-3 mt-2">
                      <div>
                        <label htmlFor="new-room-pin" className="block text-xs font-bold text-amber-300 mb-1">
                          4 Haneli Masa PIN Şifresi
                        </label>
                        <div className="flex gap-2">
                          <input
                            id="new-room-pin"
                            type="text"
                            inputMode="numeric"
                            maxLength={8}
                            value={newRoomPin}
                            onChange={(e) => setNewRoomPin(e.target.value)}
                            placeholder="1234"
                            className="flex-1 bg-neutral-900 border border-white/10 focus:border-amber-400 rounded-xl px-3 py-2 text-sm font-mono text-center text-white outline-none"
                            required={isNewRoomPrivate}
                          />
                          <button
                            type="button"
                            onClick={() => setNewRoomPin(Math.floor(1000 + Math.random() * 9000).toString())}
                            className="px-3 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl text-xs font-bold border border-white/10"
                            title="Rastgele PIN üret"
                          >
                            Rastgele
                          </button>
                        </div>
                      </div>

                      <label className="flex items-center gap-2 cursor-pointer text-xs text-neutral-300">
                        <input
                          type="checkbox"
                          checked={isNewRoomListed}
                          onChange={(e) => setIsNewRoomListed(e.target.checked)}
                          className="rounded border-white/20 text-amber-500 focus:ring-amber-400"
                        />
                        <span>Lobide kilitli olarak görünsün (Gizliyse sadece davetliler görebilir)</span>
                      </label>
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEffects.playUiClick();
                      setIsCreatingRoom(false);
                    }}
                    className="flex-1 py-3 px-4 bg-neutral-800 hover:bg-neutral-700 rounded-xl font-bold transition-colors"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-500 rounded-xl font-bold transition-colors"
                  >
                    Oluştur
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Upgraded Friend Invite Modal */}
      {isInviteModalOpen && activeRoom && user && (
        <FriendInviteModal
          isOpen={isInviteModalOpen}
          onClose={() => setIsInviteModalOpen(false)}
          room={activeRoom}
          currentUser={user}
          allUsers={allUsers}
          friendsList={confirmedFriendUids}
        />
      )}

      {/* Enter Room PIN Modal */}
      {pinModalRoom && (
        <EnterRoomPinModal
          isOpen={!!pinModalRoom}
          onClose={() => setPinModalRoom(null)}
          room={pinModalRoom}
          onSuccess={(targetRoom) => {
            setPinModalRoom(null);
            joinRoom(targetRoom);
          }}
        />
      )}

      {/* Invitations Modal */}
      <AnimatePresence>
        {isInvitationsOpen && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" 
            role="dialog" 
            aria-modal="true" 
            aria-labelledby="invites-modal-heading"
            onClick={() => setIsInvitationsOpen(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-neutral-900 border border-white/10 p-6 rounded-3xl max-w-md w-full shadow-2xl flex flex-col max-h-[80vh]"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 id="invites-modal-heading" className="text-2xl font-bold">Gelen Davetler</h2>
                <button onClick={() => setIsInvitationsOpen(false)} className="p-2 hover:bg-white/10 rounded-full">
                  <X size={20} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                {invitations.length === 0 ? (
                  <p className="text-neutral-500 italic text-center py-8">Bekleyen davetiniz yok.</p>
                ) : (
                  invitations.map(inv => (
                    <div key={inv.id} className="p-4 bg-neutral-800 rounded-2xl border border-white/5 space-y-3">
                      <div>
                        <p className="font-bold text-emerald-500">{inv.fromName}</p>
                        <p className="text-sm text-neutral-400">Seni <span className="text-white font-medium">{inv.roomName}</span> odasına davet etti.</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleInvitation(inv, 'accepted')}
                          className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-xl font-bold text-sm flex items-center justify-center gap-2"
                        >
                          <Check size={16} /> Kabul Et
                        </button>
                        <button
                          onClick={() => handleInvitation(inv, 'declined')}
                          className="flex-1 py-2 bg-neutral-700 hover:bg-neutral-600 rounded-xl font-bold text-sm flex items-center justify-center gap-2"
                        >
                          <Trash2 size={16} /> Reddet
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Navigation Dock */}
      {user && !activeRoom && (
        <MobileBottomNav
          currentView={currentView}
          onSelectView={setCurrentView}
          unreadPmsCount={totalUnreadCount}
          pendingInvitesCount={invitations.length}
          onOpenSettings={() => setIsAccessibilityModalOpen(true)}
          onCreateRoom={() => setIsCreatingRoom(true)}
        />
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}</style>
      {/* Room Settings Modal */}
      <AnimatePresence>
        {activeRoom && user && isRoomSettingsOpen && (
          <RoomSettingsModal
            isOpen={isRoomSettingsOpen}
            onClose={() => setIsRoomSettingsOpen(false)}
            room={activeRoom}
            user={user}
            allUsers={allUsers}
            onLeaveRoom={() => setActiveRoom(null)}
            onOpenInvite={() => setIsInviteModalOpen(true)}
          />
        )}
      </AnimatePresence>

      {/* Accessibility, Privacy & Screen Reader Settings Modal */}
      <AccessibilitySettingsModal
        isOpen={isAccessibilityModalOpen}
        onClose={() => setIsAccessibilityModalOpen(false)}
        user={user}
      />
    </div>
  );
}
