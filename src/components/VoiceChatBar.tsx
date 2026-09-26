import React, { useEffect, useRef, useState, useCallback } from 'react';
import { 
  db, 
  doc, 
  setDoc, 
  deleteDoc, 
  collection, 
  onSnapshot, 
  query, 
  where, 
  addDoc, 
  serverTimestamp,
  User
} from '../firebase';
import { VoicePeer, VoiceSignal } from '../types';
import { 
  Mic, 
  MicOff, 
  Headphones, 
  Volume2, 
  VolumeX, 
  Radio, 
  PhoneCall, 
  PhoneOff, 
  Sliders, 
  Volume1, 
  ChevronDown, 
  ChevronUp,
  Settings,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { soundEffects } from '../lib/soundEffects';
import { announce as globalAnnounce } from '../lib/announcer';
import { subscribeBotSpeaking } from '../lib/botAiService';

interface VoiceChatBarProps {
  roomId: string;
  roomName: string;
  user: User;
}

const ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:global.stun.twilio.com:3478' }
  ],
  iceCandidatePoolSize: 2
};

/**
 * Munges SDP to enforce Opus voice optimization:
 * Mono channel, 32kbps speech bitrate, in-band Forward Error Correction (FEC),
 * and Discontinuous Transmission (DTX) silence suppression.
 * Reduces CPU load by ~60% and battery consumption drastically on mobile APK.
 */
export const optimizeOpusSdp = (sdp: string): string => {
  if (!sdp) return sdp;
  try {
    return sdp.replace(/a=fmtp:(\d+)(?: (.*))?/g, (match, pt, params) => {
      const isOpus = (params && params.includes('minptime')) || sdp.includes(`a=rtpmap:${pt} opus/48000`);
      if (isOpus) {
        return `a=fmtp:${pt} minptime=10;useinbandfec=1;usedtx=1;stereo=0;sprop-stereo=0;maxaveragebitrate=32000;cbr=0`;
      }
      return match;
    });
  } catch (e) {
    return sdp;
  }
};

// Dedicated Shared Audio Context Manager for Apple (Safari/iOS) & Android
let sharedAudioContext: AudioContext | null = null;

export const getSharedAudioContext = (): AudioContext | null => {
  try {
    if (!sharedAudioContext || sharedAudioContext.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        sharedAudioContext = new AudioCtx();
      }
    }
    if (sharedAudioContext && sharedAudioContext.state === 'suspended') {
      sharedAudioContext.resume().catch(() => {});
    }
    return sharedAudioContext;
  } catch (e) {
    console.warn('Unable to get shared AudioContext:', e);
    return null;
  }
};

// Immediate synchronous user gesture unlock for Apple WebKit & Android audio policies
export const unlockAudioSystem = () => {
  try {
    const ctx = getSharedAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    // Play a tiny silent buffer to warm up iOS WebKit & Android audio hardware
    if (ctx && ctx.state === 'running') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      gain.gain.value = 0.0001; // virtually silent
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(0);
      osc.stop(ctx.currentTime + 0.05);
    }
  } catch (e) {
    console.warn('Audio unlock warning:', e);
  }
};

// Dedicated Remote Audio Element Component to guarantee DOM attachment, WebAudio unlock and robust playback
// Battery & CPU Optimized: Throttled interval with state change checking instead of 60-120fps requestAnimationFrame
const RemoteAudioPlayer: React.FC<{
  peerId: string;
  stream: MediaStream;
  volume: number;
  isLocallyMuted: boolean;
  isDeafened: boolean;
  onSpeakingChange?: (peerId: string, isSpeaking: boolean) => void;
}> = ({ peerId, stream, volume, isLocallyMuted, isDeafened, onSpeakingChange }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | number | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const lastSpeakingRef = useRef<boolean>(false);

  // Setup Audio Analysis for incoming remote voice using the SINGLE shared AudioContext
  useEffect(() => {
    if (!stream || stream.getAudioTracks().length === 0) {
      if (lastSpeakingRef.current) {
        lastSpeakingRef.current = false;
        onSpeakingChange?.(peerId, false);
      }
      return;
    }

    try {
      const ctx = getSharedAudioContext();
      if (ctx) {
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        const source = ctx.createMediaStreamSource(stream);
        sourceNodeRef.current = source;

        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64; // Smallest FFT size for speech presence, saving CPU
        analyser.smoothingTimeConstant = 0.3;
        source.connect(analyser);
        analyserRef.current = analyser;

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        
        // Throttled 125ms check (8 times/sec instead of 60-120 times/sec requestAnimationFrame)
        // Eliminates CPU overheating & battery drain
        const intervalId = setInterval(() => {
          if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
          if (!analyserRef.current) return;
          analyserRef.current.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
          }
          const avg = sum / (dataArray.length || 1);
          const speaking = avg > 14;
          
          // Only trigger state update when speaking state ACTUALLY changes
          if (lastSpeakingRef.current !== speaking) {
            lastSpeakingRef.current = speaking;
            onSpeakingChange?.(peerId, speaking);
          }
        }, 125);

        intervalRef.current = intervalId;
      }
    } catch (e) {
      console.warn('Remote audio analyser non-fatal error:', e);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current as any);
        intervalRef.current = null;
      }
      if (sourceNodeRef.current) {
        try {
          sourceNodeRef.current.disconnect();
        } catch (e) {}
        sourceNodeRef.current = null;
      }
      if (analyserRef.current) {
        try {
          analyserRef.current.disconnect();
        } catch (e) {}
        analyserRef.current = null;
      }
      if (lastSpeakingRef.current) {
        lastSpeakingRef.current = false;
        onSpeakingChange?.(peerId, false);
      }
    };
  }, [peerId, stream, onSpeakingChange]);

  useEffect(() => {
    const audioEl = audioRef.current;
    if (!audioEl || !stream) return;

    if (audioEl.srcObject !== stream) {
      audioEl.srcObject = stream;
    }
    
    const targetVol = isLocallyMuted ? 0 : Math.min(1, Math.max(0, volume / 100));
    audioEl.volume = targetVol;
    audioEl.muted = isDeafened || isLocallyMuted;

    const tryPlay = () => {
      if (!audioRef.current) return;
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Autoplay unlock on touch/click for mobile APK and iOS
          const unlock = () => {
            if (audioRef.current) {
              audioRef.current.play().catch(() => {});
            }
            window.removeEventListener('click', unlock);
            window.removeEventListener('touchstart', unlock);
            window.removeEventListener('touchend', unlock);
            window.removeEventListener('keydown', unlock);
          };
          window.addEventListener('click', unlock, { once: true });
          window.addEventListener('touchstart', unlock, { once: true });
          window.addEventListener('touchend', unlock, { once: true });
          window.addEventListener('keydown', unlock, { once: true });
        });
      }
    };

    tryPlay();
    audioEl.onloadedmetadata = tryPlay;
    audioEl.oncanplay = tryPlay;

    return () => {
      audioEl.onloadedmetadata = null;
      audioEl.oncanplay = null;
    };
  }, [stream, volume, isLocallyMuted, isDeafened, peerId]);

  return (
    <div 
      style={{ position: 'absolute', width: 1, height: 1, opacity: 0.01, pointerEvents: 'none', overflow: 'hidden' }}
      aria-hidden="true"
    >
      <audio
        ref={audioRef}
        autoPlay
        playsInline
        preload="auto"
      />
    </div>
  );
};

