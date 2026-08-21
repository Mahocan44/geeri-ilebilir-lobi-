import React, { useState } from 'react';
import { Volume2, MessageSquare, ListFilter, Play, ArrowRight, Shield, AlertTriangle, X } from 'lucide-react';
import { triggerHaptic } from '../lib/mobileApkUtils';
import { soundEffects } from '../lib/soundEffects';

interface MobileGameActionBarProps {
  gameTitle: string;
  isMyTurn: boolean;
  turnNotice?: string;
  onReadState?: () => void;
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
  }>;
  onToggleChat?: () => void;
  unreadChatCount?: number;
  onLeaveGame?: () => void;
  customStatus?: React.ReactNode;
}

export const MobileGameActionBar: React.FC<MobileGameActionBarProps> = ({
  gameTitle,
  isMyTurn,
  turnNotice,
  onReadState,
  primaryAction,
  secondaryActions = [],
  onToggleChat,
  unreadChatCount = 0,
  onLeaveGame,
  customStatus
}) => {
  const [showConfirmLeave, setShowConfirmLeave] = useState(false);

  const handlePrimaryClick = () => {
    if (!primaryAction || primaryAction.disabled) return;
    triggerHaptic('medium');
    soundEffects.playCardFlip();
    primaryAction.onClick();
  };

  const handleReadState = () => {
    triggerHaptic('light');
    soundEffects.playCardFlip();
    if (onReadState) onReadState();
  };

  return (
    <div 
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-neutral-900/95 backdrop-blur-xl border-t border-white/15 px-3 py-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] shadow-2xl transition-all"
      role="toolbar"
      aria-label={`${gameTitle} Mobil Hızlı Kontrol Çubuğu`}
    >
      {/* Top mini status banner */}
      <div className="flex items-center justify-between gap-2 mb-2 px-1">
        <div className="flex items-center gap-1.5 min-w-0">
          <span 
            className={`w-2.5 h-2.5 rounded-full shrink-0 ${isMyTurn ? 'bg-emerald-400 animate-pulse' : 'bg-neutral-500'}`} 
            aria-hidden="true" 
          />
          <span className="text-xs font-bold truncate text-neutral-200">
            {turnNotice ? turnNotice : (isMyTurn ? '🟢 Sıra Sizde' : '⏳ Sıra Bekleniyor')}
          </span>
        </div>

        {customStatus && (
          <div className="shrink-0 text-xs font-semibold text-neutral-300">
            {customStatus}
          </div>
        )}
      </div>

      {/* Main Buttons Bar */}
      <div className="flex items-center gap-2">
        {/* Audio State Reader */}
        {onReadState && (
          <button
            type="button"
            onClick={handleReadState}
            className="flex flex-col items-center justify-center min-w-[50px] h-[52px] px-2.5 bg-neutral-800 hover:bg-neutral-700 active:bg-neutral-600 text-neutral-200 border border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-400 active:scale-95 transition-all"
            aria-label="Oyunun son durumunu sesli oku"
            title="Durumu Sesli Dinle"
          >
            <Volume2 size={20} className="text-emerald-400" aria-hidden="true" />
            <span className="text-[10px] font-bold mt-0.5">Dinle</span>
          </button>
        )}

        {/* Primary Action Button (Huge, Thumb-friendly) */}
        {primaryAction && (
          <button
            type="button"
            onClick={handlePrimaryClick}
            disabled={primaryAction.disabled}
            className={`flex-1 h-[52px] px-4 rounded-2xl font-black text-base flex items-center justify-center gap-2 transition-all active:scale-[0.98] focus:outline-none focus:ring-4 shadow-lg ${
              primaryAction.disabled
                ? 'bg-neutral-800 text-neutral-500 border border-white/5 opacity-60 cursor-not-allowed'
                : primaryAction.variant === 'warning'
                ? 'bg-amber-400 text-neutral-950 hover:bg-amber-300 focus:ring-amber-400 shadow-amber-950/40'
                : primaryAction.variant === 'danger'
                ? 'bg-rose-600 text-white hover:bg-rose-500 focus:ring-rose-400 shadow-rose-950/40'
                : isMyTurn
                ? 'bg-emerald-500 text-neutral-950 hover:bg-emerald-400 focus:ring-emerald-400 shadow-emerald-950/40 animate-pulse'
                : 'bg-indigo-600 text-white hover:bg-indigo-500 focus:ring-indigo-400'
            }`}
            aria-label={primaryAction.label}
          >
            {primaryAction.icon || <Play size={20} className="shrink-0" aria-hidden="true" />}
            <span className="truncate">{primaryAction.label}</span>
            {primaryAction.badge !== undefined && (
              <span className="px-2 py-0.5 bg-black/30 rounded-full text-xs font-extrabold ml-1">
                {primaryAction.badge}
              </span>
            )}
          </button>
        )}

        {/* Secondary Action Buttons */}
        {secondaryActions.map((action) => (
          <button
            key={action.id}
            type="button"
            onClick={() => {
              triggerHaptic('light');
              action.onClick();
            }}
            disabled={action.disabled}
            className="flex flex-col items-center justify-center min-w-[50px] h-[52px] px-2 bg-neutral-800 hover:bg-neutral-700 active:bg-neutral-600 text-neutral-200 border border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-400 active:scale-95 transition-all disabled:opacity-40"
            aria-label={action.label}
            title={action.label}
          >
            {action.icon || <ArrowRight size={18} aria-hidden="true" />}
            <span className="text-[10px] font-bold mt-0.5 truncate max-w-[48px]">{action.label}</span>
          </button>
        ))}

        {/* Chat Toggle Button */}
        {onToggleChat && (
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onToggleChat();
            }}
            className="relative flex flex-col items-center justify-center min-w-[50px] h-[52px] px-2 bg-neutral-800 hover:bg-neutral-700 active:bg-neutral-600 text-neutral-200 border border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-400 active:scale-95 transition-all"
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

      {/* Leave Game Confirmation Modal */}
      {showConfirmLeave && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-white/20 rounded-3xl p-5 max-w-xs w-full text-center space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
              <AlertTriangle size={26} />
            </div>
            <div>
              <h4 className="text-lg font-bold text-white">Oyundan Çıkılsın mı?</h4>
              <p className="text-xs text-neutral-400 mt-1">
                Oyundan ayrılırsanız mevcut tur ve puan durumunuz kaybolabilir.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowConfirmLeave(false)}
                className="flex-1 py-3 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-bold rounded-2xl text-sm"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowConfirmLeave(false);
                  if (onLeaveGame) onLeaveGame();
                }}
                className="flex-1 py-3 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-2xl text-sm"
              >
                Çıkış Yap
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
