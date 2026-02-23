/**
 * Tipos y modelos de datos para "Crónicas del Éter y la Raíz"
 *
 * Este archivo define la estructura de datos para la campaña de D&D,
 * incluyendo campos específicos del lore como Núcleos Hex, estados de Glitch,
 * tecnología Hextech, y las relaciones entre entidades.
 */

// ============================================================================
// ENUMERACIONES Y TIPOS BASE
// ============================================================================

/** Estados de Glitch - Anomalías temporales causadas por la Disonancia Aetérica */
export type GlitchState =
  | 'none'           // Sin efecto de glitch
  | 'minor'          // Parpadeo visual, lag temporal menor
  | 'moderate'       // Distorsión de realidad, pérdida de memoria temporal
  | 'severe'         // Bucle temporal, daño a Inteligencia
  | 'critical';      // Rasgadura en la realidad, efectos permanentes

/** Tipos de corrupción relacionados con Icor y Hextech */
export type CorruptionType =
  | 'icor'           // Exposición a Icor refinado
  | 'hextech'        // Modificación por tecnología Hextech
  | 'abyssal'        // Corrupción del Abismo
  | 'spore'          // Infección por esporas necróticas
  | 'zestodin';      // Parásito Zestodin

/** Facciones principales del mundo de Othloria */
export type Faction =
  | 'aether_dyne'         // Aether-Dyne Industries
  | 'corona'              // La Corona de Aethelgard
  | 'resistencia'         // La Resistencia
  | 'guardianes'          // Guardianes de la Naturaleza
  | 'branquiales'         // Los Branquiales de Neothalassa
  | 'miconidos'           // Los Micónidos de la Colonia Mycelia
  | 'vane_loyalists'      // Leales a Lord Vane
  | 'alaric_loyalists'    // Leales a Rey Alaric
  | 'independent';        // Independiente / Sin facción

/** Relación de una entidad con una facción */
export type FactionRelation =
  | 'allied'
  | 'friendly'
  | 'neutral'
  | 'unfriendly'
  | 'hostile'
  | 'member';

/** Tipos de locación en Othloria */
export type LocationType =
  | 'ciudad'          // Ciudad mayor (Aethelgard, Neothalassa)
  | 'pueblo'          // Pueblo o asentamiento (Hollowsrest)
  | 'dungeon'         // Mazmorras o ruinas
  | 'wilderness'      // Tierras salvajes
  | 'subterranean'    // Subterráneo (Colonia Mycelia)
  | 'underwater'      // Submarino (partes de Neothalassa)
  | 'facility'        // Instalación de Aether-Dyne
  | 'sacred';         // Lugar sagrado (Capilla Druídica)

/** Estados de quest */
export type QuestStatus =
  | 'available'       // Disponible para tomar
  | 'active'          // En progreso
  | 'completed'       // Completada con éxito
  | 'failed'          // Fallida
  | 'hidden';         // Oculta (no revelada aún)

/** Actos de la campaña */
export type CampaignAct = 'act_1' | 'act_2' | 'act_3';

/** Nivel de rareza de items */
export type ItemRarity =
  | 'common'
  | 'uncommon'
  | 'rare'
  | 'very_rare'
  | 'legendary'
  | 'artifact';

// ============================================================================
// INTERFACES PRINCIPALES
// ============================================================================

/** Entidad base - campos comunes para todas las entidades */
export interface BaseEntity {
  id: string;                    // UUID único
  name: string;                  // Nombre de la entidad
  description: string;           // Descripción general
  notes: string;                 // Notas del DM (formato Markdown)
  imageUrl?: string;             // URL o ruta de imagen
  imageBase64?: string;          // Imagen almacenada como Base64
  tags: string[];                // Etiquetas para búsqueda y filtrado
  createdAt: string;             // Fecha de creación (ISO string)
  updatedAt: string;             // Fecha de última actualización
  isSecret: boolean;             // Si es información oculta para jugadores
}

// ============================================================================
// PERSONAJES JUGABLES (PCs)
// ============================================================================

/** Estadísticas base de D&D 5e */
export interface AbilityScores {
  strength: number;       // Fuerza
  dexterity: number;      // Destreza
  constitution: number;   // Constitución
  intelligence: number;   // Inteligencia
  wisdom: number;         // Sabiduría
  charisma: number;       // Carisma
}

