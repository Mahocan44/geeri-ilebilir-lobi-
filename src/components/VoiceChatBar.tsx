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
  User as UserIcon, 
  Volume1, 
  Check, 
  ChevronDown, 
  ChevronUp,
  Settings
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
    { urls: 'stun:stun2.l.google.com:19302' }
  ]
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
  const [speakingPeers, setSpeakingPeers] = useState<Record<string, boolean>>({});
  const [activeSpeakingBots, setActiveSpeakingBots] = useState<string[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [showPeerList, setShowPeerList] = useState(false);
  const [micPermissionError, setMicPermissionError] = useState<string | null>(null);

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

  // References
  const localStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionsRef = useRef<Record<string, RTCPeerConnection>>({});
  const remoteAudioElementsRef = useRef<Record<string, HTMLAudioElement>>({});
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastSpeakingUpdateRef = useRef<number>(0);
  const isMutedRef = useRef(isMuted);
  const isDeafenedRef = useRef(isDeafened);
  const isPushToTalkRef = useRef(isPushToTalk);
  const isPushToTalkActiveRef = useRef(isPushToTalkActive);

  isMutedRef.current = isMuted;
  isDeafenedRef.current = isDeafened;
  isPushToTalkRef.current = isPushToTalk;
  isPushToTalkActiveRef.current = isPushToTalkActive;

  // Cleanup WebRTC and Audio
  const cleanupVoice = useCallback(async () => {
    // Cancel animation frame
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    // Stop local audio tracks
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
      localStreamRef.current = null;
    }

    // Close and delete peer connections
    Object.keys(peerConnectionsRef.current).forEach(peerId => {
      try {
        peerConnectionsRef.current[peerId].close();
      } catch (e) {}
    });
    peerConnectionsRef.current = {};

    // Remove remote audio elements
    Object.keys(remoteAudioElementsRef.current).forEach(peerId => {
      try {
        const audio = remoteAudioElementsRef.current[peerId];
        audio.pause();
        audio.srcObject = null;
        audio.remove();
      } catch (e) {}
    });
    remoteAudioElementsRef.current = {};

    // Close AudioContext
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      try {
        audioContextRef.current.close();
      } catch (e) {}
      audioContextRef.current = null;
    }

    // Delete Firestore peer doc
    try {
      await deleteDoc(doc(db, 'rooms', roomId, 'voicePeers', user.uid));
    } catch (e) {}

    setIsConnected(false);
    setIsConnecting(false);
    setIsSpeakingLocally(false);
    setSpeakingPeers({});
  }, [roomId, user.uid]);

  // Connect to Voice Channel
  const joinVoiceChannel = async () => {
    if (isConnected || isConnecting) return;
    setIsConnecting(true);
    setMicPermissionError(null);

    try {
      // 1. Get user media
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        },
        video: false
      });

      localStreamRef.current = stream;

      // Handle initial mute state
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !isMuted && !isPushToTalk;
      }

      // 2. Setup Local Audio Analyzer for speaking indicator
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioContextRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 512;
          analyser.smoothingTimeConstant = 0.4;
          source.connect(analyser);
          analyserRef.current = analyser;

          const dataArray = new Uint8Array(analyser.frequencyBinCount);
          const checkVolume = () => {
            if (!analyserRef.current || !localStreamRef.current) return;
            analyserRef.current.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
              sum += dataArray[i];
            }
            const average = sum / dataArray.length;
            const speaking = average > 18 && (audioTrack ? audioTrack.enabled : false);

            setIsSpeakingLocally(speaking);

            animationFrameRef.current = requestAnimationFrame(checkVolume);
          };
          checkVolume();
        }
      } catch (audioErr) {
        console.warn('AudioContext analyzer setup failed', audioErr);
      }

      // 3. Register in Firestore voicePeers
      await setDoc(doc(db, 'rooms', roomId, 'voicePeers', user.uid), {
        userId: user.uid,
        displayName: user.displayName || 'Oyuncu',
        photoURL: user.photoURL || null,
        isMuted: isMuted || isPushToTalk,
        isDeafened: isDeafened,
        isSpeaking: false,
        joinedAt: serverTimestamp()
      });

      setIsConnected(true);
      setIsConnecting(false);
      soundEffects.playVoiceConnected();
      globalAnnounce('Sesli sohbete bağlandınız.', 'polite');
    } catch (err: any) {
      console.error('Error joining voice chat:', err);
      setIsConnecting(false);
      setIsConnected(false);
      const errMsg = err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError'
        ? 'Mikrofon izni verilmedi. Lütfen uygulama veya cihaz ayarlarından mikrofon iznine izin verip Tekrar Dene butonuna basın.'
        : 'Mikrofon başlatılamadı: ' + (err.message || 'Bilinmeyen hata');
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
        isMuted: nextMuted
      }, { merge: true });
    } catch (e) {}
  };

  // Toggle Deafen
  const toggleDeafen = async () => {
    if (!isConnected) return;
    const nextDeafened = !isDeafened;
    setIsDeafened(nextDeafened);

    // Mute or unmute all remote audio elements
    Object.values(remoteAudioElementsRef.current).forEach((audio: HTMLAudioElement) => {
      audio.muted = nextDeafened;
    });

    if (nextDeafened) {
      // Also auto-mute mic when deafened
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
        isMuted: nextDeafened ? true : isMuted
      }, { merge: true });
    } catch (e) {}
  };

  // Push to talk start/end handlers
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
      // Ignore if user is currently typing in an input, textarea or contenteditable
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

  // WebRTC Mesh Signaling: Setup Peer Connection for a remote peer
  const createPeerConnection = useCallback((remotePeerId: string) => {
    if (peerConnectionsRef.current[remotePeerId]) {
      return peerConnectionsRef.current[remotePeerId];
    }

    const pc = new RTCPeerConnection(ICE_SERVERS);
    peerConnectionsRef.current[remotePeerId] = pc;

    // Add local stream tracks to this peer connection
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => {
        pc.addTrack(track, localStreamRef.current!);
      });
    }

    // ICE Candidate handler: send candidates to Firestore
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        addDoc(collection(db, 'rooms', roomId, 'voiceSignals'), {
          senderId: user.uid,
          targetId: remotePeerId,
          type: 'ice-candidate',
          data: JSON.stringify(event.candidate.toJSON()),
          timestamp: serverTimestamp()
        }).catch(err => console.warn('ICE candidate write error:', err));
      }
    };

    // Remote Track handler
    pc.ontrack = (event) => {
      let audio = remoteAudioElementsRef.current[remotePeerId];
      if (!audio) {
        audio = new Audio();
        audio.autoplay = true;
        (audio as any).playsInline = true;
        remoteAudioElementsRef.current[remotePeerId] = audio;
      }
      audio.srcObject = event.streams[0];
      const vol = (playerVolumes[remotePeerId] ?? 100) / 100;
      audio.volume = playerMutedLocally[remotePeerId] ? 0 : Math.min(1, vol);
      audio.muted = isDeafenedRef.current || !!playerMutedLocally[remotePeerId];
      audio.play().catch(e => console.warn('Audio auto-play caught:', e));
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        if (remoteAudioElementsRef.current[remotePeerId]) {
          remoteAudioElementsRef.current[remotePeerId].pause();
          remoteAudioElementsRef.current[remotePeerId].remove();
          delete remoteAudioElementsRef.current[remotePeerId];
        }
      }
    };

    return pc;
  }, [roomId, user.uid, playerVolumes, playerMutedLocally]);

  // Listen to active voicePeers in room
  useEffect(() => {
    if (!roomId) return;
    const q = collection(db, 'rooms', roomId, 'voicePeers');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const peerMap = new Map<string, VoicePeer>();
      const speakingMap: Record<string, boolean> = {};

      snapshot.forEach(docSnap => {
        const data = docSnap.data() as Partial<VoicePeer>;
        const uid = data.userId || docSnap.id;
        if (uid) {
          peerMap.set(uid, {
            userId: uid,
            displayName: data.displayName || 'Oyuncu',
            photoURL: data.photoURL || null,
            isMuted: !!data.isMuted,
            isDeafened: !!data.isDeafened,
            isSpeaking: !!data.isSpeaking,
            joinedAt: data.joinedAt
          });
          if (data.isSpeaking) {
            speakingMap[uid] = true;
          }
        }
      });

      const peers = Array.from(peerMap.values());
      setVoicePeers(peers);
      setSpeakingPeers(speakingMap);

      // If we are connected, connect to any peer who is in the room
      if (isConnected && localStreamRef.current) {
        peers.forEach(async (peer) => {
          if (!peer.userId || peer.userId === user.uid) return;

          // Deterministic initiator: The peer with the lexicographically higher UID initiates offer
          if (user.uid > peer.userId) {
            let pc = peerConnectionsRef.current[peer.userId];
            if (!pc) {
              pc = createPeerConnection(peer.userId);
              try {
                const offer = await pc.createOffer({
                  offerToReceiveAudio: true,
                  offerToReceiveVideo: false
                });
                await pc.setLocalDescription(offer);

                await addDoc(collection(db, 'rooms', roomId, 'voiceSignals'), {
                  senderId: user.uid,
                  targetId: peer.userId,
                  type: 'offer',
                  data: JSON.stringify(offer),
                  timestamp: serverTimestamp()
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
  }, [roomId, isConnected, user.uid, createPeerConnection]);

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
          const signal = { id: change.doc.id, ...change.doc.data() } as VoiceSignal;
          const pc = createPeerConnection(signal.senderId);

          try {
            if (signal.type === 'offer') {
              const offerDesc: RTCSessionDescriptionInit = JSON.parse(signal.data);
              await pc.setRemoteDescription(new RTCSessionDescription(offerDesc));
              const answer = await pc.createAnswer();
              await pc.setLocalDescription(answer);

              await addDoc(collection(db, 'rooms', roomId, 'voiceSignals'), {
                senderId: user.uid,
                targetId: signal.senderId,
                type: 'answer',
                data: JSON.stringify(answer),
                timestamp: serverTimestamp()
              });
            } else if (signal.type === 'answer') {
              const answerDesc: RTCSessionDescriptionInit = JSON.parse(signal.data);
              if (pc.signalingState === 'have-local-offer') {
                await pc.setRemoteDescription(new RTCSessionDescription(answerDesc));
              }
            } else if (signal.type === 'ice-candidate') {
              const candidateInit: RTCIceCandidateInit = JSON.parse(signal.data);
              await pc.addIceCandidate(new RTCIceCandidate(candidateInit));
            }

            // Delete signal doc once processed to keep collection lightweight
            deleteDoc(change.doc.ref).catch(() => {});
          } catch (err) {
            console.warn('Error handling voice signal:', err);
          }
        }
      });
    });

    return () => unsubscribe();
  }, [isConnected, roomId, user.uid, createPeerConnection]);

  // Adjust volume or local mute for a specific peer
  const handlePlayerVolumeChange = (peerId: string, volumePercent: number) => {
    setPlayerVolumes(prev => ({ ...prev, [peerId]: volumePercent }));
    const audio = remoteAudioElementsRef.current[peerId];
    if (audio) {
      audio.volume = playerMutedLocally[peerId] ? 0 : Math.min(1, volumePercent / 100);
    }
  };

  const togglePlayerLocalMute = (peerId: string, peerName: string) => {
    const isNowMuted = !playerMutedLocally[peerId];
    setPlayerMutedLocally(prev => ({ ...prev, [peerId]: isNowMuted }));
    const audio = remoteAudioElementsRef.current[peerId];
    if (audio) {
      audio.muted = isNowMuted || isDeafened;
    }
    if (isNowMuted) {
      globalAnnounce(`${peerName} senin için susturuldu.`, 'polite');
    } else {
      globalAnnounce(`${peerName} sesli dinlemeye geri alındı.`, 'polite');
    }
  };

  // Cleanup on unmount or room leave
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
                <span className="text-amber-300">Bağlanıyor...</span>
              ) : (
                <span className="text-slate-300">Sesli Sohbet (Masa: {roomName})</span>
              )}
            </span>
          </div>

          {/* Speaking indicator avatars */}
          {isConnected && (
            <div className="hidden sm:flex items-center gap-1.5 pl-2 border-l border-slate-700">
              {/* Local Speaking */}
              {isSpeakingLocally && !isMuted && (
                <span className="px-2 py-0.5 rounded-full text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Sen konuşuyorsun
                </span>
              )}
              {/* Remote Speaking */}
              {voicePeers.filter(p => p.userId && p.userId !== user.uid && p.isSpeaking).map((p, idx) => (
                <span key={p.userId || `speaking-${idx}`} className="px-2 py-0.5 rounded-full text-xs bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                  {p.displayName}
                </span>
              ))}
              {/* AI Bot Speaking */}
              {activeSpeakingBots.map((botName) => (
                <span key={`bot-speaking-${botName}`} className="px-2 py-0.5 rounded-full text-xs bg-violet-500/20 text-violet-300 border border-violet-500/40 flex items-center gap-1 animate-pulse">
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
                <span key={`bot-solo-speaking-${botName}`} className="px-2 py-0.5 rounded-full text-xs bg-violet-500/20 text-violet-300 border border-violet-500/40 flex items-center gap-1 animate-pulse">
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
                title="Mikrofonu Aç/Kapat (Kısayol: M)"
                aria-label={isMuted ? 'Mikrofon kapalı, açmak için tıkla (Kısayol M)' : 'Mikrofon açık, kapatmak için tıkla (Kısayol M)'}
                aria-pressed={!isMuted}
              >
                {isMuted ? <MicOff className="w-4 h-4 text-rose-400" /> : <Mic className="w-4 h-4" />}
                <span className="hidden xs:inline">{isMuted ? 'Sessiz (M)' : 'Mikrofon Açık (M)'}</span>
              </button>

              {/* Push To Talk Button (If PTT mode active) */}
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
                title="Kulaklığı Sağırlaştır / Aç (Kısayol: D)"
                aria-label={isDeafened ? 'Kulaklık sağırlaştırıldı, açmak için tıkla (Kısayol D)' : 'Kulaklık açık, sağırlaştırmak için tıkla (Kısayol D)'}
                aria-pressed={isDeafened}
              >
                {isDeafened ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Headphones className="w-4 h-4" />}
                <span className="hidden md:inline">{isDeafened ? 'Sağır (D)' : 'Kulaklık (D)'}</span>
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
          <span>{micPermissionError}</span>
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
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Sesteki Oyuncular ({voicePeers.length})
            </h4>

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

                  return (
                    <div 
                      key={peerKey}
                      className={`p-2 rounded-lg border text-xs flex flex-col gap-1.5 transition ${
                        peer.isSpeaking 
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
                            {peer.isSpeaking && (
                              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-slate-900 animate-ping" />
                            )}
                          </div>
                          <span className="font-medium text-slate-200 truncate max-w-[110px]">
                            {peer.displayName || 'Oyuncu'} {isSelf && '(Sen)'}
                          </span>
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

                      {/* Volume Slider (for others) */}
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

      {/* Dropdown: Voice Settings Modal / Drawer */}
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
                      globalAnnounce('Bas-Konuş modu seçildi. T veya Boşluk tuşuna basılı tutarak konuşabilirsiniz.', 'polite');
                    }}
                    className="accent-indigo-500"
                  />
                  <span>
                    <strong className="text-slate-200">Bas-Konuş (Push-to-Talk)</strong> - <kbd className="px-1 py-0.5 bg-slate-900 rounded border border-slate-700">T</kbd> veya <kbd className="px-1 py-0.5 bg-slate-900 rounded border border-slate-700">Boşluk</kbd> tuşuna basılı tuttuğunuzda konuşun.
                  </span>
                </label>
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
