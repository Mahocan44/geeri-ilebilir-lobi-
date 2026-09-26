import React, { useState, useEffect, useMemo } from 'react';
import { 
  UserProfile, 
  Friendship, 
  PrivateMessage, 
  Room 
} from '../types';
import { 
  Users, 
  UserPlus, 
  UserCheck, 
  MessageCircle, 
  Clock, 
  Search, 
  Copy, 
  Check, 
  X, 
  Trash2, 
  Send, 
  Gamepad2, 
  Sparkles, 
  Circle, 
  DoorOpen, 
  ShieldCheck, 
  AlertCircle 
} from 'lucide-react';
import { announce } from '../lib/announcer';
import { soundEffects } from '../lib/soundEffects';
import { triggerHaptic } from '../lib/mobileApkUtils';
import { getRecentPlayers, RecentPlayerRecord } from '../lib/recentPlayers';

interface FriendsManagerProps {
  user: any;
  allUsers: UserProfile[];
  friendships: Friendship[];
  allPrivateMessages: PrivateMessage[];
  rooms: Room[];
  activeRoom: Room | null;
  activeFriend: UserProfile | null;
  setActiveFriend: (friend: UserProfile | null) => void;
  onSendFriendRequest: (targetUserId: string) => Promise<void>;
  onAcceptFriendRequest: (friendshipId: string) => Promise<void>;
  onRejectFriendRequest: (friendshipId: string) => Promise<void>;
  onRemoveFriendship: (friendshipId: string) => Promise<void>;
  onInviteToRoom?: (friendUser: UserProfile) => void;
  onJoinRoom?: (room: Room) => void;
  unreadBySender: Record<string, PrivateMessage[]>;
  markMessagesAsReadFromUser: (userId: string) => void;
  sendPrivateMessageText: (text: string) => Promise<void>;
}

type FriendsTab = 'friends' | 'requests' | 'recent' | 'search';