/** Estado de transformación (específico para personajes como Kaelen) */
export interface TransformationState {
  isTransformed: boolean;           // Si está en estado transformado
  transformationType?: string;      // Tipo de transformación (ej: "golem_hex")
  transformationPhase?: string;     // Fase actual (ej: "curado", "bestia")
  icorLevel: number;                // Nivel de Icor en el cuerpo (0-100)
  hasSuppressionCollar: boolean;    // Si tiene collar de supresión
  memories: MemoryFragment[];       // Fragmentos de memoria recuperados
}

/** Fragmento de memoria (para personajes con memoria fragmentada) */
export interface MemoryFragment {
  id: string;
  title: string;
  content: string;
  trigger?: string;           // Qué desencadena el recuerdo
  isRecovered: boolean;       // Si ya se ha recuperado
  actUnlocked?: CampaignAct;  // En qué acto se puede desbloquear
}

/** Infección por esporas (específico para personajes como Lyra) */
export interface SporeInfection {
  isInfected: boolean;
  sporeType: 'necrotic' | 'mycelia' | 'bioluminescent' | 'none';
  immunities: string[];        // Inmunidades ganadas
  abilities: string[];         // Habilidades ganadas por la infección
  connectionToColony: boolean; // Conexión con la Colonia Mycelia
}

/** Tecnología fusionada (específico para personajes como Zephyr) */
export interface FusedTechnology {
  deviceName: string;               // Nombre del dispositivo (ej: "Cañón Arcano")
  deviceType: string;               // Tipo (arma, armadura, implante)
  fusionLevel: number;              // Nivel de fusión (1-10)
  isUnstable: boolean;              // Si es inestable
  critFailRange: number[];          // Rango de fallo crítico (ej: [1,2,3])
  specialModes: string[];           // Modos especiales desbloqueados
  cannonNetworkConnection: boolean; // Conexión a la red de cañones
}

/** Habilidad de hackeo (específico para personajes como Tinker) */
export interface HackingAbility {
  canHackLeyNetwork: boolean;      // Puede hackear la Red Ley
  accessLevel: number;             // Nivel de acceso (1-10)
  knownExploits: string[];         // Exploits conocidos
  hasAetherDyneKey: boolean;       // Tiene llave maestra de Aether-Dyne
}

/** Red de contactos (específico para personajes como Vesper) */
export interface ContactNetwork {
  contacts: ContactInfo[];
  infiltratedFactions: Faction[];
  knownIdentities: Identity[];
  trueIdentityRevealed: boolean;
  hasRoyalClaim: boolean;          // Tiene derecho al trono
}

export interface ContactInfo {
  id: string;
  name: string;
  faction: Faction;
  trustLevel: number;              // 1-10
  lastContact: string;
  notes: string;
}

export interface Identity {
  id: string;
  name: string;
  appearance: string;
  associatedFaction?: Faction;
  isActive: boolean;
}

/** Personaje Jugable (PC) */
export interface Character extends BaseEntity {
  entityType: 'character';

  // Información básica
  playerName: string;              // Nombre del jugador real
  race: string;                    // Raza (Goliat, Elfo, Tiefling, etc.)
  class: string;                   // Clase (Bárbaro, Druida, Hechicero, etc.)
  subclass?: string;               // Subclase
  level: number;                   // Nivel actual
  experience: number;              // Puntos de experiencia
  background: string;              // Trasfondo
  alignment: string;               // Alineamiento

  // Estadísticas
  abilityScores: AbilityScores;
  hitPoints: {
    current: number;
    maximum: number;
    temporary: number;
  };
  armorClass: number;
  proficiencyBonus: number;

  // Estado de campaña
  currentAct: CampaignAct;
  evolutionPath?: string;          // Camino de evolución elegido
  philosophyChoice?: string;       // Elección filosófica (Pacificador/Protector, etc.)

  // Campos específicos del lore de "Crónicas del Éter y la Raíz"
  glitchState: GlitchState;
  corruptionTypes: CorruptionType[];
  transformationState?: TransformationState;
  sporeInfection?: SporeInfection;
  fusedTechnology?: FusedTechnology;
  hackingAbility?: HackingAbility;
  contactNetwork?: ContactNetwork;

