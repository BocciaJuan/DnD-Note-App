/**
 * Tipos y modelos de datos para el Sistema de Gestión de Mazos
 * Incluye: Naipes Estándar, Tarot (Arcanos Mayores), Críticos y Pifias, Deck of Many Things
 */

// ============================================================================
// TIPOS BASE DE CARTAS Y MAZOS
// ============================================================================

export type DeckType = 'standard' | 'tarot' | 'critical_fumble' | 'deck_of_many_things';

export interface Card {
  id: string;
  name: string;
  description: string;
  imageSymbol: string;
  isRevealed: boolean;
  isFaceUp: boolean;
}

export interface Deck<T extends Card> {
  id: string;
  name: string;
  type: DeckType;
  cards: T[];
  drawnCards: T[];
  discardPile: T[];
}

// ============================================================================
// NAIPES ESTÁNDAR (Baraja de 52 cartas)
// ============================================================================

export type StandardSuit = 'hearts' | 'diamonds' | 'clubs' | 'spades';
export type StandardRank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export interface StandardCard extends Card {
  suit: StandardSuit;
  rank: StandardRank;
  value: number;
  color: 'red' | 'black';
}

export const SUIT_SYMBOLS: Record<StandardSuit, string> = {
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
  spades: '♠',
};

export const SUIT_COLORS: Record<StandardSuit, string> = {
  hearts: '#ef4444',
  diamonds: '#ef4444',
  clubs: '#1e293b',
  spades: '#1e293b',
};

export const STANDARD_RANKS: StandardRank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export const STANDARD_SUITS: StandardSuit[] = ['hearts', 'diamonds', 'clubs', 'spades'];

// ============================================================================
// TAROT - ARCANOS MAYORES
// ============================================================================

export interface TarotCard extends Card {
  number: number;
  numeralRoman: string;
  uprightMeaning: string;
  reversedMeaning: string;
  isReversed: boolean;
  element: string;
  keywords: string[];
  lore: string;
}

export interface TarotMajorArcana {
  number: number;
  name: string;
  numeralRoman: string;
  symbol: string;
  element: string;
  keywords: string[];
  uprightMeaning: string;
  reversedMeaning: string;
  lore: string;
}

