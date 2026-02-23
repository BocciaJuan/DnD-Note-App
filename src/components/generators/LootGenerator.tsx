import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LootResult,
  generateLoot,
  CR_TREASURE_TABLES,
} from '../../models/lootTypes';

const COIN_CONFIG: Record<string, { label: string; color: string; symbol: string }> = {
  cp: { label: 'Cobre', color: '#b45309', symbol: 'cp' },
  sp: { label: 'Plata', color: '#94a3b8', symbol: 'sp' },
  ep: { label: 'Electrum', color: '#6ee7b7', symbol: 'ep' },
  gp: { label: 'Oro', color: '#fbbf24', symbol: 'gp' },
  pp: { label: 'Platino', color: '#e2e8f0', symbol: 'pp' },
};

export default function LootGenerator() {
  const [cr, setCr] = useState(1);
  const [isHoard, setIsHoard] = useState(false);
  const [currentLoot, setCurrentLoot] = useState<LootResult | null>(null);
  const [history, setHistory] = useState<LootResult[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = useCallback(() => {
    setIsGenerating(true);
    setTimeout(() => {
      const loot = generateLoot(cr, isHoard);
      setCurrentLoot(loot);
      setHistory(prev => [loot, ...prev].slice(0, 20));
      setIsGenerating(false);
    }, 300);
  }, [cr, isHoard]);

  const currentCRTable = CR_TREASURE_TABLES.find(t => cr >= t.crMin && cr <= t.crMax);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-display text-hextech-gold">Generador de Botín</h2>
        <p className="text-sm text-slate-400 mt-1">
          Genera tesoros basados en las tablas del DMG por nivel de CR
        </p>
      </div>

      {/* Controls */}
      <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-6">
        <div className="flex items-end gap-6 flex-wrap">
          {/* CR Selector */}
          <div className="flex-1 min-w-48">
            <label className="input-label">Challenge Rating (CR)</label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={30}
                value={cr}
                onChange={(e) => setCr(parseInt(e.target.value))}
                className="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-hextech-gold"
              />
              <span className="text-2xl font-display text-hextech-gold w-12 text-center">{cr}</span>
            </div>
            {currentCRTable && (
              <span className="text-xs text-slate-500 mt-1 block">
                Tabla: {currentCRTable.label}
              </span>
            )}
          </div>

          {/* Hoard Toggle */}
          <div className="w-48">
            <label className="input-label mb-2 block">Tipo de Tesoro</label>
            <div className="flex rounded-lg overflow-hidden border border-slate-600">
              <button
                onClick={() => setIsHoard(false)}
                className={`flex-1 px-4 py-2 text-sm font-medium transition-colors
                  ${!isHoard
                    ? 'bg-eter-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                  }`}
              >
                Individual
              </button>
              <button
                onClick={() => setIsHoard(true)}
                className={`flex-1 px-4 py-2 text-sm font-medium transition-colors
                  ${isHoard
                    ? 'bg-hextech-gold text-slate-900'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                  }`}
              >
                Tesoro
              </button>
            </div>
          </div>

          {/* Generate Button */}
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleGenerate}
            disabled={isGenerating}
            className="btn bg-gradient-to-r from-hextech-gold to-amber-700 text-slate-900 font-medium px-8 py-2.5
                       shadow-lg shadow-amber-500/20 border border-amber-500/50 disabled:opacity-50"
          >
            {isGenerating ? 'Generando...' : 'Generar Botín'}
          </motion.button>
        </div>
      </div>

      {/* Current Loot Result */}
      <AnimatePresence mode="wait">
        {currentLoot ? (
          <motion.div
            key={currentLoot.timestamp}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            {/* Summary Banner */}
            <div className={`p-4 rounded-xl border-2 flex items-center justify-between ${
              currentLoot.isHoard
                ? 'bg-gradient-to-r from-amber-950/40 to-slate-800/40 border-amber-500/40'
                : 'bg-gradient-to-r from-eter-950/40 to-slate-800/40 border-eter-500/40'
            }`}>
              <div>
                <h3 className="font-display text-lg text-slate-200">
                  {currentLoot.isHoard ? 'Tesoro del Encuentro' : 'Botín Individual'}
                </h3>
                <p className="text-xs text-slate-400">CR {currentLoot.cr}</p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-display text-hextech-gold">
                  {currentLoot.totalValue.toLocaleString('es-ES')}
                </span>
                <span className="text-sm text-slate-400 ml-1">po (total)</span>
              </div>
            </div>

            {/* Coins */}
            <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-5">
              <h3 className="text-sm font-display text-slate-300 mb-3 flex items-center gap-2">
                <span>🪙</span> Monedas
              </h3>
              <div className="grid grid-cols-5 gap-3">
                {(Object.entries(currentLoot.coins) as [string, number][]).map(([type, amount]) => {
                  const config = COIN_CONFIG[type];
                  if (!amount || !config) return null;
                  return (
                    <motion.div
                      key={type}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 200 }}
                      className="text-center p-3 rounded-lg bg-slate-800 border border-slate-700"
                    >
                      <div
                        className="text-2xl font-bold mb-1"
                        style={{ color: config.color }}
                      >
                        {amount.toLocaleString('es-ES')}
                      </div>
                      <div className="text-xs text-slate-400">{config.label}</div>
                      <div className="text-[10px] font-mono" style={{ color: config.color }}>
                        {config.symbol}
                      </div>
                    </motion.div>
                  );
                })}
                {Object.values(currentLoot.coins).every(v => v === 0) && (
                  <div className="col-span-5 text-center text-slate-500 text-sm py-2">
                    Sin monedas
                  </div>
                )}
              </div>
            </div>

            {/* Gems */}
            {currentLoot.gems.length > 0 && (
              <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-5">
                <h3 className="text-sm font-display text-slate-300 mb-3 flex items-center gap-2">
                  <span>💎</span> Gemas ({currentLoot.gems.length})
                  <span className="text-xs text-slate-500 ml-auto">
                    Valor total: {currentLoot.gems.reduce((s, g) => s + g.value, 0).toLocaleString('es-ES')} po
                  </span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {currentLoot.gems.map((gem, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center gap-3 p-3 rounded-lg bg-slate-800 border border-slate-700 hover:border-eter-500/30 transition-colors"
                    >
                      <span className="text-lg">💎</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-slate-200 truncate">{gem.name}</div>
                        <div className="text-[10px] text-slate-500 truncate">{gem.description}</div>
                      </div>
                      <span className="text-sm font-medium text-hextech-gold whitespace-nowrap">
                        {gem.value} po
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Art Objects */}
            {currentLoot.artObjects.length > 0 && (
              <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-5">
                <h3 className="text-sm font-display text-slate-300 mb-3 flex items-center gap-2">
                  <span>🎨</span> Objetos de Arte ({currentLoot.artObjects.length})
                  <span className="text-xs text-slate-500 ml-auto">
                    Valor total: {currentLoot.artObjects.reduce((s, a) => s + a.value, 0).toLocaleString('es-ES')} po
                  </span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {currentLoot.artObjects.map((art, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center gap-3 p-3 rounded-lg bg-slate-800 border border-slate-700 hover:border-raiz-500/30 transition-colors"
                    >
                      <span className="text-lg">🏺</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-slate-200 truncate">{art.name}</div>
                        <div className="text-[10px] text-slate-500 truncate">{art.description}</div>
                      </div>
                      <span className="text-sm font-medium text-raiz-400 whitespace-nowrap">
                        {art.value.toLocaleString('es-ES')} po
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16 text-slate-500"
          >
            <span className="text-5xl block mb-4">🪙</span>
            <p>Selecciona un CR y tipo de tesoro para generar botín</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* History */}
      {history.length > 1 && (
        <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-4">
          <h3 className="text-sm font-display text-slate-300 mb-3">
            Historial de Generaciones ({history.length})
          </h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {history.map((loot, i) => (
              <div
                key={loot.timestamp + i}
                onClick={() => setCurrentLoot(loot)}
                className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors
                  ${loot === currentLoot
                    ? 'bg-amber-950/30 border border-amber-700/30'
                    : 'bg-slate-800/50 hover:bg-slate-800 border border-transparent'
                  }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-sm">{loot.isHoard ? '👑' : '🪙'}</span>
                  <div>
                    <span className="text-sm text-slate-200">
                      CR {loot.cr} — {loot.isHoard ? 'Tesoro' : 'Individual'}
                    </span>
                    <span className="text-xs text-slate-500 ml-2">
                      {loot.gems.length} gemas, {loot.artObjects.length} arte
                    </span>
                  </div>
                </div>
                <span className="text-sm font-medium text-hextech-gold">
                  {loot.totalValue.toLocaleString('es-ES')} po
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
