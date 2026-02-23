import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AttackType,
  CriticalFumbleCard,
  createCriticalFumbleCard,
} from '../../models/deckTypes';

const ATTACK_TYPE_CONFIG: Record<AttackType, {
  label: string;
  icon: string;
  color: string;
  bgClass: string;
  borderClass: string;
}> = {
  melee: {
    label: 'Cuerpo a Cuerpo',
    icon: '⚔️',
    color: '#ef4444',
    bgClass: 'from-red-900 to-red-950',
    borderClass: 'border-red-500',
  },
  ranged: {
    label: 'A Distancia',
    icon: '🏹',
    color: '#22c55e',
    bgClass: 'from-green-900 to-green-950',
    borderClass: 'border-green-500',
  },
  spell: {
    label: 'Hechizo',
    icon: '✨',
    color: '#a855f7',
    bgClass: 'from-purple-900 to-purple-950',
    borderClass: 'border-purple-500',
  },
};

const SEVERITY_CONFIG: Record<string, {
  label: string;
  color: string;
  bgClass: string;
}> = {
  minor: { label: 'Menor', color: '#94a3b8', bgClass: 'bg-slate-700' },
  moderate: { label: 'Moderado', color: '#fbbf24', bgClass: 'bg-amber-900/50' },
  major: { label: 'Mayor', color: '#f97316', bgClass: 'bg-orange-900/50' },
  devastating: { label: 'Devastador', color: '#ef4444', bgClass: 'bg-red-900/50' },
};

