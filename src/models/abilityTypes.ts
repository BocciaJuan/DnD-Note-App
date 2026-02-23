/**
 * Tipos y tablas de datos para el Generador de Habilidades
 * Habilidades especiales de Othloria - "Crónicas del Éter y la Raíz"
 */

import type { Faction } from './types';

// ============================================================================
// TIPOS BASE
// ============================================================================

export type AbilityType =
  | 'combat'     // Habilidades de combate directo
  | 'utility'    // Utilidad y exploración
  | 'social'     // Interacción social y diplomacia
  | 'hextech'    // Tecnología Hextech
  | 'nature'     // Magia natural y druídica
  | 'arcane'     // Magia arcana pura
  | 'passive';   // Efectos pasivos permanentes

export type AbilityCooldown =
  | 'at_will'           // A voluntad
  | 'per_short_rest'    // 1/descanso corto
  | 'per_long_rest'     // 1/descanso largo
  | 'per_day'           // 1/día
  | 'per_week'          // 1/semana
  | 'passive'           // Siempre activo
  | 'concentration';    // Requiere concentración

export type CharacterClass =
  | 'barbarian'
  | 'druid'
  | 'sorcerer'
  | 'artificer'
  | 'bard'
  | 'ranger'
  | 'paladin'
  | 'warlock'
  | 'fighter'
  | 'rogue'
  | 'wizard'
  | 'cleric'
  | 'any';

export interface Ability {
  id: string;
  name: string;
  description: string;
  mechanicalEffect: string;
  characterClass: CharacterClass;
  faction?: Faction;
  levelRequirement: number;
  abilityType: AbilityType;
  cooldown: AbilityCooldown;
  components?: string[];       // Requisitos de quest/item
  isLoreSpecific: boolean;     // Específico de Othloria
  tags: string[];
}

export interface GeneratedAbility {
  name: string;
  description: string;
  mechanicalEffect: string;
  characterClass: CharacterClass;
  faction?: Faction;
  levelRequirement: number;
  abilityType: AbilityType;
  cooldown: AbilityCooldown;
  isLoreSpecific: boolean;
  tags: string[];
}

// ============================================================================
// CONSTANTES DE DISPLAY
// ============================================================================

export const ABILITY_TYPE_OPTIONS: { value: AbilityType; label: string; icon: string; color: string }[] = [
  { value: 'combat', label: 'Combate', icon: '⚔️', color: 'text-red-400' },
  { value: 'utility', label: 'Utilidad', icon: '🔧', color: 'text-blue-400' },
  { value: 'social', label: 'Social', icon: '🗣️', color: 'text-purple-400' },
  { value: 'hextech', label: 'Hextech', icon: '⚙️', color: 'text-amber-400' },
  { value: 'nature', label: 'Naturaleza', icon: '🌿', color: 'text-green-400' },
  { value: 'arcane', label: 'Arcano', icon: '✨', color: 'text-eter-400' },
  { value: 'passive', label: 'Pasiva', icon: '🛡️', color: 'text-slate-400' },
];

export const CLASS_OPTIONS: { value: CharacterClass; label: string }[] = [
  { value: 'any', label: 'Cualquier Clase' },
  { value: 'barbarian', label: 'Bárbaro' },
  { value: 'druid', label: 'Druida' },
  { value: 'sorcerer', label: 'Hechicero' },
  { value: 'artificer', label: 'Artificiero' },
  { value: 'bard', label: 'Bardo' },
  { value: 'ranger', label: 'Explorador' },
  { value: 'paladin', label: 'Paladín' },
  { value: 'warlock', label: 'Brujo' },
  { value: 'fighter', label: 'Guerrero' },
  { value: 'rogue', label: 'Pícaro' },
  { value: 'wizard', label: 'Mago' },
  { value: 'cleric', label: 'Clérigo' },
];

export const COOLDOWN_LABELS: Record<AbilityCooldown, string> = {
  at_will: 'A voluntad',
  per_short_rest: '1/descanso corto',
  per_long_rest: '1/descanso largo',
  per_day: '1/día',
  per_week: '1/semana',
  passive: 'Pasiva (siempre activa)',
  concentration: 'Concentración',
};

export const LEVEL_TIERS = [
  { min: 1, max: 4, label: 'Niveles 1-4 (Tier 1)', color: '#94a3b8' },
  { min: 5, max: 8, label: 'Niveles 5-8 (Tier 2)', color: '#22c55e' },
  { min: 9, max: 12, label: 'Niveles 9-12 (Tier 3)', color: '#3b82f6' },
  { min: 13, max: 16, label: 'Niveles 13-16 (Tier 4)', color: '#a855f7' },
  { min: 17, max: 20, label: 'Niveles 17-20 (Tier 5)', color: '#f59e0b' },
];

// ============================================================================
// HABILIDADES CANÓNICAS DE LA CAMPAÑA (de las Notas con Sael)
// ============================================================================

