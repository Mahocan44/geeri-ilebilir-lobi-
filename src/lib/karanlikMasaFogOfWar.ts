import { CaseScenario, KaranlikMasaGameState, Suspect } from '../types/karanlikMasaTypes';

/**
 * Calculates the Fog of War percentage (100% = dense fog / untouched, 0% = fully illuminated case)
 */
export const calculateFogLevel = (scenario: CaseScenario, gameState: KaranlikMasaGameState): number => {
  if (!scenario || !gameState) return 100;

  const totalClues = scenario.clues?.length || 1;
  const discoveredClues = (gameState.discoveredClueIds || []).length;
  const completedLabClues = (gameState.completedLabClueIds || []).length;
  
  const totalArchives = scenario.archiveRecords?.length || 1;
  const discoveredArchives = (gameState.discoveredArchiveIds || []).length;

  const totalSuspects = scenario.suspects?.length || 1;
  const revealedSuspects = getRevealedSuspects(scenario, gameState).length;

  const brokenSuspects = Object.values(gameState.suspectStates || {}).filter(s => s.isBroken).length;

  // Weightings:
  // Clues discovered: 25%
  // Lab reports done: 25%
  // Archives retrieved: 20%
  // Suspects revealed: 20%
  // Confessions obtained: 10%
  const clueProgress = (discoveredClues / totalClues) * 25;
  const labProgress = (completedLabClues / totalClues) * 25;
  const archiveProgress = (discoveredArchives / totalArchives) * 20;
  const suspectProgress = (revealedSuspects / totalSuspects) * 20;
  const confessionProgress = Math.min(10, (brokenSuspects / Math.max(1, totalSuspects)) * 10);

  const totalInvestigationProgress = Math.min(100, clueProgress + labProgress + archiveProgress + suspectProgress + confessionProgress);
  const fogPercentage = Math.max(0, Math.round(100 - totalInvestigationProgress));

  return fogPercentage;
};

/**
 * Checks if a specific suspect has emerged from the Fog of War
 */
export const isSuspectRevealed = (
  suspectId: string,
  scenario: CaseScenario,
  gameState: KaranlikMasaGameState
): boolean => {
  if (!suspectId || !scenario) return false;

  // 1. Explicitly recorded in revealedSuspectIds
  if (gameState?.revealedSuspectIds?.includes(suspectId)) {
    return true;
  }

  // 2. The first suspect (initial contact/witness in briefing) is always known from the outset
  if (scenario.suspects?.[0]?.id === suspectId) {
    return true;
  }

  const suspect = scenario.suspects?.find(s => s.id === suspectId);
  if (!suspect) return false;

  const suspectNameLower = suspect.name.toLowerCase();
  const suspectFirstWord = suspectNameLower.split(' ')[0] || '';

  // 3. Check if any discovered clue mentions this suspect in name, details, or lab report
  const discoveredClues = (scenario.clues || []).filter(c => 
    gameState.discoveredClueIds?.includes(c.id) || gameState.completedLabClueIds?.includes(c.id)
  );

  const clueMentionsSuspect = discoveredClues.some(c => {
    const text = `${c.name} ${c.detailedDescription} ${c.labAnalysisReport}`.toLowerCase();
    return text.includes(suspectNameLower) || (suspectFirstWord.length > 2 && text.includes(suspectFirstWord));
  });

  if (clueMentionsSuspect) return true;

  // 4. Check if any discovered archive record mentions this suspect
  const discoveredArchives = (scenario.archiveRecords || []).filter(r =>
    gameState.discoveredArchiveIds?.includes(r.id)
  );

  const archiveMentionsSuspect = discoveredArchives.some(r => {
    const text = `${r.title} ${r.content} ${r.searchKeywords.join(' ')}`.toLowerCase();
    return text.includes(suspectNameLower) || (suspectFirstWord.length > 2 && text.includes(suspectFirstWord));
  });

  if (archiveMentionsSuspect) return true;

  // 5. Check if this suspect has been asked questions or has confession triggered
  const sState = gameState.suspectStates?.[suspectId];
  if (sState && (sState.askedDialogueIds?.length > 0 || sState.isBroken)) {
    return true;
  }

  // 6. Check if another suspect's broken confession text mentions this suspect
  const anyBrokenMentions = Object.entries(gameState.suspectStates || {}).some(([otherId, st]) => {
    if (otherId === suspectId) return false;
    if (st.isBroken && st.brokenRevealedText) {
      const confText = st.brokenRevealedText.toLowerCase();
      return confText.includes(suspectNameLower) || (suspectFirstWord.length > 2 && confText.includes(suspectFirstWord));
    }
    return false;
  });

  if (anyBrokenMentions) return true;

  return false;
};

/**
 * Returns the list of all currently revealed suspects
 */