  // Relaciones
  factionRelations: Map<Faction, FactionRelation> | Record<Faction, FactionRelation>;

  // Inventario y equipo especial
  specialItems: string[];          // IDs de items especiales
  unlockedAbilities: string[];     // Habilidades desbloqueadas

  // Arco narrativo
  narrativeArc: {
    act1Goals: string[];
    act2Goals: string[];
    act3Goals: string[];
    currentGoals: string[];
    completedGoals: string[];
    secrets: string[];             // Secretos del personaje
    connections: string[];         // Conexiones narrativas (IDs de NPCs)
  };
}

// ============================================================================
// NPCs
// ============================================================================

/** Tipo de NPC */
export type NPCType =
  | 'ally'
  | 'enemy'
  | 'neutral'
  | 'quest_giver'
  | 'merchant'
  | 'informant'
  | 'boss';

/** NPC */
export interface NPC extends BaseEntity {
  entityType: 'npc';

  // Información básica
  title?: string;                  // Título (ej: "Comandante", "Maestra")
  race: string;
  occupation: string;              // Ocupación o rol
  npcType: NPCType;
  faction: Faction;

  // Campaña
  associatedAct?: CampaignAct;     // Acto en que aparece/es relevante

  // Ubicación
  currentLocationId?: string;      // ID de la locación actual
  homeLocationId?: string;         // ID de la locación de origen

  // Estadísticas (simplificadas para NPCs)
  challengeRating?: number;        // CR para combate
  hitPoints?: number;
  armorClass?: number;

  // Campos específicos del lore
  glitchState: GlitchState;
  corruptionTypes: CorruptionType[];
  isGlitchResistant: boolean;      // Si es resistente al Glitch (como los Resistentes)

  // Modificaciones Hextech (para NPCs como Rictus o Vane)
  hextechModifications?: {
    hasServoArmor: boolean;
    cyberneticParts: string[];
    dependencyLevel: number;       // Nivel de dependencia a Hextech
  };

  // Para micónidos
  zestodinInfection?: {
    isInfected: boolean;
    isPainReceptacle: boolean;     // Si es el Receptáculo de Dolor
  };

  // Personalidad y motivaciones
  personality: string[];           // Rasgos de personalidad
  motivations: string[];           // Motivaciones principales
  fears: string[];                 // Miedos
  secrets: string[];               // Secretos del NPC

  // Relaciones
  allies: string[];                // IDs de NPCs aliados
  enemies: string[];               // IDs de NPCs enemigos

  // Quests relacionadas
  questsGiven: string[];           // IDs de quests que da
  questsInvolved: string[];        // IDs de quests donde aparece

  // Diálogos importantes
  keyDialogues: {
    situation: string;
    dialogue: string;
  }[];
}

// ============================================================================
// LOCACIONES
// ============================================================================

/** Efecto de zona específico de la locación */
export interface ZoneEffect {
  name: string;
  description: string;
  mechanicalEffect: string;        // Efecto mecánico en D&D
  isActive: boolean;
}

/** Punto de interés dentro de una locación */
export interface PointOfInterest {
  id: string;
  name: string;
  description: string;
  isDiscovered: boolean;
  relatedQuestIds: string[];
  relatedNPCIds: string[];
}

/** Locación */
export interface Location extends BaseEntity {
  entityType: 'location';

  // Información básica
  locationType: LocationType;
  parentLocationId?: string;       // ID de la locación padre (para sub-locaciones)
  childLocationIds: string[];      // IDs de sub-locaciones

  // Campaña
  recommendedLevel: {
    min: number;
    max: number;
  };
  associatedAct: CampaignAct;

  // Características físicas
  climate: string;                 // Clima
  terrain: string;                 // Tipo de terreno
  population?: number;             // Población (si aplica)

  // Campos específicos del lore
  glitchIntensity: GlitchState;    // Intensidad del Glitch en la zona
  isGlitchZone: boolean;           // Si es una zona de Glitch activo
  glitchEffects?: ZoneEffect[];    // Efectos específicos del Glitch