export const CANONICAL_ABILITIES: Ability[] = [
  // === KAELEN (Bárbaro/Paladín) ===
  {
    id: 'kaelen_aura_estabilidad',
    name: 'Aura de Estabilidad',
    description: 'La presencia de Kaelen suprime las anomalías temporales en su entorno inmediato.',
    mechanicalEffect: 'Radio de 10 pies: Los aliados tienen ventaja en salvaciones contra efectos de Glitch. Las distorsiones temporales menores se disipan.',
    characterClass: 'barbarian',
    faction: 'guardianes',
    levelRequirement: 7,
    abilityType: 'passive',
    cooldown: 'passive',
    isLoreSpecific: true,
    tags: ['kaelen', 'glitch', 'protección', 'aura'],
  },
  {
    id: 'kaelen_memoria_recuperada',
    name: 'Memoria Recuperada',
    description: 'Un fragmento de su vida pasada vuelve, otorgándole habilidades de herrería que creía perdidas.',
    mechanicalEffect: 'Ganas competencia en herramientas de herrero. Puedes reparar objetos Hextech dañados con 1 hora de trabajo y materiales (CD 15 Inteligencia).',
    characterClass: 'barbarian',
    levelRequirement: 5,
    abilityType: 'utility',
    cooldown: 'passive',
    isLoreSpecific: true,
    tags: ['kaelen', 'memoria', 'herrería', 'hextech'],
  },
  {
    id: 'kaelen_llamado_guardian',
    name: 'Llamado del Guardián',
    description: 'Invocas un espíritu protector que se manifiesta como una armadura de luz alrededor de ti y tus aliados.',
    mechanicalEffect: 'Como acción, invoca un espíritu guardián. Durante 1 minuto, tú y aliados a 30 pies ganan +2 CA y resistencia a daño necrótico. 1/descanso largo.',
    characterClass: 'paladin',
    levelRequirement: 10,
    abilityType: 'combat',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['kaelen', 'espíritu', 'protección', 'guardian'],
  },

  // === MIREK (Druida/Clérigo) ===
  {
    id: 'mirek_transfusion_vida',
    name: 'Transfusión de Vida',
    description: 'Canalizas el dolor de un aliado directamente hacia un enemigo, redirigiendo la energía vital.',
    mechanicalEffect: 'Como acción, toca a un aliado a 5 pies y a un enemigo a 30 pies. Transfiere hasta 3d8 de daño del aliado al enemigo (salvación CON CD hechizos). 1/descanso corto.',
    characterClass: 'druid',
    faction: 'guardianes',
    levelRequirement: 6,
    abilityType: 'combat',
    cooldown: 'per_short_rest',
    isLoreSpecific: true,
    tags: ['mirek', 'muerte', 'sanación', 'transferencia'],
  },
  {
    id: 'mirek_comunion_muerte',
    name: 'Comunión con la Muerte',
    description: 'Tu conexión con el ciclo de la vida y la muerte te permite hablar con quienes han cruzado recientemente.',
    mechanicalEffect: 'Puedes lanzar Hablar con los Muertos sin componentes materiales. Además, los espíritus no pueden mentirte (aunque pueden negarse a responder). 1/descanso largo.',
    characterClass: 'cleric',
    faction: 'miconidos',
    levelRequirement: 8,
    abilityType: 'social',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['mirek', 'muerte', 'espíritus', 'comunicación'],
  },
  {
    id: 'mirek_purificacion_final',
    name: 'Purificación Final',
    description: 'Un ritual devastador que limpia la corrupción a gran escala, pero a un costo terrible.',
    mechanicalEffect: 'Ritual de 10 minutos: Purifica toda corrupción de Icor/Hextech en un radio de 1 milla. Sufres 10d10 de daño necrótico (no reducible). Si caes a 0 PG, mueres sin salvaciones de muerte.',
    characterClass: 'druid',
    faction: 'guardianes',
    levelRequirement: 12,
    abilityType: 'nature',
    cooldown: 'per_week',
    components: ['Completar la Profecía del Equilibrio'],
    isLoreSpecific: true,
    tags: ['mirek', 'purificación', 'sacrificio', 'ritual'],
  },

  // === ZEPHYR (Hechicero/Artificiero) ===
  {
    id: 'zephyr_modo_francotirador',
    name: 'Modo Francotirador',
    description: 'Canalizas toda la energía del cañón arcano en un disparo de precisión devastadora.',
    mechanicalEffect: 'Tu velocidad se reduce a 0. Tu siguiente ataque con el cañón tiene alcance de 300 pies, +5 al ataque, y es un golpe crítico automático si impacta. 1/descanso largo.',
    characterClass: 'sorcerer',
    levelRequirement: 7,
    abilityType: 'combat',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['zephyr', 'cañón', 'francotirador', 'precisión'],
  },
  {
    id: 'zephyr_modo_cataclismo',
    name: 'Modo Cataclismo',
    description: 'Liberas todo el poder del cañón fusionado en una descarga masiva de energía arcana.',
    mechanicalEffect: 'Cono de 60 pies: 8d10 de daño de rayo (salvación DES CD hechizos para mitad). Después, quedas aturdido hasta el final de tu siguiente turno y sufres 2d10 de daño de fuerza. 1/descanso largo.',
    characterClass: 'sorcerer',
    levelRequirement: 10,
    abilityType: 'combat',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['zephyr', 'cañón', 'destrucción', 'cataclismo'],
  },
  {
    id: 'zephyr_sincronizacion_arcana',
    name: 'Sincronización Arcana',
    description: 'Tu cañón resuena con otros dispositivos Hextech de la red, permitiéndote comunicarte a distancia.',
    mechanicalEffect: 'Puedes enviar mensajes telepáticos de hasta 25 palabras a cualquier portador de arma Hextech registrada en la Red Ley, sin importar la distancia. 3/día.',
    characterClass: 'artificer',
    levelRequirement: 8,
    abilityType: 'utility',
    cooldown: 'per_day',
    isLoreSpecific: true,
    tags: ['zephyr', 'comunicación', 'red ley', 'hextech'],
  },

  // === TINKER (Artificiero) ===
  {
    id: 'tinker_hackeo_avanzado',
    name: 'Hackeo Avanzado',
    description: 'Tu maestría sobre la Red Ley te permite manipular múltiples dispositivos simultáneamente.',
    mechanicalEffect: 'Puedes hackear hasta 3 dispositivos Hextech simultáneamente en un radio de 60 pies. Las tiradas de hackeo se hacen con ventaja. 2/descanso largo.',
    characterClass: 'artificer',
    faction: 'resistencia',
    levelRequirement: 6,
    abilityType: 'hextech',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['tinker', 'hackeo', 'red ley', 'multi-dispositivo'],
  },
  {
    id: 'tinker_control_red_ley',
    name: 'Control de Red Ley',
    description: 'Tomas control temporal de un segmento de la Red Ley, dominando la tecnología en un área.',
    mechanicalEffect: 'Radio de 100 pies: Durante 1 minuto, controlas toda tecnología Hextech en el área. Puedes activar/desactivar dispositivos, abrir cerraduras, o causar mal funcionamiento. CD 18 si hay resistencia. 1/descanso largo.',
    characterClass: 'artificer',
    faction: 'resistencia',
    levelRequirement: 10,
    abilityType: 'hextech',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['tinker', 'control', 'red ley', 'dominación'],
  },
  {
    id: 'tinker_purificacion_tecnologica',
    name: 'Purificación Tecnológica',
    description: 'Reprogramas la tecnología Hextech corrompida, eliminando la influencia del Icor.',
    mechanicalEffect: 'Toca un objeto o constructo Hextech corrompido: Elimina toda corrupción de Icor. El proceso toma 10 minutos. El objeto pierde propiedades corruptas pero gana +1 a su función principal. 1/descanso largo.',
    characterClass: 'artificer',
    levelRequirement: 8,
    abilityType: 'hextech',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['tinker', 'purificación', 'hextech', 'icor'],
  },

  // === VESPER (Bardo) ===
  {
    id: 'vesper_engano_perfecto',
    name: 'Engaño Perfecto',
    description: 'Tu dominio del engaño trasciende incluso la magia de detección más poderosa.',
    mechanicalEffect: 'Tus mentiras son indetectables por magia de hasta nivel 9 (incluyendo Zona de Verdad). Puedes cambiar tu aura de alineamiento a voluntad. Pasiva.',
    characterClass: 'bard',
    levelRequirement: 8,
    abilityType: 'social',
    cooldown: 'passive',
    isLoreSpecific: true,
    tags: ['vesper', 'engaño', 'mentira', 'indetectable'],
  },
  {
    id: 'vesper_red_informacion',
    name: 'Red de Información Global',
    description: 'Tu red de contactos se extiende por todas las facciones de Othloria.',
    mechanicalEffect: 'Puedes obtener información verificada sobre cualquier NPC, facción o evento en 1d4 horas. La información siempre incluye al menos 1 secreto útil. 1/día.',
    characterClass: 'bard',
    faction: 'independent',
    levelRequirement: 6,
    abilityType: 'social',
    cooldown: 'per_day',
    isLoreSpecific: true,
    tags: ['vesper', 'espionaje', 'información', 'contactos'],
  },
  {
    id: 'vesper_unificacion',
    name: 'Unificación',
    description: 'Tu carisma legendario puede unir temporalmente incluso a los enemigos más acérrimos.',
    mechanicalEffect: 'Durante una negociación, puedes forzar a todas las partes a deponer hostilidades por 24 horas (salvación CAR CD 20 para resistir). Las facciones afectadas cooperan en un objetivo común. 1/semana.',
    characterClass: 'bard',
    levelRequirement: 12,
    abilityType: 'social',
    cooldown: 'per_week',
    isLoreSpecific: true,
    tags: ['vesper', 'diplomacia', 'unificación', 'paz'],
  },

  // === SAEL (Explorador/Beast Master) ===
  {
    id: 'sael_invocacion_fango',
    name: 'Invocación de Fango Primordial',
    description: 'Invocas a una bestia de lodo primordial que sirve como montura y compañero de batalla.',
    mechanicalEffect: 'Invocas una Bestia de Fango (CA 13, PG 30, Velocidad 40, Ataque +5, 1d8+3 contundente). Puedes montarla, ganando su velocidad. La bestia obedece tus comandos mentales. Dura hasta ser destruida o descanso largo.',
    characterClass: 'ranger',
    levelRequirement: 3,
    abilityType: 'nature',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['sael', 'invocación', 'bestia', 'fango', 'montura'],
  },
  {
    id: 'sael_sincronizacion_montura',
    name: 'Sincronización de Montura',
    description: 'Tu conexión con la bestia de fango es tan profunda que compartís hechizos y sentidos.',
    mechanicalEffect: 'Los hechizos de rango "personal" que lances también afectan a tu bestia de fango. Mientras estés montado, compartes los sentidos de la bestia (visión en oscuridad 60 pies, tremorsense 30 pies). Pasiva.',
    characterClass: 'ranger',
    levelRequirement: 5,
    abilityType: 'passive',
    cooldown: 'passive',
    isLoreSpecific: true,
    tags: ['sael', 'bestia', 'sincronización', 'sentidos'],
  },
  {
    id: 'sael_fantasma_pantano',
    name: 'El Fantasma del Pantano',
    description: 'Tú y tu bestia os volvéis uno con las ciénagas, desapareciendo de la vista como espectros.',
    mechanicalEffect: 'Tú y tu montura os volvéis invisibles durante 1 minuto (no requiere concentración). Al atacar desde invisibilidad, el primer ataque tiene ventaja y la bestia puede atacar como reacción. 1/descanso largo.',
    characterClass: 'ranger',
    levelRequirement: 10,
    abilityType: 'combat',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['sael', 'invisibilidad', 'pantano', 'sigilo'],
  },
];

