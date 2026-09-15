export type KaranlikMasaRole = 'field_detective' | 'crime_lab_analyst' | 'spectator';

export type InterrogationTone = 'empathy' | 'pressure' | 'factual' | 'bluff';

export type CaseDifficulty = 'tutorial' | 'easy' | 'medium' | 'hard' | 'expert';

export type CaseCategory = 
  | 'homicide' 
  | 'cold_case' 
  | 'cyber_crime' 
  | 'heist_forgery' 
  | 'locked_room' 
  | 'blackmail_poison' 
  | 'conspiracy_espionage' 
  | 'narcotics_smuggling'
  | 'murder'
  | 'poison'
  | 'theft';

export type LabAnalysisType = 
  | 'fingerprint' 
  | 'toxicology' 
  | 'ballistics' 
  | 'cyber_decrypt' 
  | 'dna_blood' 
  | 'document_forgery'
  | 'dna'
  | 'digital'
  | 'document';

export interface DialogueOption {
  id: string;
  label: string;
  tone: InterrogationTone;
  requiresClueId?: string;
  requiresLabResultId?: string;
  requiresArchiveId?: string;
  minStressRequired?: number;
  maxStressAllowed?: number;
  response: string;
  stressDelta: number; // e.g. +15 or -10
  unlockedClueId?: string;
  unlockedArchiveKeywords?: string[];
  isBreakthrough?: boolean;
  audioCue?: string;
}

export interface Suspect {
  id: string;
  name: string;
  title: string;
  age: number;
  relationToVictim: string;
  bio: string;
  initialAlibi: string;
  psychologicalTraits: string;
  initialStress: number;
  breakingPoint: number; // Threshold where suspect breaks down and gives critical confession
  confessionText: string;
  dialogueOptions: DialogueOption[];
}

export interface LabAnalysisStep {
  stepNumber: number;
  instruction: string;
  actionLabel: string;
  expectedParam?: string;
  soundCue?: string;
}

export interface EvidenceClue {
  id: string;
  name: string;
  shortDescription: string;
  detailedDescription: string;
  locationId: string;
  searchActionName: string;
  labAnalysisType: LabAnalysisType;
  labRequired: boolean;
  labSteps: LabAnalysisStep[];
  labAnalysisReport: string;
  unlocksDialogueIds?: string[];
  unlocksArchiveKeywords?: string[];
  unlocksLocationIds?: string[];
  soundCue?: string;
}

export interface CrimeLocation {
  id: string;
  name: string;
  description: string;
  clueIds: string[];
  isLocked?: boolean;
  unlockConditionText?: string;
}

export interface ArchiveRecord {
  id: string;
  category: 'sabika' | 'banka' | 'hts_sinyal' | 'ruhsat' | 'otopsi_on_rapor' | 'kamera_kaydi' | 'siber_log' | 'adli_tarih' | 'adli_tip' | 'adli_envanter' | 'adli_toksikoloji' | 'adli_denetim' | 'siber_guvenlik' | 'adli_muhasebe' | 'patent_enstitusu' | 'noter_kayit' | 'adli_ekspertiz' | string;
  categoryLabel: string;
  title: string;
  searchKeywords: string[];
  summary?: string;
  content: string;
  clueConnectionIds?: string[];
  unlocksDialogueIds?: string[];
  unlocksLocationIds?: string[];
}

export interface AsymmetricCoopPuzzle {
  id: string;
  title: string;
  fieldComponent: {
    locationId: string;
    clueId: string;
    visibleHint: string; // e.g. "Kurbanın masasında üzerinde 4 haneli 'K-409' kodu yazılı kilitli kasa."
  };
  analystComponent: {
    archiveId: string;
    labClueId?: string;
    visibleData: string; // e.g. "Eski banka dekontları ve tapu sicil arşivindeki 'K-409' dosya numarası çözüm anahtarı."
  };
  unlockConditionMessage: string;
  unlockedClueId?: string;
  unlockedLocationId?: string;
}

/**
 * Dynamic Replayability Variant (Different Truth per playthrough)
 */
export interface CaseTruthVariation {
  variantId: string; // e.g. 'var_A', 'var_B', 'var_C'
  variantLabel: string; // e.g. 'Gerçek A: Miras İhtirası', 'Gerçek B: Sessiz İntikam'
  culpritId: string; // Correct suspect ID in this truth
  weaponId: string; // Correct weapon/method ID in this truth
  motiveId: string; // Correct motive ID in this truth
  keyEvidenceClueIds: string[]; // Crucial clues required for conviction
  keyLabResultIds: string[]; // Crucial lab analysis needed
  keyArchiveIds: string[]; // Crucial intelligence archive records
  overrideClueDetails?: Record<string, {
    detailedDescription?: string;
    labAnalysisReport?: string;
  }>;
  overrideSuspectConfessions?: Record<string, {
    confessionText: string;
    breakingPoint?: number;
  }>;
  overrideDialogueResponses?: Record<string, string>; // dialogueOptionId -> specific response
  asymmetricPuzzles?: AsymmetricCoopPuzzle[];
  conclusionSuccess: string;
  conclusionPartial: string;
  conclusionFailure: string;
}

