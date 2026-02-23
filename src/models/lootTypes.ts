/**
 * Tipos y tablas de datos para los Generadores de Recompensas
 * Basado en las tablas del DMG 5e (Capítulo 7: Treasure)
 */

import type { ItemRarity, ItemType } from './types';

// ============================================================================
// TIPOS BASE
// ============================================================================

export interface CoinReward {
  cp: number;
  sp: number;
  ep: number;
  gp: number;
  pp: number;
}

export interface GemReward {
  name: string;
  value: number; // en po
  description: string;
}

export interface ArtObjectReward {
  name: string;
  value: number; // en po
  description: string;
}

export interface LootResult {
  cr: number;
  isHoard: boolean;
  coins: CoinReward;
  gems: GemReward[];
  artObjects: ArtObjectReward[];
  totalValue: number;
  timestamp: string;
}

// ============================================================================
// TABLAS DE GEMAS (DMG)
// ============================================================================

export const GEMS_10GP: GemReward[] = [
  { name: 'Azurita', value: 10, description: 'Opaca, azul moteado oscuro' },
  { name: 'Ágata con bandas', value: 10, description: 'Translúcida, estriada marrón, azul, blanca y roja' },
  { name: 'Ojo de tigre', value: 10, description: 'Translúcida, marrón con centro dorado' },
  { name: 'Turquesa', value: 10, description: 'Opaca, azul verdoso claro' },
  { name: 'Cuarzo azul', value: 10, description: 'Transparente, azul pálido' },
  { name: 'Hematita', value: 10, description: 'Opaca, gris oscuro metálico' },
  { name: 'Lapislázuli', value: 10, description: 'Opaca, azul claro con motas doradas' },
  { name: 'Malaquita', value: 10, description: 'Opaca, verde estriado' },
  { name: 'Obsidiana', value: 10, description: 'Opaca, negra' },
  { name: 'Rodonita', value: 10, description: 'Opaca, rosa moteado' },
];

export const GEMS_50GP: GemReward[] = [
  { name: 'Cornalina', value: 50, description: 'Translúcida, naranja a rojo-marrón' },
  { name: 'Calcedonia', value: 50, description: 'Opaca, blanca' },
  { name: 'Crisoprasa', value: 50, description: 'Translúcida, verde' },
  { name: 'Citrino', value: 50, description: 'Transparente, amarillo-marrón pálido' },
  { name: 'Jaspe', value: 50, description: 'Opaca, azul, negro o marrón' },
  { name: 'Piedra de Luna', value: 50, description: 'Translúcida, blanca con resplandor azulado' },
  { name: 'Ónix', value: 50, description: 'Opaca, blanca y negra en bandas' },
  { name: 'Cuarzo rosa', value: 50, description: 'Transparente, rosa' },
  { name: 'Sardónica', value: 50, description: 'Opaca, bandas rojas y blancas' },
  { name: 'Ojo de estrella rosa', value: 50, description: 'Translúcida, gris rosado con forma de estrella blanca' },
];

export const GEMS_100GP: GemReward[] = [
  { name: 'Ámbar', value: 100, description: 'Transparente, dorado intenso' },
  { name: 'Amatista', value: 100, description: 'Transparente, púrpura intenso' },
  { name: 'Crisoberilo', value: 100, description: 'Transparente, amarillo verdoso' },
  { name: 'Coral', value: 100, description: 'Opaco, carmesí' },
  { name: 'Granate', value: 100, description: 'Transparente, rojo a violeta' },
  { name: 'Jade', value: 100, description: 'Translúcido, verde claro a oscuro' },
  { name: 'Perla', value: 100, description: 'Opaca, blanca lustrosa o rosada' },
  { name: 'Espinela', value: 100, description: 'Transparente, rojo, marrón-rojo o verde oscuro' },
  { name: 'Turmalina', value: 100, description: 'Transparente, verde pálido, azul, marrón o rojo' },
  { name: 'Circón', value: 100, description: 'Transparente, azul pálido verdoso' },
];

export const GEMS_500GP: GemReward[] = [
  { name: 'Alejandrita', value: 500, description: 'Transparente, verde oscuro' },
  { name: 'Aguamarina', value: 500, description: 'Transparente, azul verdoso pálido' },
  { name: 'Perla negra', value: 500, description: 'Opaca, negro puro lustroso' },
  { name: 'Espinela azul', value: 500, description: 'Transparente, azul profundo' },
  { name: 'Peridoto', value: 500, description: 'Transparente, verde oliva intenso' },
  { name: 'Topacio', value: 500, description: 'Transparente, dorado amarillento' },
];

export const GEMS_1000GP: GemReward[] = [
  { name: 'Ojo de gato', value: 1000, description: 'Translúcido, verde pálido con banda luminosa' },
  { name: 'Esmeralda', value: 1000, description: 'Transparente, verde intenso brillante' },
  { name: 'Ópalo de fuego', value: 1000, description: 'Translúcido, rojo ardiente' },
  { name: 'Ópalo negro', value: 1000, description: 'Translúcido, verde oscuro con motas negras y vetas doradas' },
  { name: 'Zafiro azul', value: 1000, description: 'Transparente, azul claro a medio' },
  { name: 'Zafiro estrellado', value: 1000, description: 'Translúcido, azul con centro en forma de estrella blanca' },
];

export const GEMS_5000GP: GemReward[] = [
  { name: 'Jacinto', value: 5000, description: 'Transparente, naranja ardiente' },
  { name: 'Diamante', value: 5000, description: 'Transparente, blanco-azulado, canario, rosa, marrón o azul' },
  { name: 'Rubí', value: 5000, description: 'Transparente, rojo claro a rojo intenso' },
  { name: 'Zafiro estrella negra', value: 5000, description: 'Translúcido, negro con forma de estrella blanca' },
  { name: 'Rubí estrella', value: 5000, description: 'Translúcido, rubí con forma de estrella blanca' },
];

// ============================================================================
// TABLAS DE OBJETOS DE ARTE (DMG)
// ============================================================================

export const ART_25GP: ArtObjectReward[] = [
  { name: 'Ewer de plata', value: 25, description: 'Jarra de plata con relieves decorativos' },
  { name: 'Estatuilla de hueso tallado', value: 25, description: 'Pequeña figura tallada en hueso pulido' },
  { name: 'Brazalete de oro pequeño', value: 25, description: 'Fino brazalete de oro con diseño simple' },
  { name: 'Vestimenta de tela dorada', value: 25, description: 'Tela de calidad con hilos de oro entrelazados' },
  { name: 'Máscara de terciopelo con citrinos', value: 25, description: 'Máscara negra adornada con citrinos incrustados' },
  { name: 'Cáliz de cobre con filigrana de plata', value: 25, description: 'Copa de cobre con delicado trabajo de plata' },
  { name: 'Par de dados de hueso grabados', value: 25, description: 'Dados de hueso con números labrados y tintados' },
  { name: 'Espejo de mano con marco de madera pintada', value: 25, description: 'Espejo enmarcado con escena pintada al óleo' },
];