// ============================================================================
// HABILIDADES GENÉRICAS PARA GENERACIÓN RANDOM
// ============================================================================

export const GENERIC_ABILITIES: Ability[] = [
  // === COMBAT ===
  {
    id: 'gen_golpe_etereo',
    name: 'Golpe Etéreo',
    description: 'Tu arma se envuelve en energía del Éter, golpeando tanto en el plano material como en el etéreo.',
    mechanicalEffect: 'Tu siguiente ataque cuerpo a cuerpo inflige 2d6 de daño de fuerza adicional e ignora cobertura y resistencia a daño no mágico. 2/descanso corto.',
    characterClass: 'fighter',
    levelRequirement: 5,
    abilityType: 'combat',
    cooldown: 'per_short_rest',
    isLoreSpecific: true,
    tags: ['éter', 'ataque', 'fuerza'],
  },
  {
    id: 'gen_descarga_icor',
    name: 'Descarga de Icor',
    description: 'Canalizas la energía corrupta del Icor en un ataque devastador.',
    mechanicalEffect: 'Línea de 30 pies: 4d6 de daño necrótico (salvación CON para mitad). Los objetivos que fallen sufren desventaja en su siguiente ataque. Sufres 1d6 de daño necrótico. 1/descanso corto.',
    characterClass: 'warlock',
    levelRequirement: 5,
    abilityType: 'combat',
    cooldown: 'per_short_rest',
    isLoreSpecific: true,
    tags: ['icor', 'necrótico', 'corrupción'],
  },
  {
    id: 'gen_tormenta_esporas',
    name: 'Tormenta de Esporas',
    description: 'Liberas una nube tóxica de esporas fúngicas que debilitan y confunden a tus enemigos.',
    mechanicalEffect: 'Esfera de 20 pies centrada en ti: Todos los enemigos deben superar salvación CON CD 14 o sufren 3d8 de daño de veneno y quedan envenenados 1 minuto. 1/descanso largo.',
    characterClass: 'druid',
    faction: 'miconidos',
    levelRequirement: 7,
    abilityType: 'combat',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['esporas', 'veneno', 'área', 'micónidos'],
  },
  {
    id: 'gen_tajo_temporal',
    name: 'Tajo Temporal',
    description: 'Tu arma corta no solo la carne sino el flujo del tiempo alrededor del objetivo.',
    mechanicalEffect: 'Un ataque cuerpo a cuerpo exitoso inflige daño normal + el objetivo pierde su reacción y su velocidad se reduce a la mitad hasta el final de su siguiente turno. 3/descanso largo.',
    characterClass: 'fighter',
    levelRequirement: 9,
    abilityType: 'combat',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['temporal', 'glitch', 'ataque'],
  },
  {
    id: 'gen_cadena_relampago_hex',
    name: 'Cadena de Relámpago Hex',
    description: 'Un arco de energía Hextech salta de enemigo en enemigo.',
    mechanicalEffect: 'Elige un objetivo a 60 pies: 3d10 de daño de rayo. El rayo salta a hasta 2 objetivos adicionales a 30 pies del anterior, infligiendo 2d10 y luego 1d10. Salvación DES para mitad. 1/descanso largo.',
    characterClass: 'sorcerer',
    levelRequirement: 7,
    abilityType: 'combat',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['hextech', 'rayo', 'cadena'],
  },
  {
    id: 'gen_furia_raiz',
    name: 'Furia de la Raíz',
    description: 'Canalizas la ira de la naturaleza herida de Othloria a través de tus golpes.',
    mechanicalEffect: 'Durante 1 minuto, tus ataques cuerpo a cuerpo infligen 1d6 extra de daño radiante. Si golpeas a un constructo o un ser con modificaciones Hextech, el daño extra es 2d6. 1/descanso largo.',
    characterClass: 'barbarian',
    faction: 'guardianes',
    levelRequirement: 5,
    abilityType: 'combat',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['naturaleza', 'radiante', 'anti-hextech'],
  },
  {
    id: 'gen_flecha_rastreadora',
    name: 'Flecha Rastreadora de Éter',
    description: 'Imbuyes un proyectil con energía etérica que persigue a su objetivo.',
    mechanicalEffect: 'Tu siguiente ataque a distancia ignora cobertura total y parcial, y no tiene desventaja por rango largo. Si impacta, el objetivo brilla con luz etérea (no puede ocultarse ni ser invisible) durante 1 minuto. 2/descanso corto.',
    characterClass: 'ranger',
    levelRequirement: 5,
    abilityType: 'combat',
    cooldown: 'per_short_rest',
    isLoreSpecific: true,
    tags: ['rastreo', 'éter', 'distancia'],
  },
  {
    id: 'gen_contraataque_glitch',
    name: 'Contraataque de Glitch',
    description: 'Manipulas una distorsión temporal para devolver el daño a quien te ataca.',
    mechanicalEffect: 'Reacción cuando recibes daño: El atacante sufre la mitad del daño que te infligió como daño de fuerza. Si estás en una zona de Glitch, el daño reflejado es completo. 1/descanso corto.',
    characterClass: 'any',
    levelRequirement: 7,
    abilityType: 'combat',
    cooldown: 'per_short_rest',
    isLoreSpecific: true,
    tags: ['glitch', 'reacción', 'reflejo'],
  },

  // === UTILITY ===
  {
    id: 'gen_vision_ley',
    name: 'Visión de la Red Ley',
    description: 'Tus ojos brillan con luz azulada mientras percibes las líneas invisibles de la Red Ley.',
    mechanicalEffect: 'Durante 10 minutos, ves la Red Ley superpuesta al mundo real. Detectas toda tecnología Hextech a 120 pies, trampas tecnológicas, y puertas ocultas que usen la Red. 3/descanso largo.',
    characterClass: 'artificer',
    levelRequirement: 3,
    abilityType: 'utility',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['red ley', 'detección', 'visión'],
  },
  {
    id: 'gen_refugio_esporas',
    name: 'Refugio de Esporas',
    description: 'Creas un domo protector de esporas bioluminiscentes que oculta y protege.',
    mechanicalEffect: 'Radio de 15 pies: Durante 8 horas, el domo bloquea la visión desde fuera, purifica el aire interior, y otorga ventaja en descanso corto (recuperas PG máximos). 1/descanso largo.',
    characterClass: 'druid',
    faction: 'miconidos',
    levelRequirement: 5,
    abilityType: 'utility',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['esporas', 'refugio', 'descanso'],
  },
  {
    id: 'gen_desplazamiento_sombra',
    name: 'Desplazamiento entre Sombras',
    description: 'Te deslizas a través de las sombras como si fueran portales.',
    mechanicalEffect: 'Como acción bonus, te teleportas hasta 60 pies a un espacio en sombra tenue u oscuridad que puedas ver. 3/descanso largo.',
    characterClass: 'rogue',
    levelRequirement: 7,
    abilityType: 'utility',
    cooldown: 'per_long_rest',
    isLoreSpecific: false,
    tags: ['sombra', 'teleporte', 'sigilo'],
  },
  {
    id: 'gen_lectura_residual',
    name: 'Lectura de Residuos Mágicos',
    description: 'Percibes las huellas que la magia y la tecnología Hextech dejan en objetos y lugares.',
    mechanicalEffect: 'Toca un objeto o superficie: Ves una visión de los últimos 24 horas de eventos importantes relacionados con ese objeto. Incluye quién lo usó, qué hechizos se lanzaron cerca, y si fue expuesto a Icor. 2/descanso largo.',
    characterClass: 'wizard',
    levelRequirement: 3,
    abilityType: 'utility',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['detección', 'historia', 'residuos'],
  },
  {
    id: 'gen_camuflaje_adaptativo',
    name: 'Camuflaje Adaptativo',
    description: 'Tu equipo y piel cambian de color y textura para mimetizarte con el entorno.',
    mechanicalEffect: 'Como acción, te vuelves prácticamente invisible si no te mueves (CD 25 Percepción para detectarte). Puedes moverte a velocidad mitad manteniendo ventaja en Sigilo. Dura 1 hora o hasta atacar. 1/descanso largo.',
    characterClass: 'ranger',
    levelRequirement: 7,
    abilityType: 'utility',
    cooldown: 'per_long_rest',
    isLoreSpecific: false,
    tags: ['camuflaje', 'sigilo', 'exploración'],
  },
  {
    id: 'gen_interfaz_hex',
    name: 'Interfaz Hextech Mental',
    description: 'Estableces una conexión mental directa con dispositivos Hextech cercanos.',
    mechanicalEffect: 'Rango 30 pies: Puedes controlar mentalmente un dispositivo Hextech sin tocarlo durante 1 minuto. Incluye abrir cerraduras Hex (sin tirada), activar/desactivar máquinas, o leer datos almacenados. 2/descanso corto.',
    characterClass: 'artificer',
    levelRequirement: 5,
    abilityType: 'hextech',
    cooldown: 'per_short_rest',
    isLoreSpecific: true,
    tags: ['hextech', 'mental', 'control'],
  },
  {
    id: 'gen_paso_pantanoso',
    name: 'Paso del Pantano',
    description: 'Te mueves sin impedimento por terreno difícil natural, dejando un rastro de vegetación.',
    mechanicalEffect: 'Ignoras terreno difícil natural. Puedes caminar sobre agua, lodo y arenas movedizas como terreno sólido. Las criaturas que te sigan deben lidiar con vegetación que crece tras tus pasos (terreno difícil). Pasiva.',
    characterClass: 'ranger',
    levelRequirement: 3,
    abilityType: 'passive',
    cooldown: 'passive',
    isLoreSpecific: true,
    tags: ['pantano', 'movimiento', 'naturaleza'],
  },
  {
    id: 'gen_analisis_debilidades',
    name: 'Análisis de Debilidades',
    description: 'Estudias a un enemigo para identificar sus puntos débiles mecánicos y mágicos.',
    mechanicalEffect: 'Como acción bonus, elige un objetivo que puedas ver: Aprende sus resistencias, inmunidades, vulnerabilidades, y CA exacta. Tu siguiente ataque contra ese objetivo tiene ventaja. 3/descanso largo.',
    characterClass: 'any',
    levelRequirement: 5,
    abilityType: 'utility',
    cooldown: 'per_long_rest',
    isLoreSpecific: false,
    tags: ['análisis', 'debilidades', 'conocimiento'],
  },

  // === SOCIAL ===
  {
    id: 'gen_voz_autoridad',
    name: 'Voz de Autoridad',
    description: 'Tu presencia impone respeto y obediencia incluso a quienes no te conocen.',
    mechanicalEffect: 'Como acción, ordena a una criatura que te entienda a realizar una acción simple (salvación SAB CD 15). Si la criatura te reconoce como aliado de su facción, tiene desventaja. No funciona en combate. 2/descanso largo.',
    characterClass: 'paladin',
    levelRequirement: 5,
    abilityType: 'social',
    cooldown: 'per_long_rest',
    isLoreSpecific: false,
    tags: ['autoridad', 'comando', 'liderazgo'],
  },
  {
    id: 'gen_cancion_calma',
    name: 'Canción de la Calma Etérica',
    description: 'Entonas una melodía que apacigua tanto a las criaturas como las anomalías de Glitch cercanas.',
    mechanicalEffect: 'Radio de 30 pies: Todas las criaturas hostiles deben superar SAB CD 14 o pierden hostilidad durante 1 minuto. Además, reduce la intensidad de Glitch en 1 nivel en el área. 1/descanso largo.',
    characterClass: 'bard',
    levelRequirement: 5,
    abilityType: 'social',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['música', 'calma', 'glitch', 'pacificación'],
  },
  {
    id: 'gen_pacto_sangre',
    name: 'Pacto de Sangre de Othloria',
    description: 'Sellas un juramento mágico entre dos partes que no puede romperse sin consecuencias.',
    mechanicalEffect: 'Ritual de 10 minutos: Dos criaturas juran un pacto. Si alguna lo rompe, sufre 5d10 de daño psíquico y queda marcada mágicamente por 30 días (todos saben que rompió un juramento). 1/semana.',
    characterClass: 'cleric',
    levelRequirement: 7,
    abilityType: 'social',
    cooldown: 'per_week',
    isLoreSpecific: true,
    tags: ['pacto', 'juramento', 'vinculante'],
  },
  {
    id: 'gen_susurro_multitud',
    name: 'Susurro de la Multitud',
    description: 'Puedes plantar una idea o rumor que se propaga como fuego en una población.',
    mechanicalEffect: 'En una ciudad o asentamiento, puedes difundir un rumor que en 1d4 días será conocido por toda la población. Puedes elegir que parezca venir de una fuente específica. 1/semana.',
    characterClass: 'bard',
    levelRequirement: 7,
    abilityType: 'social',
    cooldown: 'per_week',
    isLoreSpecific: false,
    tags: ['rumor', 'propaganda', 'infiltración'],
  },
  {
    id: 'gen_empatia_faccional',
    name: 'Empatía Faccional',
    description: 'Tu comprensión profunda de las motivaciones ajenas te permite ganarte la confianza rápidamente.',
    mechanicalEffect: 'Después de 10 minutos de conversación con un miembro de cualquier facción, su actitud hacia ti mejora en un nivel (hostil→indiferente, indiferente→amistoso). No funciona contra líderes de facción. 2/descanso largo.',
    characterClass: 'any',
    levelRequirement: 3,
    abilityType: 'social',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['diplomacia', 'facción', 'confianza'],
  },

  // === HEXTECH ===
  {
    id: 'gen_escudo_hex',
    name: 'Escudo Hextech',
    description: 'Activas un campo de fuerza generado por cristales Hex que absorbe daño.',
    mechanicalEffect: 'Reacción: Ganas 20 puntos de golpe temporales que duran hasta el inicio de tu siguiente turno. Si los PG temporales se agotan, la energía explota (1d6 de daño de fuerza a todos a 5 pies). 2/descanso corto.',
    characterClass: 'artificer',
    levelRequirement: 5,
    abilityType: 'hextech',
    cooldown: 'per_short_rest',
    isLoreSpecific: true,
    tags: ['hextech', 'escudo', 'defensa'],
  },
  {
    id: 'gen_sobrecarga_nucleo',
    name: 'Sobrecarga de Núcleo Hex',
    description: 'Sobrecargas un Núcleo Hex para liberar una explosión controlada de energía.',
    mechanicalEffect: 'Lanza un Núcleo Hex a 60 pies: Explosión de 15 pies. 5d6 de daño de rayo + 2d6 de daño de fuerza (salvación DES para mitad). El Núcleo se destruye. El área queda electrificada 1 minuto (1d6 de daño de rayo al entrar). 1/descanso largo.',
    characterClass: 'artificer',
    levelRequirement: 9,
    abilityType: 'hextech',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['hextech', 'explosión', 'núcleo'],
  },
  {
    id: 'gen_pulso_antitecnologico',
    name: 'Pulso Anti-Tecnológico',
    description: 'Emites un pulso que desactiva toda tecnología Hextech en un área.',
    mechanicalEffect: 'Radio de 30 pies: Toda tecnología Hextech se desactiva por 1 minuto. Constructos Hextech deben superar CON CD 15 o quedan paralizados. Los objetos mágicos Hextech pierden sus propiedades temporalmente. 1/descanso largo.',
    characterClass: 'any',
    faction: 'guardianes',
    levelRequirement: 9,
    abilityType: 'hextech',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['anti-hextech', 'pulso', 'desactivación'],
  },
  {
    id: 'gen_teletransporte_red',
    name: 'Teletransporte por Red Ley',
    description: 'Te desplazas instantáneamente entre dos nodos de la Red Ley.',
    mechanicalEffect: 'Si estás a 10 pies de un nodo de Red Ley, puedes teleportarte a cualquier otro nodo conocido en un radio de 5 millas. Puedes llevar hasta 4 criaturas voluntarias. 1/descanso largo.',
    characterClass: 'any',
    levelRequirement: 11,
    abilityType: 'hextech',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['red ley', 'teleporte', 'viaje'],
  },

  // === NATURE ===
  {
    id: 'gen_llamada_raiz',
    name: 'Llamada de la Raíz',
    description: 'Las raíces de la tierra responden a tu llamada, atrapando a tus enemigos.',
    mechanicalEffect: 'Elige un punto a 60 pies: Radio de 20 pies. Raíces emergen del suelo. Todos los enemigos deben superar FUE CD 14 o quedan inmovilizados. Las raíces tienen CA 12, 20 PG. Concentración, hasta 1 minuto. 1/descanso largo.',
    characterClass: 'druid',
    faction: 'guardianes',
    levelRequirement: 5,
    abilityType: 'nature',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['raíces', 'control', 'inmovilizar'],
  },
  {
    id: 'gen_forma_bestial_hex',
    name: 'Forma Bestial Hextech',
    description: 'Te transformas en una criatura que mezcla lo natural con lo tecnológico.',
    mechanicalEffect: 'Como Forma Salvaje pero la forma tiene implantes Hextech: +2 CA, un ataque inflige 1d4 extra de daño de rayo, y tienes visión en la oscuridad 120 pies. Dura según nivel de druida. 1/descanso corto.',
    characterClass: 'druid',
    levelRequirement: 7,
    abilityType: 'nature',
    cooldown: 'per_short_rest',
    isLoreSpecific: true,
    tags: ['forma salvaje', 'hextech', 'transformación'],
  },
  {
    id: 'gen_crecimiento_cristalino',
    name: 'Crecimiento Cristalino',
    description: 'Haces crecer cristales Hex naturales del suelo, creando barreras o armas.',
    mechanicalEffect: 'Elige un punto a 30 pies: Crece un muro de cristales de 15 pies x 10 pies x 1 pie (CA 15, 30 PG, inmune a veneno y psíquico). O crea una columna puntiaguda (ataque +7, 3d6 perforante al objetivo más cercano). 2/descanso largo.',
    characterClass: 'druid',
    levelRequirement: 7,
    abilityType: 'nature',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['cristal', 'barrera', 'naturaleza'],
  },
  {
    id: 'gen_curar_herida_natural',
    name: 'Sanación de la Raíz del Mundo',
    description: 'Canalizas la energía sanadora de la Raíz del Mundo para curar heridas graves.',
    mechanicalEffect: 'Toca una criatura: Cura 4d8+SAB de puntos de golpe y elimina una enfermedad, veneno o condición (elegida por ti). Si estás en contacto con tierra natural, la curación es 6d8+SAB. 1/descanso largo.',
    characterClass: 'cleric',
    faction: 'guardianes',
    levelRequirement: 5,
    abilityType: 'nature',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['sanación', 'curar', 'raíz'],
  },

  // === ARCANE ===
  {
    id: 'gen_distorsion_temporal',
    name: 'Distorsión Temporal Menor',
    description: 'Manipulas brevemente el flujo del tiempo, ganando un momento extra para actuar.',
    mechanicalEffect: 'Reacción: Inmediatamente después de que una criatura termine su turno, puedes tomar un turno adicional (solo una acción, sin movimiento ni acción bonus). 1/descanso largo.',
    characterClass: 'wizard',
    levelRequirement: 11,
    abilityType: 'arcane',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['temporal', 'turno extra', 'tiempo'],
  },
  {
    id: 'gen_ancla_dimensional',
    name: 'Ancla Dimensional',
    description: 'Fijas un punto en el espacio-tiempo que impide el teletransporte y el viaje planar.',
    mechanicalEffect: 'Radio de 60 pies centrado en un punto a 120 pies: Durante 1 hora, nadie puede teletransportarse, usar portales, o cambiar de plano dentro del área. Las grietas planares se cierran temporalmente. Concentración. 1/descanso largo.',
    characterClass: 'wizard',
    levelRequirement: 9,
    abilityType: 'arcane',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['dimensional', 'ancla', 'anti-teleporte'],
  },
  {
    id: 'gen_marca_cazador',
    name: 'Marca del Cazador de Glitch',
    description: 'Marcas a una criatura con energía de Glitch, haciéndola vulnerable a tus ataques.',
    mechanicalEffect: 'Elige un objetivo a 90 pies: Durante 1 hora, todos tus ataques contra el objetivo tienen +1d6 de daño de fuerza. Además, siempre sabes su ubicación exacta (no puede ocultarse de ti). Concentración. 3/descanso largo.',
    characterClass: 'any',
    levelRequirement: 5,
    abilityType: 'arcane',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['marca', 'cazador', 'glitch', 'rastreo'],
  },
  {
    id: 'gen_escudo_runico',
    name: 'Escudo Rúnico Antiguo',
    description: 'Activas antiguas runas de protección que absorben energía mágica hostil.',
    mechanicalEffect: 'Reacción cuando eres objetivo de un hechizo: Ganas ventaja en la salvación. Si la superas, absorbes el hechizo y recuperas PG iguales al nivel del hechizo x 5. 1/descanso largo.',
    characterClass: 'wizard',
    levelRequirement: 9,
    abilityType: 'arcane',
    cooldown: 'per_long_rest',
    isLoreSpecific: false,
    tags: ['runas', 'absorción', 'anti-magia'],
  },
  {
    id: 'gen_lazo_familiar_hex',
    name: 'Familiar Hextech',
    description: 'Invocas un autómata pequeño infundido con energía arcana que te sirve como espía y asistente.',
    mechanicalEffect: 'Invocas un familiar mecánico (CA 14, 15 PG, vuela 40 pies). Tiene visión en oscuridad 120 pies, puede grabar y reproducir sonidos, y hackear cerraduras simples. Puedes ver a través de sus ojos. Dura hasta ser destruido. 1/descanso largo.',
    characterClass: 'artificer',
    levelRequirement: 3,
    abilityType: 'arcane',
    cooldown: 'per_long_rest',
    isLoreSpecific: true,
    tags: ['familiar', 'hextech', 'espionaje'],
  },

  // === PASSIVE ===
  {
    id: 'gen_resistente_icor',
    name: 'Resistente al Icor',
    description: 'Tu cuerpo ha desarrollado una tolerancia natural al Icor refinado.',
    mechanicalEffect: 'Ganas resistencia a daño necrótico. Eres inmune a la condición "envenenado" por Icor. Si consumes Icor, ganas 2d6 PG temporales en vez de sufrir daño. Pasiva.',
    characterClass: 'any',
    levelRequirement: 5,
    abilityType: 'passive',
    cooldown: 'passive',
    isLoreSpecific: true,
    tags: ['icor', 'resistencia', 'inmunidad'],
  },
  {
    id: 'gen_sentido_glitch',
    name: 'Sentido del Glitch',
    description: 'Percibes las anomalías temporales antes de que se manifiesten completamente.',
    mechanicalEffect: 'Sientes distorsiones de Glitch en un radio de 60 pies. No puedes ser sorprendido por efectos de Glitch. Tienes ventaja en salvaciones contra efectos temporales. Pasiva.',
    characterClass: 'any',
    levelRequirement: 3,
    abilityType: 'passive',
    cooldown: 'passive',
    isLoreSpecific: true,
    tags: ['glitch', 'percepción', 'temporal'],
  },
  {
    id: 'gen_vinculo_micelial',
    name: 'Vínculo Micelial',
    description: 'Tu conexión con la red de hongos de la Colonia Mycelia te permite comunicarte con ella.',
    mechanicalEffect: 'Cuando pisas tierra con presencia micelial, puedes comunicarte telepáticamente con la red fúngica. Obtienes información sobre criaturas y eventos en un radio de 1 milla. Pasiva.',
    characterClass: 'druid',
    faction: 'miconidos',
    levelRequirement: 5,
    abilityType: 'passive',
    cooldown: 'passive',
    isLoreSpecific: true,
    tags: ['micónidos', 'telepatía', 'información'],
  },
  {
    id: 'gen_piel_corteza',
    name: 'Piel de Corteza Cristalina',
    description: 'Tu piel desarrolla una capa protectora de corteza mezclada con fragmentos de cristal Hex.',
    mechanicalEffect: 'Tu CA base es 13 + DES (sin armadura). Ganas resistencia a daño cortante. Si recibes un golpe crítico cuerpo a cuerpo, el atacante sufre 1d6 de daño perforante. Pasiva.',
    characterClass: 'any',
    faction: 'guardianes',
    levelRequirement: 7,
    abilityType: 'passive',
    cooldown: 'passive',
    isLoreSpecific: true,
    tags: ['corteza', 'defensa', 'cristal'],
  },
  {
    id: 'gen_metabolismo_acelerado',
    name: 'Metabolismo Acelerado por Hextech',
    description: 'Implantes Hextech aceleran tu metabolismo, permitiendo curación sobrenatural.',
    mechanicalEffect: 'Recuperas 1d4 PG al inicio de cada turno si tienes al menos 1 PG. Los descansos cortos solo toman 30 minutos para ti. Pasiva.',
    characterClass: 'any',
    levelRequirement: 7,
    abilityType: 'passive',
    cooldown: 'passive',
    isLoreSpecific: true,
    tags: ['hextech', 'regeneración', 'curación'],
  },
];