export const TAROT_MAJOR_ARCANA: TarotMajorArcana[] = [
  {
    number: 0,
    name: 'El Loco',
    numeralRoman: '0',
    symbol: '🃏',
    element: 'Aire',
    keywords: ['Libertad', 'Aventura', 'Inocencia', 'Espontaneidad'],
    uprightMeaning: 'Nuevos comienzos, fe en el universo, un salto de fe. El aventurero que parte sin miedo hacia lo desconocido.',
    reversedMeaning: 'Imprudencia, riesgo innecesario, locura autodestructiva. Caminar al borde del abismo sin darse cuenta.',
    lore: 'El Loco camina al borde del precipicio con una rosa en la mano y un perro a sus pies. No teme porque aún no conoce el dolor del mundo. Es la carta del potencial puro, el aliento antes de la primera palabra, el silencio antes de la tormenta. En Othloria, representa a quienes cruzan las grietas del Glitch sin miedo — y sin protección.',
  },
  {
    number: 1,
    name: 'El Mago',
    numeralRoman: 'I',
    symbol: '🔮',
    element: 'Mercurio',
    keywords: ['Voluntad', 'Poder', 'Manifestación', 'Ingenio'],
    uprightMeaning: 'Dominio de los elementos, poder de manifestación. Todos los recursos están a tu disposición; solo falta la voluntad de actuar.',
    reversedMeaning: 'Manipulación, engaño, talentos desperdiciados. El poder sin propósito se convierte en charlatanería.',
    lore: 'Con una mano señalando al cielo y otra a la tierra, el Mago canaliza lo divino en lo material. Sobre su mesa yacen los cuatro elementos: espada, copa, vara y pentáculo. En la Red Ley de Othloria, los que dominan la tecnología Hextech son los nuevos Magos — pero el precio del poder siempre se cobra.',
  },
  {
    number: 2,
    name: 'La Sacerdotisa',
    numeralRoman: 'II',
    symbol: '🌙',
    element: 'Luna',
    keywords: ['Intuición', 'Misterio', 'Sabiduría oculta', 'Subconsciente'],
    uprightMeaning: 'Sabiduría interior, intuición profunda. Los secretos se revelan a quien sabe escuchar el silencio.',
    reversedMeaning: 'Secretos peligrosos, intuición bloqueada, conocimiento vedado. Lo que permanece oculto empieza a envenenar.',
    lore: 'Sentada entre dos pilares — uno negro y uno blanco — la Sacerdotisa guarda el velo entre lo conocido y lo misterioso. La luna a sus pies ilumina verdades que el sol no puede alcanzar. En Othloria, los Guardianes de la Naturaleza preservan este conocimiento ancestral, susurrando a las raíces del mundo.',
  },
  {
    number: 3,
    name: 'La Emperatriz',
    numeralRoman: 'III',
    symbol: '🌿',
    element: 'Venus',
    keywords: ['Abundancia', 'Fertilidad', 'Naturaleza', 'Creación'],
    uprightMeaning: 'Abundancia y creatividad florecen. La naturaleza provee, la vida se multiplica, el arte nace sin esfuerzo.',
    reversedMeaning: 'Dependencia, asfixia creativa, negligencia. La madre que no suelta, el jardín que se ahoga en su propia agua.',
    lore: 'Coronada de estrellas y rodeada de un campo de trigo dorado, la Emperatriz es la madre del mundo. Su trono está labrado en piedra viva y de su manto brotan flores. Representa la Raíz misma de Othloria — la fuerza vital que Aether-Dyne extrae sin piedad de los Núcleos Hex.',
  },
  {
    number: 4,
    name: 'El Emperador',
    numeralRoman: 'IV',
    symbol: '👑',
    element: 'Aries',
    keywords: ['Autoridad', 'Estructura', 'Control', 'Ley'],
    uprightMeaning: 'Orden, estabilidad, liderazgo firme. La estructura necesaria para construir un imperio.',
    reversedMeaning: 'Tiranía, rigidez, abuso de poder. El trono que se convierte en prisión tanto para el rey como para sus súbditos.',
    lore: 'El Emperador se sienta en un trono de piedra tallada con cabezas de carnero, símbolo de Aries y la voluntad marcial. Su armadura es impenetrable y su mirada no conoce la duda. En Othloria, Lord Vane encarna este arcano: orden absoluto a través de la tecnología Hextech, sin importar el coste humano.',
  },
  {
    number: 5,
    name: 'El Hierofante',
    numeralRoman: 'V',
    symbol: '⛪',
    element: 'Tauro',
    keywords: ['Tradición', 'Enseñanza', 'Fe', 'Conformidad'],
    uprightMeaning: 'Sabiduría tradicional, guía espiritual, aprendizaje formal. La cadena de conocimiento que une generaciones.',
    reversedMeaning: 'Dogmatismo, rebelión contra las normas, manipulación religiosa. Las cadenas de la tradición que asfixian lo nuevo.',
    lore: 'Entre dos acólitos arrodillados, el Hierofante levanta su mano en bendición. Las llaves cruzadas a sus pies abren las puertas del cielo y de la tierra. En Othloria, la Corona de Aethelgard mantiene las tradiciones antiguas — pero ¿qué valor tiene la tradición cuando la realidad misma se fragmenta?',
  },
  {
    number: 6,
    name: 'Los Amantes',
    numeralRoman: 'VI',
    symbol: '💕',
    element: 'Géminis',
    keywords: ['Elección', 'Unión', 'Armonía', 'Valores'],
    uprightMeaning: 'Amor verdadero, elecciones alineadas con el corazón. La unión de opuestos crea algo mayor que sus partes.',
    reversedMeaning: 'Desequilibrio, elección errónea, desalineación de valores. El amor que ciega y la decisión que se toma por las razones equivocadas.',
    lore: 'Bajo la luz de un ángel, dos figuras desnudas se miran. Detrás de una, el Árbol de la Vida; detrás de la otra, el Árbol del Conocimiento con la serpiente enroscada. En Othloria, esta carta representa la elección fundamental: ¿preservar la naturaleza o dominarla con tecnología?',
  },
  {
    number: 7,
    name: 'El Carro',
    numeralRoman: 'VII',
    symbol: '⚔️',
    element: 'Cáncer',
    keywords: ['Victoria', 'Determinación', 'Conquista', 'Voluntad'],
    uprightMeaning: 'Victoria por pura fuerza de voluntad. Control de fuerzas opuestas que tiran en direcciones contrarias.',
    reversedMeaning: 'Falta de dirección, agresión, derrota. Las riendas se sueltan y los caballos corren desbocados.',
    lore: 'Un guerrero coronado de estrellas conduce un carro tirado por dos esfinges — una negra y una blanca. No lleva riendas; las controla con la voluntad pura. En Othloria, la Resistencia cabalga este arcano: la determinación de liberar un mundo que se desmorona, contra toda probabilidad.',
  },
  {
    number: 8,
    name: 'La Fuerza',
    numeralRoman: 'VIII',
    symbol: '🦁',
    element: 'Leo',
    keywords: ['Coraje', 'Paciencia', 'Dominio interior', 'Compasión'],
    uprightMeaning: 'Coraje interior, dominio de los instintos. La verdadera fuerza no reside en los músculos sino en el espíritu.',
    reversedMeaning: 'Inseguridad, debilidad interior, brutalidad. La bestia interior que gana la batalla contra la razón.',
    lore: 'Una mujer cierra con delicadeza las fauces de un león. No hay violencia, solo convicción serena. El infinito sobre su cabeza indica que esta fuerza trasciende lo físico. En Othloria, Kaelen lucha esta batalla cada día: dominar la bestia que el Icor despierta en su interior.',
  },
  {
    number: 9,
    name: 'El Ermitaño',
    numeralRoman: 'IX',
    symbol: '🏔️',
    element: 'Virgo',
    keywords: ['Soledad', 'Búsqueda interior', 'Sabiduría', 'Guía'],
    uprightMeaning: 'Retiro necesario, búsqueda de verdad interior. La linterna ilumina solo un paso a la vez, pero es suficiente.',
    reversedMeaning: 'Aislamiento excesivo, paranoia, rechazo de la ayuda. El sabio que se pierde en su propia cueva.',
    lore: 'En la cima de una montaña nevada, el anciano levanta su linterna. Dentro brilla una estrella de seis puntas — la luz de la verdad. Su bastón marca el camino ya recorrido. En Othloria, los druidas de la Capilla Druídica caminan este sendero solitario, buscando respuestas en las raíces del mundo.',
  },
  {
    number: 10,
    name: 'La Rueda de la Fortuna',
    numeralRoman: 'X',
    symbol: '🎡',
    element: 'Júpiter',
    keywords: ['Destino', 'Ciclos', 'Cambio', 'Suerte'],
    uprightMeaning: 'Giro favorable del destino, nuevas oportunidades. Lo que sube debe bajar, pero también lo que baja puede subir.',
    reversedMeaning: 'Mala suerte, resistencia al cambio, ciclos rotos. Aferrarse a la rueda cuando debería soltarse.',
    lore: 'La gran rueda gira eternamente. En su corona, la esfinge de la sabiduría; ascendiendo, la serpiente del conocimiento; descendiendo, Anubis, señor de los muertos. Las letras TARO giran en su borde. En Othloria, el Glitch mismo es una rueda de la fortuna: altera la realidad sin distinción ni piedad.',
  },
  {
    number: 11,
    name: 'La Justicia',
    numeralRoman: 'XI',
    symbol: '⚖️',
    element: 'Libra',
    keywords: ['Equilibrio', 'Verdad', 'Ley', 'Consecuencias'],
    uprightMeaning: 'Justicia verdadera, karma en acción. Cada acción tiene su consecuencia; la balanza siempre se equilibra.',
    reversedMeaning: 'Injusticia, deshonestidad, falta de responsabilidad. La balanza trucada, el juicio parcial.',
    lore: 'Entre dos pilares, la Justicia sostiene la espada de la verdad en una mano y la balanza de la equidad en la otra. Su corona indica autoridad divina; el velo a sus espaldas oculta los misterios de la ley cósmica. En Othloria, la justicia es una mercancía escasa: ¿quién juzga al que controla la Red Ley?',
  },
  {
    number: 12,
    name: 'El Colgado',
    numeralRoman: 'XII',
    symbol: '🔄',
    element: 'Neptuno',
    keywords: ['Sacrificio', 'Nueva perspectiva', 'Pausa', 'Rendición'],
    uprightMeaning: 'Sacrificio voluntario, ver el mundo desde otra perspectiva. A veces hay que dejar de luchar para ganar.',
    reversedMeaning: 'Martirio innecesario, estancamiento, sacrificio sin propósito. Colgarse por orgullo cuando la cuerda ya no sostiene nada.',
    lore: 'Suspendido del Árbol del Mundo por un pie, el Colgado sonríe. Su halo dorado indica iluminación alcanzada a través de la rendición. El sacrificio de Odín en Yggdrasil resuena aquí. En Othloria, los que se exponen voluntariamente al Icor para salvar a otros caminan este sendero del sacrificio.',
  },
  {
    number: 13,
    name: 'La Muerte',
    numeralRoman: 'XIII',
    symbol: '💀',
    element: 'Escorpio',
    keywords: ['Transformación', 'Final', 'Renacimiento', 'Transición'],
    uprightMeaning: 'Transformación profunda, fin de un ciclo. Lo viejo muere para que lo nuevo nazca. No es el fin, sino la metamorfosis.',
    reversedMeaning: 'Resistencia al cambio, estancamiento, decadencia lenta. Aferrarse a lo muerto impide que nazca lo vivo.',
    lore: 'El jinete esquelético cabalga un caballo blanco. A su paso, reyes y plebeyos caen por igual. Pero en el horizonte, entre dos torres, el sol nace de nuevo. En Othloria, la Muerte camina por las grietas del Glitch: realidades enteras mueren y renacen en un parpadeo.',
  },
  {
    number: 14,
    name: 'La Templanza',
    numeralRoman: 'XIV',
    symbol: '🏺',
    element: 'Sagitario',
    keywords: ['Equilibrio', 'Paciencia', 'Moderación', 'Propósito'],
    uprightMeaning: 'Armonía y equilibrio, paciencia que da frutos. La mezcla perfecta de elementos opuestos crea algo sublime.',
    reversedMeaning: 'Exceso, impaciencia, desalineación. El alquimista que mezcla demasiado rápido y la poción explota.',
    lore: 'Un ángel vierte agua entre dos copas, creando un flujo infinito. Un pie en tierra, otro en agua: el equilibrio entre lo material y lo espiritual. El sendero dorado tras ella conduce a la corona del sol. En Othloria, la Templanza es la promesa de que el Éter y la Raíz pueden coexistir.',
  },
  {
    number: 15,
    name: 'El Diablo',
    numeralRoman: 'XV',
    symbol: '😈',
    element: 'Capricornio',
    keywords: ['Adicción', 'Materialismo', 'Esclavitud', 'Sombra'],
    uprightMeaning: 'Ataduras autoimpuestas, adicciones, materialismo. Las cadenas parecen fuertes pero están sueltas: podrían quitárselas si quisieran.',
    reversedMeaning: 'Liberación, confrontar la sombra, romper cadenas. Mirar al demonio a los ojos y descubrir que eres tú mismo.',
    lore: 'Baphomet se sienta sobre un bloque negro. A sus pies, dos figuras encadenadas con cadenas flojas. El pentagrama invertido en su frente representa la materia dominando al espíritu. En Othloria, Aether-Dyne es este Diablo: ofrece poder a través de la dependencia Hextech, y sus cadenas son doradas.',
  },
  {
    number: 16,
    name: 'La Torre',
    numeralRoman: 'XVI',
    symbol: '🗼',
    element: 'Marte',
    keywords: ['Destrucción', 'Revelación', 'Caos', 'Despertar'],
    uprightMeaning: 'Destrucción necesaria, verdades devastadoras. Lo que se construyó sobre cimientos falsos debe caer para que surja algo verdadero.',
    reversedMeaning: 'Desastre evitado (por poco), resistencia al colapso inevitable. Intentar sostener una torre que ya está cayendo.',
    lore: 'Un rayo golpea la corona de una torre construida sobre una roca. Dos figuras caen al vacío. 22 llamas en forma de Yod iluminan la catástrofe. En Othloria, la Torre es la profecía: cuando la Red Ley colapse y los Núcleos Hex se agoten, la civilización de Aethelgard caerá como esta torre.',
  },
  {
    number: 17,
    name: 'La Estrella',
    numeralRoman: 'XVII',
    symbol: '⭐',
    element: 'Acuario',
    keywords: ['Esperanza', 'Inspiración', 'Renovación', 'Serenidad'],
    uprightMeaning: 'Esperanza renovada tras la devastación. Las estrellas guían cuando todo lo demás se ha oscurecido.',
    reversedMeaning: 'Desesperanza, desconexión espiritual, fe perdida. La estrella que se apaga cuando más se necesita.',
    lore: 'Desnuda bajo las estrellas, una mujer vierte agua en la tierra y en el estanque. La gran estrella de ocho puntas brilla sobre ella, rodeada de siete estrellas menores. Es el momento de sanación después de la destrucción de la Torre. En Othloria, la Estrella es Lyra: la conexión con la naturaleza que puede sanar un mundo roto.',
  },
  {
    number: 18,
    name: 'La Luna',
    numeralRoman: 'XVIII',
    symbol: '🌕',
    element: 'Piscis',
    keywords: ['Ilusión', 'Miedo', 'Subconsciente', 'Engaño'],
    uprightMeaning: 'Ilusiones y miedos del subconsciente. El camino se oscurece; no todo es lo que parece bajo la luz de la luna.',
    reversedMeaning: 'Confusión que se disipa, verdades que emergen, superación de miedos. La niebla se levanta revelando el camino.',
    lore: 'La luna llena llora gotas doradas entre dos torres. Un perro y un lobo aúllan mientras un cangrejo emerge de las aguas del subconsciente. El sendero serpentea hacia un horizonte incierto. En Othloria, la Luna rige el Abismo: las ilusiones que acechan bajo la superficie, las verdades que el Glitch distorsiona.',
  },
  {
    number: 19,
    name: 'El Sol',
    numeralRoman: 'XIX',
    symbol: '☀️',
    element: 'Sol',
    keywords: ['Alegría', 'Éxito', 'Vitalidad', 'Claridad'],
    uprightMeaning: 'Alegría pura, éxito brillante, vitalidad desbordante. La verdad se revela bajo la luz del sol; no hay sombras donde esconderse.',
    reversedMeaning: 'Optimismo excesivo, quemaduras de la verdad, éxito temporal. El sol que ciega es tan peligroso como la oscuridad total.',
    lore: 'Un niño desnudo cabalga un caballo blanco bajo un sol radiante. Girasoles giran hacia la luz detrás de un muro de piedra. Es la inocencia victoriosa, la verdad que no necesita adornos. En Othloria, el Sol es la promesa de un mundo donde el Éter y la Raíz se reconcilian, donde la tecnología sirve a la vida.',
  },
  {
    number: 20,
    name: 'El Juicio',
    numeralRoman: 'XX',
    symbol: '📯',
    element: 'Plutón',
    keywords: ['Renacimiento', 'Absolución', 'Llamada interior', 'Evaluación'],
    uprightMeaning: 'Despertar, llamada al propósito superior. El juicio final no es castigo sino liberación. Los muertos se levantan transformados.',
    reversedMeaning: 'Auto-castigo, dudas, rechazo de la llamada interior. Ignorar la trompeta que convoca a una nueva vida.',
    lore: 'El ángel Gabriel toca su trompeta desde las nubes. Los muertos se levantan de sus tumbas de agua, brazos alzados al cielo. Es el llamado final, la evaluación de todo lo vivido. En Othloria, el Juicio representa el momento en que los héroes deben decidir: ¿salvar el mundo viejo o construir uno nuevo?',
  },
  {
    number: 21,
    name: 'El Mundo',
    numeralRoman: 'XXI',
    symbol: '🌍',
    element: 'Saturno',
    keywords: ['Completitud', 'Logro', 'Integración', 'Cierre'],
    uprightMeaning: 'Completitud, el ciclo se cierra con perfección. La danza cósmica integra todas las lecciones. El mundo entero es tuyo.',
    reversedMeaning: 'Incompletitud, metas no alcanzadas, atajos. El círculo que no se cierra, la danza que se detiene antes del último paso.',
    lore: 'Dentro de una corona de laureles, una figura danza con dos varas. En las cuatro esquinas, los guardianes del cosmos: ángel, águila, león y toro. Es la integración final, la unión de todos los opuestos. En Othloria, el Mundo es el final de la campaña: la posibilidad de un equilibrio donde el Éter, la Raíz, la tecnología y la naturaleza coexistan.',
  },
];