export const ART_250GP: ArtObjectReward[] = [
  { name: 'Anillo de oro con cornalinas', value: 250, description: 'Anillo dorado engarzado con pequeñas cornalinas' },
  { name: 'Collar de cuentas de electrum', value: 250, description: 'Elegante collar de electrum finamente trabajado' },
  { name: 'Broche de bronce', value: 250, description: 'Broche con diseño ornamental de bronce pulido' },
  { name: 'Capa de seda y terciopelo', value: 250, description: 'Capa negra de seda con borde de terciopelo' },
  { name: 'Cáliz de plata con piedras lunares', value: 250, description: 'Copa de plata adornada con piedras lunares' },
  { name: 'Peine de plata con gemas', value: 250, description: 'Peine decorativo de plata con amatistas incrustadas' },
  { name: 'Tablero de ajedrez de ébano y marfil', value: 250, description: 'Ajedrez tallado en maderas preciosas con piezas detalladas' },
  { name: 'Flauta de oro', value: 250, description: 'Instrumento musical de oro macizo con grabados' },
];

export const ART_750GP: ArtObjectReward[] = [
  { name: 'Cáliz de oro con gemas', value: 750, description: 'Copa de oro puro con rubíes engarzados en el tallo' },
  { name: 'Collar de cuentas de perlas finas', value: 750, description: 'Collar de perlas perfectamente redondas y uniformes' },
  { name: 'Diadema de platino con zircones', value: 750, description: 'Tiara de platino con delicados zircones azulados' },
  { name: 'Estatuilla de marfil con láminas de oro', value: 750, description: 'Escultura de marfil decorada con oro' },
  { name: 'Cofre de oro con grabados', value: 750, description: 'Pequeño cofre ornamental de oro con escenas grabadas' },
  { name: 'Ojo de rubí empotado en ídolo de oro', value: 750, description: 'Ídolo dorado con un rubí brillante como ojo' },
];

export const ART_2500GP: ArtObjectReward[] = [
  { name: 'Cadena de platino fino', value: 2500, description: 'Cadena de platino con eslabones increíblemente delicados' },
  { name: 'Anillo de oro con diamante', value: 2500, description: 'Anillo de oro con un diamante tallado en corte brillante' },
  { name: 'Corona de oro con zafiros', value: 2500, description: 'Corona ceremonial de oro con cuatro zafiros azules' },
  { name: 'Pintura de un gran maestro', value: 2500, description: 'Óleo sobre lienzo de un artista de renombre mundial' },
  { name: 'Guantelete de platino con piedras preciosas', value: 2500, description: 'Guantelete ceremonial de platino con esmeraldas' },
  { name: 'Manto bordado con piedras preciosas', value: 2500, description: 'Manto real bordado con hilos de oro y gemas' },
];

export const ART_7500GP: ArtObjectReward[] = [
  { name: 'Anillo de oro con jacinto', value: 7500, description: 'Anillo ceremonial con un jacinto de fuego excepcional' },
  { name: 'Estatuilla de oro con rubíes', value: 7500, description: 'Estatua de oro macizo con ojos de rubí' },
  { name: 'Collar de diamantes y platino', value: 7500, description: 'Collar de platino engarzado con 12 diamantes pequeños' },
  { name: 'Corona de mithril con zafiro estrella', value: 7500, description: 'Corona élfica de mithril con un gran zafiro estrella central' },
  { name: 'Cetro de oro con rubí estrella', value: 7500, description: 'Cetro real de oro con un rubí estrella del tamaño de un puño' },
];

// ============================================================================
// TABLAS DE MONEDAS POR CR (DMG - Individual Treasure)
// ============================================================================

export interface CoinTable {
  cp: { dice: string; multiplier: number } | null;
  sp: { dice: string; multiplier: number } | null;
  ep: { dice: string; multiplier: number } | null;
  gp: { dice: string; multiplier: number } | null;
  pp: { dice: string; multiplier: number } | null;
}

export interface CRTreasureRange {
  crMin: number;
  crMax: number;
  label: string;
  individual: CoinTable;
  hoard: CoinTable;
  gemTier: number[];       // indices de qué tablas de gemas usar
  artTier: number[];       // indices de qué tablas de arte usar
  gemCount: string;        // dado para cantidad de gemas
  artCount: string;        // dado para cantidad de objetos de arte
}

export const GEM_TABLES = [GEMS_10GP, GEMS_50GP, GEMS_100GP, GEMS_500GP, GEMS_1000GP, GEMS_5000GP];
export const ART_TABLES = [ART_25GP, ART_250GP, ART_750GP, ART_2500GP, ART_7500GP];

export const CR_TREASURE_TABLES: CRTreasureRange[] = [
  {
    crMin: 0, crMax: 4,
    label: 'CR 0-4',
    individual: {
      cp: { dice: '5d6', multiplier: 1 },
      sp: { dice: '4d6', multiplier: 1 },
      ep: { dice: '3d6', multiplier: 1 },
      gp: { dice: '2d6', multiplier: 1 },
      pp: null,
    },
    hoard: {
      cp: { dice: '6d6', multiplier: 100 },
      sp: { dice: '3d6', multiplier: 100 },
      ep: null,
      gp: { dice: '2d6', multiplier: 10 },
      pp: null,
    },
    gemTier: [0, 1],
    artTier: [0],
    gemCount: '2d6',
    artCount: '2d4',
  },
  {
    crMin: 5, crMax: 10,
    label: 'CR 5-10',
    individual: {
      cp: { dice: '4d6', multiplier: 10 },
      sp: { dice: '6d6', multiplier: 10 },
      ep: { dice: '3d6', multiplier: 10 },
      gp: { dice: '2d6', multiplier: 10 },
      pp: { dice: '1d6', multiplier: 1 },
    },
    hoard: {
      cp: { dice: '2d6', multiplier: 100 },
      sp: { dice: '2d6', multiplier: 1000 },
      ep: null,
      gp: { dice: '6d6', multiplier: 100 },
      pp: { dice: '3d6', multiplier: 10 },
    },
    gemTier: [1, 2],
    artTier: [0, 1],
    gemCount: '3d6',
    artCount: '2d4',
  },
  {
    crMin: 11, crMax: 16,
    label: 'CR 11-16',
    individual: {
      cp: null,
      sp: { dice: '4d6', multiplier: 100 },
      ep: { dice: '1d6', multiplier: 100 },
      gp: { dice: '1d6', multiplier: 100 },
      pp: { dice: '1d6', multiplier: 10 },
    },
    hoard: {
      cp: null,
      sp: null,
      ep: null,
      gp: { dice: '4d6', multiplier: 1000 },
      pp: { dice: '5d6', multiplier: 100 },
    },
    gemTier: [2, 3],
    artTier: [1, 2],
    gemCount: '3d6',
    artCount: '2d4',
  },
  {
    crMin: 17, crMax: 30,
    label: 'CR 17+',
    individual: {
      cp: null,
      sp: null,
      ep: { dice: '2d6', multiplier: 100 },
      gp: { dice: '2d6', multiplier: 100 },
      pp: { dice: '2d6', multiplier: 10 },
    },
    hoard: {
      cp: null,
      sp: null,
      ep: null,
      gp: { dice: '12d6', multiplier: 1000 },
      pp: { dice: '8d6', multiplier: 1000 },
    },
    gemTier: [3, 4, 5],
    artTier: [2, 3, 4],
    gemCount: '3d6',
    artCount: '2d4',
  },
];

