/**
 * DiceLauncher - Panel de lanzamiento de dados
 *
 * Características:
 * - Input para notación personalizada
 * - Botones de dados comunes (d4, d6, d8, d10, d12, d20)
 * - Historial de tiradas
 * - Visualización con Heatmeter
 */

import { useState, useCallback } from 'react';
import { rollDice, rollWithAdvantage, rollWithDisadvantage, DiceRoll } from '../../utils/dice';
import Heatmeter from './Heatmeter';
import { XMarkIcon, PlusIcon, MinusIcon, ClockIcon } from '@heroicons/react/24/outline';

interface DiceLauncherProps {
  isOpen: boolean;
  onClose: () => void;
}

interface RollHistoryItem extends DiceRoll {
  id: string;
  timestamp: Date;
}

// Dados comunes de D&D
const COMMON_DICE = [
  { sides: 4, color: 'from-cyan-600 to-cyan-800', label: 'd4' },
  { sides: 6, color: 'from-green-600 to-green-800', label: 'd6' },
  { sides: 8, color: 'from-blue-600 to-blue-800', label: 'd8' },
  { sides: 10, color: 'from-purple-600 to-purple-800', label: 'd10' },
  { sides: 12, color: 'from-pink-600 to-pink-800', label: 'd12' },
  { sides: 20, color: 'from-amber-600 to-amber-800', label: 'd20' },
  { sides: 100, color: 'from-red-600 to-red-800', label: 'd100' },
];

// Tiradas especiales para la campaña
const CAMPAIGN_ROLLS = [
  { notation: '1d20', label: 'Tirada Base', description: 'Tirada estándar d20' },
  { notation: '4d6', label: 'Stats', description: 'Para generar estadísticas' },
  { notation: '2d6', label: 'Daño', description: 'Daño de espada larga' },
  { notation: '1d8+3', label: 'Curación', description: 'Cure Wounds básico' },
  { notation: '8d6', label: 'Bola de Fuego', description: 'Daño de Fireball' },
];

