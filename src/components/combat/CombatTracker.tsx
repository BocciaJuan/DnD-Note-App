import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { rollDice } from '../../utils/dice';
import { useCharacters, useNPCs } from '../../hooks/useDatabase';
import { useGlitch } from '../../contexts/GlitchContext';
import type { Character, NPC } from '../../models/types';
import type {
  Combatant,
  Condition,
  BattleLogEntry,
  LogEntryType,
} from '../../models/combatTypes';
import { CONDITIONS } from '../../models/combatTypes';
import CombatantCard from './CombatantCard';
import BattleLog from './BattleLog';
import AddCombatantPanel from './AddCombatantPanel';

// ============================================================================
// HELPERS
// ============================================================================

function generateCombatId(): string {
  return `cmb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function getModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

function createLogEntry(type: LogEntryType, message: string, details?: string): BattleLogEntry {
  return {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: Date.now(),
    type,
    message,
    details,
  };
}

/** Convert a Character from DB to a Combatant */
function characterToCombatant(char: Character): Combatant {
  const dexMod = getModifier(char.abilityScores.dexterity);
  const roll = rollDice('1d20');
  const initiative = roll.total + dexMod;

  return {
    combatId: generateCombatId(),
    sourceId: char.id,
    source: 'character',
    name: char.name,
    isPC: true,
    initiative,
    initiativeRoll: roll.dice[0],
    initiativeMod: dexMod,
    currentHP: char.hitPoints.current,
    maxHP: char.hitPoints.maximum,
    tempHP: char.hitPoints.temporary || 0,
    armorClass: char.armorClass,
    conditions: [],
    glitchState: char.glitchState,
    isGlitchResistant: false,
    isActive: false,
    hasActed: false,
    notes: '',
  };
}

/** Convert an NPC from DB to a Combatant */
function npcToCombatant(npc: NPC): Combatant {
  // NPCs may not have full ability scores — estimate DEX mod from CR
  const dexMod = npc.challengeRating
    ? Math.min(5, Math.floor((npc.challengeRating || 0) / 4))
    : 0;
  const roll = rollDice('1d20');
  const initiative = roll.total + dexMod;

  return {
    combatId: generateCombatId(),
    sourceId: npc.id,
    source: 'npc',
    name: npc.name,
    isPC: false,
    faction: npc.faction,
    npcType: npc.npcType,
    initiative,
    initiativeRoll: roll.dice[0],
    initiativeMod: dexMod,
    currentHP: npc.hitPoints || 20,
    maxHP: npc.hitPoints || 20,
    tempHP: 0,
    armorClass: npc.armorClass || 10,
    conditions: [],
    glitchState: npc.glitchState,
    isGlitchResistant: npc.isGlitchResistant,
    isActive: false,
    hasActed: false,
    notes: '',
  };
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function CombatTracker() {
  // --- DB hooks ---
  const { characters, loadAll: loadChars } = useCharacters();
  const { npcs, loadAll: loadNPCs } = useNPCs();
  const { glitchLevel, isGlitchIntense } = useGlitch();

  // --- Combat state ---
  const [combatants, setCombatants] = useState<Combatant[]>([]);
  const [round, setRound] = useState(0);
  const [currentTurnIndex, setCurrentTurnIndex] = useState(-1);
  const [isActive, setIsActive] = useState(false);
  const [battleLog, setBattleLog] = useState<BattleLogEntry[]>([]);

  // --- UI state ---
  const [showAddPanel, setShowAddPanel] = useState(true);
  const [showLog, setShowLog] = useState(true);

  // --- Glitch visual effect ---
  const [glitchingIds, setGlitchingIds] = useState<Set<string>>(new Set());
  const glitchTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Load entities on mount
  useEffect(() => {
    loadChars();
    loadNPCs();
  }, [loadChars, loadNPCs]);

  // --- Glitch visual interference ---
  useEffect(() => {
    if (glitchTimerRef.current) {
      clearInterval(glitchTimerRef.current);
      glitchTimerRef.current = null;
    }

    if (glitchLevel > 30 && isActive && combatants.length > 0) {
      const interval = Math.max(2000, 8000 - glitchLevel * 60);
      glitchTimerRef.current = setInterval(() => {
        const enemies = combatants.filter(c => !c.isPC && !c.isGlitchResistant);
        if (enemies.length === 0) return;

        // Probability scales with glitch level
        const probability = glitchLevel / 200; // 0.15 at 30, 0.5 at 100
        if (Math.random() < probability) {
          const victim = enemies[Math.floor(Math.random() * enemies.length)];
          setGlitchingIds(prev => new Set([...prev, victim.combatId]));

          // Log glitch event
          addLog('glitch_event', `Interferencia de Glitch en ${victim.name}`, 'Datos de combate temporalmente corruptos');

          setTimeout(() => {
            setGlitchingIds(prev => {
              const next = new Set(prev);
              next.delete(victim.combatId);
              return next;
            });
          }, 1500 + Math.random() * 1500);
        }
      }, interval);
    }

    return () => {
      if (glitchTimerRef.current) clearInterval(glitchTimerRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [glitchLevel, isActive, combatants.length]);

  // --- Already-added entity IDs ---
  const addedIds = useMemo(
    () => new Set(combatants.map(c => c.sourceId).filter(Boolean)),
    [combatants]
  );

  // =========================================================================
  // ACTIONS
  // =========================================================================

  const addLog = useCallback((type: LogEntryType, message: string, details?: string) => {
    setBattleLog(prev => [createLogEntry(type, message, details), ...prev]);
  }, []);

  // --- Add combatants ---
  const addCharacter = useCallback((char: Character) => {
    const combatant = characterToCombatant(char);
    setCombatants(prev => {
      const updated = [...prev, combatant].sort((a, b) => b.initiative - a.initiative);
      return updated;
    });
    addLog('initiative', `${char.name} entra al combate`, `Iniciativa: ${combatant.initiative} (d20: ${combatant.initiativeRoll} + DEX: ${combatant.initiativeMod})`);
  }, [addLog]);

  const addNPC = useCallback((npc: NPC) => {
    const combatant = npcToCombatant(npc);
    setCombatants(prev => {
      const updated = [...prev, combatant].sort((a, b) => b.initiative - a.initiative);
      return updated;
    });
    addLog('initiative', `${npc.name} entra al combate`, `Iniciativa: ${combatant.initiative} (d20: ${combatant.initiativeRoll} + MOD: ${combatant.initiativeMod})`);
  }, [addLog]);

  const addCustom = useCallback((name: string, hp: number, ac: number, initMod: number) => {
    const roll = rollDice('1d20');
    const initiative = roll.total + initMod;
    const combatant: Combatant = {
      combatId: generateCombatId(),
      source: 'custom',
      name,
      isPC: false,
      initiative,
      initiativeRoll: roll.dice[0],
      initiativeMod: initMod,
      currentHP: hp,
      maxHP: hp,
      tempHP: 0,
      armorClass: ac,
      conditions: [],
      glitchState: 'none',
      isGlitchResistant: false,
      isActive: false,
      hasActed: false,
      notes: '',
    };
    setCombatants(prev => [...prev, combatant].sort((a, b) => b.initiative - a.initiative));
    addLog('initiative', `${name} entra al combate`, `Iniciativa: ${initiative} (d20: ${roll.dice[0]} + MOD: ${initMod})`);
  }, [addLog]);

  const removeCombatant = useCallback((combatId: string) => {
    setCombatants(prev => {
      const idx = prev.findIndex(c => c.combatId === combatId);
      if (idx === -1) return prev;
      const name = prev[idx].name;
      addLog('system', `${name} ha sido retirado del combate`);

      const updated = prev.filter(c => c.combatId !== combatId);
      // Adjust current turn index if needed
      if (isActive && currentTurnIndex >= updated.length) {
        setCurrentTurnIndex(0);
      } else if (isActive && idx < currentTurnIndex) {
        setCurrentTurnIndex(i => Math.max(0, i - 1));
      }
      return updated;
    });
  }, [addLog, currentTurnIndex, isActive]);

  // --- Combat flow ---
  const startCombat = useCallback(() => {
    if (combatants.length === 0) return;
    setIsActive(true);
    setRound(1);
    setCurrentTurnIndex(0);

    // Sort by initiative and mark first combatant active
    setCombatants(prev => {
      const sorted = [...prev]
        .sort((a, b) => b.initiative - a.initiative)
        .map((c, i) => ({ ...c, isActive: i === 0, hasActed: false }));
      return sorted;
    });

    addLog('round_start', 'Ronda 1 comienza');
    addLog('turn_start', `Turno de ${combatants.sort((a, b) => b.initiative - a.initiative)[0]?.name}`);
  }, [combatants, addLog]);

  const nextTurn = useCallback(() => {
    if (!isActive || combatants.length === 0) return;

    setCombatants(prev => {
      let nextIndex = currentTurnIndex + 1;
      let newRound = round;

      // Check if round ends
      if (nextIndex >= prev.length) {
        nextIndex = 0;
        newRound = round + 1;
        setRound(newRound);
        addLog('round_start', `Ronda ${newRound} comienza`);
      }

      setCurrentTurnIndex(nextIndex);

      const updated = prev.map((c, i) => ({
        ...c,
        isActive: i === nextIndex,
        hasActed: i === nextIndex ? false : (nextIndex === 0 ? false : c.hasActed),
      }));

      addLog('turn_start', `Turno de ${updated[nextIndex].name}`);
      return updated;
    });
  }, [isActive, combatants.length, currentTurnIndex, round, addLog]);

  const prevTurn = useCallback(() => {
    if (!isActive || combatants.length === 0) return;

    setCombatants(prev => {
      let prevIndex = currentTurnIndex - 1;
      let newRound = round;

      if (prevIndex < 0) {
        prevIndex = prev.length - 1;
        if (newRound > 1) {
          newRound = round - 1;
          setRound(newRound);
        }
      }

      setCurrentTurnIndex(prevIndex);

      const updated = prev.map((c, i) => ({
        ...c,
        isActive: i === prevIndex,
      }));

      addLog('system', `Retrocediendo al turno de ${updated[prevIndex].name}`);
      return updated;
    });
  }, [isActive, combatants.length, currentTurnIndex, round, addLog]);

  const endCombat = useCallback(() => {
    setIsActive(false);
    setCurrentTurnIndex(-1);
    setCombatants(prev => prev.map(c => ({ ...c, isActive: false, hasActed: false })));
    addLog('system', `Combate terminado en ronda ${round}`);
  }, [round, addLog]);

  const resetCombat = useCallback(() => {
    setCombatants([]);
    setRound(0);
    setCurrentTurnIndex(-1);
    setIsActive(false);
    setBattleLog([]);
  }, []);

  // --- HP management ---
  const applyDamage = useCallback((combatId: string, amount: number) => {
    if (amount <= 0) return;
    setCombatants(prev => prev.map(c => {
      if (c.combatId !== combatId) return c;

      let remaining = amount;
      let newTemp = c.tempHP;
      let newCurrent = c.currentHP;

      // Temp HP absorbs first
      if (newTemp > 0) {
        if (remaining <= newTemp) {
          newTemp -= remaining;
          remaining = 0;
        } else {
          remaining -= newTemp;
          newTemp = 0;
        }
      }

      newCurrent = Math.max(0, newCurrent - remaining);

      const wasAlive = c.currentHP > 0;
      const isKO = newCurrent === 0 && wasAlive;

      if (isKO) {
        addLog('ko', `${c.name} cae a 0 HP`, `Recibió ${amount} de daño`);
        if (c.isPC) {
          // Auto-add unconscious and death saves for PCs
          return {
            ...c,
            currentHP: newCurrent,
            tempHP: newTemp,
            conditions: c.conditions.includes('unconscious') ? c.conditions : [...c.conditions, 'unconscious'],
            deathSaves: c.deathSaves || { successes: 0, failures: 0 },
          };
        }
      } else {
        addLog('damage', `${c.name} recibe ${amount} de daño`, `HP: ${newCurrent}/${c.maxHP}`);
      }

      return { ...c, currentHP: newCurrent, tempHP: newTemp };
    }));
  }, [addLog]);

  const applyHealing = useCallback((combatId: string, amount: number) => {
    if (amount <= 0) return;
    setCombatants(prev => prev.map(c => {
      if (c.combatId !== combatId) return c;
      const wasDown = c.currentHP === 0;
      const newHP = Math.min(c.maxHP, c.currentHP + amount);

      if (wasDown && newHP > 0) {
        addLog('revive', `${c.name} se recupera con ${amount} HP`, `HP: ${newHP}/${c.maxHP}`);
        return {
          ...c,
          currentHP: newHP,
          conditions: c.conditions.filter(cond => cond !== 'unconscious'),
          deathSaves: undefined,
        };
      }

      addLog('heal', `${c.name} recupera ${amount} HP`, `HP: ${newHP}/${c.maxHP}`);
      return { ...c, currentHP: newHP };
    }));
  }, [addLog]);

  const setHP = useCallback((combatId: string, newHP: number) => {
    setCombatants(prev => prev.map(c => {
      if (c.combatId !== combatId) return c;
      const clamped = Math.max(0, Math.min(c.maxHP, newHP));
      return { ...c, currentHP: clamped };
    }));
  }, []);

  const setTempHP = useCallback((combatId: string, amount: number) => {
    setCombatants(prev => prev.map(c => {
      if (c.combatId !== combatId) return c;
      return { ...c, tempHP: Math.max(0, amount) };
    }));
  }, []);

  // --- Conditions ---
  const addCondition = useCallback((combatId: string, condition: Condition) => {
    setCombatants(prev => prev.map(c => {
      if (c.combatId !== combatId || c.conditions.includes(condition)) return c;
      const info = CONDITIONS.find(ci => ci.id === condition);
      addLog('condition_add', `${c.name}: +${info?.label || condition}`, info?.description);
      return { ...c, conditions: [...c.conditions, condition] };
    }));
  }, [addLog]);

  const removeCondition = useCallback((combatId: string, condition: Condition) => {
    setCombatants(prev => prev.map(c => {
      if (c.combatId !== combatId) return c;
      const info = CONDITIONS.find(ci => ci.id === condition);
      addLog('condition_remove', `${c.name}: -${info?.label || condition}`);
      return { ...c, conditions: c.conditions.filter(cond => cond !== condition) };
    }));
  }, [addLog]);

  // --- Death Saves ---
  const addDeathSave = useCallback((combatId: string, success: boolean) => {
    setCombatants(prev => prev.map(c => {
      if (c.combatId !== combatId || !c.deathSaves) return c;
      const ds = { ...c.deathSaves };
      if (success) {
        ds.successes = Math.min(3, ds.successes + 1);
        addLog('death_save', `${c.name}: Salvación de muerte exitosa (${ds.successes}/3)`);
        if (ds.successes >= 3) {
          addLog('revive', `${c.name} se estabiliza`);
          return { ...c, currentHP: 1, deathSaves: undefined, conditions: c.conditions.filter(cond => cond !== 'unconscious') };
        }
      } else {
        ds.failures = Math.min(3, ds.failures + 1);
        addLog('death_save', `${c.name}: Salvación de muerte fallida (${ds.failures}/3)`);
        if (ds.failures >= 3) {
          addLog('ko', `${c.name} ha muerto`);
        }
      }
      return { ...c, deathSaves: ds };
    }));
  }, [addLog]);

  // --- Reorder (drag & drop) ---
  const handleReorder = useCallback((newOrder: Combatant[]) => {
    setCombatants(newOrder);
  }, []);

  // --- Edit initiative ---
  const setInitiative = useCallback((combatId: string, newInit: number) => {
    setCombatants(prev => {
      const updated = prev.map(c =>
        c.combatId === combatId ? { ...c, initiative: newInit } : c
      );
      if (!isActive) {
        return updated.sort((a, b) => b.initiative - a.initiative);
      }
      return updated;
    });
  }, [isActive]);

  // --- Notes ---
  const setNotes = useCallback((combatId: string, notes: string) => {
    setCombatants(prev => prev.map(c =>
      c.combatId === combatId ? { ...c, notes } : c
    ));
  }, []);

  // --- Concentration ---
  const setConcentration = useCallback((combatId: string, spell: string | undefined) => {
    setCombatants(prev => prev.map(c =>
      c.combatId === combatId ? { ...c, concentrating: spell } : c
    ));
    if (spell) {
      const name = combatants.find(c => c.combatId === combatId)?.name;
      addLog('system', `${name} se concentra en: ${spell}`);
    }
  }, [combatants, addLog]);

  // =========================================================================
  // RENDER
  // =========================================================================

  const activeCombatant = isActive && currentTurnIndex >= 0 && currentTurnIndex < combatants.length
    ? combatants[currentTurnIndex]
    : null;

  return (
    <div className="flex gap-4 h-[calc(100vh-120px)] min-h-[600px]">
      {/* LEFT: Add Combatants Panel */}
      <AnimatePresence>
        {showAddPanel && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 280, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-shrink-0 overflow-hidden"
          >
            <AddCombatantPanel
              characters={characters}
              npcs={npcs}
              addedIds={addedIds}
              onAddCharacter={addCharacter}
              onAddNPC={addNPC}
              onAddCustom={addCustom}
              onClose={() => setShowAddPanel(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* CENTER: Initiative Tracker */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Combat Controls */}
        <div className="flex items-center justify-between mb-3 flex-shrink-0">
          <div className="flex items-center gap-3">
            {!showAddPanel && (
              <button
                onClick={() => setShowAddPanel(true)}
                className="btn btn-secondary text-xs"
                title="Añadir combatientes"
              >
                + Añadir
              </button>
            )}

            {!isActive ? (
              <button
                onClick={startCombat}
                disabled={combatants.length === 0}
                className="btn bg-green-700 hover:bg-green-600 text-white disabled:opacity-40 disabled:cursor-not-allowed"
              >
                ⚔️ Iniciar Combate
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button onClick={prevTurn} className="btn btn-secondary text-xs px-3">
                  ◀
                </button>
                <button onClick={nextTurn} className="btn bg-eter-700 hover:bg-eter-600 text-white">
                  Siguiente Turno ▶
                </button>
                <button onClick={endCombat} className="btn btn-danger text-xs">
                  Terminar
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            {isActive && (
              <div className="flex items-center gap-4 text-sm">
                <span className="text-slate-400">
                  Ronda <span className="text-eter-400 font-mono font-bold">{round}</span>
                </span>
                {activeCombatant && (
                  <span className="text-slate-400">
                    Turno: <span className="text-white font-medium">{activeCombatant.name}</span>
                  </span>
                )}
              </div>
            )}

            {/* Glitch indicator */}
            {glitchLevel > 30 && (
              <div className="flex items-center gap-1.5 text-xs">
                <div className={`w-2 h-2 rounded-full ${
                  glitchLevel >= 70 ? 'bg-red-500 animate-pulse' :
                  glitchLevel >= 50 ? 'bg-yellow-500' : 'bg-glitch-cyan'
                }`} />
                <span className="text-slate-500">Glitch {glitchLevel}%</span>
              </div>
            )}

            <button
              onClick={() => setShowLog(!showLog)}
              className={`btn text-xs ${showLog ? 'btn-primary' : 'btn-secondary'}`}
            >
              📜 Log
            </button>

            {!isActive && combatants.length > 0 && (
              <button onClick={resetCombat} className="btn btn-secondary text-xs text-red-400 hover:text-red-300">
                🗑️ Limpiar
              </button>
            )}
          </div>
        </div>

        {/* Initiative List */}
        <div className={`flex-1 overflow-y-auto rounded-xl border ${
          isGlitchIntense ? 'border-glitch-cyan/30' : 'border-slate-700/50'
        } bg-slate-800/20 p-3 space-y-1`}>
          {combatants.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-3">
              <span className="text-5xl">⚔️</span>
              <p className="text-lg font-display">Portal de Combate</p>
              <p className="text-sm text-slate-600">Añade personajes y NPCs desde el panel lateral para comenzar</p>
              {!showAddPanel && (
                <button onClick={() => setShowAddPanel(true)} className="btn btn-primary mt-2">
                  + Añadir Combatientes
                </button>
              )}
            </div>
          ) : (
            <Reorder.Group
              axis="y"
              values={combatants}
              onReorder={handleReorder}
              className="space-y-1"
            >
              {combatants.map((combatant) => (
                <CombatantCard
                  key={combatant.combatId}
                  combatant={combatant}
                  isGlitching={glitchingIds.has(combatant.combatId)}
                  isCombatActive={isActive}
                  onDamage={(amount) => applyDamage(combatant.combatId, amount)}
                  onHeal={(amount) => applyHealing(combatant.combatId, amount)}
                  onSetHP={(hp) => setHP(combatant.combatId, hp)}
                  onSetTempHP={(hp) => setTempHP(combatant.combatId, hp)}
                  onAddCondition={(cond) => addCondition(combatant.combatId, cond)}
                  onRemoveCondition={(cond) => removeCondition(combatant.combatId, cond)}
                  onRemove={() => removeCombatant(combatant.combatId)}
                  onSetInitiative={(init) => setInitiative(combatant.combatId, init)}
                  onDeathSave={(success) => addDeathSave(combatant.combatId, success)}
                  onSetNotes={(notes) => setNotes(combatant.combatId, notes)}
                  onSetConcentration={(spell) => setConcentration(combatant.combatId, spell)}
                />
              ))}
            </Reorder.Group>
          )}
        </div>
      </div>

      {/* RIGHT: Battle Log */}
      <AnimatePresence>
        {showLog && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 300, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-shrink-0 overflow-hidden"
          >
            <BattleLog entries={battleLog} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
