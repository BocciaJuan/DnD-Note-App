/**
 * Motor de tirada de dados para D&D 5e
 * Soporta notación estándar y cálculo de probabilidades para el Heatmeter
 */

export interface DiceRoll {
  notation: string;           // Notación original (ej: "2d6+3")
  dice: number[];             // Resultados individuales de cada dado
  modifier: number;           // Modificador numérico
  total: number;              // Resultado total
  min: number;                // Mínimo posible
  max: number;                // Máximo posible
  heatPercentage: number;     // Porcentaje para el Heatmeter (0-100)
  isCritical: boolean;        // Si es un crítico natural (d20 = 20)
  isFumble: boolean;          // Si es una pifia natural (d20 = 1)
}

export interface DiceNotation {
  count: number;              // Número de dados
  sides: number;              // Caras del dado
  modifier: number;           // Modificador (+/-)
}

/**
 * Parsea una notación de dados estándar
 * Soporta: "1d20", "2d6+3", "4d6-2", "d8", "3d10+5"
 */
export function parseNotation(notation: string): DiceNotation {
  const regex = /^(\d*)d(\d+)([+-]\d+)?$/i;
  const match = notation.trim().match(regex);

  if (!match) {
    throw new Error(`Notación de dados inválida: ${notation}`);
  }

  const count = match[1] ? parseInt(match[1], 10) : 1;
  const sides = parseInt(match[2], 10);
  const modifier = match[3] ? parseInt(match[3], 10) : 0;

  if (count < 1 || sides < 1) {
    throw new Error('El número de dados y caras debe ser al menos 1');
  }

  return { count, sides, modifier };
}

/**
 * Genera un número aleatorio entre min y max (inclusive)
 */
function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Realiza una tirada de dados
 */
export function rollDice(notation: string): DiceRoll {
  const parsed = parseNotation(notation);
  const dice: number[] = [];

  // Tirar cada dado
  for (let i = 0; i < parsed.count; i++) {
    dice.push(randomInt(1, parsed.sides));
  }

  // Calcular totales
  const diceSum = dice.reduce((a, b) => a + b, 0);
  const total = diceSum + parsed.modifier;

  // Calcular mínimo y máximo posibles
  const min = parsed.count + parsed.modifier;
  const max = (parsed.count * parsed.sides) + parsed.modifier;

  // Calcular porcentaje de "calor" para el Heatmeter
  const range = max - min;
  const heatPercentage = range > 0 ? ((total - min) / range) * 100 : 100;

  // Detectar críticos y pifias (solo para d20)
  const isCritical = parsed.sides === 20 && parsed.count === 1 && dice[0] === 20;
  const isFumble = parsed.sides === 20 && parsed.count === 1 && dice[0] === 1;

  return {
    notation,
    dice,
    modifier: parsed.modifier,
    total,
    min,
    max,
    heatPercentage: Math.round(heatPercentage * 100) / 100,
    isCritical,
    isFumble,
  };
}

/**
 * Realiza múltiples tiradas
 */
export function rollMultiple(notation: string, times: number): DiceRoll[] {
  const rolls: DiceRoll[] = [];
  for (let i = 0; i < times; i++) {
    rolls.push(rollDice(notation));
  }
  return rolls;
}

/**
 * Tirada con ventaja (mejor de dos d20)
 */
export function rollWithAdvantage(modifier: number = 0): DiceRoll {
  const roll1 = randomInt(1, 20);
  const roll2 = randomInt(1, 20);
  const best = Math.max(roll1, roll2);
  const total = best + modifier;

  return {
    notation: `d20+${modifier} (Ventaja)`,
    dice: [roll1, roll2],
    modifier,
    total,
    min: 1 + modifier,
    max: 20 + modifier,
    heatPercentage: ((total - (1 + modifier)) / (19)) * 100,
    isCritical: best === 20,
    isFumble: best === 1,
  };
}

/**
 * Tirada con desventaja (peor de dos d20)
 */
export function rollWithDisadvantage(modifier: number = 0): DiceRoll {
  const roll1 = randomInt(1, 20);
  const roll2 = randomInt(1, 20);
  const worst = Math.min(roll1, roll2);
  const total = worst + modifier;

  return {
    notation: `d20+${modifier} (Desventaja)`,
    dice: [roll1, roll2],
    modifier,
    total,
    min: 1 + modifier,
    max: 20 + modifier,
    heatPercentage: ((total - (1 + modifier)) / (19)) * 100,
    isCritical: worst === 20,
    isFumble: worst === 1,
  };
}

/**
 * Calcula el color del Heatmeter basado en el porcentaje
 */
export function getHeatColor(percentage: number): {
  primary: string;
  secondary: string;
  label: string;
} {
  if (percentage === 0) {
    return {
      primary: '#00FFFF',
      secondary: '#0891B2',
      label: 'Frío',
    };
  }
  if (percentage < 25) {
    return {
      primary: '#38BDF8',
      secondary: '#0EA5E9',
      label: 'Bajo',
    };
  }
  if (percentage < 50) {
    return {
      primary: '#FBBF24',
      secondary: '#F59E0B',
      label: 'Tibio',
    };
  }
  if (percentage < 75) {
    return {
      primary: '#F97316',
      secondary: '#EA580C',
      label: 'Caliente',
    };
  }
  if (percentage < 100) {
    return {
      primary: '#EF4444',
      secondary: '#DC2626',
      label: 'Muy Caliente',
    };
  }
  return {
    primary: '#FFFFFF',
    secondary: '#F87171',
    label: 'Crítico',
  };
}

/**
 * Genera estadísticas de distribución para una notación de dados
 */
export function calculateDistribution(notation: string, samples: number = 10000): {
  mean: number;
  median: number;
  mode: number;
  stdDev: number;
  percentiles: Record<number, number>;
} {
  const rolls: number[] = [];

  for (let i = 0; i < samples; i++) {
    rolls.push(rollDice(notation).total);
  }

  rolls.sort((a, b) => a - b);

  // Media
  const mean = rolls.reduce((a, b) => a + b, 0) / samples;

  // Mediana
  const median = samples % 2 === 0
    ? (rolls[samples / 2 - 1] + rolls[samples / 2]) / 2
    : rolls[Math.floor(samples / 2)];

  // Moda
  const frequency: Record<number, number> = {};
  let maxFreq = 0;
  let mode = rolls[0];
  for (const roll of rolls) {
    frequency[roll] = (frequency[roll] || 0) + 1;
    if (frequency[roll] > maxFreq) {
      maxFreq = frequency[roll];
      mode = roll;
    }
  }

  // Desviación estándar
  const squaredDiffs = rolls.map(r => Math.pow(r - mean, 2));
  const avgSquaredDiff = squaredDiffs.reduce((a, b) => a + b, 0) / samples;
  const stdDev = Math.sqrt(avgSquaredDiff);

  // Percentiles
  const percentiles: Record<number, number> = {};
  for (const p of [10, 25, 50, 75, 90, 95, 99]) {
    const index = Math.floor((p / 100) * samples);
    percentiles[p] = rolls[index];
  }

  return {
    mean: Math.round(mean * 100) / 100,
    median,
    mode,
    stdDev: Math.round(stdDev * 100) / 100,
    percentiles,
  };
}