// ============================================================================
// TEMPLATES PARA GENERACIÓN DE NOMBRES
// ============================================================================

export const ABILITY_NAME_TEMPLATES: Record<AbilityType, string[]> = {
  combat: [
    'Golpe {adj}', 'Furia {adj}', 'Estocada {adj}', 'Descarga {adj}',
    'Emboscada {adj}', 'Tormenta {adj}', 'Ejecución {adj}', 'Asalto {adj}',
    'Ráfaga {adj}', 'Impacto {adj}', 'Desgarro {adj}', 'Embestida {adj}',
    'Carga {adj}', 'Tajo {adj}', 'Lluvia {adj}', 'Vendaval {adj}',
  ],
  utility: [
    'Visión {adj}', 'Percepción {adj}', 'Rastro {adj}', 'Análisis {adj}',
    'Exploración {adj}', 'Refugio {adj}', 'Paso {adj}', 'Detección {adj}',
    'Inspección {adj}', 'Resonancia {adj}', 'Eco {adj}', 'Lectura {adj}',
  ],
  social: [
    'Voz {adj}', 'Presencia {adj}', 'Persuasión {adj}', 'Engaño {adj}',
    'Diplomacia {adj}', 'Intimidación {adj}', 'Encanto {adj}', 'Pacto {adj}',
    'Susurro {adj}', 'Oratoria {adj}', 'Carisma {adj}', 'Influencia {adj}',
  ],
  hextech: [
    'Circuito {adj}', 'Pulso {adj}', 'Interfaz {adj}', 'Sobrecarga {adj}',
    'Protocolo {adj}', 'Módulo {adj}', 'Firewall {adj}', 'Bypass {adj}',
    'Nodo {adj}', 'Descarga {adj}', 'Encriptación {adj}', 'Reactor {adj}',
  ],
  nature: [
    'Raíz {adj}', 'Floración {adj}', 'Marea {adj}', 'Espina {adj}',
    'Aullido {adj}', 'Brote {adj}', 'Simbiosis {adj}', 'Germinación {adj}',
    'Vínculo {adj}', 'Comunión {adj}', 'Ciclo {adj}', 'Semilla {adj}',
  ],
  arcane: [
    'Conjuro {adj}', 'Encantamiento {adj}', 'Distorsión {adj}', 'Runa {adj}',
    'Sello {adj}', 'Onda {adj}', 'Nexo {adj}', 'Canalización {adj}',
    'Invocación {adj}', 'Transmutación {adj}', 'Sigilo {adj}', 'Resonancia {adj}',
  ],
  passive: [
    'Resistencia {adj}', 'Aura {adj}', 'Constitución {adj}', 'Sentido {adj}',
    'Piel {adj}', 'Vínculo {adj}', 'Instinto {adj}', 'Naturaleza {adj}',
    'Esencia {adj}', 'Sangre {adj}', 'Espíritu {adj}', 'Marca {adj}',
  ],
};

