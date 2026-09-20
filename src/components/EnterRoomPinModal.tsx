import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Lock, KeyRound, X, AlertCircle, ArrowRight } from 'lucide-react';
import { Room } from '../types';
import { soundEffects } from '../lib/soundEffects';
import { triggerHaptic } from '../lib/mobileApkUtils';
import { announce } from '../lib/announcer';

interface EnterRoomPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: Room;
  onSuccess: (room: Room) => void;
}

export const EnterRoomPinModal: React.FC<EnterRoomPinModalProps> = ({
  isOpen,
  onClose,
  room,
  onSuccess
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setError(null);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
      announce(`Özel masa koruması: ${room.name} masasına girmek için 4 haneli masa PIN şifresini giriniz.`, 'assertive');
    }
  }, [isOpen, room.name]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) {
      setError('Lütfen masa şifresini girin.');
      triggerHaptic('error');
      return;
    }

    const expectedPin = room.roomPin?.toString().trim();
    if (pin.trim() === expectedPin) {
      soundEffects.playUiClick();
      triggerHaptic('success');
      announce('Şifre doğru. Masaya giriş yapılıyor.', 'polite');
      onSuccess(room);
      onClose();
    } else {
      soundEffects.playMiss();
      triggerHaptic('error');
      setError('Hatalı masa şifresi! Lütfen tekrar deneyin.');
      announce('Hatalı masa şifresi! Lütfen kontrol edip tekrar deneyin.', 'assertive');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-modal-title"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-neutral-900 border border-amber-500/30 p-6 rounded-3xl max-w-sm w-full shadow-2xl space-y-5"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
              <Lock size={20} />
            </div>
            <div>
              <h3 id="pin-modal-title" className="font-extrabold text-base text-white">
                Özel Masa Şifresi
              </h3>
              <p className="text-xs text-neutral-400 truncate max-w-[190px]">
                {room.name} ({room.gameType})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-white rounded-full hover:bg-white/10 transition-colors"
            aria-label="Kapat"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="room-pin-input" className="block text-xs font-bold text-neutral-300 mb-1.5 flex items-center gap-1.5">
              <KeyRound size={14} className="text-amber-400" />
              Masa PIN Şifresi (4 Haneli)
            </label>
            <input
              ref={inputRef}
              id="room-pin-input"
              type="password"
              inputMode="numeric"
              maxLength={8}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Örn: 1234"
              className="w-full bg-neutral-950 border border-white/15 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/40 rounded-2xl px-4 py-3 text-center text-xl font-mono tracking-widest text-white outline-none transition-all"
              autoComplete="off"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 p-2.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs font-medium" role="alert">
              <AlertCircle size={14} className="shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-xl font-bold text-xs bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition-colors"
            >
              İptal
            </button>
            <button
              type="submit"
              className="flex-1 py-3 px-4 rounded-xl font-bold text-xs bg-amber-500 hover:bg-amber-400 text-black flex items-center justify-center gap-1.5 shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
            >
              <span>Masaya Gir</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
