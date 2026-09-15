import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { 
  KaranlikMasaGameState, 
  KaranlikMasaRole, 
  CaseScenario, 
  DialogueOption,
  EvidenceClue,
  KaranlikMasaParticipant
} from '../types/karanlikMasaTypes';
import { getCaseScenarioById, applyCaseVariation, ALL_CASE_SCENARIOS } from '../data/caseRegistry';
import { 
  createInitialKaranlikMasaState, 
  normalizeKaranlikMasaState,
  sendEvent, 
  onEvent 
} from '../lib/karanlikMasaEventBus';
import { 
  calculateFogLevel, 
  getRevealedSuspects 
} from '../lib/karanlikMasaFogOfWar';
import { announce } from '../lib/announcer';
import { soundEffects } from '../lib/soundEffects';
import { db } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';

interface UseKaranlikMasaGameProps {
  room?: any;
  user?: any;
  allUsers?: any;
}

export const useKaranlikMasaGame = ({ room, user, allUsers }: UseKaranlikMasaGameProps = {}) => {
  const isRoomConnected = !!(room?.id && db);
  const currentUserId = user?.uid || 'local_user';
  const currentUserName = user?.displayName || 'Dedektif';

  const hostId = room?.createdBy || currentUserId;
  const hostName = (
    (Array.isArray(allUsers) ? allUsers.find((u: any) => u.uid === hostId)?.displayName : allUsers?.[hostId]?.displayName) ||
    room?.creatorName || 
    (hostId === currentUserId ? currentUserName : 'Masa Kurucusu')
  );
  const isHost = currentUserId === hostId;

  // Initialize Game state with normalizeKaranlikMasaState
  const [gameState, setGameState] = useState<KaranlikMasaGameState>(() => {
    if (room?.karanlikMasaState) {
      return normalizeKaranlikMasaState(room.karanlikMasaState, hostId, hostName);
    }
    return createInitialKaranlikMasaState('vaka_1_pera_antikacisi', hostId, hostName);
  });

  // Dynamically resolve scenario and active variation from state
  const currentScenario: CaseScenario = useMemo(() => {
    const base = getCaseScenarioById(gameState.caseId);
    return applyCaseVariation(base, gameState.activeVariantId);
  }, [gameState.caseId, gameState.activeVariantId]);

  // Track previous player list to announce new arrivals
  const previousJoinedIdsRef = useRef<string[]>(
    (room?.karanlikMasaState?.joinedPlayers || [])?.map((p: KaranlikMasaParticipant) => p.id) || 
    (room?.players || [currentUserId])
  );

  // Ref to track state for sync
  const stateRef = useRef<KaranlikMasaGameState>(gameState);
  useEffect(() => {
    stateRef.current = gameState;
  }, [gameState]);

  // Robust username resolver supporting allUsers array, object, room metadata, and state
  const getUserDisplayName = useCallback((uid?: string | null): string => {
    if (!uid) return 'Dedektif';
    if (uid === currentUserId && currentUserName) return currentUserName;
    if (Array.isArray(allUsers)) {
      const found = allUsers.find((u: any) => u?.uid === uid);
      if (found?.displayName) return found.displayName;
    } else if (allUsers && typeof allUsers === 'object') {
      if (allUsers[uid]?.displayName) return allUsers[uid].displayName;
    }
    if (uid === hostId && hostName && hostName !== 'Oyuncu') return hostName;
    if (room?.createdBy === uid && room?.creatorName) return room.creatorName;
    const joined = stateRef.current?.joinedPlayers?.find((p: any) => p?.id === uid);
    if (joined?.name && joined.name !== '2. Oyuncu' && joined.name !== 'Oyuncu') return joined.name;
    const players = stateRef.current?.players;
    if (players?.fieldDetectiveId === uid && players?.fieldDetectiveName) return players.fieldDetectiveName;
    if (players?.crimeLabAnalystId === uid && players?.crimeLabAnalystName) return players.crimeLabAnalystName;
    return 'Dedektif';
  }, [currentUserId, currentUserName, allUsers, hostId, hostName, room?.createdBy, room?.creatorName]);

  // Determine local active role
  const [myRole, setMyRole] = useState<KaranlikMasaRole>(() => {
    const kmState = room?.karanlikMasaState ? normalizeKaranlikMasaState(room.karanlikMasaState, hostId, hostName) : null;
    if (kmState?.players) {
      if (kmState.players.fieldDetectiveId === currentUserId) return 'field_detective';
      if (kmState.players.crimeLabAnalystId === currentUserId) return 'crime_lab_analyst';
      // If game in progress or both seats filled with other players, assign spectator
      if (kmState.roomStatus === 'IN_PROGRESS' || (kmState.players.fieldDetectiveId && kmState.players.crimeLabAnalystId)) {
        return 'spectator';
      }
    }
    if (isHost) return 'field_detective';
    return 'crime_lab_analyst';
  });

  // Active navigation tab
  const [activeTab, setActiveTab] = useState<string>('scene'); // 'scene' | 'lab' | 'board'

  // Sync state to Firebase room if available
  const persistState = useCallback(async (nextState: KaranlikMasaGameState) => {
    const normalized = normalizeKaranlikMasaState(nextState, hostId, hostName);
    setGameState(normalized);
    if (isRoomConnected && room?.id) {
      try {
        await updateDoc(doc(db, 'rooms', room.id), {
          karanlikMasaState: normalized,
          status: normalized.roomStatus === 'IN_PROGRESS' ? 'playing' : normalized.roomStatus === 'FINISHED' ? 'finished' : 'waiting',
          lastActiveAt: Date.now()
        });
      } catch (err) {
        console.warn('Karanlik Masa sync error:', err);
      }
    }
  }, [isRoomConnected, room?.id, hostId, hostName]);

  // Sync with remote room state updates & Detect Joining Players / Spectators
  useEffect(() => {
    if (!room) return;

    if (room.karanlikMasaState) {
      const remoteState: KaranlikMasaGameState = normalizeKaranlikMasaState(room.karanlikMasaState, hostId, hostName);
      setGameState(prev => {
        if (JSON.stringify(prev) !== JSON.stringify(remoteState)) {
          return remoteState;
        }
        return prev;
      });

      // Role assignment check
      if (remoteState.players?.fieldDetectiveId === currentUserId) {
        setMyRole('field_detective');
      } else if (remoteState.players?.crimeLabAnalystId === currentUserId) {
        setMyRole('crime_lab_analyst');
      } else if (remoteState.roomStatus === 'IN_PROGRESS' || (remoteState.players?.fieldDetectiveId && remoteState.players?.crimeLabAnalystId && remoteState.players.fieldDetectiveId !== currentUserId && remoteState.players.crimeLabAnalystId !== currentUserId)) {
        // Player is spectator
        setMyRole('spectator');
      }
    }

    // Check for newly joined players from room.players array
    const currentRoomPlayerIds: string[] = room.players || [currentUserId];
    const prevIds = previousJoinedIdsRef.current || [];
    const newPlayerIds = currentRoomPlayerIds.filter(id => !prevIds.includes(id));

    if (newPlayerIds.length > 0) {
      newPlayerIds.forEach(newId => {
        const newPlayerName = getUserDisplayName(newId);
        
        // Assertive VoiceOver / TalkBack Announcement when someone joins
        announce(`${newPlayerName} masaya katıldı`, 'assertive');
        soundEffects.playJoin();

        // If this client is Host and table is WAITING_FOR_PLAYERS, seat the new player
        if (isHost && newId !== currentUserId) {
          const currentState = stateRef.current;
          const currentPlayers = { ...(currentState.players || {}) };
          
          if (!currentPlayers.crimeLabAnalystId && currentPlayers.fieldDetectiveId !== newId) {
            currentPlayers.crimeLabAnalystId = newId;
            currentPlayers.crimeLabAnalystName = newPlayerName;
          } else if (!currentPlayers.fieldDetectiveId && currentPlayers.crimeLabAnalystId !== newId) {
            currentPlayers.fieldDetectiveId = newId;
            currentPlayers.fieldDetectiveName = newPlayerName;
          }

          const existingJoined = currentState.joinedPlayers || [];
          const updatedJoined: KaranlikMasaParticipant[] = existingJoined.some(p => p.id === newId)
            ? existingJoined.map(p => p.id === newId ? { ...p, name: newPlayerName } : p)
            : [...existingJoined, { id: newId, name: newPlayerName, role: 'crime_lab_analyst', joinedAt: Date.now() }];

          const hasBoth = !!(
            currentPlayers.fieldDetectiveId && 
            currentPlayers.crimeLabAnalystId && 
            currentPlayers.fieldDetectiveId !== currentPlayers.crimeLabAnalystId
          );

          const updatedState: KaranlikMasaGameState = {
            ...currentState,
            roomStatus: hasBoth ? 'READY_TO_START' : currentState.roomStatus,
            players: currentPlayers,
            joinedPlayers: updatedJoined,
            lastAnnouncement: `${newPlayerName} masaya katıldı. ${hasBoth ? 'Oyun başlatılmaya hazır!' : ''}`,
            intercomLogs: [
              ...(currentState.intercomLogs || []),
              {
                id: `join_${Date.now()}`,
                senderRole: 'Merkez Büro (Telsiz)',
                senderName: 'Sistem',
                text: `👮 ${newPlayerName} masaya katıldı.${hasBoth ? ' Dedektif kadrosu tamamlandı!' : ''}`,
                timestamp: Date.now(),
                type: 'system'
              }
            ]
          };

          persistState(updatedState);
          sendEvent('KM_PLAYER_JOINED', { playerId: newId, playerName: newPlayerName }, currentUserId, currentUserName);
        }
      });

      previousJoinedIdsRef.current = currentRoomPlayerIds;
    }
  }, [room, currentUserId, currentUserName, isHost, allUsers, getUserDisplayName, persistState, hostId, hostName]);

  // Handle local user auto-registration in gameState if not present
  useEffect(() => {
    if (!room?.id) return;
    const currentState = stateRef.current;
    if (!currentState) return;

    const currentJoined = currentState.joinedPlayers || [];
    const currentSpectators = currentState.spectators || [];
    const currentIntercom = currentState.intercomLogs || [];
    const currentPlayers = { ...(currentState.players || {}) };

    // If current user is not host and table is waiting, register user in available role
    if (!isHost && currentState.roomStatus !== 'IN_PROGRESS') {
      const alreadySeated = currentPlayers.fieldDetectiveId === currentUserId || currentPlayers.crimeLabAnalystId === currentUserId;
      
      if (!alreadySeated) {
        let assignedRole: KaranlikMasaRole = 'crime_lab_analyst';
        if (!currentPlayers.crimeLabAnalystId && currentPlayers.fieldDetectiveId !== currentUserId) {
          currentPlayers.crimeLabAnalystId = currentUserId;
          currentPlayers.crimeLabAnalystName = currentUserName;
          assignedRole = 'crime_lab_analyst';
        } else if (!currentPlayers.fieldDetectiveId && currentPlayers.crimeLabAnalystId !== currentUserId) {
          currentPlayers.fieldDetectiveId = currentUserId;
          currentPlayers.fieldDetectiveName = currentUserName;
          assignedRole = 'field_detective';
        } else {
          assignedRole = 'spectator';
        }

        setMyRole(assignedRole);

        if (assignedRole !== 'spectator') {
          const updatedJoined = currentJoined.some(p => p.id === currentUserId)
            ? currentJoined.map(p => p.id === currentUserId ? { ...p, name: currentUserName, role: assignedRole } : p)
            : [...currentJoined, { id: currentUserId, name: currentUserName, role: assignedRole, joinedAt: Date.now() }];

          const hasBoth = !!(
            currentPlayers.fieldDetectiveId && 
            currentPlayers.crimeLabAnalystId && 
            currentPlayers.fieldDetectiveId !== currentPlayers.crimeLabAnalystId
          );

          const updatedState: KaranlikMasaGameState = {
            ...currentState,
            roomStatus: hasBoth ? 'READY_TO_START' : currentState.roomStatus,
            players: currentPlayers,
            joinedPlayers: updatedJoined,
            lastAnnouncement: `${currentUserName} masaya katıldı. ${hasBoth ? 'Oyun başlatılmaya hazır!' : ''}`,
            intercomLogs: [
              ...currentIntercom,
              {
                id: `join_${Date.now()}`,
                senderRole: 'Merkez Büro (Telsiz)',
                senderName: 'Sistem',
                text: `👮 ${currentUserName} masaya katıldı.${hasBoth ? ' Dedektif kadrosu tamamlandı!' : ''}`,
                timestamp: Date.now(),
                type: 'system'
              }
            ]
          };
          persistState(updatedState);
          sendEvent('KM_PLAYER_JOINED', { playerId: currentUserId, playerName: currentUserName }, currentUserId, currentUserName);
          announce(`${currentUserName} masaya katıldı`, 'assertive');
        } else {
          if (!currentSpectators.some(s => s.id === currentUserId)) {
            const updatedState: KaranlikMasaGameState = {
              ...currentState,
              spectators: [
                ...currentSpectators,
                { id: currentUserId, name: currentUserName, role: 'spectator', joinedAt: Date.now() }
              ]
            };
            persistState(updatedState);
            announce('Karanlık Masa oyununa Seyirci olarak katıldınız.', 'polite');
          }
        }
      }
    } else if (currentState.roomStatus === 'IN_PROGRESS' && currentPlayers.fieldDetectiveId !== currentUserId && currentPlayers.crimeLabAnalystId !== currentUserId) {
      // Register as spectator during in-progress game
      setMyRole('spectator');
      if (!currentSpectators.some(s => s.id === currentUserId)) {
        const updatedState: KaranlikMasaGameState = {
          ...currentState,
          spectators: [
            ...currentSpectators,
            { id: currentUserId, name: currentUserName, role: 'spectator', joinedAt: Date.now() }
          ]
        };
        persistState(updatedState);
        announce('Karanlık Masa oyununa Seyirci olarak katıldınız. Canlı soruşturma eylemlerini takip ediyorsunuz.', 'polite');
      }
    }
  }, [room?.id, isHost, currentUserId, currentUserName, persistState]);

  // Listen to incoming event bus messages for real-time multiplayer & spectator broadcasts
  useEffect(() => {
    const unsubscribe = onEvent('*', (event) => {
      if (event.senderId === currentUserId) return;

      const actorName = event.senderName || 'Bir dedektif';

      if (event.type === 'KM_PLAYER_JOINED') {
        soundEffects.playJoin();
        announce(`${event.payload?.playerName || actorName} masaya katıldı`, 'assertive');
      } else if (event.type === 'KM_CHOOSE_ROLE') {
        soundEffects.playCardFlip();
        const roleTitle = event.payload?.role === 'field_detective' ? 'Saha Dedektifi' : 'Kriminal Analist';
        announce(`${actorName} ${roleTitle} koltuğuna geçti.`, 'polite');
      } else if (event.type === 'KM_START_GAME') {
        soundEffects.playLevelUp();
        announce(`${actorName} oyunu başlattı. Vaka incelemesi başladı!`, 'assertive');
      } else if (event.type === 'KM_COLLECT_CLUE') {
        soundEffects.playCardFlip();
        announce(`${actorName} olay yerinde "${event.payload?.clueName}" delilini topladı.`, 'polite');
      } else if (event.type === 'KM_SWEEP_LOCATION_ZONE') {
        soundEffects.playCardFlip();
        announce(`🔍 ${actorName} "${event.payload?.clueName}" araştırma bölgesini fenerle inceledi ve sisi dağıttı!`, 'polite');
      } else if (event.type === 'KM_SEND_CLUE_TO_LAB') {
        soundEffects.playTombala();
        announce(`🚨 TELSİZ BİLDİRİMİ: ${actorName} "${event.payload?.clueName}" delilini laboratuvara gönderdi.`, 'assertive');
      } else if (event.type === 'KM_START_LAB_ANALYSIS') {
        soundEffects.playCardFlip();
        announce(`🔬 ${actorName} "${event.payload?.clueName}" üzerinde kriminal laboratuvar incelemesini başlattı.`, 'polite');
      } else if (event.type === 'KM_ADVANCE_LAB_STEP') {
        soundEffects.playButtonClick();
        announce(`${actorName} laboratuvar testinde sonraki aşamaya geçti.`, 'polite');
      } else if (event.type === 'KM_COMPLETE_LAB_ANALYSIS') {
        soundEffects.playLevelUp();
        announce(`🔬 LABORATUVAR RAPORU: ${actorName} "${event.payload?.clueName}" analizini tamamladı! Yeni sorgu seçenekleri açıldı.`, 'assertive');
      } else if (event.type === 'KM_SEARCH_ARCHIVE') {
        soundEffects.playCardFlip();
        announce(`📁 MERKEZ ARŞİV BİLGİSİ: ${actorName} arşivde "${event.payload?.keyword}" aramasını yaptı: ${event.payload?.recordTitle || ''}`, 'polite');
      } else if (event.type === 'KM_INTERROGATE_SUSPECT') {
        if (event.payload?.isBroken) {
          soundEffects.playLevelUp();
          announce(`💥 KRİTİK İTİRAF: ${actorName} şüpheli ${event.payload?.suspectName}'yi köşeye sıkıştırdı ve itiraf aldı!`, 'assertive');
        } else {
          soundEffects.playButtonClick();
          announce(`${actorName} şüpheli ${event.payload?.suspectName}'yi sorguladı (Stres: %${event.payload?.newStress}).`, 'polite');
        }
      } else if (event.type === 'KM_SEND_INTERCOM_RADIO') {
        soundEffects.playTombala();
        announce(`📻 TELSİZ ({${event.payload?.senderRole}} - ${actorName}): ${event.payload?.text}`, 'assertive');
      } else if (event.type === 'KM_SUBMIT_ACCUSATION') {
        soundEffects.playTombala();
        announce(`📢 MAHKEME DOSYASI: ${actorName} savcılık itham dosyasını sundu! Başarı Skoru: %${event.payload?.score}.`, 'assertive');
      }
    });

    return () => unsubscribe();
  }, [currentUserId]);

  // Host starts the game
  const startGame = useCallback(() => {
    if (!isHost) return;

    const current = stateRef.current;
    const p = current.players;
    const hasBothDistinctPlayers = !!(
      p?.fieldDetectiveId && 
      p?.crimeLabAnalystId && 
      p.fieldDetectiveId !== p.crimeLabAnalystId
    );

    if (!hasBothDistinctPlayers) {
      announce('Oyunu başlatmak için masada 2 farklı dedektif oyuncusu bulunmalıdır.', 'assertive');
      return;
    }

    const nextState: KaranlikMasaGameState = {
      ...current,
      roomStatus: 'IN_PROGRESS',
      phase: 'active_investigation',
      lastAnnouncement: `${currentUserName} oyunu başlattı. Vaka incelemesi başladı!`,
      intercomLogs: [
        ...(current.intercomLogs || []),
        {
          id: `start_${Date.now()}`,
          senderRole: 'Merkez Büro (Telsiz)',
          senderName: 'Cinayet Büro Amiri Başkomiser Tahsin',
          text: `🚀 ${currentUserName} oyunu başlattı. Saha Dedektifi ve Kriminal Analist görev yerlerine geçsin!`,
          timestamp: Date.now(),
          type: 'system'
        }
      ]
    };

    persistState(nextState);
    sendEvent('KM_START_GAME', { startedBy: currentUserName }, currentUserId, currentUserName);
    soundEffects.playLevelUp();
    announce(`${currentUserName} oyunu başlattı. Vaka incelemesi başladı!`, 'assertive');
    setActiveTab(myRole === 'field_detective' ? 'scene' : myRole === 'crime_lab_analyst' ? 'lab' : 'scene');
  }, [isHost, currentUserName, currentUserId, myRole, persistState]);

  // Role selection action with smart seat assignment & role swapping
  const selectRole = useCallback((targetRole: 'field_detective' | 'crime_lab_analyst') => {
    if (myRole === 'spectator' && gameState.roomStatus === 'IN_PROGRESS') return;

    const current = stateRef.current;
    const currentPlayers = { ...(current.players || {}) };
    
    let fieldId = currentPlayers.fieldDetectiveId;
    let fieldName = currentPlayers.fieldDetectiveName;
    let labId = currentPlayers.crimeLabAnalystId;
    let labName = currentPlayers.crimeLabAnalystName;

    // If user is already in target role, do nothing
    if (targetRole === 'field_detective' && fieldId === currentUserId) return;
    if (targetRole === 'crime_lab_analyst' && labId === currentUserId) return;

    if (targetRole === 'field_detective') {
      // User wants Field Detective seat
      if (labId === currentUserId) {
        // User was in Crime Lab Analyst seat
        if (fieldId && fieldId !== currentUserId) {
          // SWAP: The other player moves to Crime Lab Analyst!
          labId = fieldId;
          labName = fieldName || getUserDisplayName(fieldId);
        } else {
          labId = null;
          labName = null;
        }
      }
      fieldId = currentUserId;
      fieldName = currentUserName;
    } else {
      // User wants Crime Lab Analyst seat
      if (fieldId === currentUserId) {
        // User was in Field Detective seat
        if (labId && labId !== currentUserId) {
          // SWAP: The other player moves to Field Detective!
          fieldId = labId;
          fieldName = labName || getUserDisplayName(labId);
        } else {
          fieldId = null;
          fieldName = null;
        }
      }
      labId = currentUserId;
      labName = currentUserName;
    }

    // If another player is present in room.players or joinedPlayers and a seat was left empty, fill it with the other player
    const roomPlayers: string[] = (room?.players || []).filter((id: string) => id !== currentUserId);
    const otherPlayerId = roomPlayers[0] || (current.joinedPlayers || []).find((p: any) => p?.id !== currentUserId)?.id;

    if (otherPlayerId) {
      const otherName = getUserDisplayName(otherPlayerId);
      if (!fieldId && labId !== otherPlayerId) {
        fieldId = otherPlayerId;
        fieldName = otherName;
      } else if (!labId && fieldId !== otherPlayerId) {
        labId = otherPlayerId;
        labName = otherName;
      }
    }

    // Guard: Prevent same ID in both seats
    if (fieldId && labId && fieldId === labId) {
      if (targetRole === 'field_detective') {
        labId = null;
        labName = null;
      } else {
        fieldId = null;
        fieldName = null;
      }
    }

    const hasBoth = !!(fieldId && labId && fieldId !== labId);
    const updatedPlayers = {
      fieldDetectiveId: fieldId,
      fieldDetectiveName: fieldName,
      crimeLabAnalystId: labId,
      crimeLabAnalystName: labName
    };

    // Update joined list
    const existingJoined = current.joinedPlayers || [];
    const updatedJoined: KaranlikMasaParticipant[] = existingJoined.map(p => {
      if (p.id === fieldId) return { ...p, name: fieldName || p.name, role: 'field_detective' as KaranlikMasaRole };
      if (p.id === labId) return { ...p, name: labName || p.name, role: 'crime_lab_analyst' as KaranlikMasaRole };
      return p;
    });

    if (!updatedJoined.some(p => p.id === currentUserId)) {
      updatedJoined.push({
        id: currentUserId,
        name: currentUserName,
        role: targetRole,
        joinedAt: Date.now()
      });
    }

    setMyRole(targetRole);

    const roleTitle = targetRole === 'field_detective' ? 'Saha Dedektifi' : 'Kriminal Analist';
    const announcementText = hasBoth
      ? `Roller güncellendi: ${fieldName} (Saha Dedektifi), ${labName} (Kriminal Analist). Oyun başlatılmaya hazır!`
      : `${currentUserName} ${roleTitle} koltuğuna geçti.`;

    const nextState: KaranlikMasaGameState = {
      ...current,
      roomStatus: hasBoth ? 'READY_TO_START' : 'WAITING_FOR_PLAYERS',
      players: updatedPlayers,
      joinedPlayers: updatedJoined,
      lastAnnouncement: announcementText,
      intercomLogs: [
        ...(current.intercomLogs || []),
        {
          id: `role_change_${Date.now()}`,
          senderRole: 'Merkez Büro (Telsiz)',
          senderName: 'Sistem',
          text: `🔄 ${currentUserName}, ${roleTitle} koltuğuna geçti.${hasBoth ? ' Dedektif kadrosu tamamlandı!' : ''}`,
          timestamp: Date.now(),
          type: 'system'
        }
      ]
    };

    persistState(nextState);
    sendEvent('KM_CHOOSE_ROLE', { role: targetRole, userName: currentUserName, players: updatedPlayers }, currentUserId, currentUserName);
    soundEffects.playCardFlip();
    announce(announcementText, 'assertive');
    setActiveTab(targetRole === 'field_detective' ? 'scene' : 'lab');
  }, [myRole, gameState.roomStatus, currentUserId, currentUserName, room?.players, getUserDisplayName, persistState]);

  // Switch role for simulation / testing
  const switchRole = useCallback((newRole: KaranlikMasaRole) => {
    setMyRole(newRole);
    soundEffects.playUiClick();
    const roleTitle = newRole === 'field_detective' ? 'Saha Dedektifi' : newRole === 'crime_lab_analyst' ? 'Kriminal Analist' : 'İzleyici';
    announce(`Rol değiştirildi: ${roleTitle} ekranına geçildi.`, 'polite');
    if (newRole === 'field_detective') setActiveTab('scene');
    else if (newRole === 'crime_lab_analyst') setActiveTab('lab');
  }, []);

  // Helper to recompute Fog of War and detect newly revealed suspects
  const computeFogOfWarUpdates = useCallback((
    intermediateState: KaranlikMasaGameState,
    prevRevealedIds: string[] = []
  ) => {
    const revealedSuspectsList = getRevealedSuspects(currentScenario, intermediateState);
    const revealedIds = revealedSuspectsList.map(s => s.id);
    const newRevealedSuspects = revealedSuspectsList.filter(s => !prevRevealedIds.includes(s.id));
    const fogLevel = calculateFogLevel(currentScenario, intermediateState);

    return {
      revealedSuspectIds: Array.from(new Set([...(intermediateState.revealedSuspectIds || []), ...revealedIds])),
      fogLevel,
      newRevealedSuspects
    };
  }, [currentScenario]);

  // Sweep / Scout a location zone to reveal clues out of the mist (Only Field Detective)
  const sweepLocationZone = useCallback((clueId: string) => {
    if (myRole !== 'field_detective') {
      announce('Olay yeri taramasını yalnızca Saha Dedektifi gerçekleştirebilir.', 'assertive');
      return;
    }
    const clue = currentScenario.clues.find(c => c.id === clueId);
    if (!clue) return;

    const currentSwept = gameState.sweptLocationClueIds || [];
    if (currentSwept.includes(clueId)) return;

    const prevRevealed = gameState.revealedSuspectIds || [];
    const newSwept = [...currentSwept, clueId];
    
    const intermediateState: KaranlikMasaGameState = {
      ...gameState,
      sweptLocationClueIds: newSwept,
    };

    const { revealedSuspectIds, fogLevel, newRevealedSuspects } = computeFogOfWarUpdates(intermediateState, prevRevealed);
    const actionText = `${currentUserName} "${clue.name}" araştırma bölgesini inceledi ve sisi dağıttı.`;

    const newIntercomMsgs: any[] = [
      {
        id: `log_sweep_${Date.now()}`,
        senderRole: 'Saha Dedektifi',
        senderName: currentUserName,
        text: `🔍 [SİS DAĞILDI]: "${clue.name}" araştırma noktası incelendi ve delil görünür kılındı.`,
        timestamp: Date.now(),
        type: 'clue_sent'
      }
    ];

    if (newRevealedSuspects.length > 0) {
      newRevealedSuspects.forEach(ns => {
        newIntercomMsgs.push({
          id: `log_reveal_${Date.now()}_${ns.id}`,
          senderRole: 'Merkez Büro (Telsiz)',
          senderName: 'Başkomiser Tahsin',
          text: `🚨 [YENİ ŞÜPHELİ TESPİT EDİLDİ]: Soruşturma sisi dağıldı! "${ns.name}" (${ns.title}) şüpheliler listesine eklendi.`,
          timestamp: Date.now(),
          type: 'system'
        });
      });
    }

    const nextState: KaranlikMasaGameState = {
      ...intermediateState,
      revealedSuspectIds,
      fogLevel,
      lastActionBy: {
        userName: currentUserName,
        actionType: 'sweep_zone',
        description: actionText,
        timestamp: Date.now()
      },
      lastAnnouncement: actionText,
      intercomLogs: [
        ...gameState.intercomLogs,
        ...newIntercomMsgs
      ]
    };

    persistState(nextState);
    sendEvent('KM_SWEEP_LOCATION_ZONE', { clueId, clueName: clue.name, actionText }, currentUserId, currentUserName);
    soundEffects.playCardFlip();
    announce(`Soruşturma sisi dağıldı: "${clue.name}" ortaya çıkarıldı! ${clue.shortDescription}`, 'assertive');
  }, [myRole, gameState, currentScenario, currentUserId, currentUserName, computeFogOfWarUpdates, persistState]);

  // Collect a discovered clue from location (Only Field Detective)
  const collectClue = useCallback((clueId: string) => {
    if (myRole !== 'field_detective') {
      announce('Bu eylemi yalnızca Saha Dedektifi gerçekleştirebilir.', 'assertive');
      return;
    }
    if (gameState.discoveredClueIds.includes(clueId)) return;
    const clue = currentScenario.clues.find(c => c.id === clueId);
    if (!clue) return;

    const prevRevealed = gameState.revealedSuspectIds || [];
    const currentSwept = gameState.sweptLocationClueIds || [];
    const newSwept = currentSwept.includes(clueId) ? currentSwept : [...currentSwept, clueId];
    const newDiscovered = [...gameState.discoveredClueIds, clueId];

    const intermediateState: KaranlikMasaGameState = {
      ...gameState,
      sweptLocationClueIds: newSwept,
      discoveredClueIds: newDiscovered,
    };

    const { revealedSuspectIds, fogLevel, newRevealedSuspects } = computeFogOfWarUpdates(intermediateState, prevRevealed);
    const actionText = `${currentUserName} "${clue.name}" delilini olay yerinde topladı.`;

    const newIntercomMsgs: any[] = [
      {
        id: `log_clue_${Date.now()}`,
        senderRole: 'Saha Dedektifi',
        senderName: currentUserName,
        text: `Olay yerinde yeni bir delil toplandı: "${clue.name}".`,
        timestamp: Date.now(),
        type: 'clue_sent'
      }
    ];

    if (newRevealedSuspects.length > 0) {
      newRevealedSuspects.forEach(ns => {
        newIntercomMsgs.push({
          id: `log_reveal_${Date.now()}_${ns.id}`,
          senderRole: 'Merkez Büro (Telsiz)',
          senderName: 'Başkomiser Tahsin',
          text: `🚨 [YENİ ŞÜPHELİ TESPİT EDİLDİ]: Soruşturma sisi dağıldı! "${ns.name}" (${ns.title}) şüpheliler listesine eklendi.`,
          timestamp: Date.now(),
          type: 'system'
        });
      });
    }

    const nextState: KaranlikMasaGameState = {
      ...intermediateState,
      revealedSuspectIds,
      fogLevel,
      lastActionBy: {
        userName: currentUserName,
        actionType: 'collect_clue',
        description: actionText,
        timestamp: Date.now()
      },
      lastAnnouncement: actionText,
      intercomLogs: [
        ...gameState.intercomLogs,
        ...newIntercomMsgs
      ]
    };

    persistState(nextState);
    sendEvent('KM_COLLECT_CLUE', { clueId, clueName: clue.name, actionText }, currentUserId, currentUserName);
    soundEffects.playCardFlip();
    announce(`Delil toplandı: ${clue.name}. ${clue.shortDescription}`, 'assertive');
  }, [myRole, gameState, currentScenario, currentUserId, currentUserName, computeFogOfWarUpdates, persistState]);

  // Send collected clue to Crime Lab (Only Field Detective)
  const sendClueToLab = useCallback((clueId: string) => {
    if (myRole !== 'field_detective') {
      announce('Delilleri merkeze yalnızca Saha Dedektifi sevk edebilir.', 'assertive');
      return;
    }
    if (gameState.sentToLabClueIds.includes(clueId)) return;
    const clue = currentScenario.clues.find(c => c.id === clueId);
    if (!clue) return;

    const actionText = `${currentUserName} "${clue.name}" delilini laboratuvara gönderdi.`;

    const nextState: KaranlikMasaGameState = {
      ...gameState,
      sentToLabClueIds: [...gameState.sentToLabClueIds, clueId],
      lastActionBy: {
        userName: currentUserName,
        actionType: 'send_to_lab',
        description: actionText,
        timestamp: Date.now()
      },
      lastAnnouncement: actionText,
      intercomLogs: [
        ...gameState.intercomLogs,
        {
          id: `log_lab_queue_${Date.now()}`,
          senderRole: 'Saha Dedektifi',
          senderName: currentUserName,
          text: `🚨 [DELİL SEVKİ]: "${clue.name}" kriminal analiz için laboratuvara gönderildi.`,
          timestamp: Date.now(),
          type: 'clue_sent'
        }
      ]
    };

    persistState(nextState);
    sendEvent('KM_SEND_CLUE_TO_LAB', { clueId, clueName: clue.name, actionText }, currentUserId, currentUserName);
    soundEffects.playTombala();
    announce(`Delil Merkeze Gönderildi: "${clue.name}" Kriminal Analist'in inceleme masasına iletildi.`, 'assertive');
  }, [myRole, gameState, currentScenario, currentUserId, currentUserName, persistState]);

  // Start Lab Analysis minigame/step (Only Crime Lab Analyst)
  const startLabAnalysis = useCallback((clueId: string) => {
    if (myRole !== 'crime_lab_analyst') {
      announce('Laboratuvar cihazlarını yalnızca Kriminal Analist çalıştırabilir.', 'assertive');
      return;
    }
    const clue = currentScenario.clues.find(c => c.id === clueId);
    if (!clue) return;

    const actionText = `${currentUserName} "${clue.name}" için laboratuvar testini başlattı.`;

    const nextState: KaranlikMasaGameState = {
      ...gameState,
      activeLabClueId: clueId,
      labCurrentStepIndex: 0,
      lastActionBy: {
        userName: currentUserName,
        actionType: 'start_lab',
        description: actionText,
        timestamp: Date.now()
      },
      lastAnnouncement: actionText
    };

    persistState(nextState);
    sendEvent('KM_START_LAB_ANALYSIS', { clueId, clueName: clue.name, actionText }, currentUserId, currentUserName);
    soundEffects.playCardFlip();
    announce(`Laboratuvar incelemesi başlatıldı: ${clue.name}. İlk aşama: ${clue.labSteps[0]?.instruction || 'İnceleme hazır'}`, 'assertive');
  }, [myRole, gameState, currentScenario, currentUserId, currentUserName, persistState]);

  // Advance step in Lab Analysis (Only Crime Lab Analyst)
  const advanceLabStep = useCallback(() => {
    if (myRole !== 'crime_lab_analyst') {
      announce('Laboratuvar test aşamalarını yalnızca Kriminal Analist ilerletebilir.', 'assertive');
      return;
    }
    const activeClueId = gameState.activeLabClueId;
    if (!activeClueId) return;
    const clue = currentScenario.clues.find(c => c.id === activeClueId);
    if (!clue) return;

    const nextStepIndex = gameState.labCurrentStepIndex + 1;
    const totalSteps = clue.labSteps.length;

    if (nextStepIndex < totalSteps) {
      const actionText = `${currentUserName} "${clue.name}" analizinde aşama ${nextStepIndex + 1}'e geçti.`;
      const nextState: KaranlikMasaGameState = {
        ...gameState,
        labCurrentStepIndex: nextStepIndex,
        lastActionBy: {
          userName: currentUserName,
          actionType: 'advance_lab',
          description: actionText,
          timestamp: Date.now()
        },
        lastAnnouncement: actionText
      };
      persistState(nextState);
      sendEvent('KM_ADVANCE_LAB_STEP', { clueId: activeClueId, step: nextStepIndex + 1, actionText }, currentUserId, currentUserName);
      soundEffects.playButtonClick();
      announce(`Aşama ${nextStepIndex + 1} tamamlandı. Sıradaki: ${clue.labSteps[nextStepIndex].instruction}`, 'polite');
    } else {
      // Complete lab analysis
      const newCompleted = [...gameState.completedLabClueIds, activeClueId];
      const newUnlockedDialogues = Array.from(new Set([
        ...gameState.unlockedDialogueIds,
        ...(clue.unlocksDialogueIds || [])
      ]));
      const newReports = {
        ...gameState.labReports,
        [activeClueId]: {
          completedAt: Date.now(),
          summary: clue.labAnalysisReport,
          details: clue.detailedDescription,
          analyzedByName: currentUserName
        }
      };

      const intermediateState: KaranlikMasaGameState = {
        ...gameState,
        completedLabClueIds: newCompleted,
        activeLabClueId: null,
        labCurrentStepIndex: 0,
        labReports: newReports,
        unlockedDialogueIds: newUnlockedDialogues,
      };

      const prevRevealed = gameState.revealedSuspectIds || [];
      const { revealedSuspectIds, fogLevel, newRevealedSuspects } = computeFogOfWarUpdates(intermediateState, prevRevealed);

      const actionText = `${currentUserName} "${clue.name}" adli analizini tamamladı.`;

      const newIntercomMsgs: any[] = [
        {
          id: `log_lab_done_${Date.now()}`,
          senderRole: 'Kriminal Analist',
          senderName: currentUserName,
          text: `🔬 [LABORATUVAR RAPORU HAZIR]: "${clue.name}" analizi tamamlandı! ${clue.labAnalysisReport}`,
          timestamp: Date.now(),
          type: 'lab_done'
        }
      ];

      if (newRevealedSuspects.length > 0) {
        newRevealedSuspects.forEach(ns => {
          newIntercomMsgs.push({
            id: `log_reveal_lab_${Date.now()}_${ns.id}`,
            senderRole: 'Merkez Büro (Telsiz)',
            senderName: 'Başkomiser Tahsin',
            text: `🚨 [YENİ ŞÜPHELİ TESPİT EDİLDİ]: Laboratuvar bulguları sisi dağıttı! "${ns.name}" (${ns.title}) şüpheliler listesine dahil edildi.`,
            timestamp: Date.now(),
            type: 'system'
          });
        });
      }

      const nextState: KaranlikMasaGameState = {
        ...intermediateState,
        revealedSuspectIds,
        fogLevel,
        lastActionBy: {
          userName: currentUserName,
          actionType: 'complete_lab',
          description: actionText,
          timestamp: Date.now()
        },
        lastAnnouncement: actionText,
        intercomLogs: [
          ...gameState.intercomLogs,
          ...newIntercomMsgs
        ]
      };

      persistState(nextState);
      sendEvent('KM_COMPLETE_LAB_ANALYSIS', { 
        clueId: activeClueId, 
        clueName: clue.name,
        report: clue.labAnalysisReport,
        actionText
      }, currentUserId, currentUserName);
      soundEffects.playLevelUp();
      announce(`Tebrikler! ${clue.name} analizi başarıyla tamamlandı. Rapor: ${clue.labAnalysisReport}`, 'assertive');
    }
  }, [myRole, gameState, currentScenario, currentUserId, currentUserName, computeFogOfWarUpdates, persistState]);

  // Search Central Police Archives (Only Crime Lab Analyst)
  const searchArchive = useCallback((keyword: string) => {
    if (myRole !== 'crime_lab_analyst') {
      announce('Merkez emniyet arşivini ve HTS veritabanını yalnızca Kriminal Analist sorgulayabilir.', 'assertive');
      return;
    }
    const cleanKw = keyword.trim().toLowerCase();
    if (!cleanKw) return;

    const matchingRecords = currentScenario.archiveRecords.filter(r => 
      r.searchKeywords.some(k => k.toLowerCase().includes(cleanKw) || cleanKw.includes(k.toLowerCase())) ||
      r.title.toLowerCase().includes(cleanKw) ||
      r.content.toLowerCase().includes(cleanKw)
    );

    const newlyDiscoveredIds = matchingRecords.map(r => r.id);
    const updatedDiscovered = Array.from(new Set([...gameState.discoveredArchiveIds, ...newlyDiscoveredIds]));
    
    let newUnlockedDialogues = [...gameState.unlockedDialogueIds];
    let newUnlockedLocations = [...gameState.unlockedLocationIds];

    matchingRecords.forEach(r => {
      if (r.unlocksDialogueIds) {
        newUnlockedDialogues.push(...r.unlocksDialogueIds);
      }
      if (r.unlocksLocationIds) {
        newUnlockedLocations.push(...r.unlocksLocationIds);
      }
    });

    const intermediateState: KaranlikMasaGameState = {
      ...gameState,
      discoveredArchiveIds: updatedDiscovered,
      searchedArchiveKeywords: Array.from(new Set([...gameState.searchedArchiveKeywords, cleanKw])),
      unlockedDialogueIds: Array.from(new Set(newUnlockedDialogues)),
      unlockedLocationIds: Array.from(new Set(newUnlockedLocations)),
    };

    const prevRevealed = gameState.revealedSuspectIds || [];
    const { revealedSuspectIds, fogLevel, newRevealedSuspects } = computeFogOfWarUpdates(intermediateState, prevRevealed);

    const actionText = `${currentUserName} Emniyet Arşivinde "${keyword}" aramasını yaptı (${matchingRecords.length} kayıt).`;

    const newIntercomMsgs: any[] = [];
    if (matchingRecords.length > 0) {
      newIntercomMsgs.push({
        id: `log_arch_${Date.now()}`,
        senderRole: 'Kriminal Analist',
        senderName: currentUserName,
        text: `📁 [ARŞİV İSTİHBARATI]: "${keyword}" aramasında ${matchingRecords.length} kritik emniyet/adli kayıt bulundu.`,
        timestamp: Date.now(),
        type: 'archive_found'
      });
    }

    if (newRevealedSuspects.length > 0) {
      newRevealedSuspects.forEach(ns => {
        newIntercomMsgs.push({
          id: `log_reveal_arch_${Date.now()}_${ns.id}`,
          senderRole: 'Merkez Büro (Telsiz)',
          senderName: 'Başkomiser Tahsin',
          text: `🚨 [YENİ ŞÜPHELİ TESPİT EDİLDİ]: Arşiv kayıtları sisi dağıttı! "${ns.name}" (${ns.title}) şüpheliler listesine eklendi.`,
          timestamp: Date.now(),
          type: 'system'
        });
      });
    }

    const nextState: KaranlikMasaGameState = {
      ...intermediateState,
      revealedSuspectIds,
      fogLevel,
      lastActionBy: {
        userName: currentUserName,
        actionType: 'search_archive',
        description: actionText,
        timestamp: Date.now()
      },
      lastAnnouncement: actionText,
      intercomLogs: [
        ...gameState.intercomLogs,
        ...newIntercomMsgs
      ]
    };

    persistState(nextState);
    sendEvent('KM_SEARCH_ARCHIVE', { 
      keyword, 
      matchCount: matchingRecords.length, 
      recordTitle: matchingRecords[0]?.title || '',
      actionText 
    }, currentUserId, currentUserName);

    if (matchingRecords.length > 0) {
      soundEffects.playCardFlip();
      announce(`Arşiv taraması başarılı: ${matchingRecords.length} kayıt bulundu. İlk kayıt: ${matchingRecords[0].title}. ${matchingRecords[0].summary}`, 'assertive');
    } else {
      soundEffects.playBuzzer();
      announce(`"${keyword}" aramasına uygun emniyet veya adli sicil kaydı bulunamadı. Lütfen başka bir anahtar kelime deneyin.`, 'polite');
    }
  }, [myRole, gameState, currentScenario, currentUserId, currentUserName, computeFogOfWarUpdates, persistState]);

  // Interrogate Suspect (Shared Action: Both Field Detective and Crime Lab Analyst can interrogate)
  const interrogateSuspect = useCallback((suspectId: string, dialogueOption: DialogueOption) => {
    if (myRole === 'spectator') {
      announce('Şüpheli sorgu odasını izleyiciler yalnızca dinleyebilir.', 'assertive');
      return;
    }
    const suspect = currentScenario.suspects.find(s => s.id === suspectId);
    if (!suspect) return;

    const currentSuspectState = gameState.suspectStates[suspectId] || {
      stress: suspect.initialStress,
      askedDialogueIds: [],
      isBroken: false
    };

    const newStress = Math.max(0, Math.min(100, currentSuspectState.stress + dialogueOption.stressDelta));
    const isNowBroken = currentSuspectState.isBroken || (newStress >= suspect.breakingPoint);

    const newlyUnlockedClues = dialogueOption.unlockedClueId 
      ? Array.from(new Set([...gameState.discoveredClueIds, dialogueOption.unlockedClueId]))
      : gameState.discoveredClueIds;

    const updatedSuspectStates = {
      ...gameState.suspectStates,
      [suspectId]: {
        stress: newStress,
        askedDialogueIds: Array.from(new Set([...currentSuspectState.askedDialogueIds, dialogueOption.id])),
        isBroken: isNowBroken,
        brokenRevealedText: isNowBroken ? suspect.confessionText : currentSuspectState.brokenRevealedText
      }
    };

    const roleName = myRole === 'field_detective' ? 'Saha Dedektifi' : 'Kriminal Analist';
    const actionText = isNowBroken && !currentSuspectState.isBroken
      ? `${currentUserName} (${roleName}) baskısıyla ${suspect.name} kırıldı ve itirafta bulundu!`
      : `${currentUserName} (${roleName}) şüpheli ${suspect.name}'yi sorguladı (Stres: %${newStress}).`;

    const intermediateState: KaranlikMasaGameState = {
      ...gameState,
      discoveredClueIds: newlyUnlockedClues,
      suspectStates: updatedSuspectStates,
    };

    const prevRevealed = gameState.revealedSuspectIds || [];
    const { revealedSuspectIds, fogLevel, newRevealedSuspects } = computeFogOfWarUpdates(intermediateState, prevRevealed);

    const newIntercomMsgs: any[] = [
      {
        id: `log_interrogate_${Date.now()}`,
        senderRole: roleName,
        senderName: currentUserName,
        text: isNowBroken && !currentSuspectState.isBroken 
          ? `💥 [KRİTİK İTİRAF]: ${suspect.name} ${roleName} karşısında baskıya dayanamadı ve itiraf etti!`
          : `Sorgu [${roleName}]: ${suspect.name} sorgulandı. Stres seviyesi: %${newStress}.`,
        timestamp: Date.now(),
        type: isNowBroken && !currentSuspectState.isBroken ? 'stress_alert' : 'chat'
      }
    ];

    if (newRevealedSuspects.length > 0) {
      newRevealedSuspects.forEach(ns => {
        newIntercomMsgs.push({
          id: `log_reveal_interrogate_${Date.now()}_${ns.id}`,
          senderRole: 'Merkez Büro (Telsiz)',
          senderName: 'Başkomiser Tahsin',
          text: `🚨 [YENİ ŞÜPHELİ TESPİT EDİLDİ]: İtiraf ve sorgu zinciri sisi dağıttı! "${ns.name}" (${ns.title}) şüpheliler listesine dahil edildi.`,
          timestamp: Date.now(),
          type: 'system'
        });
      });
    }

    const nextState: KaranlikMasaGameState = {
      ...intermediateState,
      revealedSuspectIds,
      fogLevel,
      lastActionBy: {
        userName: currentUserName,
        actionType: 'interrogate',
        description: actionText,
        timestamp: Date.now()
      },
      lastAnnouncement: actionText,
      intercomLogs: [
        ...gameState.intercomLogs,
        ...newIntercomMsgs
      ]
    };

    persistState(nextState);
    sendEvent('KM_INTERROGATE_SUSPECT', { 
      suspectId, 
      suspectName: suspect.name, 
      dialogueId: dialogueOption.id,
      newStress,
      isBroken: isNowBroken,
      roleName,
      actionText
    }, currentUserId, currentUserName);

    if (isNowBroken && !currentSuspectState.isBroken) {
      soundEffects.playLevelUp();
      announce(`KRİTİK GELİŞME! ${suspect.name} direnci kırıldı ve itiraf etti: ${suspect.confessionText}`, 'assertive');
    } else {
      soundEffects.playButtonClick();
      announce(`${suspect.name} yanıtı: "${dialogueOption.response}". Stres seviyesi: yüzde ${newStress}.`, 'assertive');
    }
  }, [myRole, gameState, currentScenario, currentUserId, currentUserName, computeFogOfWarUpdates, persistState]);

  // Send Intercom Radio Message
  const sendRadioMessage = useCallback((text: string) => {
    if (myRole === 'spectator') return;
    const cleanText = text.trim();
    if (!cleanText) return;

    const senderRoleName = myRole === 'field_detective' ? 'Saha Dedektifi' : myRole === 'crime_lab_analyst' ? 'Kriminal Analist' : 'Merkez Büro (Telsiz)';
    const actionText = `${currentUserName} telsizden mesaj geçti.`;

    const nextState: KaranlikMasaGameState = {
      ...gameState,
      lastActionBy: {
        userName: currentUserName,
        actionType: 'radio_msg',
        description: actionText,
        timestamp: Date.now()
      },
      intercomLogs: [
        ...gameState.intercomLogs,
        {
          id: `radio_${Date.now()}`,
          senderRole: senderRoleName,
          senderName: currentUserName,
          text: cleanText,
          timestamp: Date.now(),
          type: 'chat'
        }
      ]
    };

    persistState(nextState);
    sendEvent('KM_SEND_INTERCOM_RADIO', { text: cleanText, senderRole: senderRoleName, actionText }, currentUserId, currentUserName);
    soundEffects.playUiClick();
    announce(`Telsiz mesajınız gönderildi: "${cleanText}"`, 'polite');
  }, [myRole, gameState, currentUserId, currentUserName, persistState]);

  // Final Accusation submission (Karar & İtham Masası)
  const submitAccusation = useCallback((suspectId: string, weaponId: string, motiveId: string) => {
    if (myRole === 'spectator') return;
    const isCorrectCulprit = suspectId === currentScenario.correctCulpritId;
    const isCorrectWeapon = weaponId === currentScenario.correctWeaponId;
    const isCorrectMotive = motiveId === currentScenario.correctMotiveId;

    let score = 0;
    if (isCorrectCulprit) score += 60;
    if (isCorrectWeapon) score += 20;
    if (isCorrectMotive) score += 20;

    let resultType: 'perfect' | 'partial' | 'failed' = 'failed';
    let debrief = currentScenario.conclusionFailure;

    if (isCorrectCulprit && isCorrectWeapon && isCorrectMotive) {
      resultType = 'perfect';
      debrief = currentScenario.conclusionSuccess;
    } else if (isCorrectCulprit) {
      resultType = 'partial';
      debrief = currentScenario.conclusionPartial;
    }

    const actionText = `${currentUserName} Karar ve İtham dosyasını savcılığa sundu (Puan: %${score}).`;

    const nextState: KaranlikMasaGameState = {
      ...gameState,
      roomStatus: 'FINISHED',
      phase: 'case_resolved',
      lastActionBy: {
        userName: currentUserName,
        actionType: 'submit_accusation',
        description: actionText,
        timestamp: Date.now()
      },
      lastAnnouncement: actionText,
      accusation: {
        accusedSuspectId: suspectId,
        weaponId,
        motiveId,
        isCorrectCulprit,
        isCorrectWeapon,
        isCorrectMotive,
        score,
        resultType,
        debrief
      },
      intercomLogs: [
        ...gameState.intercomLogs,
        {
          id: `log_accusation_${Date.now()}`,
          senderRole: 'Merkez Büro (Telsiz)',
          senderName: 'Cinayet Büro Amiri Başkomiser Tahsin',
          text: `📢 [MAHKEME VE İTHAM DOSYASI KAPATILDI]: ${currentUserName} dosyayı sundu. Başarı Skoru: %${score}. Sonuç: ${resultType === 'perfect' ? 'Kusursuz Zafer' : resultType === 'partial' ? 'Kısmi Başarı' : 'Hatalı İtham'}!`,
          timestamp: Date.now(),
          type: 'system'
        }
      ]
    };

    persistState(nextState);
    sendEvent('KM_SUBMIT_ACCUSATION', { suspectId, weaponId, motiveId, score, resultType, actionText }, currentUserId, currentUserName);

    if (resultType === 'perfect') {
      soundEffects.playTombala();
      announce(`TEBRİKLER! Vaka kusursuzca çözüldü! Başarı puanınız: %${score}. Katil tutuklandı.`, 'assertive');
    } else {
      soundEffects.playBuzzer();
      announce(`Vaka kapatıldı. Başarı puanınız: %${score}. Detayları inceleyin.`, 'assertive');
    }
  }, [myRole, gameState, currentScenario, currentUserId, currentUserName, persistState]);

  // Select Case & Variation (Host action in Lobby)
  const selectCase = useCallback((newCaseId: string, variantId?: string) => {
    if (!isHost) return;
    const nextState = createInitialKaranlikMasaState(newCaseId, hostId, hostName, variantId);
    // Keep existing seated players
    const currentP = stateRef.current?.players;
    if (currentP) {
      nextState.players = { ...currentP };
      nextState.joinedPlayers = stateRef.current?.joinedPlayers || [];
      const hasBoth = !!(currentP.fieldDetectiveId && currentP.crimeLabAnalystId && currentP.fieldDetectiveId !== currentP.crimeLabAnalystId);
      nextState.roomStatus = hasBoth ? 'READY_TO_START' : 'WAITING_FOR_PLAYERS';
    }
    persistState(nextState);
    sendEvent('KM_SELECT_CASE', { caseId: newCaseId, variantId }, currentUserId, currentUserName);
    soundEffects.playCardFlip();
    const newScenario = getCaseScenarioById(newCaseId);
    announce(`Vaka değiştirildi: ${newScenario.title}`, 'assertive');
  }, [isHost, hostId, hostName, currentUserId, currentUserName, persistState]);

  // Restart / Reset case
  const restartCase = useCallback(() => {
    const initialState = createInitialKaranlikMasaState(currentScenario.id, hostId, hostName);
    persistState(initialState);
    sendEvent('KM_RESTART_CASE', {}, currentUserId, currentUserName);
    soundEffects.playCardFlip();
    announce('Vaka sıfırlandı. Bekleme masasına dönüldü.', 'assertive');
  }, [currentScenario.id, hostId, hostName, currentUserId, currentUserName, persistState]);

  return {
    scenario: currentScenario,
    gameState,
    myRole,
    isHost,
    currentUserId,
    currentUserName,
    activeTab,
    setActiveTab,
    startGame,
    selectRole,
    selectCase,
    switchRole,
    sweepLocationZone,
    collectClue,
    sendClueToLab,
    startLabAnalysis,
    advanceLabStep,
    searchArchive,
    interrogateSuspect,
    sendRadioMessage,
    submitAccusation,
    restartCase
  };
};