export const ABILITY_ADJECTIVES: Record<string, string[]> = {
  low: ['Menor', 'Simple', 'Básica', 'Primitiva', 'Latente', 'Débil', 'Inicial', 'Rudimentaria'],
  mid: ['Potente', 'Mejorada', 'Arcana', 'Ancestral', 'Canalizada', 'Estable', 'Resonante', 'Profunda'],
  high: ['Suprema', 'Devastadora', 'Primordial', 'Trascendente', 'Absoluta', 'Cataclísmica', 'Perfecta', 'Legendaria'],
  hextech: ['Hextech', 'de la Red Ley', 'Cristalina', 'Electro-arcana', 'del Núcleo', 'Mecánica', 'Cibernética', 'Automatizada'],
  nature: ['de la Raíz', 'Silvestre', 'Fúngica', 'Primordial', 'del Pantano', 'Bioluminiscente', 'Micelial', 'Druídica'],
  abyssal: ['del Abismo', 'Sombría', 'Corrupta', 'Infernal', 'Necrótica', 'Planar', 'Distorsionada', 'Aberrante'],
};

// ============================================================================
// FUNCIONES DE GENERACIÓN
// ============================================================================

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickN<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(n, arr.length));
}

/** Determina el tier de adjetivo según el nivel */
function getAdjectiveTier(level: number): string {
  if (level <= 4) return 'low';
  if (level <= 10) return 'mid';
  return 'high';
}