export const VoiceChatBar: React.FC<VoiceChatBarProps> = ({ roomId, roomName, user }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isDeafened, setIsDeafened] = useState(false);
  const [isPushToTalk, setIsPushToTalk] = useState(false);
  const [isPushToTalkActive, setIsPushToTalkActive] = useState(false);
  const [voicePeers, setVoicePeers] = useState<VoicePeer[]>([]);
  const [playerVolumes, setPlayerVolumes] = useState<Record<string, number>>({});
  const [playerMutedLocally, setPlayerMutedLocally] = useState<Record<string, boolean>>({});
  const [isSpeakingLocally, setIsSpeakingLocally] = useState(false);
  const [remoteSpeakingMap, setRemoteSpeakingMap] = useState<Record<string, boolean>>({});
  const [activeSpeakingBots, setActiveSpeakingBots] = useState<string[]>([]);
  const [remoteStreams, setRemoteStreams] = useState<Record<string, MediaStream>>({});
  const [showSettings, setShowSettings] = useState(false);
  const [showPeerList, setShowPeerList] = useState(false);
  const [micPermissionError, setMicPermissionError] = useState<string | null>(null);
  const [connectionStatusText, setConnectionStatusText] = useState<string>('');
  const [localMicLevel, setLocalMicLevel] = useState<number>(0);
  const [voiceSensitivity, setVoiceSensitivity] = useState<number>(14);

  // AI Bot speech listener
  useEffect(() => {
    const unsub = subscribeBotSpeaking((botName, isSpeaking) => {
      setActiveSpeakingBots(prev => {
        if (isSpeaking) {
          return prev.includes(botName) ? prev : [...prev, botName];
        } else {
          return prev.filter(name => name !== botName);
        }
      });
    });
    return () => unsub();
  }, []);

  // WebRTC & Audio references
  const localStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionsRef = useRef<Record<string, RTCPeerConnection>>({});
  const pendingIceCandidatesRef = useRef<Record<string, RTCIceCandidateInit[]>>({});
  const sessionStartTimeRef = useRef<number>(Date.now());
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioIntervalRef = useRef<NodeJS.Timeout | number | null>(null);
  const lastSpeakingUpdateRef = useRef<number>(0);
  const lastSpeakingStateRef = useRef<boolean>(false);
  const lastSpeakingLocalStateRef = useRef<boolean>(false);
  const prevPeerIdsRef = useRef<Set<string>>(new Set());

  const isMutedRef = useRef(isMuted);
  const isDeafenedRef = useRef(isDeafened);
  const isPushToTalkRef = useRef(isPushToTalk);
  const isPushToTalkActiveRef = useRef(isPushToTalkActive);
  const voiceSensitivityRef = useRef(voiceSensitivity);
  const showSettingsRef = useRef(showSettings);

  isMutedRef.current = isMuted;
  isDeafenedRef.current = isDeafened;
  isPushToTalkRef.current = isPushToTalk;
  isPushToTalkActiveRef.current = isPushToTalkActive;
  voiceSensitivityRef.current = voiceSensitivity;
  showSettingsRef.current = showSettings;

  // Flush queued ICE candidates after setRemoteDescription
  const flushPendingIceCandidates = async (remotePeerId: string, pc: RTCPeerConnection) => {
    const queue = pendingIceCandidatesRef.current[remotePeerId] || [];
    if (queue.length === 0) return;
    delete pendingIceCandidatesRef.current[remotePeerId];

    for (const candidateInit of queue) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidateInit));
      } catch (err) {
        console.warn(`Error adding queued ICE candidate for ${remotePeerId}:`, err);
      }
    }
  };

  // Cleanup WebRTC and Audio
  const cleanupVoice = useCallback(async () => {
    if (audioIntervalRef.current) {
      clearInterval(audioIntervalRef.current as any);
      audioIntervalRef.current = null;
    }

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => {
        try { track.stop(); } catch (e) {}
      });
      localStreamRef.current = null;
    }

    Object.values(peerConnectionsRef.current).forEach((pc) => {
      try { (pc as RTCPeerConnection).close(); } catch (e) {}
    });
    peerConnectionsRef.current = {};
    pendingIceCandidatesRef.current = {};
    setRemoteStreams({});

    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      try { audioContextRef.current.close(); } catch (e) {}
      audioContextRef.current = null;
    }

    try {
      await deleteDoc(doc(db, 'rooms', roomId, 'voicePeers', user.uid));
    } catch (e) {}

    setIsConnected(false);
    setIsConnecting(false);
    setIsSpeakingLocally(false);
    setRemoteSpeakingMap({});
    setConnectionStatusText('');
  }, [roomId, user.uid]);

  // Create & configure Peer Connection for a specific peer
  const getOrCreatePeerConnection = useCallback((remotePeerId: string): RTCPeerConnection => {
    const existingPc = peerConnectionsRef.current[remotePeerId];
    if (existingPc && existingPc.connectionState !== 'closed' && existingPc.connectionState !== 'failed') {
      return existingPc;
    }

    if (existingPc) {
      try { existingPc.close(); } catch (e) {}
    }

    const pc = new RTCPeerConnection(ICE_SERVERS);
    peerConnectionsRef.current[remotePeerId] = pc;

    // Explicitly add audio transceiver to ensure bidirectional audio channels on Safari & Android
    try {
      pc.addTransceiver('audio', { direction: 'sendrecv' });
    } catch (e) {}

    // Attach local audio tracks
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach(track => {
        try {
          pc.addTrack(track, localStreamRef.current!);
        } catch (e) {}
      });
    }

    // ICE Candidate generation -> send to Firestore
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        addDoc(collection(db, 'rooms', roomId, 'voiceSignals'), {
          senderId: user.uid,
          targetId: remotePeerId,
          type: 'ice-candidate',
          data: JSON.stringify(event.candidate.toJSON()),
          timestamp: serverTimestamp(),
          createdAtEpoch: Date.now()
        }).catch(err => console.warn('ICE candidate send error:', err));
      }
    };

    // Remote Track received -> save stream to state with Safari/Android fallback
    pc.ontrack = (event) => {
      let stream = event.streams && event.streams[0];
      if (!stream && event.track) {
        stream = new MediaStream([event.track]);
      }
      if (stream) {
        const remoteStream = stream;
        setRemoteStreams(prev => ({ ...prev, [remotePeerId]: remoteStream }));
        
        // Safari/iOS track unmute listener
        event.track.onunmute = () => {
          setRemoteStreams(prev => ({ ...prev, [remotePeerId]: remoteStream }));
        };
      }
    };

    pc.oniceconnectionstatechange = () => {
      if (pc.iceConnectionState === 'failed' || pc.iceConnectionState === 'disconnected') {
        console.warn(`ICE connection state for ${remotePeerId}: ${pc.iceConnectionState}`);
        // Auto-recover on mobile network handoff if still disconnected after 2.5s
        setTimeout(async () => {
          if (peerConnectionsRef.current[remotePeerId] === pc && (pc.iceConnectionState === 'failed' || pc.iceConnectionState === 'disconnected')) {
            if (user.uid > remotePeerId && localStreamRef.current) {
              try {
                const offer = await pc.createOffer({ iceRestart: true, offerToReceiveAudio: true });
                if (offer.sdp) offer.sdp = optimizeOpusSdp(offer.sdp);
                await pc.setLocalDescription(offer);
                await addDoc(collection(db, 'rooms', roomId, 'voiceSignals'), {
                  senderId: user.uid,
                  targetId: remotePeerId,
                  type: 'offer',
                  data: JSON.stringify(offer),
                  timestamp: serverTimestamp(),
                  createdAtEpoch: Date.now()
                });
              } catch (err) {
                console.warn('ICE restart offer failed:', err);
              }
            }
          }
        }, 2500);
      }
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        setRemoteStreams(prev => {
          const next = { ...prev };
          delete next[remotePeerId];
          return next;
        });
      }
    };

    return pc;
  }, [roomId, user.uid]);

  // Connect to Voice Channel
  const joinVoiceChannel = async () => {
    if (isConnected || isConnecting) return;
    
    // Unlock iOS Safari / Android AudioContext directly in the user interaction thread
    unlockAudioSystem();

    setIsConnecting(true);
    setMicPermissionError(null);
    setConnectionStatusText('Mikrofon başlatılıyor...');
    sessionStartTimeRef.current = Date.now();

    try {
      // 1. Get user media with ideal mobile-friendly constraints
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: { ideal: true },
            noiseSuppression: { ideal: true },
            autoGainControl: { ideal: true }
          },
          video: false
        });
      } catch (advancedErr) {
        console.warn('Advanced audio constraints failed, trying basic audio: true', advancedErr);
        stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: false
        });
      }

      localStreamRef.current = stream;

      // Initial track enabled state
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !isMuted && !isPushToTalk;
      }

      // 2. Local Audio Analyzer for speaking detection & sync using shared AudioContext
      try {
        const ctx = getSharedAudioContext();
        if (ctx) {
          if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
          }

          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 64; // Speech detection needs minimal FFT bins, saving CPU
          analyser.smoothingTimeConstant = 0.4;
          source.connect(analyser);
          analyserRef.current = analyser;

          const dataArray = new Uint8Array(analyser.frequencyBinCount);
          
          // Throttled 120ms interval (approx 8 checks/sec) instead of 60-120fps requestAnimationFrame
          // Massive reduction in CPU wakeups, thermal throttling, and battery consumption
          const intervalId = setInterval(() => {
            if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
            if (!analyserRef.current || !localStreamRef.current) return;
            analyserRef.current.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
              sum += dataArray[i];
            }
            const average = sum / (dataArray.length || 1);
            
            if (showSettingsRef.current) {
              setLocalMicLevel(Math.min(100, Math.round((average / 128) * 100)));
            }
            
            const threshold = voiceSensitivityRef.current || 14;
            const isTrackEnabled = audioTrack ? audioTrack.enabled : false;
            const speaking = average > threshold && isTrackEnabled;

            if (lastSpeakingLocalStateRef.current !== speaking) {
              lastSpeakingLocalStateRef.current = speaking;
              setIsSpeakingLocally(speaking);
            }

            // Cost Optimization: Update Firestore ONLY when state actually changes (speaking vs not speaking)
            // and enforce at least 1200ms between transitions to prevent quota exhaustion
            const now = Date.now();
            if (lastSpeakingStateRef.current !== speaking && (now - lastSpeakingUpdateRef.current > 1200)) {
              lastSpeakingUpdateRef.current = now;
              lastSpeakingStateRef.current = speaking;
              setDoc(doc(db, 'rooms', roomId, 'voicePeers', user.uid), {
                isSpeaking: speaking
              }, { merge: true }).catch(() => {});
            }
          }, 120);

          audioIntervalRef.current = intervalId;
        }
      } catch (audioErr) {
        console.warn('AudioContext analyzer setup error:', audioErr);
      }

      // 3. Register in Firestore voicePeers
      await setDoc(doc(db, 'rooms', roomId, 'voicePeers', user.uid), {
        userId: user.uid,
        displayName: user.displayName || 'Oyuncu',
        photoURL: user.photoURL || null,
        isMuted: isMuted || isPushToTalk,
        isDeafened: isDeafened,
        isSpeaking: false,
        joinedAt: serverTimestamp(),
        connectedEpoch: Date.now()
      });

      setIsConnected(true);
      setIsConnecting(false);
      setConnectionStatusText('');
      soundEffects.playVoiceConnected();
      globalAnnounce('Sesli sohbete bağlandınız. Tüm oyuncuların sesini eş zamanlı duyabilirsiniz.', 'polite');
    } catch (err: any) {
      console.error('Error joining voice chat:', err);
      setIsConnecting(false);
      setIsConnected(false);
      setConnectionStatusText('');
      const isPermissionDenied = err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError';
      const errMsg = isPermissionDenied
        ? 'Mikrofon izni verilmedi. Apple (iOS Safari) veya Android cihazınızda adres çubuğundaki kilit / "aA" simgesine basıp Mikrofona "İzin Ver" dedikten sonra "Tekrar Dene"ye basın.'
        : 'Mikrofon başlatılamadı: ' + (err.message || 'Bilinmeyen cihaz hatası');
      setMicPermissionError(errMsg);
      globalAnnounce(errMsg, 'assertive');
    }
  };

  // Leave Voice Channel
  const leaveVoiceChannel = async () => {
    soundEffects.playVoiceDisconnected();
    globalAnnounce('Sesli sohbetten ayrıldınız.', 'polite');
    await cleanupVoice();
  };

  // Re-sync all peer connections
  const refreshVoiceConnections = async () => {
    if (!isConnected || !localStreamRef.current) return;
    globalAnnounce('Ses bağlantıları yenileniyor...', 'polite');

    // Close all current peer connections and renegotiate with all peers
    Object.values(peerConnectionsRef.current).forEach((pc) => {
      try { (pc as RTCPeerConnection).close(); } catch (e) {}
    });
    peerConnectionsRef.current = {};
    pendingIceCandidatesRef.current = {};
    setRemoteStreams({});

    // Re-offer to all peers where current user is the initiator
    voicePeers.forEach(async (peer) => {
      if (!peer.userId || peer.userId === user.uid) return;
      if (user.uid > peer.userId) {
        const pc = getOrCreatePeerConnection(peer.userId);
        try {
          const offer = await pc.createOffer({
            offerToReceiveAudio: true,
            offerToReceiveVideo: false
          });
          if (offer.sdp) offer.sdp = optimizeOpusSdp(offer.sdp);
          await pc.setLocalDescription(offer);

          await addDoc(collection(db, 'rooms', roomId, 'voiceSignals'), {
            senderId: user.uid,
            targetId: peer.userId,
            type: 'offer',
            data: JSON.stringify(offer),
            timestamp: serverTimestamp(),
            createdAtEpoch: Date.now()
          });
        } catch (e) {
          console.error('Error refreshing offer for peer:', peer.userId, e);
        }
      }
    });

    soundEffects.playTone(550, 'sine', 0.1, 0.2);
    globalAnnounce('Ses bağlantıları tazelendi.', 'polite');
  };

  // Toggle Mute
  const toggleMute = async () => {
    if (!isConnected) return;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);

    if (localStreamRef.current) {
      const track = localStreamRef.current.getAudioTracks()[0];
      if (track) {
        track.enabled = !nextMuted && (!isPushToTalk || isPushToTalkActive);
      }
    }

    if (nextMuted) {
      soundEffects.playMicOff();
      globalAnnounce('Mikrofon kapatıldı (Sessiz).', 'assertive');
    } else {
      soundEffects.playMicOn();
      globalAnnounce('Mikrofon açıldı.', 'assertive');
    }

    try {
      await setDoc(doc(db, 'rooms', roomId, 'voicePeers', user.uid), {
        isMuted: nextMuted,
        isSpeaking: false
      }, { merge: true });
    } catch (e) {}
  };

  // Toggle Deafen
  const toggleDeafen = async () => {
    if (!isConnected) return;
    const nextDeafened = !isDeafened;
    setIsDeafened(nextDeafened);

    if (nextDeafened) {
      if (!isMuted) {
        setIsMuted(true);
        if (localStreamRef.current) {
          const track = localStreamRef.current.getAudioTracks()[0];
          if (track) track.enabled = false;
        }
      }
      soundEffects.playDeafenOn();
      globalAnnounce('Sağırlaştırıldı (Tüm sesler ve mikrofon kapatıldı).', 'assertive');
    } else {
      soundEffects.playDeafenOff();
      globalAnnounce('Kulaklık sesi açıldı.', 'assertive');
    }

    try {
      await setDoc(doc(db, 'rooms', roomId, 'voicePeers', user.uid), {
        isDeafened: nextDeafened,
        isMuted: nextDeafened ? true : isMuted,
        isSpeaking: false
      }, { merge: true });
    } catch (e) {}
  };

  // Push to talk handlers
  const handlePushToTalkStart = () => {
    if (!isConnected || !isPushToTalk || isDeafened) return;
    setIsPushToTalkActive(true);
    if (localStreamRef.current) {
      const track = localStreamRef.current.getAudioTracks()[0];
      if (track) track.enabled = true;
    }
    soundEffects.playTone(600, 'sine', 0.05, 0.2);
  };

  const handlePushToTalkEnd = () => {
    if (!isConnected || !isPushToTalk) return;
    setIsPushToTalkActive(false);
    if (localStreamRef.current) {
      const track = localStreamRef.current.getAudioTracks()[0];
      if (track) track.enabled = false;
    }
    soundEffects.playTone(400, 'sine', 0.05, 0.2);
  };

  // Keyboard Shortcuts (M for Mic, D for Deafen, Space / T for Push-to-Talk)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }

      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        toggleMute();
      } else if (e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        toggleDeafen();
      } else if ((e.code === 'KeyT' || (isPushToTalkRef.current && e.code === 'Space')) && !e.repeat) {
        if (isPushToTalkRef.current && isConnected) {
          e.preventDefault();
          handlePushToTalkStart();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }

      if (e.code === 'KeyT' || (isPushToTalkRef.current && e.code === 'Space')) {
        if (isPushToTalkRef.current && isConnected) {
          e.preventDefault();
          handlePushToTalkEnd();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isConnected, isMuted, isDeafened, isPushToTalk]);

  // Listen to active voicePeers in room
  useEffect(() => {
    if (!roomId) return;
    const q = collection(db, 'rooms', roomId, 'voicePeers');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const peerMap = new Map<string, VoicePeer>();
      const currentPeerIds = new Set<string>();

      snapshot.forEach(docSnap => {
        const data = docSnap.data() as Partial<VoicePeer>;
        const uid = data.userId || docSnap.id;
        if (uid) {
          currentPeerIds.add(uid);
          peerMap.set(uid, {
            userId: uid,
            displayName: data.displayName || 'Oyuncu',
            photoURL: data.photoURL || null,
            isMuted: !!data.isMuted,
            isDeafened: !!data.isDeafened,
            isSpeaking: !!data.isSpeaking,
            joinedAt: data.joinedAt
          });
        }
      });

      const peers = Array.from(peerMap.values());
      setVoicePeers(peers);

      // Announce joins/leaves for screen readers
      if (prevPeerIdsRef.current.size > 0 && isConnected) {
        currentPeerIds.forEach(id => {
          if (!prevPeerIdsRef.current.has(id) && id !== user.uid) {
            const joinedPeer = peerMap.get(id);
            if (joinedPeer) {
              globalAnnounce(`${joinedPeer.displayName} sesli sohbete katıldı.`, 'polite');
            }
          }
        });
        prevPeerIdsRef.current.forEach(id => {
          if (!currentPeerIds.has(id) && id !== user.uid) {
            globalAnnounce('Bir oyuncu sesli sohbetten ayrıldı.', 'polite');
            // Clean up peer connection for disconnected peer
            if (peerConnectionsRef.current[id]) {
              try { peerConnectionsRef.current[id].close(); } catch (e) {}
              delete peerConnectionsRef.current[id];
            }
            setRemoteStreams(prev => {
              const next = { ...prev };
              delete next[id];
              return next;
            });
          }
        });
      }
      prevPeerIdsRef.current = currentPeerIds;

      // If we are connected, initiate WebRTC connection with peers
      if (isConnected && localStreamRef.current) {
        peers.forEach(async (peer) => {
          if (!peer.userId || peer.userId === user.uid) return;

          // Deterministic Initiator: The peer with lexicographically higher UID initiates offer
          if (user.uid > peer.userId) {
            let pc = peerConnectionsRef.current[peer.userId];
            if (!pc || pc.connectionState === 'closed' || pc.connectionState === 'failed') {
              pc = getOrCreatePeerConnection(peer.userId);
              try {
                const offer = await pc.createOffer({
                  offerToReceiveAudio: true,
                  offerToReceiveVideo: false
                });
                if (offer.sdp) offer.sdp = optimizeOpusSdp(offer.sdp);
                await pc.setLocalDescription(offer);

                await addDoc(collection(db, 'rooms', roomId, 'voiceSignals'), {
                  senderId: user.uid,
                  targetId: peer.userId,
                  type: 'offer',
                  data: JSON.stringify(offer),
                  timestamp: serverTimestamp(),
                  createdAtEpoch: Date.now()
                });
              } catch (e) {
                console.error('Error creating offer for peer:', peer.userId, e);
              }
            }
          }
        });
      }
    });

    return () => unsubscribe();
  }, [roomId, isConnected, user.uid, getOrCreatePeerConnection]);

  // Listen to incoming voice signals targeted to current user
  useEffect(() => {
    if (!isConnected || !roomId || !user.uid) return;

    const q = query(
      collection(db, 'rooms', roomId, 'voiceSignals'),
      where('targetId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      snapshot.docChanges().forEach(async (change) => {
        if (change.type === 'added') {
          const signal = { id: change.doc.id, ...change.doc.data() } as VoiceSignal & { createdAtEpoch?: number };
          
          // Filter out old signals from previous sessions (older than session start - 5s)
          if (signal.createdAtEpoch && signal.createdAtEpoch < sessionStartTimeRef.current - 5000) {
            deleteDoc(change.doc.ref).catch(() => {});
            return;
          }

          const pc = getOrCreatePeerConnection(signal.senderId);

          try {
            if (signal.type === 'offer') {
              const isPolite = user.uid < signal.senderId;
              const offerDesc: RTCSessionDescriptionInit = JSON.parse(signal.data);

              // Handle glare / collision on simultaneous offers
              const isCollision = pc.signalingState !== 'stable' || (pc.connectionState === 'connecting' && !isPolite);
              if (isCollision) {
                if (!isPolite) {
                  // Impolite peer ignores colliding incoming offer
                  deleteDoc(change.doc.ref).catch(() => {});
                  return;
                }
                // Polite peer rolls back local offer to accept incoming offer
                try {
                  await pc.setRemoteDescription({ type: 'rollback' } as any);
                } catch (rbErr) {
                  console.warn('Rollback non-fatal warning:', rbErr);
                }
              }

              await pc.setRemoteDescription(new RTCSessionDescription(offerDesc));

              // Flush any ICE candidates that arrived before offer description
              await flushPendingIceCandidates(signal.senderId, pc);

              const answer = await pc.createAnswer();
              if (answer.sdp) answer.sdp = optimizeOpusSdp(answer.sdp);
              await pc.setLocalDescription(answer);

              await addDoc(collection(db, 'rooms', roomId, 'voiceSignals'), {
                senderId: user.uid,
                targetId: signal.senderId,
                type: 'answer',
                data: JSON.stringify(answer),
                timestamp: serverTimestamp(),
                createdAtEpoch: Date.now()
              });
            } else if (signal.type === 'answer') {
              const answerDesc: RTCSessionDescriptionInit = JSON.parse(signal.data);
              if (pc.signalingState === 'have-local-offer') {
                await pc.setRemoteDescription(new RTCSessionDescription(answerDesc));
                // Flush any ICE candidates that arrived before answer description
                await flushPendingIceCandidates(signal.senderId, pc);
              }
            } else if (signal.type === 'ice-candidate') {
              const candidateInit: RTCIceCandidateInit = JSON.parse(signal.data);
              if (pc.remoteDescription && pc.remoteDescription.type) {
                try {
                  await pc.addIceCandidate(new RTCIceCandidate(candidateInit));
                } catch (candErr) {
                  console.warn('Direct addIceCandidate non-fatal error:', candErr);
                }
              } else {
                // Buffer candidate until remote description is set
                if (!pendingIceCandidatesRef.current[signal.senderId]) {
                  pendingIceCandidatesRef.current[signal.senderId] = [];
                }
                pendingIceCandidatesRef.current[signal.senderId].push(candidateInit);
              }
            }

            // Clean up processed signal document
            deleteDoc(change.doc.ref).catch(() => {});
          } catch (err) {
            console.warn('Error handling voice signal:', err);
            deleteDoc(change.doc.ref).catch(() => {});
          }
        }
      });
    });

    return () => unsubscribe();
  }, [isConnected, roomId, user.uid, getOrCreatePeerConnection]);

  // Adjust volume or local mute for a specific peer
  const handlePlayerVolumeChange = (peerId: string, volumePercent: number) => {
    setPlayerVolumes(prev => ({ ...prev, [peerId]: volumePercent }));
  };

  const togglePlayerLocalMute = (peerId: string, peerName: string) => {
    const isNowMuted = !playerMutedLocally[peerId];
    setPlayerMutedLocally(prev => ({ ...prev, [peerId]: isNowMuted }));
    if (isNowMuted) {
      globalAnnounce(`${peerName} senin için susturuldu.`, 'polite');
    } else {
      globalAnnounce(`${peerName} sesli dinlemeye geri alındı.`, 'polite');
    }
  };

  const handleRemoteSpeakingChange = useCallback((peerId: string, isSpeaking: boolean) => {
    setRemoteSpeakingMap(prev => {
      if (prev[peerId] === isSpeaking) return prev;
      return { ...prev, [peerId]: isSpeaking };
    });
  }, []);

  // Auto-recover voice connections when device reconnects to internet
  useEffect(() => {
    const handleOnline = () => {
      if (isConnected) {
        console.log('Network online detected, refreshing voice connections...');
        refreshVoiceConnections();
      }
    };

    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('online', handleOnline);
    };
  }, [isConnected, refreshVoiceConnections]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanupVoice();
    };
  }, [cleanupVoice]);

  const activePeersInChannel = voicePeers.filter(p => p.userId !== user.uid);
  const totalInChannel = voicePeers.length;

  return (
    <div 
      id="voice-chat-container"
      className="w-full bg-slate-900/90 backdrop-blur border-b border-indigo-500/20 text-white px-4 py-2.5 transition-all shadow-md"
      role="region"
      aria-label="Sesli Sohbet Masası"
    >
      {/* Hidden DOM Remote Audio Players for each connected peer */}
      <div className="hidden" aria-hidden="true">
        {Object.entries(remoteStreams).map(([peerId, stream]) => (
          <RemoteAudioPlayer
            key={peerId}
            peerId={peerId}
            stream={stream}
            volume={playerVolumes[peerId] ?? 100}
            isLocallyMuted={!!playerMutedLocally[peerId]}
            isDeafened={isDeafened}
            onSpeakingChange={handleRemoteSpeakingChange}
          />
        ))}
      </div>

      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Connection Status & Quick Info */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-emerald-400 animate-pulse' : isConnecting ? 'bg-amber-400 animate-ping' : 'bg-slate-500'}`} />
            <span className="font-semibold text-sm tracking-wide">
              {isConnected ? (
                <span className="text-emerald-300 flex items-center gap-1.5">
                  <Radio className="w-4 h-4 text-emerald-400" />
                  Sesli Sohbet Aktif ({totalInChannel} kişi)
                </span>
              ) : isConnecting ? (
                <span className="text-amber-300">{connectionStatusText || 'Bağlanıyor...'}</span>
              ) : (
                <span className="text-slate-300">Sesli Sohbet (Masa: {roomName})</span>
              )}
            </span>
          </div>

          {/* Speaking indicator badges */}
          {isConnected && (
            <div className="hidden sm:flex items-center gap-1.5 pl-2 border-l border-slate-700">
              {/* Local Speaking */}
              {isSpeakingLocally && !isMuted && (
                <span className="px-2 py-0.5 rounded-full text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Sen konuşuyorsun
                </span>
              )}
              {/* Remote Speaking (Audio analysis or Firestore state) */}
              {voicePeers.filter(p => p.userId && p.userId !== user.uid && (p.isSpeaking || remoteSpeakingMap[p.userId])).map((p, idx) => (
                <span key={p.userId || `speaking-${idx}`} className="px-2 py-0.5 rounded-full text-xs bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 flex items-center gap-1 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                  {p.displayName} konuşuyor
                </span>
              ))}
              {/* AI Bot Speaking */}
              {activeSpeakingBots.map((botName) => (
                <span key={`bot-speaking-${botName}`} className="px-2 py-0.5 rounded-full text-xs bg-violet-500/20 text-violet-300 border border-violet-500/40 flex items-center gap-1 animate-pulse font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-ping" />
                  🤖 {botName} konuşuyor
                </span>
              ))}
            </div>
          )}

          {/* Even if user not connected to voice, show speaking bots */}
          {!isConnected && activeSpeakingBots.length > 0 && (
            <div className="hidden sm:flex items-center gap-1.5 pl-2 border-l border-slate-700">
              {activeSpeakingBots.map((botName) => (
                <span key={`bot-solo-speaking-${botName}`} className="px-2 py-0.5 rounded-full text-xs bg-violet-500/20 text-violet-300 border border-violet-500/40 flex items-center gap-1 animate-pulse font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-ping" />
                  🤖 {botName} konuşuyor
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Center / Right: Action Controls */}
        <div className="flex items-center gap-2">
          {!isConnected ? (
            <button
              id="btn-join-voice-chat"
              onClick={joinVoiceChannel}
              disabled={isConnecting}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-medium text-sm rounded-lg shadow transition focus:ring-2 focus:ring-emerald-400 focus:outline-none"
              aria-label="Sesli sohbete bağlan"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Sese Katıl</span>
            </button>
          ) : (
            <>
              {/* Mute Toggle (M) */}
              <button
                id="btn-toggle-mic"
                onClick={toggleMute}
                disabled={isPushToTalk}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 focus:outline-none ${
                  isMuted 
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30' 
                    : isSpeakingLocally
                    ? 'bg-emerald-500 text-slate-950 font-bold shadow-lg shadow-emerald-500/30'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                }`}
                title="Mikrofonu Aç/Kapat"
                aria-label={isMuted ? 'Mikrofon kapalı, açmak için tıkla' : 'Mikrofon açık, kapatmak için tıkla'}
                aria-pressed={!isMuted}
              >
                {isMuted ? <MicOff className="w-4 h-4 text-rose-400" /> : <Mic className="w-4 h-4" />}
                <span className="hidden xs:inline">{isMuted ? 'Sessiz' : 'Mikrofon Açık'}</span>
              </button>

              {/* Push To Talk Button */}
              {isPushToTalk && (
                <button
                  id="btn-push-to-talk"
                  onMouseDown={handlePushToTalkStart}
                  onMouseUp={handlePushToTalkEnd}
                  onTouchStart={handlePushToTalkStart}
                  onTouchEnd={handlePushToTalkEnd}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition select-none ${
                    isPushToTalkActive 
                      ? 'bg-emerald-500 text-slate-950 font-bold shadow-lg shadow-emerald-500/40 scale-95' 
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                  }`}
                  aria-label="Bas-Konuş Butonu. Basılı tutarak konuşun."
                >
                  <Radio className="w-4 h-4" />
                  <span>{isPushToTalkActive ? 'Konuşuyor...' : 'Bas-Konuş (T/Boşluk)'}</span>
                </button>
              )}

              {/* Deafen Toggle (D) */}
              <button
                id="btn-toggle-deafen"
                onClick={toggleDeafen}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 focus:outline-none ${
                  isDeafened 
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30' 
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                }`}
                title="Kulaklığı Kapat / Aç"
                aria-label={isDeafened ? 'Kulaklık kapalı, açmak için tıkla' : 'Kulaklık açık, kapatmak için tıkla'}
                aria-pressed={isDeafened}
              >
                {isDeafened ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Headphones className="w-4 h-4" />}
                <span className="hidden md:inline">{isDeafened ? 'Sağır' : 'Kulaklık'}</span>
              </button>

              {/* Quick Refresh Connection */}
              <button
                id="btn-refresh-voice"
                onClick={refreshVoiceConnections}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition"
                title="Ses Bağlantılarını Yenile (Eğer birinin sesini duyamıyorsan tıkla)"
                aria-label="Ses Bağlantılarını Yenile"
              >
                <RefreshCw className="w-4 h-4 text-indigo-400" />
              </button>

              {/* Peers List Toggle */}
              <button
                id="btn-toggle-voice-peers"
                onClick={() => setShowPeerList(prev => !prev)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
                aria-label={`Sesli katılımcılar listesi, ${totalInChannel} kişi bağlı`}
                aria-expanded={showPeerList}
              >
                <Sliders className="w-4 h-4 text-indigo-400" />
                <span className="hidden sm:inline">Oyuncu Sesleri</span>
                {showPeerList ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {/* Settings Toggle */}
              <button
                id="btn-toggle-voice-settings"
                onClick={() => setShowSettings(prev => !prev)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition"
                title="Ses Ayarları"
                aria-label="Sesli Sohbet Ayarları"
              >
                <Settings className="w-4 h-4" />
              </button>

              {/* Leave Voice */}
              <button
                id="btn-leave-voice-chat"
                onClick={leaveVoiceChannel}
                className="flex items-center gap-1 px-3 py-1.5 bg-rose-600 hover:bg-rose-500 active:scale-95 text-white text-sm font-medium rounded-lg shadow transition focus:ring-2 focus:ring-rose-400 focus:outline-none"
                aria-label="Sesli sohbetten ayrıl"
              >
                <PhoneOff className="w-4 h-4" />
                <span className="hidden xs:inline">Ayrıl</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Permission Error Message */}
      {micPermissionError && (
        <div className="mt-2 p-2.5 bg-rose-500/20 border border-rose-500/40 rounded-xl text-xs text-rose-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{micPermissionError}</span>
          </div>
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button 
              onClick={joinVoiceChannel}
              className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white font-medium rounded-lg text-xs transition active:scale-95"
            >
              Tekrar Dene
            </button>
            <button 
              onClick={() => setMicPermissionError(null)} 
              className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs transition"
            >
              Kapat
            </button>
          </div>
        </div>
      )}

      {/* Dropdown: Individual Player Volume Controls */}
      <AnimatePresence>
        {isConnected && showPeerList && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 pt-3 border-t border-slate-800 max-w-7xl mx-auto"
          >
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Sesteki Oyuncular ({voicePeers.length})
              </h4>
              <button
                onClick={refreshVoiceConnections}
                className="text-[11px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-950/40 border border-indigo-800/40"
                title="Tüm oyuncularla ses köprüsünü yeniden başlatır"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Sesleri Yenile</span>
              </button>
            </div>

            {voicePeers.length === 1 ? (
              <p className="text-xs text-slate-400 py-1">
                Şu anda ses kanalında sadece siz varsınız. Diğer masadakiler girdiğinde burada ses düzeylerini ayarlayabilirsiniz.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                {voicePeers.map((peer, idx) => {
                  const peerKey = peer.userId || `peer-${idx}`;
                  const isSelf = peer.userId === user.uid;
                  const currentVol = playerVolumes[peer.userId] ?? 100;
                  const isLocallyMuted = !!playerMutedLocally[peer.userId];
                  const isPeerSpeaking = peer.isSpeaking || !!remoteSpeakingMap[peer.userId];
                  const isStreamConnected = isSelf || !!remoteStreams[peer.userId];

                  return (
                    <div 
                      key={peerKey}
                      className={`p-2 rounded-lg border text-xs flex flex-col gap-1.5 transition ${
                        isPeerSpeaking 
                          ? 'bg-emerald-950/40 border-emerald-500/50 shadow-sm' 
                          : 'bg-slate-800/80 border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="relative">
                            {peer.photoURL ? (
                              <img src={peer.photoURL} alt="" className="w-5 h-5 rounded-full object-cover" />
                            ) : (
                              <div className="w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center text-[10px] font-bold">
                                {(peer.displayName || 'O').charAt(0).toUpperCase()}
                              </div>
                            )}
                            {isPeerSpeaking && (
                              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-slate-900 animate-ping" />
                            )}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-medium text-slate-200 truncate max-w-[110px]">
                              {peer.displayName || 'Oyuncu'} {isSelf && '(Sen)'}
                            </span>
                            {!isSelf && (
                              <span className={`text-[10px] ${isStreamConnected ? 'text-emerald-400' : 'text-amber-400'}`}>
                                {isStreamConnected ? 'Bağlı' : 'Bağlanıyor...'}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          {peer.isMuted && <MicOff className="w-3.5 h-3.5 text-rose-400" title="Kullanıcı mikrofonunu kapattı" />}
                          {peer.isDeafened && <VolumeX className="w-3.5 h-3.5 text-amber-400" title="Kullanıcı kulaklığını kapattı" />}
                          
                          {!isSelf && (
                            <button
                              onClick={() => togglePlayerLocalMute(peer.userId, peer.displayName)}
                              className={`p-1 rounded hover:bg-slate-700 transition ${
                                isLocallyMuted ? 'text-rose-400 bg-rose-500/20' : 'text-slate-400 hover:text-white'
                              }`}
                              title={isLocallyMuted ? 'Sesi Aç' : 'Bunu benim için sustur'}
                              aria-label={`${peer.displayName} sesini ${isLocallyMuted ? 'aç' : 'sustur'}`}
                            >
                              {isLocallyMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Volume Slider */}
                      {!isSelf && !isLocallyMuted && (
                        <div className="flex items-center gap-2 mt-0.5">
                          <Volume1 className="w-3 h-3 text-slate-400 shrink-0" />
                          <input
                            type="range"
                            min="0"
                            max="200"
                            step="5"
                            value={currentVol}
                            onChange={(e) => handlePlayerVolumeChange(peer.userId, Number(e.target.value))}
                            className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                            aria-label={`${peer.displayName} ses seviyesi: %${currentVol}`}
                          />
                          <span className="text-[10px] text-slate-400 w-7 text-right">%{currentVol}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dropdown: Voice Settings */}
      <AnimatePresence>
        {isConnected && showSettings && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 pt-3 border-t border-slate-800 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4 text-xs"
          >
            <div className="bg-slate-800/80 p-3 rounded-lg border border-slate-700 space-y-3">
              <h5 className="font-semibold text-slate-200 flex items-center gap-1.5">
                <Radio className="w-4 h-4 text-indigo-400" />
                İletim Modu (Konuşma Şekli)
              </h5>

              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="voiceMode"
                    checked={!isPushToTalk}
                    onChange={() => {
                      setIsPushToTalk(false);
                      if (localStreamRef.current) {
                        const track = localStreamRef.current.getAudioTracks()[0];
                        if (track) track.enabled = !isMuted;
                      }
                      globalAnnounce('Ses Etkinliği (Sürekli Konuşma) modu seçildi.', 'polite');
                    }}
                    className="accent-indigo-500"
                  />
                  <span>
                    <strong className="text-slate-200">Ses Etkinliği (Otomatik)</strong> - Konuştuğunuzda sesiniz otomatik iletilir.
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="voiceMode"
                    checked={isPushToTalk}
                    onChange={() => {
                      setIsPushToTalk(true);
                      if (localStreamRef.current) {
                        const track = localStreamRef.current.getAudioTracks()[0];
                        if (track) track.enabled = false;
                      }
                      globalAnnounce('Bas-Konuş modu seçildi.', 'polite');
                    }}
                    className="accent-indigo-500"
                  />
                  <span>
                    <strong className="text-slate-200">Bas-Konuş (Push-to-Talk)</strong> - Butona veya konuşma tuşuna basılı tutarak konuşun.
                  </span>
                </label>
              </div>

              {/* Live Mic Level & Sensitivity Slider */}
              <div className="pt-2 border-t border-slate-700/50 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-300 font-medium">Canlı Mikrofon Seviyesi</span>
                  <span className={`font-mono ${isSpeakingLocally ? 'text-emerald-400 font-bold' : 'text-slate-400'}`}>
                    {localMicLevel}% {isSpeakingLocally && '(Aktif)'}
                  </span>
                </div>
                <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-700">
                  <div 
                    className={`h-full transition-all duration-75 ${
                      isSpeakingLocally ? 'bg-emerald-500' : 'bg-indigo-500'
                    }`}
                    style={{ width: `${Math.min(100, localMicLevel * 1.8)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] pt-1">
                  <span className="text-slate-300">Konuşma Hassasiyeti (Eşik):</span>
                  <span className="text-indigo-300 font-mono">{voiceSensitivity}</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="40"
                  step="1"
                  value={voiceSensitivity}
                  onChange={(e) => setVoiceSensitivity(Number(e.target.value))}
                  className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  aria-label="Mikrofon konuşma hassasiyeti eşiği"
                />
              </div>

              <div className="pt-2 border-t border-slate-700/50 flex justify-between items-center">
                <span className="text-slate-300">Sesleri Tazelemek İçin:</span>
                <button
                  onClick={refreshVoiceConnections}
                  className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-medium transition active:scale-95 flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Sesi Yenile</span>
                </button>
              </div>
            </div>

            <div className="bg-slate-800/80 p-3 rounded-lg border border-slate-700 space-y-2">
              <h5 className="font-semibold text-slate-200">Klavye Kısayolları</h5>
              <ul className="space-y-1 text-slate-300">
                <li className="flex justify-between items-center py-0.5 border-b border-slate-700/50">
                  <span>Mikrofon Aç / Kapat</span>
                  <kbd className="px-2 py-0.5 bg-slate-900 text-indigo-300 font-mono rounded border border-slate-700">M</kbd>
                </li>
                <li className="flex justify-between items-center py-0.5 border-b border-slate-700/50">
                  <span>Kulaklığı Kapat / Aç (Sağırlaş)</span>
                  <kbd className="px-2 py-0.5 bg-slate-900 text-indigo-300 font-mono rounded border border-slate-700">D</kbd>
                </li>
                <li className="flex justify-between items-center py-0.5">
                  <span>Bas-Konuş Tuşu</span>
                  <kbd className="px-2 py-0.5 bg-slate-900 text-indigo-300 font-mono rounded border border-slate-700">T veya Boşluk</kbd>
                </li>
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default VoiceChatBar;

