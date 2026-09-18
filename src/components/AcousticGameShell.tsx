import React from 'react';
import { Volume2, HelpCircle, ArrowLeft, MessageSquare } from 'lucide-react';
import { triggerHaptic } from '../lib/mobileApkUtils';
import { soundEffects } from '../lib/soundEffects';

export interface AcousticGameShellProps {
  gameTitle: string;
  gameSubtitle?: string;
  statusBadge?: string;
  statusBadgeVariant?: 'active' | 'waiting' | 'danger' | 'warning';
  
  // Header Actions
  onBack?: () => void;
  onHelp?: () => void;
  onAnnounceStatus?: () => void;
  headerCustomControls?: React.ReactNode;

  // Main Content (Zone 2)
  children: React.ReactNode;

  // Action Deck (Zone 3 - Footer/Dock)
  primaryAction?: {
    label: string;
    icon?: React.ReactNode;
    onClick: () => void;
    disabled?: boolean;
    variant?: 'primary' | 'success' | 'warning' | 'danger';
    badge?: string | number;
  };
  secondaryActions?: Array<{
    id: string;
    label: string;
    icon?: React.ReactNode;
    onClick: () => void;
    disabled?: boolean;
    variant?: 'default' | 'accent';
  }>;
  onAudioListen?: () => void;
  onToggleChat?: () => void;
  unreadChatCount?: number;
  dockNotice?: string;
  dockStatusText?: string;
}

