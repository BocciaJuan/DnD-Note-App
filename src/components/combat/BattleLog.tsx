import { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { BattleLogEntry } from '../../models/combatTypes';

interface BattleLogProps {
  entries: BattleLogEntry[];
}

const TYPE_STYLES: Record<string, { icon: string; color: string }> = {
  damage: { icon: '🗡️', color: 'text-red-400' },
  heal: { icon: '💚', color: 'text-green-400' },
  condition_add: { icon: '⚠️', color: 'text-yellow-400' },
  condition_remove: { icon: '✅', color: 'text-green-300' },
  turn_start: { icon: '▶', color: 'text-eter-400' },
  round_start: { icon: '🔄', color: 'text-hextech-gold' },
  death_save: { icon: '💀', color: 'text-purple-400' },
  initiative: { icon: '🎲', color: 'text-blue-400' },
  ko: { icon: '💥', color: 'text-red-500' },
  revive: { icon: '✨', color: 'text-green-500' },
  system: { icon: '⚙️', color: 'text-slate-500' },
  glitch_event: { icon: '📡', color: 'text-glitch-cyan' },
};

function formatTime(timestamp: number): string {
  const d = new Date(timestamp);
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}:${d.getSeconds().toString().padStart(2, '0')}`;
}

export default function BattleLog({ entries }: BattleLogProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to top (newest entries are first)
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [entries.length]);

  return (
    <div className="h-full flex flex-col bg-slate-900/80 border border-slate-700/50 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-3 py-2 border-b border-slate-700/50 flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
          Log de Batalla
        </span>
        <span className="text-[10px] text-slate-600">{entries.length} eventos</span>
      </div>

      {/* Log entries */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-2 space-y-0.5">
        {entries.length === 0 ? (
          <p className="text-center text-xs text-slate-600 py-8">
            El log aparecerá aquí...
          </p>
        ) : (
          <AnimatePresence initial={false}>
            {entries.map((entry) => {
              const style = TYPE_STYLES[entry.type] || TYPE_STYLES.system;
              const isRound = entry.type === 'round_start';

              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: 10, height: 0 }}
                  animate={{ opacity: 1, x: 0, height: 'auto' }}
                  transition={{ duration: 0.15 }}
                  className={`${isRound ? 'mt-2 mb-1' : ''}`}
                >
                  {isRound ? (
                    <div className="flex items-center gap-2 py-1">
                      <div className="flex-1 h-px bg-hextech-gold/30" />
                      <span className="text-[10px] font-display text-hextech-gold/70">{entry.message}</span>
                      <div className="flex-1 h-px bg-hextech-gold/30" />
                    </div>
                  ) : (
                    <div className="group px-2 py-1 rounded hover:bg-slate-800/50 transition-colors">
                      <div className="flex items-start gap-1.5">
                        <span className="text-[10px] flex-shrink-0 mt-0.5">{style.icon}</span>
                        <div className="min-w-0 flex-1">
                          <span className={`text-xs ${style.color}`}>{entry.message}</span>
                          {entry.details && (
                            <p className="text-[10px] text-slate-600 mt-0.5 truncate">{entry.details}</p>
                          )}
                        </div>
                        <span className="text-[9px] text-slate-700 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                          {formatTime(entry.timestamp)}
                        </span>
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
