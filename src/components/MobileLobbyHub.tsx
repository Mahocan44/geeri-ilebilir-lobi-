import React, { useState } from 'react';
import { 
  Gamepad2, 
  Sparkles, 
  Users, 
  Bot, 
  Plus, 
  Volume2, 
  Trophy, 
  Compass, 
  Dice5, 
  Skull, 
  Anchor, 
  Car, 
  HelpCircle, 
  Coins, 
  ShieldAlert, 
  Sprout,
  Brain,
  Play,
  Lock,
  ChevronRight,
  UserPlus,
  Settings
} from 'lucide-react';
import { Room, GameType, UserProfile } from '../types';
import { triggerHaptic } from '../lib/mobileApkUtils';
import { soundEffects } from '../lib/soundEffects';
import { announce } from '../lib/announcer';

interface MobileLobbyHubProps {
  user: any;
  rooms: Room[];
  allUsers: UserProfile[];
  onOpenCreateRoomModal: (preselectedGameType?: GameType) => void;
  onJoinRoom: (room: Room) => void;
  onOpenSettings: () => void;
  onSelectView: (view: 'lobby' | 'friends' | 'profile') => void;
  currentView: 'lobby' | 'friends' | 'profile';
  unreadPmsCount: number;
  pendingFriendRequestsCount: number;
}

interface GameDefinition {
  type: GameType;
  title: string;
  category: 'party' | 'strategy' | 'classic' | 'chill';
  description: string;
  icon: React.ReactNode;
  accentColor: string;
  bgColor: string;
  borderColor: string;
  badge: string;
  minPlayers: number;
  maxPlayers: number;
}

const GAME_DEFINITIONS: GameDefinition[] = [
  {
    type: 'Tombala',
    title: 'Tombala',
    category: 'classic',
    description: '1-90 arası taşlar, 1. ve 2. çinko heyecanı, nostaljik seslendirme.',
    icon: <Dice5 size={28} className="text-emerald-400" />,
    accentColor: 'text-emerald-400',
    bgColor: 'bg-emerald-950/40',
    borderColor: 'border-emerald-500/30',
    badge: 'Popüler',
    minPlayers: 1,
    maxPlayers: 10
  },
  {
    type: '21 (Blackjack)',
    title: '21 Blackjack',
    category: 'classic',
    description: 'Krupiyeye karşı kart çek, 21 yap, çipleri katla.',
    icon: <Coins size={28} className="text-amber-400" />,
    accentColor: 'text-amber-400',
    bgColor: 'bg-amber-950/40',
    borderColor: 'border-amber-500/30',
    badge: 'Strateji',
    minPlayers: 1,
    maxPlayers: 6
  },
  {
    type: 'Katil Kim',
    title: 'Katil Kim (Mafya)',
    category: 'party',
    description: 'Gece cinayetler, gündüz hararetli oylamalar ve dedektif sorgusu.',
    icon: <Skull size={28} className="text-rose-400" />,
    accentColor: 'text-rose-400',
    bgColor: 'bg-rose-950/40',
    borderColor: 'border-rose-500/30',
    badge: 'Sesli Rol',
    minPlayers: 3,
    maxPlayers: 10
  },
  {
    type: 'Amiral Batti',
    title: 'Amiral Battı',
    category: 'strategy',
    description: '10x10 deniz haritası, gemilerini sakla ve düşman filosunu batır.',
    icon: <Anchor size={28} className="text-cyan-400" />,
    accentColor: 'text-cyan-400',
    bgColor: 'bg-cyan-950/40',
    borderColor: 'border-cyan-500/30',
    badge: '1v1 Taktik',
    minPlayers: 2,
    maxPlayers: 2
  },
  {
    type: 'Sesli Pist',
    title: 'Sesli Pist Yarışı',
    category: 'party',
    description: 'Zar at, virajları ve tuzakları aş, damalı bayrağa ilk sen ulaş.',
    icon: <Car size={28} className="text-purple-400" />,
    accentColor: 'text-purple-400',
    bgColor: 'bg-purple-950/40',
    borderColor: 'border-purple-500/30',
    badge: 'Masa Yarışı',
    minPlayers: 1,
    maxPlayers: 6
  },
  {
    type: 'Bilgi Yarisi',
    title: 'Bilgi Yarışı (Trivia)',
    category: 'party',
    description: 'Tarih, Genel Kültür ve Spor sorularında zamana karşı yarış.',
    icon: <HelpCircle size={28} className="text-blue-400" />,
    accentColor: 'text-blue-400',
    bgColor: 'bg-blue-950/40',
    borderColor: 'border-blue-500/30',
    badge: 'Genel Kültür',
    minPlayers: 1,
    maxPlayers: 8
  },
  {
    type: 'Krallik Savaslari',
    title: 'Krallık Savaşları',
    category: 'strategy',
    description: 'Kartlarla ordunu yönet, vergi topla, kaleleri kuşat ve fethet.',
    icon: <ShieldAlert size={28} className="text-amber-500" />,
    accentColor: 'text-amber-500',
    bgColor: 'bg-amber-950/30',
    borderColor: 'border-amber-500/20',
    badge: 'Kart Savaşı',
    minPlayers: 2,
    maxPlayers: 4
  },
  {
    type: 'Bereketli Ciftlik',
    title: 'Bereketli Çiftlik',
    category: 'chill',
    description: 'Tarlanı ek, sula, hayvanları besle, pazarda ticaret yap.',
    icon: <Sprout size={28} className="text-emerald-500" />,
    accentColor: 'text-emerald-500',
    bgColor: 'bg-emerald-950/30',
    borderColor: 'border-emerald-500/20',
    badge: 'Yönetim',
    minPlayers: 1,
    maxPlayers: 6
  },
  {
    type: 'Hafiza Oyunu',
    title: 'Hafıza & Ses Düellosu',
    category: 'party',
    description: 'Enstrüman seslerini, hayvanları ve ritim zincirlerini aklında tutarak eşleştir.',
    icon: <Brain size={28} className="text-purple-400" />,
    accentColor: 'text-purple-400',
    bgColor: 'bg-purple-950/40',
    borderColor: 'border-purple-500/30',
    badge: 'Hafıza & Ses',
    minPlayers: 1,
    maxPlayers: 8
  },
  {
    type: 'Karanlik Masa',
    title: 'Karanlık Masa: Cinayet Büro',
    category: 'strategy',
    description: 'İki oyunculu co-op polisiye: Saha Dedektifi olay yerini ve şüphelileri tarar, Kriminal Analist laboratuvar ve arşivi yönetir.',
    icon: <ShieldAlert size={28} className="text-amber-400" />,
    accentColor: 'text-amber-400',
    bgColor: 'bg-amber-950/40',
    borderColor: 'border-amber-500/30',
    badge: 'Co-op Polisiye',
    minPlayers: 2,
    maxPlayers: 2
  }
];

