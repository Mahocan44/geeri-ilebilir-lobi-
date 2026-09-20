import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  X, 
  UserPlus, 
  Search, 
  Copy, 
  Check, 
  Users, 
  Lock, 
  Sparkles, 
  ShieldAlert, 
  CheckCircle2, 
  Volume2,
  Share2
} from 'lucide-react';
import { Room, UserProfile } from '../types';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { soundEffects } from '../lib/soundEffects';
import { triggerHaptic } from '../lib/mobileApkUtils';
import { announce } from '../lib/announcer';
import { canReceiveInvitation } from '../lib/userPrivacy';

interface FriendInviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: Room;
  currentUser: any;
  allUsers: UserProfile[];
  friendsList?: string[]; // uids of confirmed friends
}

export const FriendInviteModal: React.FC<FriendInviteModalProps> = ({
  isOpen,
  onClose,
  room,
  currentUser,
  allUsers = [],
  friendsList = []
}) => {
  const [activeFilter, setActiveFilter] = useState<'friends' | 'all'>('friends');
  const [searchQuery, setSearchQuery] = useState('');
  const [invitedUids, setInvitedUids] = useState<Record<string, boolean>>({});
  const [copiedCode, setCopiedCode] = useState(false);

  // Filtered users
  const candidates = useMemo(() => {
    return allUsers.filter(u => {
      if (u.uid === currentUser.uid) return false;
      // Filter tab
      if (activeFilter === 'friends') {
        if (!friendsList.includes(u.uid)) return false;
      }
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLocaleLowerCase('tr-TR');
        const name = (u.displayName || '').toLocaleLowerCase('tr-TR');
        if (!name.includes(q)) return false;
      }
      return true;
    });
  }, [allUsers, currentUser.uid, activeFilter, friendsList, searchQuery]);

  if (!isOpen) return null;

  const handleCopyInviteInfo = async () => {
    triggerHaptic('light');
    soundEffects.playUiClick();
    const pinText = room.isPrivate && room.roomPin ? ` (Masa PIN: ${room.roomPin})` : '';
    const textToCopy = `Bulu oyun masasına davetlisin! Oyun: ${room.gameType}, Masa: "${room.name}"${pinText}. Bulu uygulamasını açarak hemen katılabilirsin!`;

    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(textToCopy);
      }
      setCopiedCode(true);
      announce('Masa davet bilgileri panoya kopyalandı.', 'polite');
      setTimeout(() => setCopiedCode(false), 2500);
    } catch (e) {
      announce(`Masa bilgisi: ${textToCopy}`, 'assertive');
    }
  };

  const sendInvitation = async (targetUser: UserProfile) => {
    if (invitedUids[targetUser.uid]) return;

    const areFriends = friendsList.includes(targetUser.uid);
    const privacyCheck = canReceiveInvitation(targetUser, currentUser.uid, areFriends);

    if (!privacyCheck.allowed) {
      soundEffects.playMiss();
      triggerHaptic('error');
      announce(privacyCheck.reason || 'Kullanıcı davet kabul etmiyor.', 'assertive');
      return;
    }

    try {
      soundEffects.playUiClick();
      triggerHaptic('medium');

      await addDoc(collection(db, 'invitations'), {
        fromId: currentUser.uid,
        fromName: currentUser.displayName || 'Oyuncu',
        toId: targetUser.uid,
        roomId: room.id,
        roomName: room.name,
        gameType: room.gameType,
        roomPin: room.roomPin || null,
        isPrivate: !!room.isPrivate,
        status: 'pending',
        timestamp: serverTimestamp()
      });

      setInvitedUids(prev => ({ ...prev, [targetUser.uid]: true }));
      announce(`${targetUser.displayName} kullanıcısına davet gönderildi.`);
    } catch (err) {
      console.error('Invite error:', err);
      announce('Davet gönderilemedi.', 'assertive');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invite-modal-title"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-neutral-900 border border-white/10 p-5 md:p-6 rounded-3xl max-w-md w-full shadow-2xl flex flex-col max-h-[85vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <UserPlus size={20} />
            </div>
            <div>
              <h2 id="invite-modal-title" className="font-extrabold text-base text-white">
                Masaya Arkadaş Davet Et
              </h2>
              <p className="text-xs text-neutral-400 truncate max-w-[200px]">
                {room.name} • {room.gameType}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-white rounded-full hover:bg-white/10 transition-colors"
            aria-label="Kapat"
          >
            <X size={20} />
          </button>
        </div>

        {/* Room Code & Fast Share Banner */}
        <div className="mt-4 p-3 bg-neutral-950/80 border border-white/10 rounded-2xl flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-neutral-400">
              {room.isPrivate ? (
                <span className="flex items-center gap-1 text-amber-400 font-bold">
                  <Lock size={12} /> Özel Masa PIN: <strong className="text-white font-mono">{room.roomPin || 'Yok'}</strong>
                </span>
              ) : (
                <span className="text-emerald-400 font-bold">🌐 Herkese Açık Masa</span>
              )}
            </div>
            <p className="text-[11px] text-neutral-500 truncate mt-0.5">
              WhatsApp veya mesajla davet metnini paylaş
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyInviteInfo}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all ${
              copiedCode
                ? 'bg-emerald-500 text-black'
                : 'bg-neutral-800 hover:bg-neutral-700 text-white border border-white/10'
            }`}
            aria-label="Masa davet linki ve kodunu panoya kopyala"
          >
            {copiedCode ? <Check size={14} /> : <Share2 size={14} />}
            <span>{copiedCode ? 'Kopyalandı!' : 'Kodu Paylaş'}</span>
          </button>
        </div>

        {/* Tabs: Arkadaşlarım vs Tüm Oyuncular */}
        <div className="flex p-1 bg-neutral-950 rounded-2xl border border-white/5 mt-4">
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              setActiveFilter('friends');
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              activeFilter === 'friends'
                ? 'bg-emerald-500 text-black shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Users size={14} />
            <span>Arkadaşlarım ({friendsList.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              setActiveFilter('all');
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              activeFilter === 'all'
                ? 'bg-emerald-500 text-black shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Sparkles size={14} />
            <span>Tüm Oyuncular</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="mt-3 relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="İsim veya kullanıcı adı ara..."
            className="w-full bg-neutral-950 border border-white/10 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-neutral-500 outline-none"
          />
        </div>

        {/* Candidate List */}
        <div className="flex-1 overflow-y-auto space-y-2 mt-3 pr-1 custom-scrollbar min-h-[160px]">
          {candidates.length === 0 ? (
            <div className="text-center py-8 text-neutral-500 space-y-2">
              <p className="text-xs italic">
                {activeFilter === 'friends' && friendsList.length === 0
                  ? 'Henüz listenizde arkadaşınız bulunmuyor. "Tüm Oyuncular" sekmesinden çevrimiçi oyuncuları davet edebilirsiniz.'
                  : 'Aramanıza uygun kullanıcı bulunamadı.'}
              </p>
            </div>
          ) : (
            candidates.map((u) => {
              const isInvited = !!invitedUids[u.uid];
              const areFriends = friendsList.includes(u.uid);
              const privacy = u.privacy;
              const isInviteRestricted = privacy?.allowInvitesFrom === 'nobody' || (privacy?.allowInvitesFrom === 'friends_only' && !areFriends);

              return (
                <div
                  key={u.uid}
                  className="flex items-center justify-between p-3 bg-neutral-950/60 rounded-2xl border border-white/5 hover:border-white/10 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center shrink-0 border border-emerald-500/30">
                      {(u.displayName || 'O')[0].toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-white truncate">
                          {u.displayName || 'Oyuncu'}
                        </span>
                        {areFriends && (
                          <span className="text-[10px] px-1.5 py-0.2 bg-emerald-500/20 text-emerald-300 rounded font-medium">
                            Arkadaş
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                        {isInviteRestricted ? (
                          <span className="text-rose-400 text-[10px]">Davetleri kapalı</span>
                        ) : (
                          <span className="text-emerald-400 text-[10px]">Davete açık</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => sendInvitation(u)}
                    disabled={isInvited || isInviteRestricted}
                    className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 ${
                      isInvited
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 cursor-default'
                        : isInviteRestricted
                        ? 'bg-neutral-800 text-neutral-500 border border-white/5 cursor-not-allowed'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md active:scale-95'
                    }`}
                    aria-label={`${u.displayName} kullanıcısını masaya davet et`}
                  >
                    {isInvited ? (
                      <>
                        <CheckCircle2 size={14} />
                        <span>Davet Edildi</span>
                      </>
                    ) : (
                      <>
                        <UserPlus size={14} />
                        <span>Davet Et</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </motion.div>
    </div>
  );
};
export default FriendInviteModal;