// ============================================================================
// PROPIEDADES MÁGICAS DE OBJETOS
// ============================================================================

export interface MagicProperty {
  id: string;
  name: string;
  description: string;
  mechanicalEffect: string;
  rarity: ItemRarity;
  compatibleTypes: ItemType[];
  isHextech: boolean;
  loreTag?: string;
}

export const MAGIC_PROPERTY_PREFIXES: MagicProperty[] = [
  // === COMUNES ===
  {
    id: 'gleaming', name: 'Resplandeciente', description: 'El objeto nunca se ensucia.',
    mechanicalEffect: 'El objeto siempre está limpio y brilla con un tenue fulgor.',
    rarity: 'common', compatibleTypes: ['weapon', 'armor', 'ring', 'wondrous'], isHextech: false,
  },
  {
    id: 'guardian', name: 'Guardián', description: 'El objeto susurra advertencias.',
    mechanicalEffect: 'Mientras portas este objeto, tienes +2 a las tiradas de iniciativa si no estás incapacitado.',
    rarity: 'common', compatibleTypes: ['weapon', 'armor', 'ring', 'wondrous'], isHextech: false,
  },
  {
    id: 'unbreakable', name: 'Irrompible', description: 'No puede ser destruido por medios normales.',
    mechanicalEffect: 'El objeto no puede ser destruido por daño no mágico. Tiene resistencia a todo tipo de daño.',
    rarity: 'common', compatibleTypes: ['weapon', 'armor', 'wondrous', 'hextech'], isHextech: false,
  },
  // === POCO COMUNES ===
  {
    id: 'flaming', name: 'Flamígero', description: 'Envuelto en llamas a voluntad.',
    mechanicalEffect: 'Como acción bonus, puedes encender o apagar las llamas. Mientras está encendido, el arma hace 1d6 extra de daño de fuego.',
    rarity: 'uncommon', compatibleTypes: ['weapon'], isHextech: false,
  },
  {
    id: 'frost', name: 'Gélido', description: 'Cubierto de escarcha.',
    mechanicalEffect: 'Inflige 1d6 de daño de frío adicional en cada impacto. Emite luz tenue en un radio de 10 pies cuando hace frío.',
    rarity: 'uncommon', compatibleTypes: ['weapon'], isHextech: false,
  },
  {
    id: 'returning', name: 'Retornante', description: 'Regresa a la mano del portador.',
    mechanicalEffect: 'Después de hacer un ataque a distancia con este arma, vuela de regreso a tu mano inmediatamente.',
    rarity: 'uncommon', compatibleTypes: ['weapon'], isHextech: false,
  },
  {
    id: 'glamoured', name: 'Glamurosa', description: 'Puede cambiar su apariencia.',
    mechanicalEffect: 'Como acción, puedes hacer que esta armadura adopte la apariencia de un conjunto de ropa o de otro tipo de armadura. Los stats no cambian.',
    rarity: 'uncommon', compatibleTypes: ['armor'], isHextech: false,
  },
  {
    id: 'resistance', name: 'de Resistencia', description: 'Otorga resistencia a un tipo de daño.',
    mechanicalEffect: 'Mientras portas este objeto, tienes resistencia a un tipo de daño (determinado al crear el objeto): ácido, frío, fuego, rayo, necrótico, veneno, psíquico, radiante, o trueno.',
    rarity: 'uncommon', compatibleTypes: ['armor', 'ring', 'wondrous'], isHextech: false,
  },
  {
    id: 'warning', name: 'de Alerta', description: 'Avisa de peligro inminente.',
    mechanicalEffect: 'Mientras portas este objeto, tienes ventaja en tiradas de iniciativa. Además, tú y tus compañeros a 30 pies no podéis ser sorprendidos, excepto si estáis incapacitados.',
    rarity: 'uncommon', compatibleTypes: ['weapon', 'armor'], isHextech: false,
  },
  // === RAROS ===
  {
    id: 'vampiric', name: 'Vampírico', description: 'Drena la fuerza vital del enemigo.',
    mechanicalEffect: 'Cuando haces daño con este arma, recuperas puntos de golpe iguales a la mitad del daño de necrosis infligido (redondeado hacia abajo). Máximo 10 PG por turno.',
    rarity: 'rare', compatibleTypes: ['weapon'], isHextech: false,
  },
  {
    id: 'thunderous', name: 'Atronador', description: 'Libera ondas de choque sónicas.',
    mechanicalEffect: 'Cuando golpeas, el objetivo sufre 2d6 de daño de trueno adicional y debe superar una salvación de FUE CD 15 o es empujado 10 pies.',
    rarity: 'rare', compatibleTypes: ['weapon'], isHextech: false,
  },
  {
    id: 'etherealness', name: 'Etéreo', description: 'Permite fases entre planos.',
    mechanicalEffect: 'Una vez al día, puedes usar una acción para volverte etéreo hasta el final de tu siguiente turno. Mientras seas etéreo, puedes ver al plano material como imágenes grises.',
    rarity: 'rare', compatibleTypes: ['armor', 'ring', 'wondrous'], isHextech: false,
  },
  {
    id: 'spellguard', name: 'Guardahechizos', description: 'Protege contra magia hostil.',
    mechanicalEffect: 'Tienes ventaja en tiradas de salvación contra hechizos. Los ataques de hechizos contra ti tienen desventaja.',
    rarity: 'rare', compatibleTypes: ['armor', 'wondrous'], isHextech: false,
  },
  // === MUY RAROS ===
  {
    id: 'vorpal', name: 'Vorpal', description: 'Puede decapitar de un tajo.',
    mechanicalEffect: 'Cuando sacas un 20 en la tirada de ataque, cortas una cabeza del objetivo (si tiene una). Si no puede sobrevivir sin ella, muere. Si es inmune a ser decapitado, sufre 6d8 de daño cortante extra.',
    rarity: 'very_rare', compatibleTypes: ['weapon'], isHextech: false,
  },
  {
    id: 'dancing', name: 'Danzante', description: 'Lucha de forma autónoma.',
    mechanicalEffect: 'Como acción bonus, puedes lanzar el arma al aire. Flota y ataca a un enemigo a 30 pies en tu turno (usa tu modificador). Dura 4 rondas, luego vuelve a tu mano.',
    rarity: 'very_rare', compatibleTypes: ['weapon'], isHextech: false,
  },
  {
    id: 'invulnerability', name: 'de Invulnerabilidad', description: 'Inmunidad total temporal.',
    mechanicalEffect: 'Una vez al día, como acción, ganas resistencia a todo tipo de daño durante 10 minutos.',
    rarity: 'very_rare', compatibleTypes: ['armor'], isHextech: false,
  },
  // === LEGENDARIOS ===
  {
    id: 'luck', name: 'de la Suerte', description: 'Altera la probabilidad a tu favor.',
    mechanicalEffect: 'Mientras portas este objeto, ganas 3 puntos de Suerte al amanecer. Puedes gastar 1 punto para tirar un d20 adicional en cualquier tirada de ataque, salvación o característica, y elegir cuál usar.',
    rarity: 'legendary', compatibleTypes: ['weapon', 'ring', 'wondrous'], isHextech: false,
  },
  {
    id: 'wish', name: 'de los Deseos', description: 'Capaz de cumplir deseos.',
    mechanicalEffect: 'Tiene 1d4-1 cargas (mínimo 1). Puedes gastar 1 carga para lanzar el hechizo Deseo. Cada carga gastada tiene un 25% de probabilidad de destruir el objeto.',
    rarity: 'legendary', compatibleTypes: ['ring', 'wondrous'], isHextech: false,
  },
  // === HEXTECH (Lore de campaña) ===
  {
    id: 'hex_overcharge', name: 'Sobrecargado Hex', description: 'Alimentado por un Núcleo Hex inestable.',
    mechanicalEffect: 'El objeto tiene +2 a daño/CA, pero en cada uso hay un 5% de probabilidad de causar un efecto de Glitch menor al portador.',
    rarity: 'rare', compatibleTypes: ['weapon', 'armor', 'hextech'], isHextech: true, loreTag: 'Aether-Dyne',
  },
  {
    id: 'hex_network', name: 'Conectado a la Red Ley', description: 'Enlazado a la Red Ley de Aethelgard.',
    mechanicalEffect: 'Una vez por descanso largo, puedes enviar un mensaje telepático de hasta 25 palabras a otro objeto conectado a la Red Ley en un radio de 100 millas.',
    rarity: 'uncommon', compatibleTypes: ['wondrous', 'hextech', 'ring'], isHextech: true, loreTag: 'Red Ley',
  },
  {
    id: 'hex_icor_infused', name: 'Infundido con Icor', description: 'Empapado en Icor refinado.',
    mechanicalEffect: 'Los ataques con este arma infligen 1d4 adicional de daño necrótico. El portador siente una leve sed de violencia. Tras 7 días de uso, el portador gana +1 a un tipo de corrupción a elección del DM.',
    rarity: 'rare', compatibleTypes: ['weapon', 'hextech'], isHextech: true, loreTag: 'Icor',
  },
  {
    id: 'hex_glitch_ward', name: 'Barrera Anti-Glitch', description: 'Protege contra anomalías temporales.',
    mechanicalEffect: 'Mientras portas este objeto, tienes ventaja en salvaciones contra efectos de Glitch. Reduce tu estado de Glitch en un nivel.',
    rarity: 'rare', compatibleTypes: ['armor', 'ring', 'wondrous', 'hextech'], isHextech: true, loreTag: 'Glitch',
  },
  {
    id: 'hex_spore_symbiote', name: 'Simbionte de Esporas', description: 'Un organismo vivo de la Colonia Mycelia.',
    mechanicalEffect: 'El objeto regenera al portador: recuperas 1d4 PG al inicio de cada turno si tienes al menos 1 PG. Sin embargo, el objeto ocasionalmente susurra en un idioma desconocido.',
    rarity: 'very_rare', compatibleTypes: ['armor', 'wondrous'], isHextech: true, loreTag: 'Mycelia',
  },
  {
    id: 'hex_abyssal_touch', name: 'Toque del Abismo', description: 'Corrompido por energía del Abismo.',
    mechanicalEffect: 'El arma inflige 2d6 de daño necrótico adicional contra celestiales y elementales. Contra fiends, el arma pierde todas sus propiedades mágicas. El portador tiene pesadillas vívidas cada noche.',
    rarity: 'very_rare', compatibleTypes: ['weapon'], isHextech: true, loreTag: 'Abismo',
  },
  // === COMUNES (nuevos) ===
  {
    id: 'living', name: 'Viviente', description: 'Crece musgo y pequeñas plantas sobre su superficie.',
    mechanicalEffect: 'El objeto se auto-repara: recupera 1 punto de golpe de objeto por hora. Las grietas se sellan con musgo bioluminiscente que emite luz tenue en un radio de 5 pies.',
    rarity: 'common', compatibleTypes: ['weapon', 'armor', 'wondrous', 'hextech'], isHextech: false,
  },
  {
    id: 'anachronic', name: 'Anacrónico', description: 'Muestra visiones fragmentadas del pasado.',
    mechanicalEffect: 'Una vez por descanso corto, al tocar un objeto o superficie, puedes percibir un eco visual de los últimos 24 horas de ese lugar (10 segundos de visión borrosa, sin sonido).',
    rarity: 'common', compatibleTypes: ['ring', 'wondrous', 'hextech'], isHextech: false,
  },
  {
    id: 'parlante', name: 'Parlante', description: 'Traduce un idioma de forma rudimentaria.',
    mechanicalEffect: 'Mientras portas este objeto, puedes entender (pero no hablar) un idioma adicional, determinado al crear el objeto. La traducción es imperfecta: los matices y las metáforas se pierden.',
    rarity: 'common', compatibleTypes: ['ring', 'wondrous', 'hextech'], isHextech: false,
  },
  {
    id: 'compass', name: 'Brújula', description: 'Siempre apunta hacia un destino fijado.',
    mechanicalEffect: 'Como acción, puedes fijar una ubicación conocida. El objeto emite un pulso tenue que se intensifica al acercarte. Solo funciona en el mismo plano de existencia.',
    rarity: 'common', compatibleTypes: ['wondrous', 'ring', 'hextech'], isHextech: false,
  },
  {
    id: 'whispering', name: 'Susurrante', description: 'Murmura cuando hay criaturas cercanas.',
    mechanicalEffect: 'El objeto emite un murmullo casi inaudible cuando una criatura hostil se encuentra a 30 pies. No revela la dirección ni el tipo de criatura.',
    rarity: 'common', compatibleTypes: ['weapon', 'armor', 'wondrous'], isHextech: false,
  },
  // === POCO COMUNES (nuevos) ===
  {
    id: 'shadow_walk', name: 'Caminante de Sombras', description: 'Permite fundirse con las sombras.',
    mechanicalEffect: 'Mientras estés en penumbra u oscuridad, puedes usar una acción bonus para volverte invisible hasta el final de tu turno o hasta que ataques o lances un hechizo. Una vez por descanso corto.',
    rarity: 'uncommon', compatibleTypes: ['armor', 'wondrous', 'ring'], isHextech: false,
  },
  {
    id: 'aquatic', name: 'Acuático', description: 'Otorga la capacidad de respirar bajo el agua.',
    mechanicalEffect: 'Mientras portas este objeto, puedes respirar bajo el agua y tienes velocidad de natación igual a tu velocidad de caminar.',
    rarity: 'uncommon', compatibleTypes: ['armor', 'ring', 'wondrous', 'hextech'], isHextech: false,
  },
  {
    id: 'deflecting', name: 'Deflector', description: 'Genera un campo de fuerza sutil.',
    mechanicalEffect: 'Como reacción cuando eres golpeado por un ataque a distancia, puedes reducir el daño en 1d10 + tu modificador de DES. Una vez por descanso corto.',
    rarity: 'uncommon', compatibleTypes: ['armor', 'wondrous'], isHextech: false,
  },
  {
    id: 'anchoring', name: 'de Anclaje', description: 'Te fija firmemente al terreno.',
    mechanicalEffect: 'Mientras portas este objeto, no puedes ser movido contra tu voluntad por efectos de empuje, arrastre o atracción. Tienes ventaja en salvaciones contra ser derribado.',
    rarity: 'uncommon', compatibleTypes: ['armor', 'ring', 'wondrous'], isHextech: false,
  },
  {
    id: 'venomous', name: 'Ponzoñoso', description: 'Destila un veneno mágico.',
    mechanicalEffect: 'Cuando golpeas a una criatura, esta debe superar una salvación de CON CD 13 o queda envenenada hasta el final de tu siguiente turno. Una vez por descanso corto.',
    rarity: 'uncommon', compatibleTypes: ['weapon'], isHextech: false,
  },
  {
    id: 'echoing', name: 'Resonante', description: 'Amplifica la energía del portador.',
    mechanicalEffect: 'Cuando lanzas un hechizo de nivel 1 o superior, el objeto almacena un eco. Como acción bonus en tu siguiente turno, puedes liberar el eco para infligir 1d8 de daño de fuerza a un objetivo a 30 pies.',
    rarity: 'uncommon', compatibleTypes: ['wand', 'wondrous', 'ring'], isHextech: false,
  },
  // === RAROS (nuevos) ===
  {
    id: 'phasing', name: 'Fásico', description: 'Permite ataques que atraviesan defensas.',
    mechanicalEffect: 'Una vez por turno, puedes declarar un ataque fásico antes de tirar. El ataque ignora armadura y escudos (se resuelve contra CA 10 + modificadores de DES del objetivo). Una vez por descanso corto.',
    rarity: 'rare', compatibleTypes: ['weapon'], isHextech: false,
  },
  {
    id: 'blinking', name: 'Centelleante', description: 'Permite breves teletransportes en combate.',
    mechanicalEffect: 'Como acción bonus, puedes teletransportarte hasta 15 pies a un espacio desocupado que puedas ver. Si apareces adyacente a un enemigo, tu siguiente ataque este turno tiene ventaja. Dos usos por descanso corto.',
    rarity: 'rare', compatibleTypes: ['weapon', 'armor', 'ring'], isHextech: false,
  },
  {
    id: 'mycelia_roots', name: 'de las Raíces', description: 'Conectado a la red miceliar subterránea.',
    mechanicalEffect: 'Mientras pisas tierra o piedra natural, puedes sentir vibraciones en un radio de 60 pies (como sentido sísmico). Como acción, puedes invocar raíces que restringen a un enemigo a 30 pies (salvación de FUE CD 15). Una vez por descanso largo.',
    rarity: 'rare', compatibleTypes: ['armor', 'wondrous'], isHextech: false, loreTag: 'Mycelia',
  },
  {
    id: 'spore_cloud', name: 'de la Nube de Esporas', description: 'Libera una nube tóxica de esporas miceliales.',
    mechanicalEffect: 'Como acción, liberas una nube de esporas en un radio de 15 pies centrado en ti. Las criaturas hostiles en el área deben superar una salvación de CON CD 15 o sufren 3d6 de daño de veneno y quedan cegadas hasta el final de su siguiente turno. Una vez por descanso largo.',
    rarity: 'rare', compatibleTypes: ['armor', 'wondrous', 'hextech'], isHextech: false, loreTag: 'Mycelia',
  },
  {
    id: 'soul_echo', name: 'Eco del Alma', description: 'Retiene fragmentos de almas pasadas.',
    mechanicalEffect: 'El objeto contiene ecos de antiguos portadores. Una vez por descanso largo, puedes consultar un eco para obtener competencia en una habilidad durante 1 hora. El DM elige un efecto secundario narrativo.',
    rarity: 'rare', compatibleTypes: ['weapon', 'armor', 'ring', 'wondrous'], isHextech: false,
  },
  // === MUY RAROS (nuevos) ===
  {
    id: 'abyssal_rift', name: 'de la Fisura Abisal', description: 'Abre grietas al Abismo.',
    mechanicalEffect: 'Como acción, abres una fisura de 10 pies en un punto a 60 pies. Las criaturas en un radio de 10 pies deben superar una salvación de DES CD 17 o sufren 4d10 de daño necrótico y son arrastradas 10 pies hacia el centro. La fisura dura 1 ronda. Una vez por descanso largo.',
    rarity: 'very_rare', compatibleTypes: ['weapon', 'wand', 'wondrous'], isHextech: false, loreTag: 'Abismo',
  },
  {
    id: 'planar_anchor', name: 'Ancla Planar', description: 'Estabiliza la realidad circundante.',
    mechanicalEffect: 'En un radio de 30 pies, los efectos de teletransportación y viajes planares requieren una tirada de salvación CD 17 para funcionar. Criaturas extraplanares en el área tienen desventaja en tiradas de ataque. Como acción, puedes expulsar a un convocado (salvación de CAR CD 17). Una vez por descanso largo.',
    rarity: 'very_rare', compatibleTypes: ['armor', 'wondrous', 'ring'], isHextech: false,
  },
  {
    id: 'time_fracture', name: 'de la Fractura Temporal', description: 'Distorsiona el flujo del tiempo local.',
    mechanicalEffect: 'Una vez por descanso largo, puedes activar una burbuja temporal de 10 pies durante 1 minuto. Dentro de ella, tú actúas con Velocidad (como el hechizo Prisa). Al terminar, sufres un nivel de agotamiento.',
    rarity: 'very_rare', compatibleTypes: ['wondrous', 'ring', 'hextech'], isHextech: false, loreTag: 'Glitch',
  },
  {
    id: 'devouring', name: 'Devorador', description: 'Consume la magia enemiga.',
    mechanicalEffect: 'Cuando golpeas a una criatura concentrándose en un hechizo, esta tiene desventaja en la salvación de Concentración. Si falla, absorbes el hechizo: ganas puntos de golpe temporales iguales a 5 x nivel del hechizo.',
    rarity: 'very_rare', compatibleTypes: ['weapon'], isHextech: false,
  },
  {
    id: 'titan_force', name: 'Fuerza de Titán', description: 'Otorga poder sobrehumano.',
    mechanicalEffect: 'Tu puntuación de Fuerza se convierte en 25 mientras portas este objeto. Si tu Fuerza ya es 25 o más, ganas +2. Puedes empujar, arrastrar o levantar el doble de peso normal.',
    rarity: 'very_rare', compatibleTypes: ['armor', 'ring', 'wondrous'], isHextech: false,
  },
  // === LEGENDARIOS (nuevos) ===
  {
    id: 'reality_weave', name: 'Tejedor de Realidad', description: 'Reescribe las leyes de la física local.',
    mechanicalEffect: 'Una vez por descanso largo, puedes alterar una ley física en un radio de 60 pies durante 1 minuto: invertir la gravedad, detener el fuego, solidificar el agua, o silenciar todo sonido. Los efectos requieren concentración.',
    rarity: 'legendary', compatibleTypes: ['wondrous', 'wand'], isHextech: false,
  },
  {
    id: 'chronicle', name: 'Crónica Viviente', description: 'Registra y reproduce la historia del mundo.',
    mechanicalEffect: 'El objeto contiene un registro vivo de los eventos de Othloria. Una vez por descanso largo, puedes hacer una pregunta sobre un evento pasado y recibir una visión detallada de 1 minuto. Además, una vez por semana, puedes lanzar Leyenda (Legend Lore) sin componentes.',
    rarity: 'legendary', compatibleTypes: ['wondrous', 'ring'], isHextech: false,
  },
  {
    id: 'sovereign', name: 'Soberano', description: 'Domina la voluntad de los seres menores.',
    mechanicalEffect: 'Tienes ventaja en todas las tiradas de Carisma. Como acción, puedes lanzar Dominar Persona (CD 19) sin gastar un espacio de hechizo. Si el objetivo tiene menos de la mitad de sus PG, la salvación tiene desventaja. Tres usos por descanso largo.',
    rarity: 'legendary', compatibleTypes: ['ring', 'wondrous', 'wand'], isHextech: false,
  },
  // === HEXTECH / LORE (nuevos) ===
  {
    id: 'hex_ley_hacker', name: 'Pirateador de la Red Ley', description: 'Permite hackear nodos de la Red Ley.',
    mechanicalEffect: 'Como acción, puedes intentar hackear un dispositivo Hextech o un nodo de la Red Ley a 60 pies (tirada de Inteligencia CD 15). Con éxito, lo controlas durante 1 minuto o extraes información almacenada. Una vez por descanso corto.',
    rarity: 'rare', compatibleTypes: ['hextech', 'wondrous', 'ring'], isHextech: true, loreTag: 'Red Ley',
  },
  {
    id: 'hex_ley_amplifier', name: 'Amplificador de Red Ley', description: 'Amplifica las señales de la Red Ley.',
    mechanicalEffect: 'El alcance de todos los mensajes a través de la Red Ley se duplica. Puedes interceptar comunicaciones de la Red Ley en un radio de 1 milla (tirada de Inteligencia CD 13). Además, hechizos de adivinación que lances tienen +2 a la CD de salvación.',
    rarity: 'uncommon', compatibleTypes: ['hextech', 'wondrous'], isHextech: true, loreTag: 'Red Ley',
  },
  {
    id: 'hex_glitch_step', name: 'Paso de Glitch', description: 'Aprovecha las anomalías temporales para moverse.',
    mechanicalEffect: 'Como acción bonus, puedes "glitchear" hasta 30 pies a un espacio que puedas ver. Dejas una imagen residual en tu posición original durante 1 ronda (funciona como imagen silenciosa). Hay un 10% de probabilidad de sufrir 1d6 de daño psíquico. Dos usos por descanso largo.',
    rarity: 'rare', compatibleTypes: ['armor', 'ring', 'hextech'], isHextech: true, loreTag: 'Glitch',
  },
  {
    id: 'hex_branquial', name: 'Branquias Hextech', description: 'Implante Hextech que genera branquias artificiales.',
    mechanicalEffect: 'Puedes respirar bajo el agua indefinidamente. Ganas velocidad de natación de 40 pies. Bajo el agua, tienes visión en la oscuridad hasta 60 pies y puedes comunicarte telepáticamente con criaturas acuáticas a 30 pies.',
    rarity: 'uncommon', compatibleTypes: ['hextech', 'armor'], isHextech: true, loreTag: 'Aether-Dyne',
  },
  {
    id: 'hex_mycelia_link', name: 'Enlace Micelial', description: 'Conexión simbiótica con la Colonia Mycelia.',
    mechanicalEffect: 'El objeto contiene esporas vivas de la Colonia. Una vez por descanso largo, puedes plantar esporas en la tierra: en 1 minuto crean una red de 100 pies que detecta movimiento (como la habilidad del explorador). Las esporas duran 8 horas. Además, puedes comunicarte con otros portadores de Enlace Micelial a 1 milla de distancia.',
    rarity: 'rare', compatibleTypes: ['wondrous', 'hextech', 'armor'], isHextech: true, loreTag: 'Mycelia',
  },
];

