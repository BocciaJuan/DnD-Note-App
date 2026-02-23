/**
 * DiceFAB - Botón flotante para abrir el lanzador de dados
 *
 * Estética "Tecno-Fantasía Gótica":
 * - Efecto de brillo neón
 * - Animación de pulso sutil
 * - Icono de dado d20
 */

import { useState } from 'react';
import DiceLauncher from './DiceLauncher';

export default function DiceFAB() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Panel del lanzador */}
      <DiceLauncher isOpen={isOpen} onClose={() => setIsOpen(false)} />

      {/* Botón flotante */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full
                   bg-gradient-to-br from-eter-500 to-eter-700
                   text-white shadow-lg shadow-eter-500/30
                   flex items-center justify-center
                   transition-all duration-300 ease-out
                   hover:scale-110 hover:shadow-xl hover:shadow-eter-500/40
                   active:scale-95
                   ${isOpen ? 'rotate-45 bg-slate-700' : ''}`}
        title={isOpen ? 'Cerrar lanzador' : 'Abrir lanzador de dados'}
        aria-label="Lanzador de dados"
      >
        {/* Icono de dado d20 estilizado */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className={`w-7 h-7 transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`}
        >
          {/* Forma del d20 (icosaedro simplificado) */}
          <path
            d="M12 2L3 8v8l9 6 9-6V8l-9-6z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12 2v20"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.5"
          />
          <path
            d="M3 8l9 4 9-4"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.5"
          />
          <path
            d="M3 16l9-4 9 4"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.5"
          />
          {/* Número 20 en el centro */}
          <text
            x="12"
            y="13"
            textAnchor="middle"
            dominantBaseline="middle"
            fill="currentColor"
            fontSize="6"
            fontWeight="bold"
            stroke="none"
          >
            20
          </text>
        </svg>

        {/* Efecto de brillo de fondo */}
        <div
          className={`absolute inset-0 rounded-full bg-eter-400/20
                     animate-ping opacity-75 ${isOpen ? 'hidden' : ''}`}
          style={{ animationDuration: '2s' }}
        />
      </button>
    </>
  );
}