export default function DiceLauncher({ isOpen, onClose }: DiceLauncherProps) {
  const [customNotation, setCustomNotation] = useState('1d20');
  const [modifier, setModifier] = useState(0);
  const [diceCount, setDiceCount] = useState(1); // Cantidad de dados para tirada rápida
  const [currentRoll, setCurrentRoll] = useState<DiceRoll | null>(null);
  const [history, setHistory] = useState<RollHistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  // Realizar una tirada
  const handleRoll = useCallback((notation: string) => {
    try {
      // Añadir modificador si existe
      let finalNotation = notation;
      if (modifier !== 0) {
        finalNotation = `${notation}${modifier >= 0 ? '+' : ''}${modifier}`;
      }

      const result = rollDice(finalNotation);
      setCurrentRoll(result);

      // Añadir al historial
      const historyItem: RollHistoryItem = {
        ...result,
        id: Date.now().toString(),
        timestamp: new Date(),
      };
      setHistory(prev => [historyItem, ...prev.slice(0, 19)]); // Mantener últimas 20 tiradas
    } catch (error) {
      console.error('Error al tirar dados:', error);
      alert('Notación de dados inválida');
    }
  }, [modifier]);

  // Tirada con ventaja
  const handleAdvantage = useCallback(() => {
    const result = rollWithAdvantage(modifier);
    setCurrentRoll(result);
    setHistory(prev => [{
      ...result,
      id: Date.now().toString(),
      timestamp: new Date(),
    }, ...prev.slice(0, 19)]);
  }, [modifier]);

  // Tirada con desventaja
  const handleDisadvantage = useCallback(() => {
    const result = rollWithDisadvantage(modifier);
    setCurrentRoll(result);
    setHistory(prev => [{
      ...result,
      id: Date.now().toString(),
      timestamp: new Date(),
    }, ...prev.slice(0, 19)]);
  }, [modifier]);

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-20 right-6 z-50 w-96 max-h-[80vh] overflow-hidden">
      {/* Panel principal */}
      <div className="bg-slate-900 border border-slate-700 rounded-xl shadow-2xl shadow-eter-500/20 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 px-4 py-3 flex items-center justify-between border-b border-slate-700">
          <h3 className="font-display text-lg text-eter-400 flex items-center gap-2">
            <span className="text-2xl">🎲</span>
            Lanzador de Dados
          </h3>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className={`p-1.5 rounded transition-colors ${
                showHistory ? 'bg-eter-500/20 text-eter-400' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Ver historial"
            >
              <ClockIcon className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded text-slate-400 hover:text-slate-200 transition-colors"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Contenido */}
        <div className="p-4 space-y-4 max-h-[60vh] overflow-y-auto">
          {/* Resultado actual con Heatmeter */}
          {currentRoll && (
            <div className="bg-slate-800/50 rounded-lg p-4 flex flex-col items-center">
              <Heatmeter
                percentage={currentRoll.heatPercentage}
                total={currentRoll.total}
                notation={currentRoll.notation}
                isCritical={currentRoll.isCritical}
                isFumble={currentRoll.isFumble}
                size="md"
                variant="horizontal"
              />

              {/* Desglose visual de dados */}
              <div className="mt-3 w-full">
                {currentRoll.dice.length > 1 ? (
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {currentRoll.dice.map((value, index) => (
                      <div
                        key={index}
                        className={`w-10 h-10 rounded-lg flex items-center justify-center font-display text-lg
                                   ${value === Math.max(...currentRoll.dice)
                                     ? 'bg-gradient-to-br from-amber-500 to-amber-700 text-white shadow-amber-500/30 shadow-lg'
                                     : value === Math.min(...currentRoll.dice)
                                       ? 'bg-gradient-to-br from-cyan-600 to-cyan-800 text-white shadow-cyan-500/30 shadow-lg'
                                       : 'bg-slate-700 text-slate-200'}`}
                      >
                        {value}
                      </div>
                    ))}
                    {currentRoll.modifier !== 0 && (
                      <>
                        <span className="text-slate-500 font-bold">
                          {currentRoll.modifier >= 0 ? '+' : ''}
                        </span>
                        <div className="w-10 h-10 rounded-lg bg-eter-900/50 border border-eter-500/30
                                      flex items-center justify-center font-display text-lg text-eter-400">
                          {Math.abs(currentRoll.modifier)}
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="text-sm text-slate-400 text-center">
                    Dado: {currentRoll.dice[0]}
                    {currentRoll.modifier !== 0 && (
                      <span className="text-eter-400">
                        {' '}{currentRoll.modifier >= 0 ? '+' : ''}{currentRoll.modifier}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Suma parcial para múltiples dados */}
              {currentRoll.dice.length > 1 && (
                <div className="mt-2 text-xs text-slate-500 text-center">
                  Suma de dados: {currentRoll.dice.reduce((a, b) => a + b, 0)}
                  {currentRoll.modifier !== 0 && (
                    <span>
                      {' '}{currentRoll.modifier >= 0 ? '+' : ''}{currentRoll.modifier} = <span className="text-eter-400 font-bold">{currentRoll.total}</span>
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Input de notación personalizada */}
          <div className="space-y-2">
            <label className="text-sm text-slate-400">Notación de dados</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={customNotation}
                onChange={(e) => setCustomNotation(e.target.value)}
                className="input flex-1"
                placeholder="ej: 2d6+3, 1d20, 4d6"
              />
              <button
                onClick={() => handleRoll(customNotation)}
                className="btn btn-primary px-4"
              >
                Tirar
              </button>
            </div>
          </div>

          {/* Modificador */}
          <div className="space-y-2">
            <label className="text-sm text-slate-400">Modificador</label>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setModifier(m => m - 1)}
                className="btn btn-secondary p-2"
              >
                <MinusIcon className="w-4 h-4" />
              </button>
              <span className="w-16 text-center font-display text-xl text-slate-200">
                {modifier >= 0 ? '+' : ''}{modifier}
              </span>
              <button
                onClick={() => setModifier(m => m + 1)}
                className="btn btn-secondary p-2"
              >
                <PlusIcon className="w-4 h-4" />
              </button>
              <button
                onClick={() => setModifier(0)}
                className="text-xs text-slate-500 hover:text-slate-300"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Dados comunes */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm text-slate-400">Dados rápidos</label>
              {/* Selector de cantidad de dados */}
              <div className="flex items-center gap-1">
                <span className="text-xs text-slate-500">Cantidad:</span>
                <div className="flex items-center bg-slate-800 rounded-lg overflow-hidden">
                  {[1, 2, 3, 4, 6, 8].map((n) => (
                    <button
                      key={n}
                      onClick={() => setDiceCount(n)}
                      className={`px-2 py-1 text-xs font-medium transition-colors ${
                        diceCount === n
                          ? 'bg-eter-600 text-white'
                          : 'text-slate-400 hover:text-white hover:bg-slate-700'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-2">
              {COMMON_DICE.map((die) => (
                <button
                  key={die.sides}
                  onClick={() => handleRoll(`${diceCount}d${die.sides}`)}
                  className={`aspect-square rounded-lg bg-gradient-to-br ${die.color}
                             text-white font-display text-sm flex items-center justify-center
                             hover:opacity-80 active:scale-95 transition-all shadow-lg
                             border border-white/10 relative`}
                  title={`Tirar ${diceCount}d${die.sides}`}
                >
                  {die.label}
                  {diceCount > 1 && (
                    <span className="absolute -top-1 -right-1 bg-eter-500 text-white text-[10px]
                                   w-4 h-4 rounded-full flex items-center justify-center">
                      {diceCount}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Ventaja / Desventaja */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleAdvantage}
              className="btn bg-gradient-to-r from-green-700 to-green-900 text-white py-2"
            >
              Ventaja (d20)
            </button>
            <button
              onClick={handleDisadvantage}
              className="btn bg-gradient-to-r from-red-700 to-red-900 text-white py-2"
            >
              Desventaja (d20)
            </button>
          </div>

          {/* Tiradas de campaña */}
          <div className="space-y-2">
            <label className="text-sm text-slate-400">Tiradas de campaña</label>
            <div className="grid grid-cols-1 gap-1">
              {CAMPAIGN_ROLLS.map((roll) => (
                <button
                  key={roll.notation}
                  onClick={() => handleRoll(roll.notation)}
                  className="flex items-center justify-between px-3 py-2 bg-slate-800/50
                             rounded hover:bg-slate-800 transition-colors text-left"
                >
                  <span className="text-slate-200">{roll.label}</span>
                  <span className="text-xs text-slate-500">{roll.notation}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Historial */}
          {showHistory && history.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm text-slate-400">Historial</label>
                <button
                  onClick={() => setHistory([])}
                  className="text-xs text-slate-500 hover:text-red-400"
                >
                  Limpiar
                </button>
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1">
                {history.map((roll) => (
                  <div
                    key={roll.id}
                    className={`flex items-center justify-between px-3 py-2 rounded text-sm
                               ${roll.isCritical ? 'bg-amber-900/30' :
                                 roll.isFumble ? 'bg-cyan-900/30' : 'bg-slate-800/30'}`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400">{roll.notation}</span>
                      <span className="text-slate-500">=</span>
                      <span
                        className={`font-bold ${
                          roll.isCritical ? 'text-amber-400' :
                          roll.isFumble ? 'text-cyan-400' : 'text-slate-200'
                        }`}
                      >
                        {roll.total}
                      </span>
                      {roll.isCritical && <span className="text-xs text-amber-400">CRIT</span>}
                      {roll.isFumble && <span className="text-xs text-cyan-400">PIFIA</span>}
                    </div>
                    <span className="text-xs text-slate-600">
                      {roll.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
