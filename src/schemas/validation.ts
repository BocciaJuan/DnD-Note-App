/**
 * Esquemas de validación Zod para "Crónicas del Éter y la Raíz"
 * Estos esquemas se adaptan automáticamente a los tipos definidos en Types.ts
 */

import { z } from 'zod';

// ============================================================================
// ENUMERACIONES
// ============================================================================

export const GlitchStateSchema = z.enum(['none', 'minor', 'moderate', 'severe', 'critical']);
export const CorruptionTypeSchema = z.enum(['icor', 'hextech', 'abyssal', 'spore', 'zestodin']);
export const FactionSchema = z.enum([
  'aether_dyne', 'corona', 'resistencia', 'guardianes',
  'branquiales', 'miconidos', 'vane_loyalists', 'alaric_loyalists', 'independent'
]);
export const FactionRelationSchema = z.enum(['allied', 'friendly', 'neutral', 'unfriendly', 'hostile', 'member']);
export const LocationTypeSchema = z.enum([
  'ciudad', 'pueblo', 'dungeon', 'wilderness', 'subterranean', 'underwater', 'facility', 'sacred'
]);
export const CampaignActSchema = z.enum(['act_1', 'act_2', 'act_3']);
export const NPCTypeSchema = z.enum(['ally', 'enemy', 'neutral', 'quest_giver', 'merchant', 'informant', 'boss']);
export const QuestStatusSchema = z.enum(['available', 'active', 'completed', 'failed', 'hidden']);
export const ItemRaritySchema = z.enum(['common', 'uncommon', 'rare', 'very_rare', 'legendary', 'artifact']);
export const ItemTypeSchema = z.enum([
  'weapon', 'armor', 'potion', 'scroll', 'wand', 'ring', 'wondrous', 'hextech', 'memory', 'component', 'key', 'quest'
]);

// ============================================================================
// ESQUEMAS DE PERSONAJE
// ============================================================================

export const AbilityScoresSchema = z.object({
  strength: z.number().min(1).max(30),
  dexterity: z.number().min(1).max(30),
  constitution: z.number().min(1).max(30),
  intelligence: z.number().min(1).max(30),
  wisdom: z.number().min(1).max(30),
  charisma: z.number().min(1).max(30),
});

export const HitPointsSchema = z.object({
  current: z.number().min(0),
  maximum: z.number().min(1),
  temporary: z.number().min(0),
});

export const MemoryFragmentSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  content: z.string(),
  trigger: z.string().optional(),
  isRecovered: z.boolean(),
  actUnlocked: CampaignActSchema.optional(),
});

export const TransformationStateSchema = z.object({
  isTransformed: z.boolean(),
  transformationType: z.string().optional(),
  transformationPhase: z.string().optional(),
  icorLevel: z.number().min(0).max(100),
  hasSuppressionCollar: z.boolean(),
  memories: z.array(MemoryFragmentSchema),
});

export const SporeInfectionSchema = z.object({
  isInfected: z.boolean(),
  sporeType: z.enum(['necrotic', 'mycelia', 'bioluminescent', 'none']),
  immunities: z.array(z.string()),
  abilities: z.array(z.string()),
  connectionToColony: z.boolean(),
});

export const FusedTechnologySchema = z.object({
  deviceName: z.string().min(1),
  deviceType: z.string(),
  fusionLevel: z.number().min(1).max(10),
  isUnstable: z.boolean(),
  critFailRange: z.array(z.number()),
  specialModes: z.array(z.string()),
  cannonNetworkConnection: z.boolean(),
});

export const HackingAbilitySchema = z.object({
  canHackLeyNetwork: z.boolean(),
  accessLevel: z.number().min(0).max(10),
  knownExploits: z.array(z.string()),
  hasAetherDyneKey: z.boolean(),
});

export const ContactInfoSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  faction: FactionSchema,
  trustLevel: z.number().min(1).max(10),
  lastContact: z.string(),
  notes: z.string(),
});

