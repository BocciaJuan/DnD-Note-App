import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import type { Character, NPC } from '../../models/types';

interface AddCombatantPanelProps {
  characters: Character[];
  npcs: NPC[];
  addedIds: Set<string | undefined>;
  onAddCharacter: (char: Character) => void;
  onAddNPC: (npc: NPC) => void;
  onAddCustom: (name: string, hp: number, ac: number, initMod: number) => void;
  onClose: () => void;
}

type PanelTab = 'pcs' | 'npcs' | 'custom';

export default function AddCombatantPanel({
  characters,
  npcs,
  addedIds,
  onAddCharacter,
  onAddNPC,
  onAddCustom,
  onClose,
}: AddCombatantPanelProps) {
  const [tab, setTab] = useState<PanelTab>('pcs');
  const [search, setSearch] = useState('');

  // Custom combatant form
  const [customName, setCustomName] = useState('');
  const [customHP, setCustomHP] = useState('20');
  const [customAC, setCustomAC] = useState('12');
  const [customInitMod, setCustomInitMod] = useState('0');

  const filteredChars = useMemo(() => {
    if (!search) return characters;
    const q = search.toLowerCase();
    return characters.filter(c =>
      c.name.toLowerCase().includes(q) || c.class?.toLowerCase().includes(q)
    );
  }, [characters, search]);

  const filteredNPCs = useMemo(() => {
    if (!search) return npcs;
    const q = search.toLowerCase();
    return npcs.filter(n =>
      n.name.toLowerCase().includes(q) ||
      n.faction?.toLowerCase().includes(q) ||
      n.npcType?.toLowerCase().includes(q)
    );
  }, [npcs, search]);

  const handleAddCustom = () => {
    const name = customName.trim();
    if (!name) return;
    onAddCustom(name, parseInt(customHP) || 20, parseInt(customAC) || 10, parseInt(customInitMod) || 0);
    setCustomName('');
  };

  const tabClasses = (t: PanelTab) =>
    `flex-1 text-center text-xs py-1.5 rounded-md transition-colors ${
      tab === t
        ? 'bg-slate-700 text-slate-200'
        : 'text-slate-500 hover:text-slate-300'
    }`;

  return (
    <div className="h-full flex flex-col bg-slate-900/80 border border-slate-700/50 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-700/50">
        <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Combatientes</span>
        <button onClick={onClose} className="text-slate-600 hover:text-slate-300 text-xs">✕</button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 px-2 pt-2 pb-1">
        <button onClick={() => setTab('pcs')} className={tabClasses('pcs')}>
          PCs ({characters.length})
        </button>
        <button onClick={() => setTab('npcs')} className={tabClasses('npcs')}>
          NPCs ({npcs.length})
        </button>
        <button onClick={() => setTab('custom')} className={tabClasses('custom')}>
          Custom
        </button>
      </div>

      {/* Search */}
      {tab !== 'custom' && (
        <div className="px-2 pb-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Buscar ${tab === 'pcs' ? 'personajes' : 'NPCs'}...`}
            className="w-full text-xs px-2 py-1.5 bg-slate-800 border border-slate-700 rounded-md
                       placeholder:text-slate-600 text-slate-300 focus:ring-1 focus:ring-eter-500"
          />
        </div>
      )}

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-2 pb-2 space-y-1">
        {tab === 'pcs' && (
          <>
            {filteredChars.length === 0 ? (
              <p className="text-center text-xs text-slate-600 py-4">No hay personajes</p>
            ) : (
              filteredChars.map(char => {
                const isAdded = addedIds.has(char.id);
                return (
                  <motion.button
                    key={char.id}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => !isAdded && onAddCharacter(char)}
                    disabled={isAdded}
                    className={`w-full text-left p-2 rounded-lg border transition-all ${
                      isAdded
                        ? 'border-eter-800/30 bg-eter-950/20 opacity-50 cursor-default'
                        : 'border-slate-700/50 bg-slate-800/50 hover:border-eter-600 hover:bg-slate-800 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm text-slate-200 font-medium">{char.name}</span>
                        <div className="text-[10px] text-slate-500">
                          {char.race} · {char.class} Lv{char.level}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] text-slate-500">
                          HP {char.hitPoints.current}/{char.hitPoints.maximum}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          CA {char.armorClass} · DEX {char.abilityScores.dexterity}
                        </div>
                      </div>
                    </div>
                    {isAdded && (
                      <span className="text-[10px] text-eter-500">✓ En combate</span>
                    )}
                  </motion.button>
                );
              })
            )}
          </>
        )}

        {tab === 'npcs' && (
          <>
            {filteredNPCs.length === 0 ? (
              <p className="text-center text-xs text-slate-600 py-4">No hay NPCs</p>
            ) : (
              filteredNPCs.map(npc => {
                const isAdded = addedIds.has(npc.id);
                const typeColors: Record<string, string> = {
                  enemy: 'text-red-400',
                  boss: 'text-red-300',
                  ally: 'text-green-400',
                  neutral: 'text-slate-400',
                  quest_giver: 'text-amber-400',
                  merchant: 'text-yellow-400',
                  informant: 'text-purple-400',
                };
                return (
                  <motion.button
                    key={npc.id}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => !isAdded && onAddNPC(npc)}
                    disabled={isAdded}
                    className={`w-full text-left p-2 rounded-lg border transition-all ${
                      isAdded
                        ? 'border-slate-700/30 bg-slate-800/20 opacity-50 cursor-default'
                        : 'border-slate-700/50 bg-slate-800/50 hover:border-red-600/50 hover:bg-slate-800 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm text-slate-200 font-medium">{npc.name}</span>
                        <div className="text-[10px] text-slate-500">
                          <span className={typeColors[npc.npcType] || 'text-slate-500'}>
                            {npc.npcType}
                          </span>
                          {' · '}{npc.race}
                        </div>
                      </div>
                      <div className="text-right text-[10px] text-slate-500">
                        <div>HP {npc.hitPoints || '?'} · CA {npc.armorClass || '?'}</div>
                        {npc.challengeRating !== undefined && <div>CR {npc.challengeRating}</div>}
                      </div>
                    </div>
                    {isAdded && (
                      <span className="text-[10px] text-eter-500">✓ En combate</span>
                    )}
                  </motion.button>
                );
              })
            )}
          </>
        )}

        {tab === 'custom' && (
          <div className="space-y-3 py-2">
            <p className="text-[10px] text-slate-500 text-center">Combatiente personalizado</p>
            <div>
              <label className="text-[10px] text-slate-400 mb-0.5 block">Nombre</label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Goblin #1"
                className="w-full text-xs px-2 py-1.5 bg-slate-800 border border-slate-700 rounded
                           placeholder:text-slate-600 text-slate-300"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] text-slate-400 mb-0.5 block">HP</label>
                <input
                  type="number"
                  value={customHP}
                  onChange={(e) => setCustomHP(e.target.value)}
                  className="w-full text-xs text-center px-1 py-1.5 bg-slate-800 border border-slate-700 rounded font-mono
                             [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 mb-0.5 block">CA</label>
                <input
                  type="number"
                  value={customAC}
                  onChange={(e) => setCustomAC(e.target.value)}
                  className="w-full text-xs text-center px-1 py-1.5 bg-slate-800 border border-slate-700 rounded font-mono
                             [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 mb-0.5 block">Init±</label>
                <input
                  type="number"
                  value={customInitMod}
                  onChange={(e) => setCustomInitMod(e.target.value)}
                  className="w-full text-xs text-center px-1 py-1.5 bg-slate-800 border border-slate-700 rounded font-mono
                             [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>
            </div>
            <button
              onClick={handleAddCustom}
              disabled={!customName.trim()}
              className="w-full btn btn-secondary text-xs disabled:opacity-40"
            >
              + Añadir al Combate
            </button>
          </div>
        )}
      </div>

      {/* Quick Add All PCs button */}
      {tab === 'pcs' && characters.length > 0 && (
        <div className="px-2 py-2 border-t border-slate-700/50">
          <button
            onClick={() => {
              characters.forEach(char => {
                if (!addedIds.has(char.id)) {
                  onAddCharacter(char);
                }
              });
            }}
            className="w-full btn btn-primary text-xs"
          >
            ⚡ Añadir todos los PCs
          </button>
        </div>
      )}
    </div>
  );
}