// ============================================================================
// CRÍTICOS Y PIFIAS
// ============================================================================

export type AttackType = 'melee' | 'ranged' | 'spell';

export interface CriticalFumbleCard extends Card {
  attackType: AttackType;
  isCritical: boolean;
  effect: string;
  mechanicalEffect: string;
  severity: 'minor' | 'moderate' | 'major' | 'devastating';
}

export interface CriticalFumbleResult {
  card: CriticalFumbleCard;
  attackType: AttackType;
  isCritical: boolean;
}

export const CRITICAL_HIT_EFFECTS: Record<AttackType, Omit<CriticalFumbleCard, keyof Card>[]> = {
  melee: [
    { attackType: 'melee', isCritical: true, severity: 'minor', effect: 'Golpe Brutal', mechanicalEffect: 'Daño máximo de los dados de arma (no tiras, simplemente toma el máximo). Aplica modificadores normalmente.' },
    { attackType: 'melee', isCritical: true, severity: 'minor', effect: 'Impacto Aturdidor', mechanicalEffect: 'Daño normal de crítico. El objetivo debe superar una salvación de CON CD 12 o queda aturdido hasta el final de su siguiente turno.' },
    { attackType: 'melee', isCritical: true, severity: 'moderate', effect: 'Corte Profundo', mechanicalEffect: 'Daño normal de crítico + 1d6 de sangrado. El objetivo sufre 1d4 de daño al inicio de cada turno hasta que alguien use una acción para detener la hemorragia (CD 10 Medicina).' },
    { attackType: 'melee', isCritical: true, severity: 'moderate', effect: 'Golpe Desestabilizador', mechanicalEffect: 'Daño normal de crítico. El objetivo es derribado (prone) y suelta un objeto que lleve en la mano (elección del DM).' },
    { attackType: 'melee', isCritical: true, severity: 'major', effect: 'Evisceración', mechanicalEffect: 'Tira el triple de los dados de daño del arma en vez del doble. El objetivo tiene desventaja en tiradas de ataque hasta el final de su siguiente turno.' },
    { attackType: 'melee', isCritical: true, severity: 'major', effect: 'Rotura de Armadura', mechanicalEffect: 'Daño normal de crítico. La CA del objetivo se reduce permanentemente en 1 (hasta que se repare la armadura) si lleva armadura no mágica. Si es armadura mágica, se reduce en 1 hasta un descanso largo.' },
    { attackType: 'melee', isCritical: true, severity: 'devastating', effect: 'Decapitación Parcial', mechanicalEffect: 'Tira el triple de los dados de daño del arma. Si el objetivo queda con menos de la mitad de sus PG máximos, queda incapacitado (stunned) durante 1 minuto (salvación de CON CD 15 al final de cada turno).' },
    { attackType: 'melee', isCritical: true, severity: 'devastating', effect: 'Golpe de Gracia', mechanicalEffect: 'Daño máximo posible de la tirada de crítico (sin tirar dados). Si el objetivo tiene menos de 30 PG tras el daño, debe hacer una salvación de muerte como si llegara a 0 PG (CD 10 CON o cae a 0).' },
  ],
  ranged: [
    { attackType: 'ranged', isCritical: true, severity: 'minor', effect: 'Tiro Certero', mechanicalEffect: 'Daño máximo de los dados de arma. Aplica modificadores normalmente.' },
    { attackType: 'ranged', isCritical: true, severity: 'minor', effect: 'Disparo Atravesante', mechanicalEffect: 'Daño normal de crítico. Si hay otro enemigo directamente detrás del objetivo (a 5 pies), ese enemigo sufre el daño del arma sin modificadores.' },
    { attackType: 'ranged', isCritical: true, severity: 'moderate', effect: 'Flecha en la Rodilla', mechanicalEffect: 'Daño normal de crítico. La velocidad del objetivo se reduce a la mitad durante 1 minuto. Salvación de CON CD 12 al final de cada turno para terminar el efecto.' },
    { attackType: 'ranged', isCritical: true, severity: 'moderate', effect: 'Impacto en Punto Vital', mechanicalEffect: 'Daño normal de crítico + 2d6 adicionales. El objetivo no puede usar reacciones hasta el inicio de su siguiente turno.' },
    { attackType: 'ranged', isCritical: true, severity: 'major', effect: 'Disparo al Ojo', mechanicalEffect: 'Triple de los dados de daño. El objetivo queda cegado durante 1d4 rondas (salvación de CON CD 14 al final de cada turno para terminar).' },
    { attackType: 'ranged', isCritical: true, severity: 'major', effect: 'Disparo Desmoralizante', mechanicalEffect: 'Daño normal de crítico. El objetivo y todos los enemigos a 10 pies deben superar una salvación de SAB CD 13 o quedan asustados del atacante hasta el final de su siguiente turno.' },
    { attackType: 'ranged', isCritical: true, severity: 'devastating', effect: 'Tiro a Través del Corazón', mechanicalEffect: 'Triple de dados de daño + el objetivo tiene vulnerabilidad al siguiente ataque que reciba (antes de su siguiente turno).' },
    { attackType: 'ranged', isCritical: true, severity: 'devastating', effect: 'Disparo Imposible', mechanicalEffect: 'Daño máximo de crítico. Ignora resistencias al tipo de daño del arma. Si el objetivo es un hechicero con concentración, pierde la concentración automáticamente.' },
  ],
  spell: [
    { attackType: 'spell', isCritical: true, severity: 'minor', effect: 'Canalización Potenciada', mechanicalEffect: 'Daño máximo de los dados del hechizo. Aplica modificadores normalmente.' },
    { attackType: 'spell', isCritical: true, severity: 'minor', effect: 'Resonancia Arcana', mechanicalEffect: 'Daño normal de crítico. El siguiente hechizo que lances antes del final de tu siguiente turno tiene +2 a la CD de salvación.' },
    { attackType: 'spell', isCritical: true, severity: 'moderate', effect: 'Sobrecarga Elemental', mechanicalEffect: 'Daño normal de crítico. El objetivo gana vulnerabilidad al tipo de daño del hechizo hasta el final de tu siguiente turno.' },
    { attackType: 'spell', isCritical: true, severity: 'moderate', effect: 'Ruptura de Protecciones', mechanicalEffect: 'Daño normal de crítico. Si el objetivo tiene resistencia mágica o inmunidad a un efecto del hechizo, esa resistencia se reduce un nivel (inmunidad→resistencia→normal) hasta el final de tu siguiente turno.' },
    { attackType: 'spell', isCritical: true, severity: 'major', effect: 'Tormenta Arcana', mechanicalEffect: 'Triple de dados de daño. Todos los enemigos a 5 pies del objetivo sufren la mitad del daño del hechizo.' },
    { attackType: 'spell', isCritical: true, severity: 'major', effect: 'Drenaje Vital', mechanicalEffect: 'Daño normal de crítico. Recuperas PG iguales a la mitad del daño infligido (máximo tus PG máximos).' },
    { attackType: 'spell', isCritical: true, severity: 'devastating', effect: 'Colapso Dimensional', mechanicalEffect: 'Triple de dados de daño. El objetivo es transportado 30 pies en una dirección aleatoria (tira 1d8 para dirección). Si aparece dentro de un objeto sólido, sufre 4d6 de daño de fuerza adicional.' },
    { attackType: 'spell', isCritical: true, severity: 'devastating', effect: 'Nova Arcana', mechanicalEffect: 'Daño máximo de crítico. El espacio del objetivo se llena de energía residual: se convierte en terreno difícil y cualquiera que entre sufre 2d6 de daño del tipo del hechizo durante 1 minuto.' },
  ],
};