export const getRevealedSuspects = (
  scenario: CaseScenario,
  gameState: KaranlikMasaGameState
): Suspect[] => {
  if (!scenario?.suspects) return [];
  return scenario.suspects.filter(s => isSuspectRevealed(s.id, scenario, gameState));
};

/**
 * Checks if a clue's location zone has been swept/scouted by the Field Detective
 */
export const isClueSwept = (
  clueId: string,
  gameState: KaranlikMasaGameState
): boolean => {
  if (!clueId || !gameState) return false;
  if (gameState.sweptLocationClueIds?.includes(clueId)) return true;
  if (gameState.discoveredClueIds?.includes(clueId)) return true;
  if (gameState.sentToLabClueIds?.includes(clueId)) return true;
  if (gameState.completedLabClueIds?.includes(clueId)) return true;
  return false;
};

/**
 * Checks if a murder weapon has emerged from investigation evidence
 */
export const isWeaponRevealed = (
  weapon: { id: string; label: string; description?: string },
  scenario: CaseScenario,
  gameState: KaranlikMasaGameState
): boolean => {
  if (!weapon || !scenario) return false;

  // Explicitly revealed
  if (gameState?.revealedWeaponIds?.includes(weapon.id)) return true;

  // If at least 2 clues or 1 lab report have been completed, or victim autopsy examined
  const discoveredCount = (gameState.discoveredClueIds || []).length;
  const labCount = (gameState.completedLabClueIds || []).length;

  if (discoveredCount >= 2 || labCount >= 1) return true;

  // If a discovered clue or report explicitly matches the weapon name keywords
  const weaponLabelLower = weapon.label.toLowerCase();
  const weaponKeywords = weaponLabelLower.split(/[\s,&/]+/).filter(w => w.length > 2);

  const matchedInClues = (scenario.clues || []).some(c => {
    if (!gameState.discoveredClueIds?.includes(c.id)) return false;
    const text = `${c.name} ${c.detailedDescription} ${c.labAnalysisReport}`.toLowerCase();
    return weaponKeywords.some(kw => text.includes(kw));
  });

  if (matchedInClues) return true;

  // If archive records discovered mention weapon
  const matchedInArchives = (scenario.archiveRecords || []).some(r => {
    if (!gameState.discoveredArchiveIds?.includes(r.id)) return false;
    const text = `${r.title} ${r.content}`.toLowerCase();
    return weaponKeywords.some(kw => text.includes(kw));
  });

  if (matchedInArchives) return true;

  return false;
};

/**
 * Checks if a murder motive has emerged from archive or interrogation evidence
 */
export const isMotiveRevealed = (
  motive: { id: string; label: string; description?: string },
  scenario: CaseScenario,
  gameState: KaranlikMasaGameState
): boolean => {
  if (!motive || !scenario) return false;

  // Explicitly revealed
  if (gameState?.revealedMotiveIds?.includes(motive.id)) return true;

  // If at least 1 archive record has been discovered, or any suspect stress > 50%, or 2 clues found
  const archiveCount = (gameState.discoveredArchiveIds || []).length;
  const hasStressedSuspect = Object.values(gameState.suspectStates || {}).some(s => (s.stress || 0) >= 50);
  const discoveredCount = (gameState.discoveredClueIds || []).length;

  if (archiveCount >= 1 || hasStressedSuspect || discoveredCount >= 2) return true;

  return false;
};

/**
 * Returns dynamic archive search suggestions based on discovered evidence and revealed suspects,
 * avoiding giving away spoilers or hidden suspects before their time.
 */
export const getDynamicArchiveSuggestions = (
  scenario: CaseScenario,
  gameState: KaranlikMasaGameState
): string[] => {
  if (!scenario) return ['otopsi', 'olay yeri'];

  const suggestions = new Set<string>();

  // 1. Basic non-spoiler anchor keywords
  if (scenario.victim?.name) {
    suggestions.add(scenario.victim.name.toLowerCase());
  }
  suggestions.add('otopsi');
  suggestions.add('hts kayitlari');
  suggestions.add('kamera');

  // 2. Already revealed suspects' names
  const revealedSuspects = getRevealedSuspects(scenario, gameState);
  revealedSuspects.forEach(s => {
    suggestions.add(s.name.toLowerCase());
  });

  // 3. Unlocked keywords from already collected or analyzed clues
  (scenario.clues || []).forEach(clue => {
    if (gameState.discoveredClueIds?.includes(clue.id) || gameState.completedLabClueIds?.includes(clue.id)) {
      if (clue.unlocksArchiveKeywords) {
        clue.unlocksArchiveKeywords.forEach(kw => suggestions.add(kw.toLowerCase()));
      }
    }
  });

  // Limit to maximum 6 active suggestions to keep UI clean and focused
  return Array.from(suggestions).slice(0, 6);
};