// ============================================================================
// NOMBRES GENERADOS PARA OBJETOS MÁGICOS
// ============================================================================

export const ITEM_NAME_TEMPLATES: Record<ItemType, string[]> = {
  weapon: [
    'Espada {adj}', 'Hacha {adj}', 'Martillo {adj}', 'Arco {adj}',
    'Daga {adj}', 'Lanza {adj}', 'Alabarda {adj}', 'Ballesta {adj}',
    'Cimitarra {adj}', 'Maza {adj}', 'Espadón {adj}', 'Látigo {adj}',
    // Élficas
    'Hoja Élfica {adj}', 'Filo Lunar {adj}', 'Arco de Seda {adj}',
    // Enanas
    'Rompecráneos {adj}', 'Pico de Guerra {adj}', 'Hacha Rúnica {adj}',
    // Hextech / Industriales
    'Pistón de Combate {adj}', 'Sierra Hex {adj}', 'Fusil de Éter {adj}',
    // Druídicas / Naturales
    'Bastón de Espinas {adj}', 'Guadaña de Raíz {adj}', 'Colmillo Tallado {adj}',
  ],
  armor: [
    'Armadura {adj}', 'Cota de mallas {adj}', 'Escudo {adj}',
    'Coraza {adj}', 'Armadura de placas {adj}', 'Jubón {adj}',
    // Élficas
    'Cota Élfica {adj}', 'Guardabrazos de Hoja {adj}',
    // Enanas
    'Peto Rúnico {adj}', 'Escudo de Forja {adj}',
    // Hextech / Industriales
    'Blindaje Hex {adj}', 'Exoesqueleto {adj}', 'Caparazón de Engranajes {adj}',
    // Druídicas / Naturales
    'Coraza de Corteza {adj}', 'Manto de Esporas {adj}', 'Piel de Bestia {adj}',
  ],
  potion: [
    'Poción {adj}', 'Elixir {adj}', 'Vial {adj}', 'Brebaje {adj}',
    'Tónico {adj}', 'Destilado {adj}', 'Extracto {adj}', 'Inyección {adj}',
    'Ampolla {adj}', 'Infusión {adj}', 'Suero {adj}', 'Néctar {adj}',
  ],
  scroll: [
    'Pergamino {adj}', 'Escritura {adj}', 'Grimorio {adj}',
    'Códice {adj}', 'Manuscrito {adj}', 'Tablilla Rúnica {adj}',
    'Esquema Hex {adj}', 'Pliego Arcano {adj}', 'Decreto {adj}',
    'Papiro {adj}', 'Hologlifo {adj}',
  ],
  wand: [
    'Varita {adj}', 'Cetro {adj}', 'Bastón {adj}',
    'Báculo {adj}', 'Cayado {adj}', 'Foco Arcano {adj}',
    'Conductor Hex {adj}', 'Rama Viviente {adj}', 'Puntero de Éter {adj}',
    'Vara de Hueso {adj}', 'Caduceo {adj}',
  ],
  ring: [
    'Anillo {adj}', 'Sortija {adj}', 'Banda {adj}',
    'Sello {adj}', 'Aro Rúnico {adj}', 'Alianza {adj}',
    'Circuito Hex {adj}', 'Eslabón {adj}', 'Anillo de Esporas {adj}',
    'Anillo de Hueso {adj}', 'Gema Engarzada {adj}',
  ],
  wondrous: [
    'Amuleto {adj}', 'Capa {adj}', 'Botas {adj}', 'Guantes {adj}',
    'Cinturón {adj}', 'Diadema {adj}', 'Orbe {adj}', 'Cristal {adj}',
    'Talismán {adj}', 'Máscara {adj}', 'Broche {adj}', 'Corona {adj}',
    'Medallón {adj}', 'Manto {adj}', 'Grebas {adj}', 'Tiara de Espinas {adj}',
  ],
  hextech: [
    'Implante Hex {adj}', 'Dispositivo {adj}', 'Módulo {adj}',
    'Canalizador {adj}', 'Prótesis {adj}', 'Servoarmadura {adj}',
    'Reactor de Éter {adj}', 'Ojo Mecánico {adj}', 'Brazo Hidráulico {adj}',
    'Núcleo de Datos {adj}', 'Turbina Arcana {adj}', 'Decodificador {adj}',
    'Interfaz Neural {adj}', 'Condensador Ley {adj}',
  ],
  memory: [
    'Fragmento de Memoria {adj}', 'Cristal Mnémico {adj}',
    'Eco Residual {adj}', 'Impronta Psíquica {adj}', 'Registro Temporal {adj}',
    'Sinapsis Cristalizada {adj}', 'Recuerdo Atrapado {adj}', 'Grabación de Éter {adj}',
    'Esfera de Reminiscencia {adj}', 'Holograma Mnémico {adj}',
  ],
  component: [
    'Componente {adj}', 'Núcleo {adj}', 'Catalizador {adj}',
    'Engranaje {adj}', 'Bobina de Éter {adj}', 'Filamento Arcano {adj}',
    'Fragmento de Ley {adj}', 'Condensador {adj}', 'Cristal de Poder {adj}',
    'Resina de Esporas {adj}', 'Esencia Destilada {adj}',
  ],
  key: [
    'Llave {adj}', 'Tarjeta de Acceso {adj}', 'Cristal de Acceso {adj}',
    'Cifra Rúnica {adj}', 'Sello de Paso {adj}', 'Glifo de Apertura {adj}',
    'Token Hex {adj}', 'Llave Ósea {adj}', 'Clave de Éter {adj}',
    'Contraseña Cristalizada {adj}', 'Insignia de Autorización {adj}',
  ],
  quest: [
    'Reliquia {adj}', 'Artefacto {adj}',
    'Vestigio {adj}', 'Legado {adj}', 'Tesoro {adj}',
    'Emblema {adj}', 'Estandarte {adj}', 'Idolo {adj}',
    'Sello Ancestral {adj}', 'Corazón de Othloria {adj}',
  ],
};

