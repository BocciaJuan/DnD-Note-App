/**
 * Heatmeter - Visualización SVG del "calor" de una tirada de dados
 *
 * Estética "Tecno-Fantasía Gótica":
 * - Azul (frío) -> Amarillo (medio) -> Rojo (caliente) -> Blanco (crítico)
 * - Bordes con efecto neón
 * - Animaciones suaves
 */

import { useEffect, useState } from 'react';
import { getHeatColor } from '../../utils/dice';

interface HeatmeterProps {
  percentage: number;      // 0-100
  total: number;          // Resultado de la tirada
  notation: string;       // Notación usada
  isCritical?: boolean;   // Si es crítico
  isFumble?: boolean;     // Si es pifia
  size?: 'sm' | 'md' | 'lg';
  variant?: 'horizontal' | 'circular';
}

export default function Heatmeter({
  percentage,
  total,
  notation,
  isCritical = false,
  isFumble = false,
  size = 'md',
  variant = 'horizontal',
}: HeatmeterProps) {
  const [animatedPercentage, setAnimatedPercentage] = useState(0);
  const colors = getHeatColor(percentage);

  // Animar el llenado del heatmeter
  useEffect(() => {
    const duration = 600; // ms
    const steps = 30;
    const increment = percentage / steps;
    let current = 0;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      current = Math.min(percentage, increment * step);
      setAnimatedPercentage(current);

      if (step >= steps) {
        clearInterval(timer);
        setAnimatedPercentage(percentage);
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [percentage]);

  const sizeConfig = {
    sm: { width: 200, height: 24, textSize: 'text-sm' },
    md: { width: 300, height: 32, textSize: 'text-base' },
    lg: { width: 400, height: 40, textSize: 'text-lg' },
  };

  const config = sizeConfig[size];

  if (variant === 'circular') {
    return <CircularHeatmeter
      percentage={animatedPercentage}
      total={total}
      notation={notation}
      isCritical={isCritical}
      isFumble={isFumble}
      colors={colors}
      size={size}
    />;
  }

  // Variante horizontal (termómetro)
  return (
    <div className="flex flex-col items-center gap-2">
      {/* Etiqueta del resultado */}
      <div className={`font-display ${config.textSize} flex items-center gap-2`}>
        <span className="text-slate-400">{notation}:</span>
        <span
          className="font-bold"
          style={{ color: colors.primary }}
        >
          {total}
        </span>
        {isCritical && (
          <span className="text-white bg-gradient-to-r from-yellow-500 to-red-500 px-2 py-0.5 rounded text-xs font-bold animate-pulse">
            CRÍTICO
          </span>
        )}
        {isFumble && (
          <span className="text-slate-900 bg-cyan-400 px-2 py-0.5 rounded text-xs font-bold">
            PIFIA
          </span>
        )}
      </div>

      {/* Barra del heatmeter */}
      <svg
        width={config.width}
        height={config.height}
        viewBox={`0 0 ${config.width} ${config.height}`}
        className="drop-shadow-lg"
      >
        {/* Definiciones de gradientes y filtros */}
        <defs>
          {/* Gradiente de fondo */}
          <linearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>

          {/* Gradiente de calor dinámico */}
          <linearGradient id="heatGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3b82f6" /> {/* Azul */}
            <stop offset="25%" stopColor="#22d3ee" /> {/* Cyan */}
            <stop offset="50%" stopColor="#fbbf24" /> {/* Amarillo */}
            <stop offset="75%" stopColor="#f97316" /> {/* Naranja */}
            <stop offset="90%" stopColor="#ef4444" /> {/* Rojo */}
            <stop offset="100%" stopColor="#ffffff" /> {/* Blanco */}
          </linearGradient>

          {/* Efecto de brillo neón */}
          <filter id="neonGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Clip path para la barra de progreso */}
          <clipPath id="progressClip">
            <rect
              x="4"
              y="4"
              width={(config.width - 8) * (animatedPercentage / 100)}
              height={config.height - 8}
              rx="4"
            />
          </clipPath>
        </defs>

        {/* Borde exterior con efecto neón */}
        <rect
          x="1"
          y="1"
          width={config.width - 2}
          height={config.height - 2}
          rx="6"
          fill="none"
          stroke={colors.primary}
          strokeWidth="1"
          opacity="0.5"
          filter="url(#neonGlow)"
        />

        {/* Fondo de la barra */}
        <rect
          x="2"
          y="2"
          width={config.width - 4}
          height={config.height - 4}
          rx="5"
          fill="url(#bgGradient)"
          stroke="#334155"
          strokeWidth="1"
        />

        {/* Barra de progreso con gradiente */}
        <g clipPath="url(#progressClip)">
          <rect
            x="4"
            y="4"
            width={config.width - 8}
            height={config.height - 8}
            rx="4"
            fill="url(#heatGradient)"
          />
        </g>

        {/* Efecto de brillo en la parte superior */}
        <rect
          x="4"
          y="4"
          width={(config.width - 8) * (animatedPercentage / 100)}
          height={(config.height - 8) / 3}
          rx="4"
          fill="white"
          opacity="0.1"
        />

        {/* Marcadores de porcentaje */}
        {[25, 50, 75].map((mark) => (
          <line
            key={mark}
            x1={4 + (config.width - 8) * (mark / 100)}
            y1={config.height - 6}
            x2={4 + (config.width - 8) * (mark / 100)}
            y2={config.height - 2}
            stroke="#64748b"
            strokeWidth="1"
          />
        ))}
      </svg>

      {/* Etiqueta de calor */}
      <span className="text-xs text-slate-500" style={{ color: colors.secondary }}>
        {colors.label}
      </span>
    </div>
  );
}

// Variante circular del Heatmeter
function CircularHeatmeter({
  percentage,
  total,
  notation,
  isCritical,
  isFumble,
  colors,
  size,
}: {
  percentage: number;
  total: number;
  notation: string;
  isCritical: boolean;
  isFumble: boolean;
  colors: { primary: string; secondary: string; label: string };
  size: 'sm' | 'md' | 'lg';
}) {
  const sizeConfig = {
    sm: { diameter: 80, strokeWidth: 8, fontSize: 'text-lg' },
    md: { diameter: 120, strokeWidth: 10, fontSize: 'text-2xl' },
    lg: { diameter: 160, strokeWidth: 12, fontSize: 'text-3xl' },
  };

  const config = sizeConfig[size];
  const radius = (config.diameter - config.strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  const center = config.diameter / 2;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative">
        <svg
          width={config.diameter}
          height={config.diameter}
          viewBox={`0 0 ${config.diameter} ${config.diameter}`}
          className="transform -rotate-90"
        >
          {/* Definiciones */}
          <defs>
            <linearGradient id="circularHeatGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="50%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor={isCritical ? '#ffffff' : '#ef4444'} />
            </linearGradient>
            <filter id="circularGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Círculo de fondo */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#1e293b"
            strokeWidth={config.strokeWidth}
          />

          {/* Círculo de progreso */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="url(#circularHeatGradient)"
            strokeWidth={config.strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            filter={isCritical ? 'url(#circularGlow)' : undefined}
            className="transition-all duration-500 ease-out"
          />
        </svg>

        {/* Número central */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={`font-display font-bold ${config.fontSize}`}
            style={{ color: colors.primary }}
          >
            {total}
          </span>
          <span className="text-xs text-slate-500">{notation}</span>
        </div>
      </div>

      {/* Indicadores de estado */}
      {isCritical && (
        <span className="text-white bg-gradient-to-r from-yellow-500 to-red-500 px-3 py-1 rounded text-sm font-bold animate-pulse">
          CRÍTICO
        </span>
      )}
      {isFumble && (
        <span className="text-slate-900 bg-cyan-400 px-3 py-1 rounded text-sm font-bold">
          PIFIA
        </span>
      )}
      {!isCritical && !isFumble && (
        <span className="text-xs" style={{ color: colors.secondary }}>
          {colors.label}
        </span>
      )}
    </div>
  );
}