export const FriendsManager: React.FC<FriendsManagerProps> = ({
  user,
  allUsers,
  friendships,
  allPrivateMessages,
  rooms,
  activeRoom,
  activeFriend,
  setActiveFriend,
  onSendFriendRequest,
  onAcceptFriendRequest,
  onRejectFriendRequest,
  onRemoveFriendship,
  onInviteToRoom,
  onJoinRoom,
  unreadBySender,
  markMessagesAsReadFromUser,
  sendPrivateMessageText
}) => {
  const [activeTab, setActiveTab] = useState<FriendsTab>('friends');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [recentPlayersList, setRecentPlayersList] = useState<RecentPlayerRecord[]>([]);

  // Load recent players from local storage with unique uid deduplication
  useEffect(() => {
    if (user?.uid) {
      const rawList = getRecentPlayers(user.uid);
      const seen = new Set<string>();
      const deduped: RecentPlayerRecord[] = [];
      for (const rec of rawList) {
        if (!rec || !rec.uid || seen.has(rec.uid)) continue;
        seen.add(rec.uid);
        deduped.push(rec);
      }
      setRecentPlayersList(deduped);
    }
  }, [user?.uid, activeTab]);

  // Derive my friend code (e.g. Can#1234 or email/uid slice)
  const myFriendCode = useMemo(() => {
    if (!user) return '';
    const cleanName = (user.displayName || 'Oyuncu').replace(/\s+/g, '');
    const shortUid = (user.uid || '0000').slice(-4).toUpperCase();
    return `${cleanName}#${shortUid}`;
  }, [user]);

  const copyFriendCode = () => {
    if (!myFriendCode) return;
    navigator.clipboard?.writeText(myFriendCode);
    setCopiedCode(true);
    triggerHaptic('light');
    soundEffects.playUiClick();
    announce(`Arkadaş kodunuz panoya kopyalandı: ${myFriendCode}`);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  // Compute friend presence and game activity
  const getUserPresence = (targetUser: UserProfile) => {
    if (!targetUser) return { status: 'offline', label: 'Çevrimdışı', color: 'text-neutral-500', bg: 'bg-neutral-800' };

    // Respect privacy setting
    if (targetUser.privacy?.onlineStatus === 'offline') {
      return { status: 'offline', label: 'Çevrimdışı', color: 'text-neutral-500', bg: 'bg-neutral-800' };
    }

    // Check if player is currently in any active room
    const targetRoom = rooms.find(r => r.players?.includes(targetUser.uid));
    if (targetRoom) {
      if (targetRoom.status === 'playing') {
        return {
          status: 'in_game',
          label: `${targetRoom.gameType || 'Oyunda'} (Oynuyor)`,
          room: targetRoom,
          color: 'text-purple-400 font-bold',
          bg: 'bg-purple-500/20 border-purple-500/40 text-purple-300'
        };
      }
      if (targetRoom.status === 'waiting') {
        return {
          status: 'in_lobby',
          label: `${targetRoom.gameType || 'Masada'} (Bekliyor)`,
          room: targetRoom,
          color: 'text-amber-400 font-bold',
          bg: 'bg-amber-500/20 border-amber-500/40 text-amber-300'
        };
      }
    }

    // Check lastSeen (5 minutes threshold)
    const isOnline = targetUser.lastSeen ? (Date.now() - new Date(targetUser.lastSeen.toDate ? targetUser.lastSeen.toDate() : targetUser.lastSeen).getTime()) < 5 * 60 * 1000 : false;

    if (isOnline) {
      return {
        status: 'online',
        label: 'Lobide Çevrimiçi',
        color: 'text-emerald-400 font-medium',
        bg: 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
      };
    }

    return {
      status: 'offline',
      label: 'Çevrimdışı',
      color: 'text-neutral-500',
      bg: 'bg-neutral-800 text-neutral-400'
    };
  };

  // Categorize friendships with deduplication
  const acceptedFriendships = useMemo(() => {
    return friendships.filter(f => f.status === 'accepted');
  }, [friendships]);

  const incomingRequests = useMemo(() => {
    const seen = new Set<string>();
    return friendships.filter(f => {
      if (f.status !== 'pending' || f.user2Id !== user?.uid) return false;
      const key = f.id || f.user1Id;
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [friendships, user?.uid]);

  const outgoingRequests = useMemo(() => {
    const seen = new Set<string>();
    return friendships.filter(f => {
      if (f.status !== 'pending' || f.user1Id !== user?.uid) return false;
      const key = f.id || f.user2Id;
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [friendships, user?.uid]);

  const acceptedFriendsList = useMemo(() => {
    const seenUids = new Set<string>();
    const list: { friendshipId: string; user: UserProfile }[] = [];
    for (const f of acceptedFriendships) {
      const friendId = f.user1Id === user?.uid ? f.user2Id : f.user1Id;
      if (!friendId || seenUids.has(friendId)) continue;
      seenUids.add(friendId);
      const friendObj = allUsers.find(u => u.uid === friendId);
      list.push({
        friendshipId: f.id || `friendship_${friendId}`,
        user: friendObj || { uid: friendId, displayName: 'Oyuncu', photoURL: null, email: '' }
      });
    }
    return list;
  }, [acceptedFriendships, allUsers, user?.uid]);

  const onlineFriendsCount = useMemo(() => {
    return acceptedFriendsList.filter(f => {
      const p = getUserPresence(f.user);
      return p.status !== 'offline';
    }).length;
  }, [acceptedFriendsList, rooms]);

  // Private messages with active friend
  const currentChatMessages = useMemo(() => {
    if (!activeFriend || !user) return [];
    return allPrivateMessages.filter(m =>
      (m.fromId === user.uid && m.toId === activeFriend.uid) ||
      (m.fromId === activeFriend.uid && m.toId === user.uid)
    );
  }, [allPrivateMessages, activeFriend?.uid, user?.uid]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim() || !activeFriend) return;
    const text = chatInput.trim();
    setChatInput('');
    await sendPrivateMessageText(text);
  };

  const handleQuickPresetMessage = async (presetText: string) => {
    if (!activeFriend) return;
    await sendPrivateMessageText(presetText);
  };

  // Search users filter with unique uid deduplication
  const searchResults = useMemo(() => {
    const filterAndDedup = (list: UserProfile[]) => {
      const seen = new Set<string>();
      const result: UserProfile[] = [];
      for (const u of list) {
        const id = u.uid;
        if (!id || id === user?.uid || seen.has(id)) continue;
        seen.add(id);
        result.push(u);
      }
      return result;
    };

    if (!searchQuery.trim()) {
      return filterAndDedup(allUsers).slice(0, 15);
    }
    const q = searchQuery.toLowerCase().trim();
    const matches = allUsers.filter(u => 
      u.uid !== user?.uid && (
        (u.displayName || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.uid || '').toLowerCase().includes(q)
      )
    );
    return filterAndDedup(matches).slice(0, 20);
  }, [allUsers, user?.uid, searchQuery]);

  // Check friendship status between current user and target
  const getFriendshipWith = (targetUid: string) => {
    return friendships.find(f => 
      (f.user1Id === user?.uid && f.user2Id === targetUid) ||
      (f.user1Id === targetUid && f.user2Id === user?.uid)
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 min-h-[600px]" role="region" aria-label="Sosyal ve Arkadaş Yönetim Merkezi">
      {/* LEFT PANEL: TABS & LISTS (7 Cols on desktop, full width on mobile) */}
      <section className={`lg:col-span-6 xl:col-span-5 space-y-4 ${activeFriend ? 'hidden lg:block' : 'block'}`}>
        
        {/* Header with Friend Code & Share */}
        <div className="p-4 bg-neutral-900/90 rounded-3xl border border-white/10 shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold">
                <Users size={20} />
              </div>
              <div>
                <h2 className="text-lg font-black text-white">Arkadaş Merkezi</h2>
                <p className="text-xs text-neutral-400">
                  {onlineFriendsCount} arkadaşın şu an çevrimiçi
                </p>
              </div>
            </div>

            {/* Friend Code Button */}
            <button
              onClick={copyFriendCode}
              className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-750 text-neutral-300 rounded-xl border border-white/10 text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95"
              title="Arkadaş Kodunu Kopyala"
              aria-label={`Arkadaş kodum: ${myFriendCode}. Panoya kopyalamak için tıklayın.`}
            >
              {copiedCode ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
              <span>{copiedCode ? 'Kopyalandı!' : myFriendCode}</span>
            </button>
          </div>

          {/* Nav Tabs */}
          <div className="grid grid-cols-4 gap-1.5 p-1 bg-neutral-950 rounded-2xl border border-white/5" role="tablist" aria-label="Arkadaş sekmeleri">
            <button
              role="tab"
              aria-selected={activeTab === 'friends'}
              onClick={() => {
                setActiveTab('friends');
                soundEffects.playUiClick();
                triggerHaptic('light');
              }}
              className={`py-2 px-1 rounded-xl text-xs font-bold transition-all flex flex-col sm:flex-row items-center justify-center gap-1 min-h-[44px] ${
                activeTab === 'friends'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-neutral-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Users size={15} />
              <span className="truncate">Arkadaşlar ({acceptedFriendsList.length})</span>
            </button>

            <button
              role="tab"
              aria-selected={activeTab === 'requests'}
              onClick={() => {
                setActiveTab('requests');
                soundEffects.playUiClick();
                triggerHaptic('light');
              }}
              className={`py-2 px-1 rounded-xl text-xs font-bold transition-all flex flex-col sm:flex-row items-center justify-center gap-1 relative min-h-[44px] ${
                activeTab === 'requests'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-neutral-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <UserPlus size={15} />
              <span className="truncate">İstekler</span>
              {incomingRequests.length > 0 && (
                <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-1.5 right-1.5 sm:relative sm:top-0 sm:right-0 animate-ping" />
              )}
            </button>

            <button
              role="tab"
              aria-selected={activeTab === 'recent'}
              onClick={() => {
                setActiveTab('recent');
                soundEffects.playUiClick();
                triggerHaptic('light');
              }}
              className={`py-2 px-1 rounded-xl text-xs font-bold transition-all flex flex-col sm:flex-row items-center justify-center gap-1 min-h-[44px] ${
                activeTab === 'recent'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-neutral-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Clock size={15} />
              <span className="truncate">Son Oynananlar</span>
            </button>

            <button
              role="tab"
              aria-selected={activeTab === 'search'}
              onClick={() => {
                setActiveTab('search');
                soundEffects.playUiClick();
                triggerHaptic('light');
              }}
              className={`py-2 px-1 rounded-xl text-xs font-bold transition-all flex flex-col sm:flex-row items-center justify-center gap-1 min-h-[44px] ${
                activeTab === 'search'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-neutral-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Search size={15} />
              <span className="truncate">Oyuncu Bul</span>
            </button>
          </div>
        </div>

        {/* TAB CONTENT: 1. FRIENDS LIST */}
        {activeTab === 'friends' && (
          <div className="space-y-3">
            {acceptedFriendsList.length === 0 ? (
              <div className="p-8 text-center bg-neutral-900/50 rounded-3xl border border-white/5 space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-neutral-800 text-neutral-400 flex items-center justify-center mx-auto">
                  <Users size={24} />
                </div>
                <h3 className="font-bold text-white text-base">Henüz Arkadaşınız Bulunmuyor</h3>
                <p className="text-xs text-neutral-300 max-w-sm mx-auto leading-relaxed">
                  Şu anda arkadaş listeniz boş olduğu için bu mesajı görüyorsunuz. Krallık Savaşları, Bilgi Yarışı veya diğer çok oyunculu oyun odalarındaki oyuncuları profillerinden ekleyebilir veya hemen <strong className="text-emerald-400 font-bold">"Oyuncu Bul"</strong> sekmesinden kullanıcı adı ile aratıp arkadaşlık isteği gönderebilirsiniz.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button
                    onClick={() => {
                      setActiveTab('search');
                      soundEffects.playUiClick();
                      triggerHaptic('light');
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black rounded-xl shadow-md transition-colors"
                  >
                    Oyuncu Ara ve Ekle
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('recent');
                      soundEffects.playUiClick();
                      triggerHaptic('light');
                    }}
                    className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-bold rounded-xl transition-colors"
                  >
                    Son Oynananlar
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
                {acceptedFriendsList.map(({ friendshipId, user: friend }, idx) => {
                  const presence = getUserPresence(friend);
                  const unreadCount = unreadBySender[friend.uid]?.length || 0;
                  const isCurrentActive = activeFriend?.uid === friend.uid;
                  const friendItemKey = friendshipId || `friend-${friend?.uid || idx}`;

                  return (
                    <div
                      key={friendItemKey}
                      className={`p-3.5 rounded-2xl border transition-all ${
                        isCurrentActive
                          ? 'bg-emerald-500/10 border-emerald-500 ring-2 ring-emerald-500/20'
                          : unreadCount > 0
                          ? 'bg-rose-950/20 border-rose-500/50'
                          : 'bg-neutral-900 border-white/5 hover:border-white/15'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        {/* Avatar & Names */}
                        <div 
                          className="flex items-center gap-3 min-w-0 cursor-pointer flex-1"
                          onClick={() => {
                            setActiveFriend(friend);
                            markMessagesAsReadFromUser(friend.uid);
                            triggerHaptic('light');
                            soundEffects.playUiClick();
                          }}
                        >
                          <div className="relative shrink-0">
                            <div className="w-11 h-11 rounded-2xl bg-neutral-800 border border-white/10 flex items-center justify-center font-bold text-emerald-400 text-base">
                              {(friend.displayName || 'O')[0].toUpperCase()}
                            </div>
                            <span 
                              className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-neutral-900 ${
                                presence.status === 'online' ? 'bg-emerald-500' :
                                presence.status === 'in_game' ? 'bg-purple-500 animate-pulse' :
                                presence.status === 'in_lobby' ? 'bg-amber-500' : 'bg-neutral-600'
                              }`}
                              title={presence.label}
                            />
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-extrabold text-sm text-white truncate block">
                                {friend.displayName || 'Oyuncu'}
                              </span>
                              {unreadCount > 0 && (
                                <span className="px-1.5 py-0.2 bg-rose-500 text-white text-[10px] font-black rounded-full">
                                  {unreadCount} yeni
                                </span>
                              )}
                            </div>
                            <span className={`text-[11px] block truncate ${presence.color}`}>
                              {presence.label}
                            </span>
                          </div>
                        </div>

                        {/* Friend Action Buttons */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          {/* Invite to current room if user is host/in room and friend is not in this room */}
                          {activeRoom && !activeRoom.players.includes(friend.uid) && onInviteToRoom && (
                            <button
                              onClick={() => {
                                onInviteToRoom(friend);
                                triggerHaptic('medium');
                              }}
                              className="p-2 bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white rounded-xl border border-purple-500/30 text-xs font-bold transition-all"
                              title="Şu anki Masaya Davet Et"
                              aria-label={`${friend.displayName} kullanıcısını masaya davet et`}
                            >
                              <Gamepad2 size={16} />
                            </button>
                          )}

                          {/* Join Friend's room if they are waiting */}
                          {presence.room && presence.status === 'in_lobby' && onJoinRoom && (
                            <button
                              onClick={() => {
                                onJoinRoom(presence.room!);
                                triggerHaptic('medium');
                              }}
                              className="p-2 bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-black rounded-xl border border-amber-500/30 text-xs font-bold transition-all"
                              title="Masasına Katıl"
                              aria-label={`${friend.displayName}'in masasına katıl`}
                            >
                              <DoorOpen size={16} />
                            </button>
                          )}

                          {/* Chat Button */}
                          <button
                            onClick={() => {
                              setActiveFriend(friend);
                              markMessagesAsReadFromUser(friend.uid);
                              triggerHaptic('light');
                            }}
                            className="p-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white rounded-xl border border-white/10 transition-all"
                            title="Özel Sohbet"
                            aria-label={`${friend.displayName} ile özel mesajlaş`}
                          >
                            <MessageCircle size={16} />
                          </button>

                          {/* Remove Friend Button */}
                          {confirmRemoveId === friendshipId ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => {
                                  onRemoveFriendship(friendshipId);
                                  setConfirmRemoveId(null);
                                }}
                                className="px-2 py-1 bg-rose-600 text-white rounded-lg text-xs font-bold"
                                aria-label="Arkadaşı Silmeyi Onayla"
                              >
                                Sil
                              </button>
                              <button
                                onClick={() => setConfirmRemoveId(null)}
                                className="p-1 text-neutral-400 hover:text-white rounded-lg"
                                aria-label="İptal"
                              >
                                ✕
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setConfirmRemoveId(friendshipId)}
                              className="p-2 text-neutral-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all"
                              title="Arkadaşlıktan Çıkar"
                              aria-label={`${friend.displayName} arkadaşlıktan çıkar`}
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB CONTENT: 2. REQUESTS (Incoming & Outgoing) */}
        {activeTab === 'requests' && (
          <div className="space-y-4">
            {/* Incoming Requests */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-widest flex items-center gap-1.5">
                <UserPlus size={14} className="text-emerald-400" />
                Gelen İstekler ({incomingRequests.length})
              </h3>
              {incomingRequests.length === 0 ? (
                <div className="p-4 bg-neutral-900/50 rounded-2xl border border-white/5 text-center text-xs text-neutral-500">
                  Bekleyen yeni arkadaşlık isteği yok.
                </div>
              ) : (
                incomingRequests.map((req, idx) => {
                  const sender = allUsers.find(u => u.uid === req.user1Id);
                  const reqKey = req.id || `in-req-${req.user1Id || idx}`;
                  return (
                    <div
                      key={reqKey}
                      className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                          {(sender?.displayName || 'O')[0].toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <span className="font-bold text-sm text-white block truncate">
                            {sender?.displayName || 'Oyuncu'}
                          </span>
                          <span className="text-[11px] text-emerald-400">Arkadaş olmak istiyor</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => onAcceptFriendRequest(req.id)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-md active:scale-95"
                          aria-label={`${sender?.displayName} isteğini kabul et`}
                        >
                          <Check size={14} /> Kabul Et
                        </button>
                        <button
                          onClick={() => onRejectFriendRequest(req.id)}
                          className="p-1.5 text-neutral-400 hover:text-rose-400 hover:bg-white/5 rounded-xl text-xs"
                          aria-label={`${sender?.displayName} isteğini reddet`}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Outgoing Requests */}
            <div className="space-y-2.5 pt-2">
              <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-widest flex items-center gap-1.5">
                <Clock size={14} className="text-neutral-400" />
                Gönderdiğim İstekler ({outgoingRequests.length})
              </h3>
              {outgoingRequests.length === 0 ? (
                <div className="p-4 bg-neutral-900/50 rounded-2xl border border-white/5 text-center text-xs text-neutral-500">
                  Bekleyen giden isteğiniz bulunmuyor.
                </div>
              ) : (
                outgoingRequests.map((req, idx) => {
                  const target = allUsers.find(u => u.uid === req.user2Id);
                  const reqKey = req.id || `out-req-${req.user2Id || idx}`;
                  return (
                    <div
                      key={reqKey}
                      className="p-3 bg-neutral-900 border border-white/5 rounded-2xl flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-neutral-800 text-neutral-400 flex items-center justify-center font-bold text-xs">
                          {(target?.displayName || 'O')[0].toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <span className="font-bold text-xs text-white block truncate">
                            {target?.displayName || 'Oyuncu'}
                          </span>
                          <span className="text-[10px] text-neutral-400">Yanıt bekleniyor</span>
                        </div>
                      </div>

                      <button
                        onClick={() => onRejectFriendRequest(req.id)}
                        className="text-[11px] font-bold text-neutral-400 hover:text-rose-400 px-2 py-1 hover:bg-rose-500/10 rounded-lg transition-colors"
                        aria-label={`${target?.displayName} kullanıcısına gönderilen isteği iptal et`}
                      >
                        İptal Et
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB CONTENT: 3. RECENT PLAYERS (Met in games) */}
        {activeTab === 'recent' && (
          <div className="space-y-3">
            <p className="text-xs text-neutral-300">
              Tombala, 21, Çiftlik, Amiral Battı, Katil Kim ve tüm masalarda birlikte oynadığınız son oyuncular:
            </p>

            {recentPlayersList.length === 0 ? (
              <div className="p-8 text-center bg-neutral-900/50 rounded-3xl border border-white/5 space-y-2">
                <Clock size={24} className="mx-auto text-neutral-500" />
                <p className="text-xs text-neutral-400">
                  Henüz kayıtlı son oyun karşılaşmanız yok. Oyunlara katıldıkça rakipleriniz burada listelenecektir.
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                {recentPlayersList.map((rec, idx) => {
                  const targetUser = allUsers.find(u => u.uid === rec.uid);
                  const friendship = getFriendshipWith(rec.uid);
                  const isFriend = friendship?.status === 'accepted';
                  const isPending = friendship?.status === 'pending';
                  const recentKey = rec.uid ? `recent-${rec.uid}` : `recent-idx-${idx}`;

                  return (
                    <div
                      key={recentKey}
                      className="p-3 bg-neutral-900 border border-white/5 rounded-2xl flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-sm shrink-0">
                          {(rec.displayName || 'O')[0].toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <span className="font-bold text-sm text-white block truncate">
                            {rec.displayName}
                          </span>
                          <span className="text-[11px] text-neutral-400 block truncate">
                            {rec.gameType} • {rec.roomName}
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0">
                        {isFriend ? (
                          <button
                            onClick={() => {
                              if (targetUser) setActiveFriend(targetUser);
                            }}
                            className="px-2.5 py-1.5 bg-neutral-800 text-emerald-400 rounded-xl text-xs font-bold flex items-center gap-1"
                          >
                            <MessageCircle size={14} /> Sohbet
                          </button>
                        ) : isPending ? (
                          <span className="text-[11px] text-amber-400 font-bold px-2 py-1 bg-amber-500/10 rounded-lg">
                            İstek İletildi
                          </span>
                        ) : (
                          <button
                            onClick={() => onSendFriendRequest(rec.uid)}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 active:scale-95 transition-all shadow-md"
                            aria-label={`${rec.displayName} arkadaş ekle`}
                          >
                            <UserPlus size={14} /> Ekle
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB CONTENT: 4. SEARCH & ADD USERS */}
        {activeTab === 'search' && (
          <div className="space-y-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Kullanıcı adı veya ID ara..."
                className="w-full bg-neutral-900 border border-white/10 rounded-2xl pl-10 pr-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Results */}
            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {searchResults.length === 0 ? (
                <div className="p-6 text-center text-xs text-neutral-500">
                  Aradığınız kriterlere uygun oyuncu bulunamadı.
                </div>
              ) : (
                searchResults.map((u, idx) => {
                  const friendship = getFriendshipWith(u.uid);
                  const isFriend = friendship?.status === 'accepted';
                  const isPending = friendship?.status === 'pending';
                  const presence = getUserPresence(u);
                  const userKey = u.uid ? `search-${u.uid}` : `search-idx-${idx}`;

                  return (
                    <div
                      key={userKey}
                      className="p-3 bg-neutral-900 border border-white/5 rounded-2xl flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="relative shrink-0">
                          <div className="w-9 h-9 rounded-xl bg-neutral-800 text-neutral-300 flex items-center justify-center font-bold text-sm">
                            {(u.displayName || 'O')[0].toUpperCase()}
                          </div>
                          <span 
                            className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-neutral-900 ${
                              presence.status !== 'offline' ? 'bg-emerald-500' : 'bg-neutral-600'
                            }`} 
                          />
                        </div>

                        <div className="min-w-0">
                          <span className="font-bold text-sm text-white block truncate">
                            {u.displayName || 'Oyuncu'}
                          </span>
                          <span className={`text-[10px] block truncate ${presence.color}`}>
                            {presence.label}
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0">
                        {isFriend ? (
                          <button
                            onClick={() => setActiveFriend(u)}
                            className="px-2.5 py-1.5 bg-neutral-800 text-emerald-400 rounded-xl text-xs font-bold flex items-center gap-1"
                          >
                            <MessageCircle size={14} /> Sohbet
                          </button>
                        ) : isPending ? (
                          <span className="text-[11px] text-amber-400 font-bold px-2.5 py-1 bg-amber-500/10 rounded-lg">
                            İstek Gönderildi
                          </span>
                        ) : (
                          <button
                            onClick={() => onSendFriendRequest(u.uid)}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 active:scale-95 transition-all shadow-md"
                            aria-label={`${u.displayName} arkadaş ekle`}
                          >
                            <UserPlus size={14} /> Ekle
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

      </section>

      {/* RIGHT PANEL: PRIVATE CHAT (6 or 7 Cols on desktop, or standalone view on mobile) */}
      <section 
        className={`lg:col-span-6 xl:col-span-7 flex flex-col bg-neutral-900 rounded-3xl border border-white/10 shadow-xl overflow-hidden ${
          !activeFriend ? 'hidden lg:flex items-center justify-center p-8' : 'flex'
        }`}
        aria-label="Özel Sohbet Alanı"
      >
        {activeFriend ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-white/10 bg-neutral-850/80 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  onClick={() => setActiveFriend(null)}
                  className="lg:hidden p-2 hover:bg-white/10 rounded-xl text-neutral-300"
                  aria-label="Arkadaş listesine geri dön"
                >
                  <X size={20} />
                </button>
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-base shrink-0">
                  {(activeFriend.displayName || 'O')[0].toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h3 className="font-extrabold text-white text-sm sm:text-base truncate">
                    {activeFriend.displayName || 'Oyuncu'}
                  </h3>
                  <span className={`text-[11px] block truncate ${getUserPresence(activeFriend).color}`}>
                    {getUserPresence(activeFriend).label}
                  </span>
                </div>
              </div>

              {/* Chat Actions */}
              <div className="flex items-center gap-1.5 shrink-0">
                {activeRoom && !activeRoom.players.includes(activeFriend.uid) && onInviteToRoom && (
                  <button
                    onClick={() => onInviteToRoom(activeFriend)}
                    className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md active:scale-95"
                    aria-label={`${activeFriend.displayName} kullanıcısını masaya davet et`}
                  >
                    <Gamepad2 size={14} />
                    <span className="hidden sm:inline">Masaya Davet Et</span>
                  </button>
                )}
                <button
                  onClick={() => setActiveFriend(null)}
                  className="p-2 text-neutral-400 hover:text-white rounded-xl hover:bg-white/5 hidden lg:block"
                  aria-label="Sohbeti Kapat"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Quick Presets */}
            <div className="p-2.5 bg-neutral-950/60 border-b border-white/5 flex items-center gap-1.5 overflow-x-auto text-[11px] custom-scrollbar">
              <span className="text-neutral-400 font-bold shrink-0 ml-1">Hızlı Mesaj:</span>
              {[
                'Selam! Bir el oyun atalım mı?',
                'Masama gelsene, bekliyorum!',
                'Tebrikler, iyi oyundu!',
                'Şu an meşgulüm, sonra görüşürüz.'
              ].map((preset, idx) => (
                <button
                  key={`preset-${idx}-${preset.slice(0, 10)}`}
                  type="button"
                  onClick={() => handleQuickPresetMessage(preset)}
                  className="px-2.5 py-1 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-white/5 shrink-0 transition-colors"
                >
                  {preset}
                </button>
              ))}
            </div>

            {/* Messages Scroll Area */}
            <div 
              className="flex-1 p-4 overflow-y-auto space-y-3 min-h-[350px] max-h-[500px]" 
              role="log" 
              aria-live="polite"
              aria-label={`${activeFriend.displayName} ile mesaj geçmişi`}
            >
              {currentChatMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 text-neutral-500 space-y-2 my-auto">
                  <MessageCircle size={32} className="opacity-40" />
                  <p className="text-xs font-medium">Henüz mesajlaşmadınız. İlk mesajı siz gönderin!</p>
                </div>
              ) : (
                currentChatMessages.map((msg, idx) => {
                  const isMe = msg.fromId === user?.uid;
                  const chatMsgKey = msg.id ? `msg-${msg.id}` : `chat-msg-${idx}-${msg.fromId || ''}`;
                  return (
                    <div
                      key={chatMsgKey}
                      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[85%] sm:max-w-[75%] p-3 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                          isMe
                            ? 'bg-emerald-600 text-white rounded-tr-none shadow-md'
                            : 'bg-neutral-800 text-neutral-100 rounded-tl-none border border-white/10'
                        }`}
                      >
                        <p>{msg.text}</p>
                      </div>
                      <span className="text-[10px] text-neutral-400 mt-1 px-1">
                        {isMe ? 'Sen' : activeFriend.displayName}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            {/* Chat Input Box */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-white/10 bg-neutral-950/80 flex items-center gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={`${activeFriend.displayName} kullanıcısına mesaj yaz...`}
                className="flex-1 bg-neutral-900 border border-white/10 rounded-2xl px-4 py-3 text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="submit"
                disabled={!chatInput.trim()}
                className="p-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-2xl shadow-md transition-all active:scale-95 shrink-0"
                aria-label="Mesajı Gönder"
              >
                <Send size={18} />
              </button>
            </form>
          </>
        ) : (
          <div className="text-center space-y-3 p-8">
            <div className="w-16 h-16 rounded-3xl bg-neutral-800 text-neutral-400 flex items-center justify-center mx-auto">
              <MessageCircle size={32} />
            </div>
            <h3 className="font-bold text-white text-base">Bir Arkadaşınızı Seçin</h3>
            <p className="text-xs text-neutral-400 max-w-sm mx-auto">
              Sol taraftaki listeden bir arkadaşınıza tıklayarak anlık özel sohbet başlatabilir veya hızlı oyun daveti gönderebilirsiniz.
            </p>
          </div>
        )}
      </section>
    </div>
  );
};

export default FriendsManager;
