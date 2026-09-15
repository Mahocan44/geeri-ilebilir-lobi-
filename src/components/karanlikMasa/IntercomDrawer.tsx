import React, { useState } from 'react';
import { KaranlikMasaGameState } from '../../types/karanlikMasaTypes';
import { Radio, Send, MessageSquare, AlertCircle, ShieldAlert } from 'lucide-react';
import { soundEffects } from '../../lib/soundEffects';

interface IntercomDrawerProps {
  gameState: KaranlikMasaGameState;
  isReadOnly?: boolean;
  onSendRadioMessage: (text: string) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export const IntercomDrawer: React.FC<IntercomDrawerProps> = ({
  gameState,
  isReadOnly = false,
  onSendRadioMessage,
  isOpen,
  onToggle
}) => {
  const [inputText, setInputText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly || !inputText.trim()) return;
    onSendRadioMessage(inputText.trim());
    setInputText('');
  };

  const logs = gameState?.intercomLogs || [];

  return (
    <aside 
      aria-label="Operasyonel Telsiz ve İletişim Kanalı"
      className="bg-neutral-900 border border-neutral-800 rounded-3xl p-5 space-y-4 shadow-xl text-neutral-100"
    >
      <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
        <div className="flex items-center gap-2 text-amber-400 font-bold text-sm uppercase tracking-wider">
          <Radio size={18} aria-hidden="true" className="animate-pulse" />
          <span>Ortak Telsiz Frekansı & Olay Günlüğü</span>
        </div>
        <span className="text-xs text-neutral-400 font-medium">
          {logs.length} Kayıt
        </span>
      </div>

      {/* Message Feed / Log */}
      <div 
        role="log"
        aria-live="polite"
        className="max-h-64 overflow-y-auto space-y-2.5 pr-2 focus:outline-none scrollbar-thin scrollbar-thumb-neutral-700"
        tabIndex={0}
        aria-label="Telsiz mesajları geçmişi"
      >
        {logs.map((log) => {
          const isSystem = log.type === 'system';
          const isClue = log.type === 'clue_sent';
          const isLab = log.type === 'lab_done';
          const isAlert = log.type === 'stress_alert';

          return (
            <div 
              key={log.id}
              className={`p-3 rounded-2xl text-xs space-y-1 ${
                isAlert 
                  ? 'bg-rose-950/70 border border-rose-500/50 text-rose-100'
                  : isLab
                    ? 'bg-cyan-950/70 border border-cyan-500/40 text-cyan-100'
                    : isClue
                      ? 'bg-amber-950/60 border border-amber-500/40 text-amber-100'
                      : isSystem
                        ? 'bg-neutral-950 border border-neutral-800 text-neutral-300'
                        : 'bg-neutral-800/80 border border-neutral-700 text-white'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-bold opacity-80">
                <span>{log.senderRole} • {log.senderName}</span>
                <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <p className="leading-relaxed font-medium">{log.text}</p>
            </div>
          );
        })}
      </div>

      {/* Radio Input */}
      <form onSubmit={handleSubmit} className="flex gap-2 pt-2 border-t border-neutral-800">
        <input
          type="text"
          disabled={isReadOnly}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={isReadOnly ? "Telsiz dinlemede (Seyirci modu)..." : "Telsiz mesajı ilet..."}
          className={`flex-1 bg-neutral-950 border border-neutral-800 rounded-2xl px-4 py-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-amber-400 outline-none text-white ${isReadOnly ? 'opacity-60 cursor-not-allowed' : ''}`}
          aria-label={isReadOnly ? "Telsiz seyirci modunda dinleniyor" : "Telsizden diğer oyuncuya mesaj yaz"}
        />
        <button
          type="submit"
          disabled={isReadOnly}
          className={`px-4 py-2.5 text-white font-bold rounded-2xl text-xs sm:text-sm flex items-center gap-1.5 transition-colors focus:ring-2 focus:ring-amber-400 outline-none shrink-0 ${
            isReadOnly
              ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed opacity-60'
              : 'bg-amber-600 hover:bg-amber-500 shadow-md'
          }`}
          aria-label={isReadOnly ? "Telsiz gönder (Seyirci modunda deaktif)" : "Telsiz mesajını gönder"}
        >
          <Send size={16} aria-hidden="true" />
          <span>Gönder</span>
        </button>
      </form>
    </aside>
  );
};
