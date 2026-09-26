import React from 'react';
import { Gamepad2, Users, Trophy, Settings, MessageSquare } from 'lucide-react';
import { triggerHaptic } from '../lib/mobileApkUtils';
import { soundEffects } from '../lib/soundEffects';

interface MobileBottomNavProps {
  currentView: 'lobby' | 'friends' | 'profile';
  onSelectView: (view: 'lobby' | 'friends' | 'profile') => void;
  onOpenSettings: () => void;
  unreadMessagesCount: number;
  pendingFriendRequestsCount: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentView,
  onSelectView,
  onOpenSettings,
  unreadMessagesCount,
  pendingFriendRequestsCount
}) => {
  const handleNavClick = (view: 'lobby' | 'friends' | 'profile') => {
    triggerHaptic('light');
    soundEffects.playCardFlip();
    onSelectView(view);
  };

  const handleSettingsClick = () => {
    triggerHaptic('medium');
    soundEffects.playCardFlip();
    onOpenSettings();
  };

  const totalFriendsBadge = unreadMessagesCount + pendingFriendRequestsCount;

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-neutral-950/95 backdrop-blur-xl border-t border-white/10 px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-2xl flex items-center justify-around"
      role="navigation"
      aria-label="Mobil Ana Gezinme Çubuğu"
    >
      {/* Tab 1: Lobby / Games */}
      <button
        type="button"
        onClick={() => handleNavClick('lobby')}
        className={`flex-1 py-1.5 flex flex-col items-center justify-center rounded-2xl transition-all focus:outline-none ${
          currentView === 'lobby'
            ? 'text-emerald-400 font-black'
            : 'text-neutral-400 hover:text-neutral-200'
        }`}
        aria-label="Oyun Lobisi"
        aria-current={currentView === 'lobby' ? 'page' : undefined}
      >
        <div className={`p-1 rounded-xl transition-all ${currentView === 'lobby' ? 'bg-emerald-500/20' : ''}`}>
          <Gamepad2 size={22} />
        </div>
        <span className="text-[11px] mt-0.5 tracking-tight">Oyunlar</span>
      </button>

      {/* Tab 2: Friends */}
      <button
        type="button"
        onClick={() => handleNavClick('friends')}
        className={`flex-1 py-1.5 flex flex-col items-center justify-center rounded-2xl relative transition-all focus:outline-none ${
          currentView === 'friends'
            ? 'text-emerald-400 font-black'
            : 'text-neutral-400 hover:text-neutral-200'
        }`}
        aria-label={`Arkadaşlar${totalFriendsBadge > 0 ? `, ${totalFriendsBadge} bildirim var` : ''}`}
        aria-current={currentView === 'friends' ? 'page' : undefined}
      >
        <div className={`p-1 rounded-xl relative transition-all ${currentView === 'friends' ? 'bg-emerald-500/20' : ''}`}>
          <Users size={22} />
          {totalFriendsBadge > 0 && (
            <span className="absolute -top-1 -right-2 min-w-[18px] h-[18px] bg-rose-500 text-white rounded-full text-[10px] font-black flex items-center justify-center px-1 border-2 border-neutral-950 animate-pulse">
              {totalFriendsBadge > 9 ? '9+' : totalFriendsBadge}
            </span>
          )}
        </div>
        <span className="text-[11px] mt-0.5 tracking-tight">Arkadaşlar</span>
      </button>

      {/* Tab 3: Profile */}
      <button
        type="button"
        onClick={() => handleNavClick('profile')}
        className={`flex-1 py-1.5 flex flex-col items-center justify-center rounded-2xl transition-all focus:outline-none ${
          currentView === 'profile'
            ? 'text-emerald-400 font-black'
            : 'text-neutral-400 hover:text-neutral-200'
        }`}
        aria-label="Profilim ve İstatistiklerim"
        aria-current={currentView === 'profile' ? 'page' : undefined}
      >
        <div className={`p-1 rounded-xl transition-all ${currentView === 'profile' ? 'bg-emerald-500/20' : ''}`}>
          <Trophy size={22} />
        </div>
        <span className="text-[11px] mt-0.5 tracking-tight">Profil</span>
      </button>

      {/* Tab 4: Settings */}
      <button
        type="button"
        onClick={handleSettingsClick}
        className="flex-1 py-1.5 flex flex-col items-center justify-center rounded-2xl text-neutral-400 hover:text-neutral-200 transition-all focus:outline-none"
        aria-label="Ayarlar"
        title="Ayarlar"
      >
        <div className="p-1 rounded-xl">
          <Settings size={22} />
        </div>
        <span className="text-[11px] mt-0.5 tracking-tight">Ayarlar</span>
      </button>
    </nav>
  );
};
export default MobileBottomNav;
