import { KaranlikMasaEventType, KaranlikMasaEvent, KaranlikMasaGameState, KaranlikMasaRoomStatus } from '../types/karanlikMasaTypes';
import { getCaseScenarioById, applyCaseVariation } from '../data/caseRegistry';
import { announce } from './announcer';
import { soundEffects } from './soundEffects';

type EventCallback<T = any> = (event: KaranlikMasaEvent<T>) => void;

class KaranlikMasaEventBus {
  private listeners: Map<string, Set<EventCallback>> = new Map();
  private static instance: KaranlikMasaEventBus;

  public static getInstance(): KaranlikMasaEventBus {
    if (!KaranlikMasaEventBus.instance) {
      KaranlikMasaEventBus.instance = new KaranlikMasaEventBus();
    }
    return KaranlikMasaEventBus.instance;
  }

  // Subscribe to specific event or all events ('*')
  public onEvent<T = any>(eventName: KaranlikMasaEventType | '*', callback: EventCallback<T>): () => void {
    if (!this.listeners.has(eventName)) {
      this.listeners.set(eventName, new Set());
    }
    this.listeners.get(eventName)!.add(callback as EventCallback);

    return () => {
      this.offEvent(eventName, callback);
    };
  }

  public offEvent<T = any>(eventName: KaranlikMasaEventType | '*', callback: EventCallback<T>) {
    const set = this.listeners.get(eventName);
    if (set) {
      set.delete(callback as EventCallback);
      if (set.size === 0) {
        this.listeners.delete(eventName);
      }
    }
  }

  // Dispatch event locally to subscribers
  public emitEvent<T = any>(event: KaranlikMasaEvent<T>) {
    // Specific event listeners
    const specificListeners = this.listeners.get(event.type);
    if (specificListeners) {
      specificListeners.forEach(cb => {
        try { cb(event); } catch (err) { console.error('Error in KM event handler:', err); }
      });
    }

    // Wildcard listeners
    const wildcardListeners = this.listeners.get('*');
    if (wildcardListeners) {
      wildcardListeners.forEach(cb => {
        try { cb(event); } catch (err) { console.error('Error in KM wildcard event handler:', err); }
      });
    }
  }
}

export const kmEventBus = KaranlikMasaEventBus.getInstance();

export const sendEvent = <T = any>(
  eventName: KaranlikMasaEventType,
  payload: T,
  senderId: string = 'client',
  senderName: string = 'Dedektif'
): KaranlikMasaEvent<T> => {
  const event: KaranlikMasaEvent<T> = {
    type: eventName,
    payload,
    senderId,
    senderName,
    timestamp: Date.now()
  };

  kmEventBus.emitEvent(event);
  return event;
};

export const onEvent = <T = any>(
  eventName: KaranlikMasaEventType | '*',
  callback: EventCallback<T>
): (() => void) => {
  return kmEventBus.onEvent(eventName, callback);
};

// Initial State for selected Case
export const createInitialKaranlikMasaState = (
  caseId: string = 'vaka_1_pera_antikacisi',
  hostId: string | null = null,
  hostName: string | null = null,
  variantId?: string
): KaranlikMasaGameState => {
  const baseScenario = getCaseScenarioById(caseId);
  const scenario = applyCaseVariation(baseScenario, variantId);

  const initialSuspectStates: KaranlikMasaGameState['suspectStates'] = {};
  scenario.suspects.forEach(s => {
    initialSuspectStates[s.id] = {
      stress: s.initialStress,
      askedDialogueIds: [],
      isBroken: false
    };
  });

  const initialJoined: KaranlikMasaGameState['joinedPlayers'] = hostId ? [
    {
      id: hostId,
      name: hostName || 'Kurucu Dedektif',
      role: 'field_detective',
      joinedAt: Date.now()
    }
  ] : [];

  const initialUnlockedLocations = scenario.locations
    .filter(l => !l.isLocked)
    .map(l => l.id);

  return {
    caseId: scenario.id,
    activeVariantId: scenario.activeVariantId,
    roomStatus: 'WAITING_FOR_PLAYERS',
    phase: 'lobby',
    hostId,
    hostName,
    players: {
      fieldDetectiveId: hostId,
      fieldDetectiveName: hostName,
      crimeLabAnalystId: null,
      crimeLabAnalystName: null
    },
    joinedPlayers: initialJoined,
    spectators: [],
    discoveredClueIds: [],
    sentToLabClueIds: [],
    completedLabClueIds: [],
    labReports: {},
    activeLabClueId: null,
    labCurrentStepIndex: 0,
    discoveredArchiveIds: [],
    searchedArchiveKeywords: [],
    suspectStates: initialSuspectStates,
    unlockedDialogueIds: [],
    unlockedLocationIds: initialUnlockedLocations.length > 0 ? initialUnlockedLocations : ['loc_office', 'loc_workshop'],
    intercomLogs: [
      {
        id: 'msg_welcome',
        senderRole: 'Merkez Büro (Telsiz)',
        senderName: 'Cinayet Büro Amiri Başkomiser Tahsin',
        text: `Ekipler dinlemede! ${scenario.title} masanızda. Soruşturma sisi aktif; delilleri topladıkça ve kriminal analizleri yaptıkça karanlık aydınlanacaktır.`,
        timestamp: Date.now(),
        type: 'system'
      }
    ],
    lastAnnouncement: `Karanlık Masa oluşturuldu (${scenario.title}). 2. Dedektifin katılımı bekleniyor.`,
    lastActionBy: null,
    // Fog of War Defaults
    sweptLocationClueIds: [],
    revealedSuspectIds: scenario.suspects[0]?.id ? [scenario.suspects[0].id] : [],
    revealedWeaponIds: [],
    revealedMotiveIds: [],
    fogLevel: 100,
    accusation: null
  };
};