export const FUMBLE_EFFECTS: Record<AttackType, Omit<CriticalFumbleCard, keyof Card>[]> = {
  melee: [
    { attackType: 'melee', isCritical: false, severity: 'minor', effect: 'Tropiezo', mechanicalEffect: 'Pierdes el equilibrio. Tu velocidad se reduce a la mitad hasta el final de tu siguiente turno.' },
    { attackType: 'melee', isCritical: false, severity: 'minor', effect: 'Agarre Flojo', mechanicalEffect: 'El arma gira en tu mano. Tienes desventaja en tu siguiente tirada de ataque.' },
    { attackType: 'melee', isCritical: false, severity: 'moderate', effect: 'Sobrepaso', mechanicalEffect: 'Te pasas de largo. El objetivo puede usar su reacción para hacer un ataque de oportunidad contra ti.' },
    { attackType: 'melee', isCritical: false, severity: 'moderate', effect: 'Golpe Amigo', mechanicalEffect: 'Si hay un aliado adyacente al objetivo, tira el daño del arma: tu aliado sufre la mitad de ese daño (redondeado hacia abajo).' },
    { attackType: 'melee', isCritical: false, severity: 'major', effect: 'Arma Trabada', mechanicalEffect: 'Tu arma se clava en el suelo/pared/escudo enemigo. Necesitas usar tu acción del siguiente turno (o una acción bonus con FUE CD 12) para recuperarla.' },
    { attackType: 'melee', isCritical: false, severity: 'major', effect: 'Lesión Muscular', mechanicalEffect: 'Te desgarras un músculo con el esfuerzo. Sufres 1d4 de daño y tienes desventaja en tiradas de ataque de FUE hasta el final de tu siguiente turno.' },
    { attackType: 'melee', isCritical: false, severity: 'devastating', effect: 'Caída Estrepitosa', mechanicalEffect: 'Caes al suelo (prone). Provocas ataques de oportunidad de todos los enemigos adyacentes. Levantarte consume la mitad de tu movimiento.' },
    { attackType: 'melee', isCritical: false, severity: 'devastating', effect: 'Autolesión Brutal', mechanicalEffect: 'Te golpeas a ti mismo. Sufres el daño completo de tu arma + modificadores. Si esto te deja a 0 PG, caes inconsciente de la vergüenza.' },
  ],
  ranged: [
    { attackType: 'ranged', isCritical: false, severity: 'minor', effect: 'Cuerda Suelta', mechanicalEffect: 'La cuerda del arco se afloja (o el mecanismo falla). Tu siguiente ataque con esta arma tiene desventaja.' },
    { attackType: 'ranged', isCritical: false, severity: 'minor', effect: 'Munición Perdida', mechanicalEffect: 'Desperdicias munición. Pierdes 1d4 flechas/virotes/balas adicionales del carcaj (se caen, se rompen, etc.).' },
    { attackType: 'ranged', isCritical: false, severity: 'moderate', effect: 'Disparo Salvaje', mechanicalEffect: 'El proyectil sale volando en una dirección aleatoria. Si hay un aliado a 5 pies del objetivo, tira un ataque contra ese aliado.' },
    { attackType: 'ranged', isCritical: false, severity: 'moderate', effect: 'Retroceso Brutal', mechanicalEffect: 'El retroceso del arma te golpea. Sufres 1d4 de daño contundente y debes superar CON CD 10 o quedas aturdido hasta el final de tu turno actual.' },
    { attackType: 'ranged', isCritical: false, severity: 'major', effect: 'Arma Encasquillada', mechanicalEffect: 'El arma se atasca o la cuerda se rompe. Necesitas usar una acción para repararla (DES CD 12). Hasta entonces, no puedes usar esa arma.' },
    { attackType: 'ranged', isCritical: false, severity: 'major', effect: 'Posición Comprometida', mechanicalEffect: 'Tu posición queda expuesta. Todos los ataques contra ti tienen ventaja hasta el inicio de tu siguiente turno.' },
    { attackType: 'ranged', isCritical: false, severity: 'devastating', effect: 'Rebote Catastrófico', mechanicalEffect: 'El proyectil rebota directamente hacia ti. Sufres el daño completo del arma como si te hubieran disparado.' },
    { attackType: 'ranged', isCritical: false, severity: 'devastating', effect: 'Explosión del Arma', mechanicalEffect: 'El arma explota en tus manos. Sufres 2d6 de daño y el arma queda destruida (si no es mágica) o inutilizable hasta un descanso largo (si es mágica).' },
  ],
  spell: [
    { attackType: 'spell', isCritical: false, severity: 'minor', effect: 'Chisporroteo Arcano', mechanicalEffect: 'El hechizo falla con una explosión de chispas inofensivas. Todos a 10 pies saben tu posición (si estabas oculto, dejas de estarlo).' },
    { attackType: 'spell', isCritical: false, severity: 'minor', effect: 'Retroceso Mágico', mechanicalEffect: 'La energía mágica te empuja 5 pies hacia atrás. Si hay algo detrás de ti, sufres 1d4 de daño contundente.' },
    { attackType: 'spell', isCritical: false, severity: 'moderate', effect: 'Cortocircuito Arcano', mechanicalEffect: 'La magia se dispersa caóticamente. El siguiente hechizo que lances antes de tu próximo descanso corto cuesta un espacio de hechizo un nivel superior al normal.' },
    { attackType: 'spell', isCritical: false, severity: 'moderate', effect: 'Inversión Elemental', mechanicalEffect: 'El hechizo cambia de elemento aleatoriamente (tira 1d4: 1=fuego, 2=frío, 3=rayo, 4=ácido) y golpea al aliado más cercano al objetivo por la mitad del daño.' },
    { attackType: 'spell', isCritical: false, severity: 'major', effect: 'Implosión de Maná', mechanicalEffect: 'La energía colapsa sobre ti. Sufres 2d8 de daño de fuerza y debes hacer una salvación de CON CD 13 para mantener la concentración en cualquier hechizo activo.' },
    { attackType: 'spell', isCritical: false, severity: 'major', effect: 'Fisura Temporal', mechanicalEffect: 'El tiempo se distorsiona a tu alrededor. Pierdes tu siguiente turno completamente (no puedes tomar acciones, acciones bonus, ni reacciones hasta el final de tu siguiente turno).' },
    { attackType: 'spell', isCritical: false, severity: 'devastating', effect: 'Oleada de Magia Salvaje', mechanicalEffect: 'Tira en la tabla de Magia Salvaje del PHB. El efecto se centra en ti. Si no usas la tabla, todos (aliados y enemigos) a 20 pies sufren 3d6 de daño de fuerza.' },
    { attackType: 'spell', isCritical: false, severity: 'devastating', effect: 'Quemadura de Canales', mechanicalEffect: 'Tus canales mágicos se queman. Sufres 3d6 de daño psíquico, pierdes el espacio de hechizo del nivel más alto que te quede, y no puedes lanzar hechizos de nivel 1+ hasta completar un descanso corto.' },
  ],
};