export const ITEM_ADJECTIVES: Record<ItemRarity, string[]> = {
  common: [
    'Simple', 'Básico', 'Menor', 'Ordinario', 'Modesto',
    'Funcional', 'Rústico', 'Práctico', 'Corriente', 'Humilde',
    'Gastado', 'Sencillo',
  ],
  uncommon: [
    'Encantado', 'Bendecido', 'Reforzado', 'Arcano', 'Misterioso',
    'Etéreo', 'Imbuido', 'Resonante', 'Forjado en Llamas', 'Tintado de Sombra',
    'Rúnico', 'Crepuscular',
  ],
  rare: [
    'Antiguo', 'Élfico', 'Enano', 'Sagrado', 'Prohibido', 'Maldito',
    'Micelial', 'Hextech', 'Abismal', 'Temporal', 'del Éter',
    'de Icor', 'Olvidado',
  ],
  very_rare: [
    'Supremo', 'Primordial', 'Celestial', 'Devastador', 'Eterno',
    'del Vacío', 'de la Fractura', 'Cataclísmico', 'Inmortal', 'Aberrante',
    'de las Profundidades', 'Devorador de Mundos',
  ],
  legendary: [
    'Legendario', 'Mítico', 'Divino', 'Cósmico', 'Trascendente',
    'del Heraldo', 'del Equilibrio', 'de la Raíz Eterna', 'del Éter Infinito',
    'Omnisciente', 'Apocalíptico', 'del Destino',
  ],
  artifact: [
    'del Mundo Antiguo', 'de los Dioses', 'del Origen', 'Primigenio',
    'de la Primera Era', 'del Tejido de la Realidad', 'del Pacto Olvidado',
    'de la Convergencia', 'del Fin de los Tiempos', 'del Despertar',
    'de Othloria',
  ],
};