export const IdentitySchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  appearance: z.string(),
  associatedFaction: FactionSchema.optional(),
  isActive: z.boolean(),
});

export const ContactNetworkSchema = z.object({
  contacts: z.array(ContactInfoSchema),
  infiltratedFactions: z.array(FactionSchema),
  knownIdentities: z.array(IdentitySchema),
  trueIdentityRevealed: z.boolean(),
  hasRoyalClaim: z.boolean(),
});

export const NarrativeArcSchema = z.object({
  act1Goals: z.array(z.string()),
  act2Goals: z.array(z.string()),
  act3Goals: z.array(z.string()),
  currentGoals: z.array(z.string()),
  completedGoals: z.array(z.string()),
  secrets: z.array(z.string()),
  connections: z.array(z.string()),
});

// Esquema completo de Personaje para edición
export const CharacterEditSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido').max(100),
  playerName: z.string().min(1, 'El nombre del jugador es requerido'),
  description: z.string(),
  notes: z.string(),
  imageUrl: z.string().url().optional().or(z.literal('')),
  tags: z.array(z.string()),
  isSecret: z.boolean(),

  // D&D Stats
  race: z.string().min(1, 'La raza es requerida'),
  class: z.string().min(1, 'La clase es requerida'),
  subclass: z.string().optional(),
  level: z.number().min(1).max(20),
  experience: z.number().min(0),
  background: z.string(),
  alignment: z.string(),

  abilityScores: AbilityScoresSchema,
  hitPoints: HitPointsSchema,
  armorClass: z.number().min(0).max(30),
  proficiencyBonus: z.number().min(2).max(6),

  // Campaign
  currentAct: CampaignActSchema,
  evolutionPath: z.string().optional(),
  philosophyChoice: z.string().optional(),

  // Lore
  glitchState: GlitchStateSchema,
  corruptionTypes: z.array(CorruptionTypeSchema),
  transformationState: TransformationStateSchema.optional(),
  sporeInfection: SporeInfectionSchema.optional(),
  fusedTechnology: FusedTechnologySchema.optional(),
  hackingAbility: HackingAbilitySchema.optional(),
  contactNetwork: ContactNetworkSchema.optional(),

  // Relations
  factionRelations: z.record(FactionSchema, FactionRelationSchema).optional(),
  specialItems: z.array(z.string()),
  unlockedAbilities: z.array(z.string()),
  narrativeArc: NarrativeArcSchema,
});

export type CharacterEditData = z.infer<typeof CharacterEditSchema>;

// ============================================================================
// ESQUEMAS DE NPC
// ============================================================================

export const KeyDialogueSchema = z.object({
  situation: z.string(),
  dialogue: z.string(),
});

export const HextechModificationsSchema = z.object({
  hasServoArmor: z.boolean(),
  cyberneticParts: z.array(z.string()),
  dependencyLevel: z.number().min(0).max(100),
});

export const ZestodinInfectionSchema = z.object({
  isInfected: z.boolean(),
  isPainReceptacle: z.boolean(),
});

export const NPCEditSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido').max(100),
  title: z.string().optional(),
  description: z.string(),
  notes: z.string(),
  imageUrl: z.string().url().optional().or(z.literal('')),
  tags: z.array(z.string()),
  isSecret: z.boolean(),

  race: z.string().min(1, 'La raza es requerida'),
  occupation: z.string().min(1, 'La ocupación es requerida'),
  npcType: NPCTypeSchema,
  faction: FactionSchema,

  currentLocationId: z.string().optional(),
  homeLocationId: z.string().optional(),

  challengeRating: z.number().min(0).max(30).optional(),
  hitPoints: z.number().min(1).optional(),
  armorClass: z.number().min(0).max(30).optional(),

  glitchState: GlitchStateSchema,
  corruptionTypes: z.array(CorruptionTypeSchema),
  isGlitchResistant: z.boolean(),

  hextechModifications: HextechModificationsSchema.optional(),
  zestodinInfection: ZestodinInfectionSchema.optional(),

  personality: z.array(z.string()),
  motivations: z.array(z.string()),
  fears: z.array(z.string()),
  secrets: z.array(z.string()),

  allies: z.array(z.string()),
  enemies: z.array(z.string()),
  questsGiven: z.array(z.string()),
  questsInvolved: z.array(z.string()),

  keyDialogues: z.array(KeyDialogueSchema),
});

