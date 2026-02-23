import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence, Reorder, useDragControls } from 'framer-motion';
import type { Combatant, Condition } from '../../models/combatTypes';
import { CONDITIONS } from '../../models/combatTypes';

// ============================================================================
// TYPES
// ============================================================================

interface CombatantCardProps {
  combatant: Combatant;
  isGlitching: boolean;
  isCombatActive?: boolean;
  onDamage: (amount: number) => void;
  onHeal: (amount: number) => void;
  onSetHP: (hp: number) => void;
  onSetTempHP: (hp: number) => void;
  onAddCondition: (condition: Condition) => void;
  onRemoveCondition: (condition: Condition) => void;
  onRemove: () => void;
  onSetInitiative: (init: number) => void;
  onDeathSave: (success: boolean) => void;
  onSetNotes: (notes: string) => void;
  onSetConcentration: (spell: string | undefined) => void;
}

// ============================================================================
// QUICK DAMAGE INPUT
// ============================================================================

function QuickHPInput({
  onDamage,
  onHeal,
}: {
  onDamage: (n: number) => void;
  onHeal: (n: number) => void;
}) {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = useCallback((isDamage: boolean) => {
    const num = parseInt(value);
    if (!num || num <= 0) return;
    if (isDamage) onDamage(num);
    else onHeal(num);
    setValue('');
    inputRef.current?.focus();
  }, [value, onDamage, onHeal]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit(true); // Enter = damage
    } else if (e.key === 'h' && !value) {
      // Pressing 'h' on empty = switch to heal mode hint
    }
  }, [handleSubmit, value]);

  return (
    <div className="flex items-center gap-1">
      <input
        ref={inputRef}
        type="number"
        min={1}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="HP"
        className="w-14 px-1.5 py-1 text-xs text-center bg-slate-900 border border-slate-600 rounded font-mono
                   focus:ring-1 focus:ring-eter-500 focus:border-eter-500 placeholder:text-slate-600
                   [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button
        onClick={() => handleSubmit(true)}
        disabled={!value}
        className="px-1.5 py-1 text-xs rounded bg-red-900/60 hover:bg-red-800 text-red-300 border border-red-800/50
                   disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        title="Aplicar daño (Enter)"
      >
        −HP
      </button>
      <button
        onClick={() => handleSubmit(false)}
        disabled={!value}
        className="px-1.5 py-1 text-xs rounded bg-green-900/60 hover:bg-green-800 text-green-300 border border-green-800/50
                   disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        title="Curar"
      >
        +HP
      </button>
    </div>
  );
}

// ============================================================================
// CONDITION SELECTOR (inline dropdown)
// ============================================================================

function ConditionSelector({
  currentConditions,
  onAdd,
  onClose,
}: {
  currentConditions: Condition[];
  onAdd: (c: Condition) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const available = CONDITIONS.filter(c => !currentConditions.includes(c.id));

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: -4, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -4, scale: 0.95 }}
      className="absolute top-full left-0 z-50 mt-1 w-64 max-h-52 overflow-y-auto
                 bg-slate-800 border border-slate-600 rounded-lg shadow-xl p-1"
    >
      {available.map(c => (
        <button
          key={c.id}
          onClick={() => { onAdd(c.id); onClose(); }}
          className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs text-left
                     hover:bg-slate-700 transition-colors group"
        >
          <span>{c.icon}</span>
          <span className="text-slate-300 group-hover:text-white">{c.label}</span>
        </button>
      ))}
    </motion.div>
  );
}

// ============================================================================
// HP BAR
// ============================================================================