export const AcousticGameShell: React.FC<AcousticGameShellProps> = ({
  gameTitle,
  gameSubtitle,
  statusBadge,
  statusBadgeVariant = 'active',
  onBack,
  onHelp,
  onAnnounceStatus,
  headerCustomControls,
  children,
  primaryAction,
  secondaryActions = [],
  onAudioListen,
  onToggleChat,
  unreadChatCount = 0,
  dockNotice,
  dockStatusText
}) => {
  const badgeClasses = {
    active: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 animate-pulse',
    waiting: 'bg-amber-500/20 text-amber-300 border border-amber-500/30',
    danger: 'bg-rose-500/20 text-rose-400 border border-rose-500/30',
    warning: 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
  }[statusBadgeVariant];

  const handlePrimaryClick = () => {
    if (!primaryAction || primaryAction.disabled) return;
    triggerHaptic('medium');
    soundEffects.playCardFlip();
    primaryAction.onClick();
  };

  const handleAudioListen = () => {
    triggerHaptic('light');
    soundEffects.playCardFlip();
    if (onAudioListen) onAudioListen();
    else if (onAnnounceStatus) onAnnounceStatus();
  };

  return (
    <div 
      id="acoustic-game-shell"
      className="flex flex-col h-full bg-neutral-950 text-white select-none relative overflow-hidden font-sans border border-white/10 rounded-2xl md:rounded-3xl shadow-2xl"
    >
      {/* ========================================================================= */}
      {/* ZONE 1: STATUS HEADER (Akustik Bilgi Başlığı - Temiz, Yüksek Kontrast)     */}
      {/* ========================================================================= */}
      <header 
        id="acoustic-zone-header"
        className="shrink-0 bg-neutral-900/90 backdrop-blur-md border-b border-white/10 px-4 py-3 sm:px-6 flex items-center justify-between gap-3 z-20"
        role="region"
        aria-label={`${gameTitle} Oyun Başlığı ve Durum Bilgisi`}
      >
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button
              id="acoustic-header-back-btn"
              type="button"
              onClick={onBack}
              className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 border border-white/10 focus:ring-2 focus:ring-emerald-400 active:scale-95 transition-all"
              aria-label="Lobiden Geri Dön"
            >
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
          )}

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 id="acoustic-game-title" className="text-base sm:text-lg font-black text-white tracking-tight truncate uppercase">
                {gameTitle}
              </h1>
              {statusBadge && (
                <span 
                  id="acoustic-status-badge"
                  className={`text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${badgeClasses}`}
                  role="status"
                >
                  {statusBadge}
                </span>
              )}
            </div>
            {gameSubtitle && (
              <p id="acoustic-game-subtitle" className="text-xs text-neutral-400 truncate font-medium">
                {gameSubtitle}
              </p>
            )}
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {onAnnounceStatus && (
            <button
              id="acoustic-header-speak-btn"
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onAnnounceStatus();
              }}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-emerald-400 rounded-xl text-xs font-bold border border-white/10 focus:ring-2 focus:ring-emerald-400 transition-all"
              aria-label="Oyun durumunu seslendir"
              title="Durumu Seslendir"
            >
              <Volume2 size={15} aria-hidden="true" />
              <span>Durumu Oku</span>
            </button>
          )}

          {headerCustomControls}

          {onHelp && (
            <button
              id="acoustic-header-help-btn"
              type="button"
              onClick={onHelp}
              className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white border border-white/10 focus:ring-2 focus:ring-emerald-400 transition-all"
              aria-label="Nasıl Oynanır ve Kısayollar Yardımı"
              title="Yardım & Kısayollar"
            >
              <HelpCircle size={18} aria-hidden="true" />
            </button>
          )}
        </div>
      </header>

      {/* ========================================================================= */}
      {/* ZONE 2: CONTENT STAGE (Oyun Sahnesi - Görsel veya Dokunsal Kart/Tahta)     */}
      {/* ========================================================================= */}
      <main 
        id="acoustic-zone-stage"
        className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-5 pb-28 md:pb-24 custom-scrollbar relative focus:outline-none"
        tabIndex={-1}
      >
        {children}
      </main>

      {/* ========================================================================= */}
      {/* ZONE 3: ACTION DECK (Ergonomik Alt Aksiyon Paneli - Başparmak Erişimi)    */}
      {/* ========================================================================= */}
      <footer 
        id="acoustic-zone-action-deck"
        className="shrink-0 bg-neutral-900/95 backdrop-blur-xl border-t border-white/15 px-3 sm:px-5 py-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-2xl z-30 fixed md:relative bottom-0 left-0 right-0"
        role="region"
        aria-label="Hızlı Aksiyon ve Kontrol Çubuğu"
      >
        {/* Status mini bar */}
        {(dockNotice || dockStatusText) && (
          <div className="flex items-center justify-between gap-2 mb-2 px-1 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" aria-hidden="true" />
              <span className="font-bold text-neutral-200 truncate">
                {dockNotice}
              </span>
            </div>
            {dockStatusText && (
              <span className="text-neutral-400 font-bold shrink-0">
                {dockStatusText}
              </span>
            )}
          </div>
        )}

        {/* Primary and secondary action controls */}
        <div className="flex items-center gap-2">
          {/* Audio State Reader */}
          {(onAudioListen || onAnnounceStatus) && (
            <button
              id="acoustic-deck-listen-btn"
              type="button"
              onClick={handleAudioListen}
              className="flex flex-col items-center justify-center min-w-[54px] sm:min-w-[64px] h-[52px] sm:h-[56px] px-2 bg-neutral-800 hover:bg-neutral-700 active:bg-neutral-600 text-neutral-200 border border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-400 active:scale-95 transition-all"
              aria-label="Oyunun durumunu ve son çekilen sayıyı seslendir"
              title="Durumu Sesli Oku"
            >
              <Volume2 size={20} className="text-emerald-400" aria-hidden="true" />
              <span className="text-[10px] font-bold mt-0.5">Dinle</span>
            </button>
          )}

          {/* Huge Thumb-friendly Primary Button */}
          {primaryAction && (
            <button
              id="acoustic-deck-primary-btn"
              type="button"
              onClick={handlePrimaryClick}
              disabled={primaryAction.disabled}
              className={`flex-1 h-[52px] sm:h-[56px] px-4 rounded-2xl font-black text-sm sm:text-base flex items-center justify-center gap-2 transition-all active:scale-[0.98] focus:outline-none focus:ring-4 shadow-lg ${
                primaryAction.disabled
                  ? 'bg-neutral-800 text-neutral-500 border border-white/5 opacity-50 cursor-not-allowed'
                  : primaryAction.variant === 'warning'
                  ? 'bg-amber-400 text-neutral-950 hover:bg-amber-300 focus:ring-amber-400 shadow-amber-950/40 font-black'
                  : primaryAction.variant === 'danger'
                  ? 'bg-rose-600 text-white hover:bg-rose-500 focus:ring-rose-400 shadow-rose-950/40 font-black'
                  : primaryAction.variant === 'success'
                  ? 'bg-emerald-500 text-neutral-950 hover:bg-emerald-400 focus:ring-emerald-400 shadow-emerald-950/40 font-black animate-pulse'
                  : 'bg-emerald-600 text-white hover:bg-emerald-500 focus:ring-emerald-400 shadow-emerald-950/40 font-black'
              }`}
              aria-label={primaryAction.label}
            >
              {primaryAction.icon}
              <span className="truncate">{primaryAction.label}</span>
              {primaryAction.badge !== undefined && (
                <span className="px-2 py-0.5 bg-black/30 text-white rounded-full text-xs font-black ml-1">
                  {primaryAction.badge}
                </span>
              )}
            </button>
          )}

          {/* Secondary Quick Buttons */}
          {secondaryActions.map((action) => (
            <button
              key={action.id}
              id={`acoustic-deck-sec-${action.id}`}
              type="button"
              onClick={() => {
                triggerHaptic('light');
                action.onClick();
              }}
              disabled={action.disabled}
              className={`flex flex-col items-center justify-center min-w-[54px] sm:min-w-[64px] h-[52px] sm:h-[56px] px-2 bg-neutral-800 hover:bg-neutral-700 active:bg-neutral-600 text-neutral-200 border border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-400 active:scale-95 transition-all disabled:opacity-40 ${
                action.variant === 'accent' ? 'text-emerald-300 border-emerald-500/30' : ''
              }`}
              aria-label={action.label}
              title={action.label}
            >
              {action.icon}
              <span className="text-[10px] font-bold mt-0.5 truncate max-w-[50px]">{action.label}</span>
            </button>
          ))}

          {/* Chat Toggle Button */}
          {onToggleChat && (
            <button
              id="acoustic-deck-chat-btn"
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onToggleChat();
              }}
              className="relative flex flex-col items-center justify-center min-w-[54px] sm:min-w-[64px] h-[52px] sm:h-[56px] px-2 bg-neutral-800 hover:bg-neutral-700 active:bg-neutral-600 text-neutral-200 border border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-400 active:scale-95 transition-all"
              aria-label={`Sohbeti aç${unreadChatCount > 0 ? `, ${unreadChatCount} yeni mesaj var` : ''}`}
              title="Oyun Sohbeti"
            >
              <MessageSquare size={18} className="text-sky-400" aria-hidden="true" />
              <span className="text-[10px] font-bold mt-0.5">Sohbet</span>
              {unreadChatCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white rounded-full text-[10px] font-black flex items-center justify-center border-2 border-neutral-900">
                  {unreadChatCount > 9 ? '9+' : unreadChatCount}
                </span>
              )}
            </button>
          )}
        </div>
      </footer>
    </div>
  );
};

export default AcousticGameShell;
