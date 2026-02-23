/**
 * Tipos para el Portal de Combate
 * "Crónicas del Éter y la Raíz" — Combat Tracker System
 */

import type { GlitchState, Faction, NPCType } from './types';

// ============================================================================
// D&D 5e CONDITIONS
// ============================================================================

export type Condition =
  | 'blinded'       // Cegado
  | 'charmed'       // Hechizado
  | 'deafened'      // Ensordecido
  | 'frightened'    // Asustado
  | 'grappled'      // Agarrado
  | 'incapacitated' // Incapacitado
  | 'invisible'     // Invisible
  | 'paralyzed'     // Paralizado
  | 'petrified'     // Petrificado
  | 'poisoned'      // Envenenado
  | 'prone'         // Derribado
  | 'restrained'    // Inmovilizado
  | 'stunned'       // Aturdido
  | 'unconscious'   // Inconsciente
  // Othloria-specific
  | 'glitched'      // Afectado por Glitch
  | 'icor_surge'    // Oleada de Icor
  | 'hextech_overload'; // Sobrecarga Hextech

export interface ConditionInfo {
  id: Condition;
  label: string;
  icon: string;
  color: string;
  description: string;
}

export const CONDITIONS: ConditionInfo[] = [
  { id: 'blinded', label: 'Cegado', icon: '🙈', color: 'bg-slate-600', description: 'No puede ver. Falla chequeos de vista. Ataques con desventaja.' },
  { id: 'charmed', label: 'Hechizado', icon: '💖', color: 'bg-pink-700', description: 'No puede atacar al encantador. El encantador tiene ventaja social.' },
  { id: 'deafened', label: 'Ensordecido', icon: '🔇', color: 'bg-slate-600', description: 'No puede oír. Falla chequeos de oído.' },
  { id: 'frightened', label: 'Asustado', icon: '😨', color: 'bg-purple-700', description: 'Desventaja mientras ve la fuente del miedo. No puede acercarse.' },
  { id: 'grappled', label: 'Agarrado', icon: '🤜', color: 'bg-amber-700', description: 'Velocidad 0. Termina si el agarrador queda incapacitado.' },
  { id: 'incapacitated', label: 'Incapacitado', icon: '💫', color: 'bg-yellow-700', description: 'No puede tomar acciones ni reacciones.' },
  { id: 'invisible', label: 'Invisible', icon: '👻', color: 'bg-cyan-700', description: 'Imposible de ver sin magia. Ventaja en ataques. Ataques contra con desventaja.' },
  { id: 'paralyzed', label: 'Paralizado', icon: '⚡', color: 'bg-yellow-600', description: 'Incapacitado. No puede moverse ni hablar. Falla salvaciones FUE/DES.' },
  { id: 'petrified', label: 'Petrificado', icon: '🗿', color: 'bg-stone-600', description: 'Peso x10. No envejece. Resistencia a todo daño.' },
  { id: 'poisoned', label: 'Envenenado', icon: '🤢', color: 'bg-green-700', description: 'Desventaja en ataques y chequeos de habilidad.' },
  { id: 'prone', label: 'Derribado', icon: '🔻', color: 'bg-orange-700', description: 'Solo puede arrastrarse. Desventaja en ataques. Cuerpo a cuerpo tiene ventaja.' },
  { id: 'restrained', label: 'Inmovilizado', icon: '⛓️', color: 'bg-gray-600', description: 'Velocidad 0. Ataques con desventaja. Salvaciones DES con desventaja.' },
  { id: 'stunned', label: 'Aturdido', icon: '😵', color: 'bg-yellow-500', description: 'Incapacitado. No puede moverse. Falla salvaciones FUE/DES.' },
  { id: 'unconscious', label: 'Inconsciente', icon: '💤', color: 'bg-indigo-700', description: 'Incapacitado. Cae derribado. Suelta lo que tenga. Crítico automático en cuerpo a cuerpo.' },
  // Othloria-specific
  { id: 'glitched', label: 'Glitcheado', icon: '📡', color: 'bg-glitch-cyan/60', description: 'Distorsión aetérica. Acciones aleatorias posibles. -2 a todas las salvaciones.' },
  { id: 'icor_surge', label: 'Oleada de Icor', icon: '🩸', color: 'bg-raiz-700', description: 'Icor inestable. +1d6 daño necrótico pero 1d4 daño a sí mismo por turno.' },
  { id: 'hextech_overload', label: 'Sobrecarga Hex', icon: '⚙️', color: 'bg-hextech-gold/60', description: 'Sistemas Hextech sobrecargados. CA -2 pero +1d4 daño eléctrico.' },
];

// ============================================================================
// COMBATANT
// ============================================================================

export type CombatantSource = 'character' | 'npc' | 'custom';

export interface Combatant {
  /** Unique combat ID (not the DB id) */
  combatId: string;
  /** Original DB entity ID (if from DB) */
  sourceId?: string;
  /** Where this combatant came from */
  source: CombatantSource;

  // Display
  name: string;
  isPC: boolean;
  faction?: Faction;
  npcType?: NPCType;

  // Combat Stats
  initiative: number;
  initiativeRoll: number;   // The raw d20 result
  initiativeMod: number;    // DEX modifier used
  currentHP: number;
  maxHP: number;
  tempHP: number;
  armorClass: number;
  conditions: Condition[];

  // Lore integration
  glitchState: GlitchState;
  isGlitchResistant: boolean;

  // State
  isActive: boolean;         // Is it this combatant's turn?
  hasActed: boolean;         // Has taken their turn this round?
  deathSaves?: {
    successes: number;       // 0-3
    failures: number;        // 0-3
  };
  concentrating?: string;    // Spell name if concentrating
  notes: string;
}

// ============================================================================
// BATTLE LOG
// ============================================================================

export type LogEntryType =
  | 'damage'
  | 'heal'
  | 'condition_add'
  | 'condition_remove'
  | 'turn_start'
  | 'round_start'
  | 'death_save'
  | 'initiative'
  | 'ko'
  | 'revive'
  | 'system'
  | 'glitch_event';

export interface BattleLogEntry {
  id: string;
  timestamp: number;
  type: LogEntryType;
  message: string;
  details?: string;
}

// ============================================================================
// COMBAT STATE
// ============================================================================

export interface CombatState {
  combatants: Combatant[];
  round: number;
  currentTurnIndex: number;
  isActive: boolean;
  battleLog: BattleLogEntry[];
}