export interface CaseScenario {
  id: string;
  caseNumber: number; // 1 to 40
  title: string;
  subtitle: string;
  difficulty: CaseDifficulty;
  category: CaseCategory;
  estimatedMinutes: number;
  briefing: string;
  incidentTime: string;
  incidentLocation: string;
  victim: {
    name: string;
    age: number;
    occupation: string;
    causeOfDeath: string;
    foundCondition: string;
    background: string;
  };
  locations: CrimeLocation[];
  clues: EvidenceClue[];
  suspects: Suspect[];
  archiveRecords: ArchiveRecord[];
  motives: Array<{ id: string; label: string; isCorrect?: boolean; description: string }>;
  weapons: Array<{ id: string; label: string; isCorrect?: boolean; description: string }>;
  
  // Replayability / Variation Support
  activeVariantId?: string;
  variations: CaseTruthVariation[];

  // Current active truth pointers (derived or active)
  correctCulpritId: string;
  correctWeaponId: string;
  correctMotiveId: string;
  conclusionSuccess: string;
  conclusionPartial: string;
  conclusionFailure: string;
}

export interface CaseSummaryItem {
  id: string;
  caseNumber: number;
  title: string;
  subtitle: string;
  category: CaseCategory;
  categoryLabel: string;
  difficulty: CaseDifficulty;
  difficultyLabel: string;
  estimatedMinutes: number;
  briefSummary: string;
  coreMechanic: string;
  asymmetricHook: string;
  variationCount: number;
}

export interface IntercomMessage {
  id: string;
  senderRole: 'Saha Dedektifi' | 'Kriminal Analist' | 'Merkez Büro (Telsiz)';
  senderName: string;
  text: string;
  timestamp: number;
  type: 'chat' | 'clue_sent' | 'lab_done' | 'archive_found' | 'stress_alert' | 'system';
}

export type KaranlikMasaRoomStatus = 'WAITING_FOR_PLAYERS' | 'READY_TO_START' | 'IN_PROGRESS' | 'FINISHED';

export interface KaranlikMasaParticipant {
  id: string;
  name: string;
  role?: 'field_detective' | 'crime_lab_analyst' | 'spectator';
  joinedAt: number;
}

export interface KaranlikMasaLastAction {
  userName: string;
  actionType: string;
  description: string;
  timestamp: number;
}

export interface KaranlikMasaGameState {
  caseId: string;
  activeVariantId?: string;
  roomStatus: KaranlikMasaRoomStatus;
  phase: 'lobby' | 'briefing' | 'active_investigation' | 'final_accusation' | 'case_resolved';
  hostId: string | null;
  hostName: string | null;
  players: {
    fieldDetectiveId: string | null;
    fieldDetectiveName: string | null;
    crimeLabAnalystId: string | null;
    crimeLabAnalystName: string | null;
  };
  joinedPlayers: KaranlikMasaParticipant[];
  spectators: KaranlikMasaParticipant[];
  discoveredClueIds: string[];
  sentToLabClueIds: string[];
  completedLabClueIds: string[];
  labReports: Record<string, { completedAt: number; summary: string; details: string; analyzedByName?: string }>;
  activeLabClueId: string | null;
  labCurrentStepIndex: number;
  discoveredArchiveIds: string[];
  searchedArchiveKeywords: string[];
  suspectStates: Record<string, {
    stress: number;
    askedDialogueIds: string[];
    isBroken: boolean;
    brokenRevealedText?: string;
  }>;
  unlockedDialogueIds: string[];
  unlockedLocationIds: string[];
  intercomLogs: IntercomMessage[];
  lastAnnouncement: string | null;
  lastActionBy?: KaranlikMasaLastAction | null;
  // Fog of War / Soruşturma Sisi
  sweptLocationClueIds?: string[]; // Clue IDs scouted from location fog
  revealedSuspectIds?: string[]; // Suspect IDs revealed out of the mist
  revealedWeaponIds?: string[]; // Weapon IDs emerged from evidence
  revealedMotiveIds?: string[]; // Motive IDs emerged from investigations
  fogLevel?: number; // 0 to 100 percentage of investigation fog remaining
  accusation: {
    accusedSuspectId: string | null;
    weaponId: string | null;
    motiveId: string | null;
    isCorrectCulprit?: boolean;
    isCorrectWeapon?: boolean;
    isCorrectMotive?: boolean;
    score?: number;
    resultType?: 'perfect' | 'partial' | 'failed';
    debrief?: string;
  } | null;
}

// Client event contract matching sendEvent(eventName, payload) and onEvent(eventName, callback)
export type KaranlikMasaEventType = 
  | 'KM_PLAYER_JOINED'
  | 'KM_CHOOSE_ROLE'
  | 'KM_SELECT_CASE'
  | 'KM_START_GAME'
  | 'KM_START_INVESTIGATION'
  | 'KM_INVESTIGATE_LOCATION'
  | 'KM_SWEEP_LOCATION_ZONE'
  | 'KM_COLLECT_CLUE'
  | 'KM_SEND_CLUE_TO_LAB'
  | 'KM_START_LAB_ANALYSIS'
  | 'KM_ADVANCE_LAB_STEP'
  | 'KM_COMPLETE_LAB_ANALYSIS'
  | 'KM_SEARCH_ARCHIVE'
  | 'KM_INTERROGATE_SUSPECT'
  | 'KM_REVEAL_SUSPECT'
  | 'KM_SEND_INTERCOM_RADIO'
  | 'KM_SUBMIT_ACCUSATION'
  | 'KM_RESTART_CASE';

export interface KaranlikMasaEvent<T = any> {
  type: KaranlikMasaEventType;
  payload: T;
  senderId: string;
  senderName: string;
  timestamp: number;
}