/** Genera un nombre aleatorio para una habilidad */
export function generateAbilityName(type: AbilityType, level: number, isHextech?: boolean, isNature?: boolean): string {
  const templates = ABILITY_NAME_TEMPLATES[type];
  const template = pick(templates);

  let adjPool: string[];
  if (isHextech) {
    adjPool = [...ABILITY_ADJECTIVES[getAdjectiveTier(level)], ...ABILITY_ADJECTIVES.hextech];
  } else if (isNature) {
    adjPool = [...ABILITY_ADJECTIVES[getAdjectiveTier(level)], ...ABILITY_ADJECTIVES.nature];
  } else {
    adjPool = ABILITY_ADJECTIVES[getAdjectiveTier(level)];
  }

  return template.replace('{adj}', pick(adjPool));
}

/** Obtiene habilidades compatibles según filtros */
export function getCompatibleAbilities(
  type: AbilityType | 'any',
  characterClass: CharacterClass,
  maxLevel: number,
): Ability[] {
  const allAbilities = [...CANONICAL_ABILITIES, ...GENERIC_ABILITIES];

  return allAbilities.filter(ability => {
    if (type !== 'any' && ability.abilityType !== type) return false;
    if (characterClass !== 'any' && ability.characterClass !== 'any' && ability.characterClass !== characterClass) return false;
    if (ability.levelRequirement > maxLevel) return false;
    return true;
  });
}