// ============================================================================
// DECK OF MANY THINGS (Versión 2024 D&D)
// ============================================================================

export interface DeckOfManyThingsCard extends Card {
  effect: string;
  mechanicalEffect: string;
  isPositive: boolean;
  category: 'stars' | 'moons' | 'suns' | 'voids';
  originalName: string;
}

export interface DrawDeclaration {
  characterName: string;
  numberOfCards: number;
  drawnCards: DeckOfManyThingsCard[];
  isComplete: boolean;
  timestamp: string;
}

export const DECK_OF_MANY_THINGS_CARDS: Omit<DeckOfManyThingsCard, keyof Card>[] = [
  // === CARTAS POSITIVAS ===
  {
    originalName: 'Balance',
    effect: 'Equilibrio',
    mechanicalEffect: 'Tu alineamiento cambia. Si eras bueno, te conviertes en malvado; si eras malvado, en bueno. Si eras neutral, el DM determina el nuevo alineamiento. Este cambio es instantáneo y no puede ser revertido excepto por un hechizo de Deseo.',
    isPositive: false,
    category: 'moons',
  },
  {
    originalName: 'Comet',
    effect: 'Cometa',
    mechanicalEffect: 'Si derrotas en solitario al siguiente monstruo o grupo de monstruos hostiles que encuentres, ganas suficientes puntos de experiencia para subir un nivel. De lo contrario, esta carta no tiene efecto. El combate debe ser legítimo y sin ayuda de tus compañeros.',
    isPositive: true,
    category: 'stars',
  },
  {
    originalName: 'Donjon',
    effect: 'Mazmorra',
    mechanicalEffect: 'Desapareces y quedas encerrado en un estado de animación suspendida en una esfera extradimensional. Todo lo que llevaras encima permanece en el espacio que ocupabas. Permaneces allí hasta que eres encontrado y liberado. Los hechizos de adivinación no pueden localizarte, pero un hechizo de Deseo sí puede revelar tu ubicación. No envejeces mientras estás atrapado.',
    isPositive: false,
    category: 'voids',
  },
  {
    originalName: 'Euryale',
    effect: 'Euríale',
    mechanicalEffect: 'La carta te maldice con la medusa. Sufres una penalización de -2 a todas las tiradas de salvación. Solo un dios o la magia de la carta El Destino puede poner fin a esta maldición. La penalización se aplica a TODAS las salvaciones, no solo a un tipo.',
    isPositive: false,
    category: 'voids',
  },
  {
    originalName: 'Fates',
    effect: 'El Destino',
    mechanicalEffect: 'El tejido de la realidad se deshace y se vuelve a tejer. Puedes evitar o borrar un evento como si nunca hubiera ocurrido. Puedes usar esta carta inmediatamente o guardarla para usarla en cualquier momento antes de morir. Literalmente reescribes la historia — cualquier evento, sin importar cuán lejano.',
    isPositive: true,
    category: 'suns',
  },
  {
    originalName: 'Flames',
    effect: 'Llamas',
    mechanicalEffect: 'Un poderoso diablo se convierte en tu enemigo. El diablo busca tu ruina y te acosa, saboreando tu sufrimiento antes de intentar matarte. Este antagonismo dura hasta que tú o el diablo seáis destruidos. El diablo es un mínimo de CR 9 (a discreción del DM).',
    isPositive: false,
    category: 'voids',
  },
  {
    originalName: 'Fool',
    effect: 'El Bufón',
    mechanicalEffect: 'Pierdes 10.000 XP, descartas esta carta y roba otra del mazo. La pérdida de XP NO puede reducir tu nivel; si no tienes suficiente XP, quedas a 0 XP en tu nivel actual. La segunda carta robada cuenta contra tu declaración.',
    isPositive: false,
    category: 'moons',
  },
  {
    originalName: 'Gem',
    effect: 'Gema',
    mechanicalEffect: 'Recibes 25 piezas de joyería valoradas en 2.000 po cada una, o 50 gemas valoradas en 1.000 po cada una (tu elección). Aparecen a tus pies o en el espacio desocupado más cercano. Valor total: 50.000 po.',
    isPositive: true,
    category: 'stars',
  },
  {
    originalName: 'Jester',
    effect: 'El Bufón Alegre',
    mechanicalEffect: 'Ganas 10.000 XP, o puedes robar dos cartas más del mazo (las cartas adicionales cuentan contra tu declaración). La experiencia puede hacerte subir de nivel inmediatamente si alcanzas el umbral necesario.',
    isPositive: true,
    category: 'stars',
  },
  {
    originalName: 'Key',
    effect: 'Llave',
    mechanicalEffect: 'Un arma mágica rara o más rara aparece en tus manos. El DM elige el arma. El arma es apropiada para tu clase y nivel. Debe ser un arma que puedas empuñar, no simplemente cualquier arma.',
    isPositive: true,
    category: 'stars',
  },
  {
    originalName: 'Knight',
    effect: 'Caballero',
    mechanicalEffect: 'Ganas el servicio de un guerrero de nivel 4 que aparece en un espacio que elijas a 30 pies de ti. El guerrero es de la misma raza que tú y te sirve lealmente hasta la muerte, creyendo que el destino lo ha enviado para servirte. Tú controlas este personaje.',
    isPositive: true,
    category: 'stars',
  },
  {
    originalName: 'Moon',
    effect: 'Luna',
    mechanicalEffect: 'Se te otorgan 1d3 usos del hechizo Deseo. Estos usos funcionan exactamente como el hechizo y están sujetos a las mismas reglas y riesgos de estrés por uso más allá del efecto básico.',
    isPositive: true,
    category: 'suns',
  },
  {
    originalName: 'Puzzle',
    effect: 'Rompecabezas',
    mechanicalEffect: 'Tu Inteligencia se reduce permanentemente en 1d4+1 puntos (mínimo 1). Esta reducción no puede ser restaurada excepto por la magia de la carta El Destino o un hechizo de Deseo.',
    isPositive: false,
    category: 'voids',
  },
  {
    originalName: 'Rogue',
    effect: 'Pícaro',
    mechanicalEffect: 'Un PNJ que era tu aliado se vuelve tu enemigo en secreto. La identidad del traidor no se revela; el DM determina quién es. La traición no es inmediata — el antiguo aliado trabaja contra tus intereses de forma oculta hasta que sea descubierto.',
    isPositive: false,
    category: 'moons',
  },
  {
    originalName: 'Ruin',
    effect: 'Ruina',
    mechanicalEffect: 'Toda forma de riqueza que posees, incluyendo propiedades, joyas, objetos no mágicos de valor, y dinero, desaparece. No pierdes objetos mágicos. El dinero se va instantáneamente, las propiedades se deterioran en 1d4 días.',
    isPositive: false,
    category: 'voids',
  },
  {
    originalName: 'Skull',
    effect: 'Calavera',
    mechanicalEffect: 'Invocas un Avatar de la Muerte — un segador espectral (stats en el DMG). Aparece a 10 pies de ti y te ataca. La criatura solo puede ser dañada por TI; si alguien más intenta ayudarte, esa persona invoca a su propio Avatar. Si te mata, no puedes ser resucitado por ningún medio excepto un Deseo.',
    isPositive: false,
    category: 'voids',
  },
  {
    originalName: 'Star',
    effect: 'Estrella',
    mechanicalEffect: 'Aumenta una de tus características en 2. La característica puede exceder 20 pero no puede exceder 24. Tú eliges qué característica aumentar. Este aumento es permanente.',
    isPositive: true,
    category: 'suns',
  },
  {
    originalName: 'Sun',
    effect: 'Sol',
    mechanicalEffect: 'Ganas 50.000 XP y un objeto maravilloso (determinado aleatoriamente o elegido por el DM) aparece en tus manos. La experiencia puede hacerte subir múltiples niveles si es suficiente.',
    isPositive: true,
    category: 'suns',
  },
  {
    originalName: 'Talons',
    effect: 'Garras',
    mechanicalEffect: 'Cada objeto mágico que llevas puesto o que posees se desintegra. Los artefactos no se destruyen pero desaparecen — su ubicación queda a criterio del DM. Esto incluye objetos en bolsas de contención, espacios extradimensionales, etc.',
    isPositive: false,
    category: 'voids',
  },
  {
    originalName: 'Throne',
    effect: 'Trono',
    mechanicalEffect: 'Ganas competencia en la habilidad de Persuasión y duplicas tu bono de competencia (expertise) en esa habilidad. Además, ganas la propiedad legítima de una pequeña fortaleza en algún lugar del mundo. Sin embargo, actualmente está ocupada por monstruos que debes limpiar.',
    isPositive: true,
    category: 'stars',
  },
  {
    originalName: 'Void',
    effect: 'Vacío',
    mechanicalEffect: 'Tu alma es arrancada de tu cuerpo y contenida en un objeto en un lugar de elección del DM. Uno o más seres poderosos guardan el lugar. Tu cuerpo queda incapacitado. Un hechizo de Deseo puede revelar la ubicación de tu alma. Robar más cartas del mazo no funciona hasta que tu alma sea restaurada.',
    isPositive: false,
    category: 'voids',
  },
  {
    originalName: 'The Fates',
    effect: 'Las Parcas',
    mechanicalEffect: 'El tejido de la realidad se retuerce a tu favor. Puedes borrar las consecuencias de cualquier carta previamente robada del Mazo de Muchas Cosas, como si nunca la hubieras robado. Esta carta se puede guardar y usar en cualquier momento futuro.',
    isPositive: true,
    category: 'suns',
  },
];