// Defensive helper to normalize remote/cached game state
export const normalizeKaranlikMasaState = (
  raw: any,
  fallbackHostId: string | null = null,
  fallbackHostName: string | null = null
): KaranlikMasaGameState => {
  const targetCaseId = raw?.caseId || 'vaka_1_pera_antikacisi';
  const initial = createInitialKaranlikMasaState(
    targetCaseId,
    raw?.hostId || fallbackHostId,
    raw?.hostName || fallbackHostName,
    raw?.activeVariantId
  );

  if (!raw || typeof raw !== 'object') {
    return initial;
  }

  let fieldId = raw.players?.fieldDetectiveId ?? initial.players.fieldDetectiveId;
  let fieldName = raw.players?.fieldDetectiveName ?? initial.players.fieldDetectiveName;
  let labId = raw.players?.crimeLabAnalystId ?? null;
  let labName = raw.players?.crimeLabAnalystName ?? null;

  // Prevent duplicate assignment if the same player was placed in both seats
  if (fieldId && labId && fieldId === labId) {
    labId = null;
    labName = null;
  }

  const hasBothPlayers = !!(fieldId && labId && fieldId !== labId);
  let resolvedStatus: KaranlikMasaRoomStatus = raw.roomStatus;
  if (!resolvedStatus) {
    resolvedStatus = raw.phase === 'active_investigation' ? 'IN_PROGRESS' : hasBothPlayers ? 'READY_TO_START' : 'WAITING_FOR_PLAYERS';
  } else if (resolvedStatus === 'READY_TO_START' && !hasBothPlayers) {
    resolvedStatus = 'WAITING_FOR_PLAYERS';
  }

  return {
    ...initial,
    ...raw,
    caseId: targetCaseId,
    activeVariantId: raw.activeVariantId || initial.activeVariantId,
    roomStatus: resolvedStatus,
    phase: raw.phase || 'lobby',
    hostId: raw.hostId || fallbackHostId || null,
    hostName: raw.hostName || fallbackHostName || null,
    players: {
      fieldDetectiveId: fieldId,
      fieldDetectiveName: fieldName,
      crimeLabAnalystId: labId,
      crimeLabAnalystName: labName,
    },
    joinedPlayers: Array.isArray(raw.joinedPlayers) ? raw.joinedPlayers : initial.joinedPlayers,
    spectators: Array.isArray(raw.spectators) ? raw.spectators : [],
    discoveredClueIds: Array.isArray(raw.discoveredClueIds) ? raw.discoveredClueIds : [],
    sentToLabClueIds: Array.isArray(raw.sentToLabClueIds) ? raw.sentToLabClueIds : [],
    completedLabClueIds: Array.isArray(raw.completedLabClueIds) ? raw.completedLabClueIds : [],
    labReports: raw.labReports && typeof raw.labReports === 'object' ? raw.labReports : {},
    activeLabClueId: raw.activeLabClueId ?? null,
    labCurrentStepIndex: typeof raw.labCurrentStepIndex === 'number' ? raw.labCurrentStepIndex : 0,
    discoveredArchiveIds: Array.isArray(raw.discoveredArchiveIds) ? raw.discoveredArchiveIds : [],
    searchedArchiveKeywords: Array.isArray(raw.searchedArchiveKeywords) ? raw.searchedArchiveKeywords : [],
    suspectStates: raw.suspectStates && typeof raw.suspectStates === 'object' ? raw.suspectStates : initial.suspectStates,
    unlockedDialogueIds: Array.isArray(raw.unlockedDialogueIds) ? raw.unlockedDialogueIds : [],
    unlockedLocationIds: Array.isArray(raw.unlockedLocationIds) ? raw.unlockedLocationIds : initial.unlockedLocationIds,
    intercomLogs: Array.isArray(raw.intercomLogs) ? raw.intercomLogs : initial.intercomLogs,
    lastAnnouncement: raw.lastAnnouncement || initial.lastAnnouncement,
    lastActionBy: raw.lastActionBy || null,
    // Fog of war normalized arrays
    sweptLocationClueIds: Array.isArray(raw.sweptLocationClueIds) ? raw.sweptLocationClueIds : initial.sweptLocationClueIds,
    revealedSuspectIds: Array.isArray(raw.revealedSuspectIds) && raw.revealedSuspectIds.length > 0 ? raw.revealedSuspectIds : initial.revealedSuspectIds,
    revealedWeaponIds: Array.isArray(raw.revealedWeaponIds) ? raw.revealedWeaponIds : initial.revealedWeaponIds,
    revealedMotiveIds: Array.isArray(raw.revealedMotiveIds) ? raw.revealedMotiveIds : initial.revealedMotiveIds,
    fogLevel: typeof raw.fogLevel === 'number' ? raw.fogLevel : initial.fogLevel,
    accusation: raw.accusation || null,
  };
};