/** Genera una habilidad aleatoria */
export function generateRandomAbility(
  type: AbilityType | 'any',
  characterClass: CharacterClass,
  maxLevel: number,
): GeneratedAbility {
  const compatible = getCompatibleAbilities(type, characterClass, maxLevel);

  if (compatible.length > 0 && Math.random() > 0.3) {
    // 70% chance: Pick from existing pool
    const ability = pick(compatible);
    return {
      name: ability.name,
      description: ability.description,
      mechanicalEffect: ability.mechanicalEffect,
      characterClass: ability.characterClass,
      faction: ability.faction,
      levelRequirement: ability.levelRequirement,
      abilityType: ability.abilityType,
      cooldown: ability.cooldown,
      isLoreSpecific: ability.isLoreSpecific,
      tags: ability.tags,
    };
  }

  // 30% chance: Generate a new procedural ability
  const resolvedType = type === 'any' ? pick(ABILITY_TYPE_OPTIONS).value : type;
  const isHextech = resolvedType === 'hextech';
  const isNature = resolvedType === 'nature';
  const name = generateAbilityName(resolvedType, maxLevel, isHextech, isNature);

  // Pick a level appropriate for the max
  const levelReq = Math.max(1, Math.floor(Math.random() * maxLevel));

  // Pick cooldown based on level
  const cooldownOptions: AbilityCooldown[] = levelReq <= 4
    ? ['at_will', 'per_short_rest', 'passive']
    : levelReq <= 10
    ? ['per_short_rest', 'per_long_rest', 'per_day', 'concentration']
    : ['per_long_rest', 'per_day', 'per_week'];

  const cooldown = pick(cooldownOptions);

  // Generate mechanical effect
  const damageDice = levelReq <= 4 ? '2d6' : levelReq <= 8 ? '3d8' : levelReq <= 12 ? '4d8' : '5d10';
  const saveDC = 10 + Math.floor(levelReq / 2) + 2;

  const effectTemplates: Record<AbilityType, string[]> = {
    combat: [
      `Tu siguiente ataque inflige ${damageDice} de daño adicional del tipo elegido.`,
      `Todos los enemigos a 15 pies deben superar salvación FUE CD ${saveDC} o son derribados y sufren ${damageDice} de daño contundente.`,
      `Elige un objetivo a 60 pies: sufre ${damageDice} de daño y debe superar CON CD ${saveDC} o queda cegado 1 turno.`,
      `Durante 1 minuto, tus ataques tienen +${Math.floor(levelReq / 4)} al daño y al impactar puedes empujar al objetivo 10 pies.`,
    ],
    utility: [
      `Durante 10 minutos, detectas toda magia y tecnología Hextech en un radio de ${30 + levelReq * 5} pies.`,
      `Te teleportas hasta ${20 + levelReq * 5} pies a un espacio que puedas ver.`,
      `Creas un objeto temporal de hasta ${levelReq} libras que dura ${levelReq} horas.`,
      `Ganas competencia temporal en una herramienta o habilidad de tu elección durante 1 hora.`,
    ],
    social: [
      `Una criatura que pueda oírte debe superar SAB CD ${saveDC} o obedece una sugerencia razonable.`,
      `Detectas las emociones y la intención de todas las criaturas a 30 pies durante 10 minutos.`,
      `Tu siguiente tirada de Persuasión, Engaño o Intimidación tiene un bonus de +${2 + Math.floor(levelReq / 3)}.`,
      `Puedes comunicarte telepáticamente con ${1 + Math.floor(levelReq / 4)} criaturas a 60 pies durante 1 hora.`,
    ],
    hextech: [
      `Hackeas un dispositivo Hextech a ${30 + levelReq * 5} pies. CD ${saveDC} para tomar control completo durante 1 minuto.`,
      `Activas un campo de interferencia de ${15 + levelReq * 3} pies: tecnología Hextech hostil falla durante ${levelReq} rondas.`,
      `Sobrecargas un objeto Hextech: su siguiente uso tiene el doble de potencia pero luego se desactiva ${levelReq} minutos.`,
      `Analizas la Red Ley local: aprendes la ubicación de todos los nodos, trampas y dispositivos en ${levelReq * 50} pies.`,
    ],
    nature: [
      `Curas ${damageDice}+SAB PG a una criatura que toques. Si es una planta o bestia, la curación es el doble.`,
      `Invocas raíces que inmovilizan a enemigos en un radio de 20 pies (FUE CD ${saveDC} para escapar).`,
      `Te transformas en una bestia de CR ${Math.floor(levelReq / 3)} durante 1 hora con propiedades aumentadas.`,
      `Purificas ${levelReq * 10} pies cúbicos de agua, tierra o aire contaminados.`,
    ],
    arcane: [
      `Lanzas un rayo de energía pura: ${damageDice} de daño de fuerza a un objetivo a 120 pies (salvación DES para mitad).`,
      `Creas una zona de distorsión temporal de 20 pies: las criaturas hostiles tienen velocidad reducida a la mitad.`,
      `Contrahechizo mejorado: Puedes contrarrestar hechizos de hasta nivel ${Math.floor(levelReq / 2) + 1} automáticamente.`,
      `Invocas ${Math.floor(levelReq / 4)} duplicados ilusorios que duran 1 minuto (cada uno absorbe 1 ataque).`,
    ],
    passive: [
      `Ganas resistencia a un tipo de daño de tu elección. Puedes cambiar el tipo tras un descanso largo.`,
      `Tu CA aumenta en +${Math.floor(levelReq / 5)} cuando no llevas armadura pesada.`,
      `Recuperas ${Math.floor(levelReq / 3)} PG al inicio de cada turno si tienes al menos 1 PG.`,
      `Tienes ventaja en salvaciones contra un tipo de efecto: veneno, miedo, encantamiento o enfermedad.`,
    ],
  };

  const effect = pick(effectTemplates[resolvedType]);

  const descriptionTemplates = [
    `Una técnica ${isHextech ? 'tecnológica' : isNature ? 'natural' : 'arcana'} que aprovecha las energías de Othloria.`,
    `Habilidad ${levelReq <= 4 ? 'básica' : levelReq <= 10 ? 'avanzada' : 'maestra'} desarrollada en el mundo del Éter y la Raíz.`,
    `Poder ${isHextech ? 'de la Red Ley' : isNature ? 'de la Raíz del Mundo' : 'ancestral'} canalizado a través de tu entrenamiento.`,
  ];

  const tagOptions = isHextech
    ? ['hextech', 'red ley', 'tecnología', 'cristal hex']
    : isNature
    ? ['naturaleza', 'raíz', 'esporas', 'druida']
    : ['arcano', 'éter', 'poder', 'magia'];

  return {
    name,
    description: pick(descriptionTemplates),
    mechanicalEffect: effect,
    characterClass: characterClass === 'any' ? pick(CLASS_OPTIONS.filter(c => c.value !== 'any')).value : characterClass,
    levelRequirement: levelReq,
    abilityType: resolvedType,
    cooldown,
    isLoreSpecific: isHextech || isNature,
    tags: pickN(tagOptions, 2),
  };
}