export const MobileLobbyHub: React.FC<MobileLobbyHubProps> = ({
  user,
  rooms,
  allUsers,
  onOpenCreateRoomModal,
  onJoinRoom,
  onOpenSettings,
  onSelectView,
  currentView,
  unreadPmsCount,
  pendingFriendRequestsCount
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'classic' | 'strategy' | 'party' | 'chill'>('all');
  const [activeTab, setActiveTab] = useState<'games' | 'rooms'>('games');

  const filteredGames = selectedCategory === 'all' 
    ? GAME_DEFINITIONS 
    : GAME_DEFINITIONS.filter(g => g.category === selectedCategory);

  const handleCreateRoom = (gameType?: GameType) => {
    triggerHaptic('medium');
    soundEffects.playUiClick();
    onOpenCreateRoomModal(gameType);
  };

  const handleJoin = (room: Room) => {
    triggerHaptic('medium');
    soundEffects.playUiClick();
    announce(`${room.name} odasına katılınıyor...`, 'polite');
    onJoinRoom(room);
  };

  return (
    <div className="md:hidden flex flex-col space-y-4 pb-20">
      {/* Mobile Top Welcome Card */}
      <div className="p-4 bg-gradient-to-r from-emerald-950/80 via-neutral-900 to-neutral-900 rounded-3xl border border-emerald-500/30 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center font-black text-lg">
              {user.displayName ? user.displayName.substring(0, 2).toUpperCase() : 'BU'}
            </div>
            <div>
              <h2 className="text-base font-black text-white">{user.displayName || 'Oyuncu'}</h2>
              <div className="flex items-center gap-2 text-xs text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Erişilebilir APK Modu Aktif</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onOpenSettings();
            }}
            className="p-3 bg-neutral-800 hover:bg-neutral-700 active:bg-neutral-600 text-neutral-200 rounded-2xl border border-white/10"
            aria-label="Ayarlar"
            title="Ayarlar"
          >
            <Settings size={20} className="text-emerald-400" />
          </button>
        </div>

        {/* Action Button: Yeni Masa Aç */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => handleCreateRoom()}
            className="w-full py-3.5 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-black font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/30 transition-all active:scale-95"
            aria-label="Yeni Masa Aç"
          >
            <Plus size={20} />
            <span>Yeni Masa Aç</span>
          </button>
        </div>
      </div>

      {/* Segmented Switcher: Oyunlar vs Canlı Odalar */}
      <div className="flex p-1 bg-neutral-900/90 rounded-2xl border border-white/10">
        <button
          type="button"
          onClick={() => {
            triggerHaptic('light');
            setActiveTab('games');
          }}
          className={`flex-1 py-2.5 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 transition-all ${
            activeTab === 'games'
              ? 'bg-emerald-500 text-black shadow-md'
              : 'text-neutral-400 hover:text-white'
          }`}
          aria-pressed={activeTab === 'games'}
        >
          <Gamepad2 size={16} />
          <span>Oyun Seç ({GAME_DEFINITIONS.length})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            triggerHaptic('light');
            setActiveTab('rooms');
          }}
          className={`flex-1 py-2.5 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 transition-all ${
            activeTab === 'rooms'
              ? 'bg-emerald-500 text-black shadow-md'
              : 'text-neutral-400 hover:text-white'
          }`}
          aria-pressed={activeTab === 'rooms'}
        >
          <Users size={16} />
          <span>Canlı Odalar ({(rooms || []).length})</span>
        </button>
      </div>

      {/* GAMES TAB */}
      {activeTab === 'games' && (
        <div className="space-y-4">
          {/* Category Filter Chips */}
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar" role="tablist" aria-label="Oyun Kategorileri">
            {[
              { id: 'all', label: 'Tümü' },
              { id: 'classic', label: 'Klasik' },
              { id: 'strategy', label: 'Strateji' },
              { id: 'party', label: 'Parti & Rol' },
              { id: 'chill', label: 'Çiftlik' }
            ].map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setSelectedCategory(cat.id as any);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${
                  selectedCategory === cat.id
                    ? 'bg-emerald-500 text-black border-emerald-400 shadow-sm'
                    : 'bg-neutral-900 text-neutral-400 border-white/10 hover:bg-neutral-800'
                }`}
                role="tab"
                aria-selected={selectedCategory === cat.id}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Games Grid */}
          <div className="grid grid-cols-1 gap-3.5" role="feed" aria-label="Mobil Oyun Listesi">
            {filteredGames.map(game => {
              const activeCountForGame = (rooms || []).filter(r => r.gameType === game.type).length;

              return (
                <div
                  key={game.type}
                  className={`p-4 rounded-3xl border transition-all ${game.bgColor} ${game.borderColor} shadow-lg space-y-3`}
                  role="article"
                  aria-label={`${game.title} oyunu. ${game.description}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-neutral-900/90 rounded-2xl border border-white/10 shadow-inner">
                        {game.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-black text-base text-white">{game.title}</h3>
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-white/10 text-neutral-300">
                            {game.badge}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-300 line-clamp-2 mt-0.5 leading-relaxed">
                          {game.description}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Action Button for Game: Masa Oluştur */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => handleCreateRoom(game.type)}
                      className="w-full py-3 px-4 bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-black font-black rounded-2xl text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
                      aria-label={`${game.title} için masa oluştur`}
                    >
                      <Plus size={16} />
                      <span>{game.title} Masası Aç {activeCountForGame > 0 ? `(${activeCountForGame} Açık)` : ''}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ROOMS TAB */}
      {activeTab === 'rooms' && (
        <div className="space-y-3" role="region" aria-label="Canlı Masalar">
          {(() => {
            const visibleRooms = (rooms || []).filter(room => {
              if (room.isListed === false) {
                const isMine = room.createdBy === user?.uid;
                const amIn = (room.players || []).includes(user?.uid);
                return isMine || amIn;
              }
              return true;
            });

            if (visibleRooms.length === 0) {
              return (
                <div className="p-8 text-center bg-neutral-900/60 rounded-3xl border border-white/5 space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-neutral-800 text-neutral-500 flex items-center justify-center mx-auto">
                    <Gamepad2 size={28} />
                  </div>
                  <h3 className="text-base font-bold text-white">Henüz Açık Masa Yok</h3>
                  <p className="text-xs text-neutral-400 max-w-xs mx-auto">
                    İlk masayı siz kurun ve dilediğinizde masanıza botlar ekleyin veya arkadaşlarınızı davet edin.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleCreateRoom()}
                    className="py-3 px-6 bg-emerald-500 text-black font-black rounded-2xl text-xs mx-auto flex items-center gap-2"
                  >
                    <Plus size={16} />
                    Masa Oluştur
                  </button>
                </div>
              );
            }

            return visibleRooms.map(room => {
              const isRoomPrivate = !!room.isPrivate || !!room.isPasswordProtected;

              return (
                <div
                  key={room.id}
                  className="p-4 bg-neutral-900/90 border border-white/10 hover:border-emerald-500/40 rounded-3xl shadow-lg flex items-center justify-between gap-3 transition-all"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-black text-sm text-white truncate">{room.name}</h4>
                      {isRoomPrivate && (
                        <span className="px-1.5 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-extrabold flex items-center gap-1 shrink-0">
                          <Lock size={10} /> Özel Masa
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-neutral-400">
                      <span className="px-2 py-0.5 bg-neutral-800 rounded-md text-emerald-400 font-bold">
                        {room.gameType}
                      </span>
                      <span>• Kurucu: {room.creatorName}</span>
                      <span>• {room.players?.length || 1}/{room.maxPlayers}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleJoin(room)}
                    className="shrink-0 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-black rounded-2xl text-xs flex items-center gap-1 shadow-md active:scale-95 transition-all"
                    aria-label={`${room.name} masasına katıl (${room.gameType})${isRoomPrivate ? ', Şifreli Özel Masa' : ''}`}
                  >
                    <span>{isRoomPrivate ? 'PIN ile Gir' : 'Katıl'}</span>
                    <ChevronRight size={14} />
                  </button>
                </div>
              );
            });
          })()}
        </div>
      )}
    </div>
  );
};
export default MobileLobbyHub;