  // Recursos Hextech
  nucleosHexPresence: {
    hasNucleos: boolean;
    extractionActive: boolean;     // Si hay extracción activa de Aether-Dyne
    corruptionLevel: number;       // Nivel de corrupción (0-100)
  };

  // Red Ley
  leyLineConnection: {
    isConnected: boolean;
    signalStrength: number;        // 0-100
    canBeHacked: boolean;
  };

  // Para Neothalassa (zonas de presión)
  pressureZone?: {
    requiresSuit: boolean;
    pressureLevel: number;
    damagePerMinute: number;
  };

  // Para Colonia Mycelia (esporas)
  sporeZone?: {
    sporeTypes: string[];
    toxicityLevel: number;
    mycelialNetworkPresent: boolean;
  };

  // Facciones presentes
  controllingFaction?: Faction;
  presentFactions: Faction[];

  // Contenido
  pointsOfInterest: PointOfInterest[];
  residentNPCIds: string[];        // NPCs que viven aquí
  visitingNPCIds: string[];        // NPCs que visitan
  availableQuestIds: string[];     // Quests disponibles aquí

  // Peligros
  hazards: ZoneEffect[];           // Peligros de la zona
  enemyTypes: string[];            // Tipos de enemigos comunes

  // Secretos
  hiddenAreas: {
    name: string;
    discoveryMethod: string;
    isDiscovered: boolean;
  }[];
}

// ============================================================================
// QUESTS
// ============================================================================

/** Objetivo de quest */
export interface QuestObjective {
  id: string;
  description: string;
  isCompleted: boolean;
  isOptional: boolean;
  requiredForCompletion: boolean;
}

/** Recompensa de quest */
export interface QuestReward {
  type: 'experience' | 'gold' | 'item' | 'reputation' | 'ability' | 'story';
  description: string;
  amount?: number;
  itemId?: string;
  factionAffected?: Faction;
}

/** Consecuencia de quest */
export interface QuestConsequence {
  condition: 'success' | 'failure' | 'choice';
  choiceDescription?: string;
  consequence: string;
  affectedEntities: string[];      // IDs de entidades afectadas
  worldImpact: string;             // Impacto en el mundo
}

/** Quest */
export interface Quest extends BaseEntity {
  entityType: 'quest';

  // Información básica
  questType: 'main' | 'secondary' | 'optional' | 'personal';
  status: QuestStatus;
  questGiverId?: string;           // ID del NPC que da la quest

  // Campaña
  associatedAct: CampaignAct;
  recommendedLevel: {
    min: number;
    max: number;
  };

  // Ubicaciones
  startLocationId: string;         // Donde comienza la quest
  involvedLocationIds: string[];   // Locaciones involucradas

  // Objetivos
  objectives: QuestObjective[];

  // Entidades involucradas
  involvedNPCIds: string[];        // NPCs involucrados
  involvedCharacterIds?: string[]; // Si es quest personal de un PC específico

  // Campos específicos del lore
  involvesGlitch: boolean;         // Si involucra efectos de Glitch
  involvesHextech: boolean;        // Si involucra tecnología Hextech
  involvesAbyssal: boolean;        // Si involucra el Abismo
  involvesMycelia: boolean;        // Si involucra la Colonia Mycelia

  // Decisiones morales (central en la campaña)
  moralChoices?: {
    description: string;
    options: {
      optionId: string;
      description: string;
      alignment: string;           // Tendencia de alineamiento
      consequences: QuestConsequence[];
    }[];
    chosenOption?: string;
  }[];

  // Recompensas y consecuencias
  rewards: QuestReward[];
  consequences: QuestConsequence[];

  // Prerequisitos
  prerequisites: {
    requiredQuestIds: string[];    // Quests que deben estar completadas
    requiredLevel?: number;
    requiredFactionRelation?: {
      faction: Faction;
      minRelation: FactionRelation;
    };
  };

  // Quests desbloqueadas al completar
  unlocksQuestIds: string[];

  // Timeline
  timelinePosition?: {
    phase: string;                 // Fase dentro del acto
    orderInPhase: number;
  };
}

// ============================================================================
// ITEMS
// ============================================================================