function HPBar({
  current,
  max,
  temp,
  isGlitching,
}: {
  current: number;
  max: number;
  temp: number;
  isGlitching: boolean;
}) {
  const pct = max > 0 ? (current / max) * 100 : 0;
  const tempPct = max > 0 ? Math.min(100 - pct, (temp / max) * 100) : 0;

  const barColor =
    pct > 60 ? 'bg-green-500' :
    pct > 30 ? 'bg-yellow-500' :
    pct > 0 ? 'bg-red-500' :
    'bg-red-800';

  return (
    <div className="relative w-full h-4 bg-slate-900 rounded-full overflow-hidden border border-slate-700/50">
      {/* HP Fill */}
      <motion.div
        className={`absolute inset-y-0 left-0 ${barColor} transition-colors duration-300`}
        initial={false}
        animate={{ width: isGlitching ? `${Math.random() * 100}%` : `${pct}%` }}
        transition={{ duration: isGlitching ? 0.1 : 0.3 }}
      />
      {/* Temp HP */}
      {tempPct > 0 && (
        <div
          className="absolute inset-y-0 bg-blue-500/50"
          style={{ left: `${pct}%`, width: `${tempPct}%` }}
        />
      )}
      {/* Label */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={`text-[10px] font-mono font-bold drop-shadow-md ${
          isGlitching ? 'text-glitch-cyan animate-pulse' : 'text-white'
        }`}>
          {isGlitching ? '???' : `${current}${temp > 0 ? `+${temp}` : ''} / ${max}`}
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// DEATH SAVES
// ============================================================================

function DeathSaves({
  saves,
  onSave,
}: {
  saves: { successes: number; failures: number };
  onSave: (success: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-3 mt-1 px-1">
      <div className="flex items-center gap-1">
        <span className="text-[10px] text-green-500 mr-1">Salv:</span>
        {[0, 1, 2].map(i => (
          <button
            key={`s${i}`}
            onClick={() => onSave(true)}
            className={`w-3.5 h-3.5 rounded-full border transition-all ${
              i < saves.successes
                ? 'bg-green-500 border-green-400'
                : 'bg-slate-800 border-slate-600 hover:border-green-500'
            }`}
          />
        ))}
      </div>
      <div className="flex items-center gap-1">
        <span className="text-[10px] text-red-500 mr-1">Fall:</span>
        {[0, 1, 2].map(i => (
          <button
            key={`f${i}`}
            onClick={() => onSave(false)}
            className={`w-3.5 h-3.5 rounded-full border transition-all ${
              i < saves.failures
                ? 'bg-red-500 border-red-400'
                : 'bg-slate-800 border-slate-600 hover:border-red-500'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// MAIN CARD
// ============================================================================

export default function CombatantCard({
  combatant,
  isGlitching,
  onDamage,
  onHeal,
  onSetHP,
  onSetTempHP,
  onAddCondition,
  onRemoveCondition,
  onRemove,
  onSetInitiative,
  onDeathSave,
  onSetNotes,
  onSetConcentration,
}: CombatantCardProps) {
  const [showConditionPicker, setShowConditionPicker] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [editingInit, setEditingInit] = useState(false);
  const [initValue, setInitValue] = useState(String(combatant.initiative));
  const dragControls = useDragControls();

  const isDead = combatant.currentHP === 0 && combatant.deathSaves && combatant.deathSaves.failures >= 3;
  const isDown = combatant.currentHP === 0;

  // ---- Glitch visual effect ----
  const glitchTransform = isGlitching
    ? `translate(${Math.random() * 6 - 3}px, ${Math.random() * 4 - 2}px)`
    : undefined;

  const handleInitSubmit = () => {
    const parsed = parseInt(initValue);
    if (!isNaN(parsed)) {
      onSetInitiative(parsed);
    }
    setEditingInit(false);
  };

  // Determine border color
  const borderColor = combatant.isActive
    ? 'border-eter-500 shadow-md shadow-eter-500/20'
    : isDown
    ? 'border-red-800/50'
    : combatant.isPC
    ? 'border-slate-600/50'
    : 'border-slate-700/30';

  const bgColor = combatant.isActive
    ? 'bg-eter-950/30'
    : isDown
    ? 'bg-red-950/20'
    : 'bg-slate-800/40';

  return (
    <Reorder.Item
      value={combatant}
      dragListener={false}
      dragControls={dragControls}
      className="select-none"
    >
      <motion.div
        layout
        style={{ transform: glitchTransform }}
        className={`relative rounded-lg border ${borderColor} ${bgColor} transition-all duration-200 ${
          isDead ? 'opacity-40' : ''
        } ${isGlitching ? 'ring-1 ring-glitch-cyan/50' : ''}`}
      >
        {/* Active Turn Indicator */}
        {combatant.isActive && (
          <motion.div
            layoutId="active-turn"
            className="absolute left-0 top-0 bottom-0 w-1 bg-eter-400 rounded-l-lg"
            transition={{ duration: 0.2 }}
          />
        )}

        {/* Main Row — Compact */}
        <div className="flex items-center gap-2 px-3 py-2">
          {/* Drag Handle */}
          <div
            onPointerDown={(e) => dragControls.start(e)}
            className="cursor-grab active:cursor-grabbing text-slate-600 hover:text-slate-400 touch-none"
            title="Arrastrar para reordenar"
          >
            <svg className="w-4 h-4" viewBox="0 0 16 16" fill="currentColor">
              <circle cx="5" cy="3" r="1.5" /><circle cx="11" cy="3" r="1.5" />
              <circle cx="5" cy="8" r="1.5" /><circle cx="11" cy="8" r="1.5" />
              <circle cx="5" cy="13" r="1.5" /><circle cx="11" cy="13" r="1.5" />
            </svg>
          </div>

          {/* Initiative */}
          {editingInit ? (
            <input
              type="number"
              value={initValue}
              onChange={(e) => setInitValue(e.target.value)}
              onBlur={handleInitSubmit}
              onKeyDown={(e) => e.key === 'Enter' && handleInitSubmit()}
              autoFocus
              className="w-8 text-center text-xs font-mono bg-slate-900 border border-eter-500 rounded px-0.5 py-0.5
                         [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          ) : (
            <button
              onClick={() => { setEditingInit(true); setInitValue(String(combatant.initiative)); }}
              className="w-8 text-center text-xs font-mono font-bold text-slate-400 hover:text-eter-400 transition-colors"
              title="Click para editar iniciativa"
            >
              {isGlitching ? '??' : combatant.initiative}
            </button>
          )}

          {/* Name + Type indicator */}
          <div className="flex items-center gap-2 min-w-0 flex-shrink-0" style={{ width: '140px' }}>
            <span className={`text-sm font-medium truncate ${
              combatant.isActive ? 'text-white' :
              isDown ? 'text-red-400 line-through' :
              combatant.isPC ? 'text-slate-200' : 'text-slate-300'
            } ${isGlitching ? 'blur-[2px]' : ''}`}>
              {combatant.name}
            </span>
            {combatant.isPC && (
              <span className="flex-shrink-0 px-1 py-0.5 text-[8px] rounded bg-eter-900/40 text-eter-500 border border-eter-800/50">
                PC
              </span>
            )}
          </div>

          {/* HP Bar — Main interaction area */}
          <div className="flex-1 min-w-[120px] max-w-[200px]">
            <HPBar
              current={combatant.currentHP}
              max={combatant.maxHP}
              temp={combatant.tempHP}
              isGlitching={isGlitching}
            />
          </div>

          {/* Quick HP Input */}
          <QuickHPInput onDamage={onDamage} onHeal={onHeal} />

          {/* AC */}
          <div className="flex-shrink-0 w-10 text-center" title="Clase de Armadura">
            <div className={`text-xs font-mono font-bold ${
              isGlitching ? 'text-glitch-magenta' : 'text-blue-400'
            }`}>
              {isGlitching ? '??' : combatant.armorClass}
            </div>
            <div className="text-[8px] text-slate-600">CA</div>
          </div>

          {/* Conditions (compact) */}
          <div className="relative flex items-center gap-0.5 flex-shrink-0">
            {combatant.conditions.slice(0, 3).map(cond => {
              const info = CONDITIONS.find(c => c.id === cond);
              return (
                <button
                  key={cond}
                  onClick={() => onRemoveCondition(cond)}
                  title={`${info?.label}: Click para quitar`}
                  className="text-sm hover:scale-125 transition-transform"
                >
                  {info?.icon || '?'}
                </button>
              );
            })}
            {combatant.conditions.length > 3 && (
              <span className="text-[9px] text-slate-500">+{combatant.conditions.length - 3}</span>
            )}
            <button
              onClick={() => setShowConditionPicker(!showConditionPicker)}
              className="w-5 h-5 flex items-center justify-center text-[10px] rounded bg-slate-700/50 text-slate-500
                         hover:bg-slate-700 hover:text-slate-300 transition-colors"
              title="Añadir estado"
            >
              +
            </button>

            {/* Condition dropdown */}
            <AnimatePresence>
              {showConditionPicker && (
                <ConditionSelector
                  currentConditions={combatant.conditions}
                  onAdd={onAddCondition}
                  onClose={() => setShowConditionPicker(false)}
                />
              )}
            </AnimatePresence>
          </div>

          {/* Expand / Remove */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="w-5 h-5 flex items-center justify-center text-[10px] text-slate-500 hover:text-slate-300 transition-colors"
              title="Más opciones"
            >
              {showDetails ? '▲' : '▼'}
            </button>
            <button
              onClick={onRemove}
              className="w-5 h-5 flex items-center justify-center text-[10px] text-slate-600 hover:text-red-400 transition-colors"
              title="Quitar del combate"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Concentration indicator */}
        {combatant.concentrating && (
          <div className="px-3 pb-1 flex items-center gap-1">
            <span className="text-[10px] text-raiz-400">🔮 Concentrando:</span>
            <span className="text-[10px] text-raiz-300">{combatant.concentrating}</span>
            <button
              onClick={() => onSetConcentration(undefined)}
              className="text-[10px] text-slate-600 hover:text-red-400 ml-1"
            >
              ✕
            </button>
          </div>
        )}

        {/* Death Saves (if at 0 HP and PC) */}
        {isDown && combatant.isPC && combatant.deathSaves && !isDead && (
          <div className="px-3 pb-2">
            <DeathSaves saves={combatant.deathSaves} onSave={onDeathSave} />
          </div>
        )}

        {/* Expanded Details */}
        <AnimatePresence>
          {showDetails && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="overflow-hidden"
            >
              <div className="px-3 pb-3 pt-1 border-t border-slate-700/30 space-y-2">
                {/* Temp HP + Set HP */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-blue-400">Temp HP:</span>
                    <input
                      type="number"
                      min={0}
                      value={combatant.tempHP}
                      onChange={(e) => onSetTempHP(parseInt(e.target.value) || 0)}
                      className="w-12 text-xs text-center font-mono bg-slate-900 border border-slate-700 rounded px-1 py-0.5
                                 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-slate-400">Set HP:</span>
                    <input
                      type="number"
                      min={0}
                      max={combatant.maxHP}
                      value={combatant.currentHP}
                      onChange={(e) => onSetHP(parseInt(e.target.value) || 0)}
                      className="w-12 text-xs text-center font-mono bg-slate-900 border border-slate-700 rounded px-1 py-0.5
                                 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  </div>
                  {/* Glitch state */}
                  {combatant.glitchState !== 'none' && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                      combatant.glitchState === 'critical' ? 'bg-red-900/40 text-red-400' :
                      combatant.glitchState === 'severe' ? 'bg-orange-900/40 text-orange-400' :
                      combatant.glitchState === 'moderate' ? 'bg-yellow-900/40 text-yellow-400' :
                      'bg-eter-900/40 text-eter-400'
                    }`}>
                      Glitch: {combatant.glitchState}
                    </span>
                  )}
                </div>

                {/* Concentration */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-raiz-400">Concentración:</span>
                  <input
                    type="text"
                    value={combatant.concentrating || ''}
                    onChange={(e) => onSetConcentration(e.target.value || undefined)}
                    placeholder="Nombre del hechizo..."
                    className="flex-1 text-xs bg-slate-900 border border-slate-700 rounded px-2 py-0.5
                               placeholder:text-slate-600 text-raiz-300"
                  />
                </div>

                {/* Notes */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-slate-400">Notas:</span>
                  <input
                    type="text"
                    value={combatant.notes}
                    onChange={(e) => onSetNotes(e.target.value)}
                    placeholder="Notas rápidas..."
                    className="flex-1 text-xs bg-slate-900 border border-slate-700 rounded px-2 py-0.5
                               placeholder:text-slate-600 text-slate-300"
                  />
                </div>

                {/* All conditions */}
                {combatant.conditions.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {combatant.conditions.map(cond => {
                      const info = CONDITIONS.find(c => c.id === cond);
                      return (
                        <button
                          key={cond}
                          onClick={() => onRemoveCondition(cond)}
                          className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px]
                                     ${info?.color || 'bg-slate-700'} text-white/90 hover:opacity-70 transition-opacity`}
                          title={`${info?.description}\nClick para quitar`}
                        >
                          {info?.icon} {info?.label}
                          <span className="text-white/50 ml-0.5">✕</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Info line */}
                <div className="flex items-center gap-3 text-[10px] text-slate-600">
                  {combatant.faction && <span>Facción: {combatant.faction}</span>}
                  {combatant.npcType && <span>Tipo: {combatant.npcType}</span>}
                  <span>Init roll: d20({combatant.initiativeRoll}) + {combatant.initiativeMod}</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </Reorder.Item>
  );
}