export default function CriticalFumbleDeck() {
  const [selectedType, setSelectedType] = useState<AttackType>('melee');
  const [currentCard, setCurrentCard] = useState<CriticalFumbleCard | null>(null);
  const [history, setHistory] = useState<CriticalFumbleCard[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [viewingCard, setViewingCard] = useState<CriticalFumbleCard | null>(null);

  const handleDrawCritical = useCallback(() => {
    setIsDrawing(true);
    setTimeout(() => {
      const card = createCriticalFumbleCard(selectedType, true);
      setCurrentCard(card);
      setHistory(prev => [card, ...prev].slice(0, 30));
      setIsDrawing(false);
    }, 400);
  }, [selectedType]);

  const handleDrawFumble = useCallback(() => {
    setIsDrawing(true);
    setTimeout(() => {
      const card = createCriticalFumbleCard(selectedType, false);
      setCurrentCard(card);
      setHistory(prev => [card, ...prev].slice(0, 30));
      setIsDrawing(false);
    }, 400);
  }, [selectedType]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-display text-hextech-gold">Críticos y Pifias</h2>
        <p className="text-sm text-slate-400 mt-1">
          Resultados aleatorios para golpes críticos y pifias en combate
        </p>
      </div>

      {/* Attack Type Selector */}
      <div className="grid grid-cols-3 gap-4">
        {(Object.entries(ATTACK_TYPE_CONFIG) as [AttackType, typeof ATTACK_TYPE_CONFIG[AttackType]][]).map(([type, config]) => (
          <button
            key={type}
            onClick={() => setSelectedType(type)}
            className={`p-4 rounded-xl border-2 transition-all duration-300 text-center
              ${selectedType === type
                ? `${config.borderClass} bg-gradient-to-br ${config.bgClass} shadow-lg`
                : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
              }`}
          >
            <span className="text-3xl block mb-2">{config.icon}</span>
            <span className={`text-sm font-display ${selectedType === type ? 'text-white' : 'text-slate-400'}`}>
              {config.label}
            </span>
          </button>
        ))}
      </div>

      {/* Draw Buttons */}
      <div className="flex gap-4 justify-center">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleDrawCritical}
          disabled={isDrawing}
          className="px-8 py-4 rounded-xl bg-gradient-to-br from-amber-600 to-amber-800 text-white font-display text-lg
                     shadow-lg shadow-amber-500/30 hover:shadow-xl hover:shadow-amber-500/40 transition-shadow
                     border border-amber-500/50 disabled:opacity-50"
        >
          <span className="flex items-center gap-3">
            <span className="text-2xl">💥</span>
            <span>Robar Crítico</span>
            <span className="text-xs bg-amber-900/50 px-2 py-1 rounded">NAT 20</span>
          </span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleDrawFumble}
          disabled={isDrawing}
          className="px-8 py-4 rounded-xl bg-gradient-to-br from-slate-700 to-slate-900 text-white font-display text-lg
                     shadow-lg shadow-slate-500/20 hover:shadow-xl hover:shadow-slate-500/30 transition-shadow
                     border border-slate-500/50 disabled:opacity-50"
        >
          <span className="flex items-center gap-3">
            <span className="text-2xl">😵</span>
            <span>Robar Pifia</span>
            <span className="text-xs bg-slate-800/50 px-2 py-1 rounded">NAT 1</span>
          </span>
        </motion.button>
      </div>

      {/* Current Card Display */}
      <div className="flex justify-center">
        <AnimatePresence mode="wait">
          {currentCard ? (
            <motion.div
              key={currentCard.id}
              initial={{ rotateY: 180, opacity: 0, scale: 0.5 }}
              animate={{ rotateY: 0, opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.5, type: "spring", stiffness: 150 }}
              onClick={() => setViewingCard(currentCard)}
              className={`w-80 rounded-2xl border-2 overflow-hidden cursor-pointer hover:shadow-2xl transition-shadow
                ${currentCard.isCritical
                  ? 'border-amber-500/60 shadow-lg shadow-amber-500/20'
                  : 'border-slate-500/60 shadow-lg shadow-slate-500/20'
                }`}
            >
              {/* Card Top */}
              <div className={`p-6 bg-gradient-to-br ${
                currentCard.isCritical
                  ? ATTACK_TYPE_CONFIG[currentCard.attackType].bgClass
                  : 'from-slate-800 to-slate-900'
              }`}>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-3xl">
                    {ATTACK_TYPE_CONFIG[currentCard.attackType].icon}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-1 rounded-full ${SEVERITY_CONFIG[currentCard.severity].bgClass}`}
                          style={{ color: SEVERITY_CONFIG[currentCard.severity].color }}>
                      {SEVERITY_CONFIG[currentCard.severity].label}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      currentCard.isCritical ? 'bg-amber-900/50 text-amber-300' : 'bg-red-900/50 text-red-300'
                    }`}>
                      {currentCard.isCritical ? 'CRÍTICO' : 'PIFIA'}
                    </span>
                  </div>
                </div>

                <h3 className="text-xl font-display text-white mb-1">
                  {currentCard.name}
                </h3>
                <p className="text-xs text-slate-400">
                  {ATTACK_TYPE_CONFIG[currentCard.attackType].label}
                </p>
              </div>

              {/* Card Body */}
              <div className="p-6 bg-slate-900">
                <p className="text-sm text-slate-300 leading-relaxed">
                  {currentCard.mechanicalEffect}
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="w-80 h-64 rounded-2xl border-2 border-dashed border-slate-600 flex flex-col items-center justify-center text-slate-500 gap-3"
            >
              <span className="text-4xl">🎲</span>
              <span className="text-sm text-center px-4">
                Selecciona un tipo de ataque y roba un Crítico o Pifia
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* History */}
      {history.length > 0 && (
        <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-4">
          <h3 className="text-sm font-display text-slate-300 mb-3">
            Historial ({history.length})
          </h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {history.map((card, index) => (
              <motion.div
                key={`${card.id}-${index}`}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: index * 0.03 }}
                onClick={() => setViewingCard(card)}
                className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors
                  ${card.isCritical
                    ? 'bg-amber-950/30 hover:bg-amber-950/50 border border-amber-800/30'
                    : 'bg-slate-800/50 hover:bg-slate-800/80 border border-slate-700/30'
                  }`}
              >
                <span className="text-lg">{ATTACK_TYPE_CONFIG[card.attackType].icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-200 truncate">{card.name}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                      card.isCritical ? 'bg-amber-900/50 text-amber-400' : 'bg-red-900/50 text-red-400'
                    }`}>
                      {card.isCritical ? 'CRIT' : 'PIFIA'}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500">{ATTACK_TYPE_CONFIG[card.attackType].label}</span>
                </div>
                <span className="text-xs" style={{ color: SEVERITY_CONFIG[card.severity].color }}>
                  {SEVERITY_CONFIG[card.severity].label}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Detail Modal */}
      <AnimatePresence>
        {viewingCard && (
          <CritFumbleModal card={viewingCard} onClose={() => setViewingCard(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}

function CritFumbleModal({ card, onClose }: { card: CriticalFumbleCard; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.8, y: 30 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 30 }}
        className={`bg-slate-900 rounded-2xl border-2 shadow-2xl max-w-lg w-full overflow-hidden
          ${card.isCritical ? 'border-amber-500/40' : 'border-red-500/40'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`p-6 bg-gradient-to-br ${
          card.isCritical
            ? ATTACK_TYPE_CONFIG[card.attackType].bgClass
            : 'from-slate-800 to-slate-900'
        }`}>
          <button
            onClick={onClose}
            className="float-right text-slate-400 hover:text-white"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <div className="flex items-center gap-4 mb-4">
            <span className="text-5xl">{ATTACK_TYPE_CONFIG[card.attackType].icon}</span>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                  card.isCritical ? 'bg-amber-500/20 text-amber-300' : 'bg-red-500/20 text-red-300'
                }`}>
                  {card.isCritical ? 'GOLPE CRÍTICO' : 'PIFIA'}
                </span>
                <span className={`text-xs px-2 py-1 rounded-full ${SEVERITY_CONFIG[card.severity].bgClass}`}
                      style={{ color: SEVERITY_CONFIG[card.severity].color }}>
                  {SEVERITY_CONFIG[card.severity].label}
                </span>
              </div>
              <h2 className="text-2xl font-display text-white">{card.name}</h2>
              <p className="text-sm text-slate-400">{ATTACK_TYPE_CONFIG[card.attackType].label}</p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6">
          <h3 className="text-sm font-display text-slate-400 mb-2">Efecto Mecánico</h3>
          <div className={`p-4 rounded-lg border ${
            card.isCritical
              ? 'bg-amber-950/20 border-amber-800/30'
              : 'bg-red-950/20 border-red-800/30'
          }`}>
            <p className="text-sm text-slate-200 leading-relaxed">
              {card.mechanicalEffect}
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
