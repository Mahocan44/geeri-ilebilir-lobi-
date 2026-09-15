import { CaseScenario } from '../types/karanlikMasaTypes';
import { CASE_1_PERA_ANTIKACISI } from './cases/case1_peraAntikacisi';
import { CASE_2_BOGAZICI_YALISI } from './cases/case2_bogaziciYalisi';
import { CASE_3_KAPALICARSI_SOYGUNU } from './cases/case3_kapalicarsiSoygunu';
import { CASE_4_MODA_ISKELESI } from './cases/case4_modaIskelesi';
import { CASE_5_LEVENT_PLAZA } from './cases/case5_leventPlaza';
import {
  CASE_6_GALATA_KULESI,
  CASE_7_BELGRAD_ORMANI,
  CASE_8_KADIKOY_BOGA,
  CASE_9_BALAT_FIRINI,
  CASE_10_HAYDARPASA_GARI
} from './cases/cases_06_to_10';
import {
  CASE_11_NISANTASI_MODA,
  CASE_12_RUMELI_HISARI,
  CASE_13_SISLI_REZIDANS,
  CASE_14_YEREBATAN_SARNICI,
  CASE_15_BEYOGLU_SINEMA
} from './cases/cases_11_to_15';
import {
  CASE_16_KARAKOY_LIMAN,
  CASE_17_BEBEK_YAT_KULUBU,
  CASE_18_CAMLICA_KULESI,
  CASE_19_EMINONU_BALIKCILARI,
  CASE_20_ORTAKOY_KUMPIRCILER
} from './cases/cases_16_to_20';
import {
  CASE_21_MASLAK_OTOMOTIV,
  CASE_22_FENER_PATRIKHANE,
  CASE_23_POLONEZKOY_OTEL,
  CASE_24_KIZ_KULESI,
  CASE_25_CIHANGIR_SANAT
} from './cases/cases_21_to_25';

/**
 * Global Cases Registry (1 to 25 Active Scenarios)
 */
export const ALL_CASE_SCENARIOS: CaseScenario[] = [
  CASE_1_PERA_ANTIKACISI,
  CASE_2_BOGAZICI_YALISI,
  CASE_3_KAPALICARSI_SOYGUNU,
  CASE_4_MODA_ISKELESI,
  CASE_5_LEVENT_PLAZA,
  CASE_6_GALATA_KULESI,
  CASE_7_BELGRAD_ORMANI,
  CASE_8_KADIKOY_BOGA,
  CASE_9_BALAT_FIRINI,
  CASE_10_HAYDARPASA_GARI,
  CASE_11_NISANTASI_MODA,
  CASE_12_RUMELI_HISARI,
  CASE_13_SISLI_REZIDANS,
  CASE_14_YEREBATAN_SARNICI,
  CASE_15_BEYOGLU_SINEMA,
  CASE_16_KARAKOY_LIMAN,
  CASE_17_BEBEK_YAT_KULUBU,
  CASE_18_CAMLICA_KULESI,
  CASE_19_EMINONU_BALIKCILARI,
  CASE_20_ORTAKOY_KUMPIRCILER,
  CASE_21_MASLAK_OTOMOTIV,
  CASE_22_FENER_PATRIKHANE,
  CASE_23_POLONEZKOY_OTEL,
  CASE_24_KIZ_KULESI,
  CASE_25_CIHANGIR_SANAT
];

/**
 * Get a case scenario by ID or caseNumber, defaulting to Case 1
 */
export function getCaseScenarioById(caseIdOrNumber?: string | number): CaseScenario {
  if (!caseIdOrNumber) return CASE_1_PERA_ANTIKACISI;
  
  if (typeof caseIdOrNumber === 'number') {
    const byNum = ALL_CASE_SCENARIOS.find(c => c.caseNumber === caseIdOrNumber);
    return byNum || CASE_1_PERA_ANTIKACISI;
  }

  // Exact ID match
  const foundExact = ALL_CASE_SCENARIOS.find(c => c.id === caseIdOrNumber);
  if (foundExact) return foundExact;

  // Partial match or number extraction
  const caseNumMatch = caseIdOrNumber.match(/vaka_(\d+)/i) || caseIdOrNumber.match(/case_?(\d+)/i);
  if (caseNumMatch) {
    const num = parseInt(caseNumMatch[1], 10);
    const byNum = ALL_CASE_SCENARIOS.find(c => c.caseNumber === num);
    if (byNum) return byNum;
  }

  return CASE_1_PERA_ANTIKACISI;
}

/**
 * Helper to apply a dynamic variation to a case scenario
 */
export function applyCaseVariation(scenario: CaseScenario, variantId?: string): CaseScenario {
  if (!scenario.variations || scenario.variations.length === 0) {
    return scenario;
  }

  const selectedVariant = variantId 
    ? scenario.variations.find(v => v.variantId === variantId) || scenario.variations[0]
    : scenario.variations[0];

  // Deep clone scenario to avoid state mutation
  const customizedScenario: CaseScenario = JSON.parse(JSON.stringify(scenario));
  customizedScenario.activeVariantId = selectedVariant.variantId;
  customizedScenario.correctCulpritId = selectedVariant.culpritId;
  customizedScenario.correctWeaponId = selectedVariant.weaponId;
  customizedScenario.correctMotiveId = selectedVariant.motiveId;
  customizedScenario.conclusionSuccess = selectedVariant.conclusionSuccess || customizedScenario.conclusionSuccess;
  customizedScenario.conclusionPartial = selectedVariant.conclusionPartial || customizedScenario.conclusionPartial;
  customizedScenario.conclusionFailure = selectedVariant.conclusionFailure || customizedScenario.conclusionFailure;

  // Apply suspect overrides
  if (selectedVariant.overrideSuspectConfessions) {
    customizedScenario.suspects = customizedScenario.suspects.map(s => {
      const override = selectedVariant.overrideSuspectConfessions?.[s.id];
      if (override) {
        return {
          ...s,
          confessionText: override.confessionText || s.confessionText,
          breakingPoint: override.breakingPoint !== undefined ? override.breakingPoint : s.breakingPoint
        };
      }
      return s;
    });
  }

  // Apply clue overrides
  if (selectedVariant.overrideClueDetails) {
    customizedScenario.clues = customizedScenario.clues.map(c => {
      const override = selectedVariant.overrideClueDetails?.[c.id];
      if (override) {
        return {
          ...c,
          detailedDescription: override.detailedDescription || c.detailedDescription,
          labAnalysisReport: override.labAnalysisReport || c.labAnalysisReport
        };
      }
      return c;
    });
  }

  return customizedScenario;
}