// ============================================================================
// FUNCIONES DE GENERACIÓN
// ============================================================================

function rollDiceSimple(notation: string): number {
  const match = notation.match(/^(\d*)d(\d+)([+-]\d+)?$/i);
  if (!match) return 0;
  const count = match[1] ? parseInt(match[1]) : 1;
  const sides = parseInt(match[2]);
  const modifier = match[3] ? parseInt(match[3]) : 0;
  let total = 0;
  for (let i = 0; i < count; i++) {
    total += Math.floor(Math.random() * sides) + 1;
  }
  return total + modifier;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function getCRTable(cr: number): CRTreasureRange {
  return CR_TREASURE_TABLES.find(t => cr >= t.crMin && cr <= t.crMax) || CR_TREASURE_TABLES[0];
}

export function generateCoins(table: CoinTable): CoinReward {
  return {
    cp: table.cp ? rollDiceSimple(table.cp.dice) * table.cp.multiplier : 0,
    sp: table.sp ? rollDiceSimple(table.sp.dice) * table.sp.multiplier : 0,
    ep: table.ep ? rollDiceSimple(table.ep.dice) * table.ep.multiplier : 0,
    gp: table.gp ? rollDiceSimple(table.gp.dice) * table.gp.multiplier : 0,
    pp: table.pp ? rollDiceSimple(table.pp.dice) * table.pp.multiplier : 0,
  };
}

export function generateGems(crTable: CRTreasureRange): GemReward[] {
  if (crTable.gemTier.length === 0) return [];
  const count = rollDiceSimple(crTable.gemCount);
  const tierIndex = pickRandom(crTable.gemTier);
  const gemTable = GEM_TABLES[tierIndex] || GEM_TABLES[0];
  const gems: GemReward[] = [];
  for (let i = 0; i < count; i++) {
    gems.push({ ...pickRandom(gemTable) });
  }
  return gems;
}

export function generateArtObjects(crTable: CRTreasureRange): ArtObjectReward[] {
  if (crTable.artTier.length === 0) return [];
  const count = rollDiceSimple(crTable.artCount);
  const tierIndex = pickRandom(crTable.artTier);
  const artTable = ART_TABLES[tierIndex] || ART_TABLES[0];
  const arts: ArtObjectReward[] = [];
  for (let i = 0; i < count; i++) {
    arts.push({ ...pickRandom(artTable) });
  }
  return arts;
}

export function generateLoot(cr: number, isHoard: boolean): LootResult {
  const crTable = getCRTable(cr);
  const coinTable = isHoard ? crTable.hoard : crTable.individual;
  const coins = generateCoins(coinTable);

  const gems = isHoard ? generateGems(crTable) : (Math.random() > 0.7 ? [pickRandom(GEM_TABLES[pickRandom(crTable.gemTier)] || GEM_TABLES[0])] : []);
  const artObjects = isHoard ? generateArtObjects(crTable) : [];

  const coinValue = coins.cp / 100 + coins.sp / 10 + coins.ep / 2 + coins.gp + coins.pp * 10;
  const gemValue = gems.reduce((s, g) => s + g.value, 0);
  const artValue = artObjects.reduce((s, a) => s + a.value, 0);

  return {
    cr,
    isHoard,
    coins,
    gems,
    artObjects,
    totalValue: Math.round((coinValue + gemValue + artValue) * 100) / 100,
    timestamp: new Date().toISOString(),
  };
}

export function generateMagicItemName(itemType: ItemType, rarity: ItemRarity): string {
  const templates = ITEM_NAME_TEMPLATES[itemType] || ['Objeto {adj}'];
  const template = pickRandom(templates);
  const adjective = pickRandom(ITEM_ADJECTIVES[rarity]);
  return template.replace('{adj}', adjective);
}

export function getCompatibleProperties(itemType: ItemType, rarity: ItemRarity): MagicProperty[] {
  const rarityOrder: ItemRarity[] = ['common', 'uncommon', 'rare', 'very_rare', 'legendary', 'artifact'];
  const maxIndex = rarityOrder.indexOf(rarity);

  return MAGIC_PROPERTY_PREFIXES.filter(p => {
    const propIndex = rarityOrder.indexOf(p.rarity);
    return propIndex <= maxIndex && p.compatibleTypes.includes(itemType);
  });
}

export function generateRandomMagicItem(itemType: ItemType, rarity: ItemRarity): {
  name: string;
  property: MagicProperty | null;
  itemType: ItemType;
  rarity: ItemRarity;
} {
  const compatible = getCompatibleProperties(itemType, rarity);
  const property = compatible.length > 0 ? pickRandom(compatible) : null;
  const name = generateMagicItemName(itemType, rarity);

  return { name, property, itemType, rarity };
}