/** Tipo de item */
export type ItemType =
  | 'weapon'
  | 'armor'
  | 'potion'
  | 'scroll'
  | 'wand'
  | 'ring'
  | 'wondrous'
  | 'hextech'                      // Item Hextech
  | 'memory'                       // Fragmento de memoria
  | 'component'                    // Componente para rituales/crafting
  | 'key'                          // Llaves de acceso
  | 'quest';                       // Item de quest

/** Item */
export interface Item extends BaseEntity {
  entityType: 'item';

  // Información básica
  itemType: ItemType;
  rarity: ItemRarity;
  requiresAttunement: boolean;

  // Estadísticas
  damage?: string;                 // Para armas (ej: "1d8+2")
  armorClassBonus?: number;        // Para armaduras
  properties: string[];            // Propiedades especiales

  // Campos específicos del lore
  isHextech: boolean;              // Si es tecnología Hextech
  icorContent?: number;            // Contenido de Icor (0-100)
  glitchRisk?: GlitchState;        // Riesgo de causar Glitch

  // Para items de personajes específicos
  characterSpecific?: {
    characterId: string;
    unlockRequirements: string[];
    evolutionStages: {
      stage: number;
      name: string;
      requirements: string[];
      bonuses: string[];
    }[];
    currentStage: number;
  };

  // Ubicación actual
  ownerId?: string;                // ID del personaje o NPC que lo tiene
  locationId?: string;             // ID de la locación donde está

  // Lore
  origin: string;                  // Origen del item
  history: string;                 // Historia del item
  relatedQuestIds: string[];       // Quests relacionadas
}

// ============================================================================
// TIPOS DE RELACIÓN PARA TABLAS DE UNIÓN
// ============================================================================

/** Relación entre entidades (para tablas de unión) */
export interface EntityRelation {
  id: string;
  sourceEntityId: string;
  sourceEntityType: 'character' | 'npc' | 'location' | 'quest' | 'item';
  targetEntityId: string;
  targetEntityType: 'character' | 'npc' | 'location' | 'quest' | 'item';
  relationType: string;            // Tipo de relación (ej: "ally", "located_at", "requires")
  notes?: string;
  createdAt: string;
}

// ============================================================================
// ESTADO DE LA CAMPAÑA
// ============================================================================

/** Estado global de la campaña */
export interface CampaignState {
  id: string;
  name: string;
  description: string;
  currentAct: CampaignAct;
  currentPhase: string;
  sessionCount: number;
  lastSessionDate: string;

  // Decisiones importantes tomadas
  majorDecisions: {
    decisionId: string;
    description: string;
    chosenOption: string;
    consequences: string[];
    sessionNumber: number;
  }[];

  // Estado de las rutas
  chosenRoute?: 'neothalassa' | 'mycelia';  // Ruta elegida en Acto II

  // Estado de facciones global
  factionStates: Record<Faction, {
    power: number;                 // Poder de la facción (0-100)
    relationToParty: FactionRelation;
    majorEvents: string[];
  }>;

  // Estado del Glitch global
  globalGlitchLevel: number;       // 0-100, aumenta con la historia
  glitchZones: string[];           // IDs de locaciones con Glitch activo

  // Estado del Abismo
  abyssalThreatLevel: number;      // 0-100
  openRifts: number;               // Número de grietas planares abiertas

  // Notas de sesión
  sessionNotes: {
    sessionNumber: number;
    date: string;
    summary: string;
    keyEvents: string[];
    npcsEncountered: string[];
    locationsVisited: string[];
    questsProgressed: string[];
  }[];
}

// ============================================================================
// TIPOS PARA LA BASE DE DATOS
// ============================================================================

/** Tipos de entidad para queries */
export type EntityType = 'character' | 'npc' | 'location' | 'quest' | 'item' | 'campaign';

/** Union type de todas las entidades */
export type AnyEntity = Character | NPC | Location | Quest | Item;

/** Respuesta de query de base de datos */
export interface DBQueryResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

/** Opciones de filtrado */
export interface FilterOptions {
  tags?: string[];
  faction?: Faction;
  locationType?: LocationType;
  questStatus?: QuestStatus;
  act?: CampaignAct;
  isSecret?: boolean;
  searchTerm?: string;
}