// ============================================================================
// FUNCIONES AUXILIARES
// ============================================================================

export function createStandardDeck(): StandardCard[] {
  const cards: StandardCard[] = [];
  let id = 0;

  for (const suit of STANDARD_SUITS) {
    for (const rank of STANDARD_RANKS) {
      const value = rank === 'A' ? 14
        : rank === 'K' ? 13
        : rank === 'Q' ? 12
        : rank === 'J' ? 11
        : parseInt(rank);

      cards.push({
        id: `standard-${id++}`,
        name: `${rank} de ${suit === 'hearts' ? 'Corazones' : suit === 'diamonds' ? 'Diamantes' : suit === 'clubs' ? 'Tréboles' : 'Picas'}`,
        description: `${rank}${SUIT_SYMBOLS[suit]}`,
        imageSymbol: SUIT_SYMBOLS[suit],
        isRevealed: false,
        isFaceUp: false,
        suit,
        rank,
        value,
        color: suit === 'hearts' || suit === 'diamonds' ? 'red' : 'black',
      });
    }
  }

  return cards;
}

export function shuffleDeck<T>(cards: T[]): T[] {
  const shuffled = [...cards];
  // Fisher-Yates shuffle
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function drawCard<T>(cards: T[]): { card: T; remaining: T[] } | null {
  if (cards.length === 0) return null;
  const [card, ...remaining] = cards;
  return { card, remaining };
}

export function createTarotDeck(): TarotCard[] {
  return TAROT_MAJOR_ARCANA.map((arcana, index) => ({
    id: `tarot-${index}`,
    name: arcana.name,
    description: arcana.uprightMeaning,
    imageSymbol: arcana.symbol,
    isRevealed: false,
    isFaceUp: false,
    number: arcana.number,
    numeralRoman: arcana.numeralRoman,
    uprightMeaning: arcana.uprightMeaning,
    reversedMeaning: arcana.reversedMeaning,
    isReversed: Math.random() > 0.5,
    element: arcana.element,
    keywords: arcana.keywords,
    lore: arcana.lore,
  }));
}

export function createCriticalFumbleCard(
  attackType: AttackType,
  isCritical: boolean
): CriticalFumbleCard {
  const effects = isCritical ? CRITICAL_HIT_EFFECTS[attackType] : FUMBLE_EFFECTS[attackType];
  const randomEffect = effects[Math.floor(Math.random() * effects.length)];

  return {
    id: `cf-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    name: randomEffect.effect,
    description: randomEffect.mechanicalEffect,
    imageSymbol: isCritical ? '⚔️' : '💥',
    isRevealed: true,
    isFaceUp: true,
    ...randomEffect,
  };
}

export function createDeckOfManyThings(): DeckOfManyThingsCard[] {
  return DECK_OF_MANY_THINGS_CARDS.map((card, index) => ({
    id: `domt-${index}`,
    name: card.effect,
    description: card.mechanicalEffect,
    imageSymbol: card.isPositive ? '✨' : '🌑',
    isRevealed: false,
    isFaceUp: false,
    ...card,
  }));
}