export type NPCEditData = z.infer<typeof NPCEditSchema>;

// ============================================================================
// ESQUEMAS DE LOCACIÓN
// ============================================================================

export const ZoneEffectSchema = z.object({
  name: z.string().min(1),
  description: z.string(),
  mechanicalEffect: z.string(),
  isActive: z.boolean(),
});

export const PointOfInterestSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  description: z.string(),
  isDiscovered: z.boolean(),
  relatedQuestIds: z.array(z.string()),
  relatedNPCIds: z.array(z.string()),
});

export const RecommendedLevelSchema = z.object({
  min: z.number().min(1).max(20),
  max: z.number().min(1).max(20),
});

export const NucleosHexPresenceSchema = z.object({
  hasNucleos: z.boolean(),
  extractionActive: z.boolean(),
  corruptionLevel: z.number().min(0).max(100),
});

export const LeyLineConnectionSchema = z.object({
  isConnected: z.boolean(),
  signalStrength: z.number().min(0).max(100),
  canBeHacked: z.boolean(),
});

export const PressureZoneSchema = z.object({
  requiresSuit: z.boolean(),
  pressureLevel: z.number().min(0),
  damagePerMinute: z.number().min(0),
});

export const SporeZoneSchema = z.object({
  sporeTypes: z.array(z.string()),
  toxicityLevel: z.number().min(0).max(100),
  mycelialNetworkPresent: z.boolean(),
});

export const HiddenAreaSchema = z.object({
  name: z.string().min(1),
  discoveryMethod: z.string(),
  isDiscovered: z.boolean(),
});

export const LocationEditSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido').max(100),
  description: z.string(),
  notes: z.string(),
  imageUrl: z.string().url().optional().or(z.literal('')),
  tags: z.array(z.string()),
  isSecret: z.boolean(),

  locationType: LocationTypeSchema,
  parentLocationId: z.string().optional(),
  childLocationIds: z.array(z.string()),

  recommendedLevel: RecommendedLevelSchema,
  associatedAct: CampaignActSchema,

  climate: z.string(),
  terrain: z.string(),
  population: z.number().min(0).optional(),

  glitchIntensity: GlitchStateSchema,
  isGlitchZone: z.boolean(),
  glitchEffects: z.array(ZoneEffectSchema).optional(),

  nucleosHexPresence: NucleosHexPresenceSchema,
  leyLineConnection: LeyLineConnectionSchema,
  pressureZone: PressureZoneSchema.optional(),
  sporeZone: SporeZoneSchema.optional(),

  controllingFaction: FactionSchema.optional(),
  presentFactions: z.array(FactionSchema),

  pointsOfInterest: z.array(PointOfInterestSchema),
  residentNPCIds: z.array(z.string()),
  visitingNPCIds: z.array(z.string()),
  availableQuestIds: z.array(z.string()),

  hazards: z.array(ZoneEffectSchema),
  enemyTypes: z.array(z.string()),
  hiddenAreas: z.array(HiddenAreaSchema),
});

export type LocationEditData = z.infer<typeof LocationEditSchema>;

// ============================================================================
// ESQUEMA DE ESTADO DE CAMPAÑA
// ============================================================================

export const CampaignStateEditSchema = z.object({
  currentAct: CampaignActSchema,
  currentPhase: z.string(),
  sessionCount: z.number().min(0),
  globalGlitchLevel: z.number().min(0).max(100),
  abyssalThreatLevel: z.number().min(0).max(100),
  openRifts: z.number().min(0),
  chosenRoute: z.enum(['neothalassa', 'mycelia']).optional(),
});

export type CampaignStateEditData = z.infer<typeof CampaignStateEditSchema>;
