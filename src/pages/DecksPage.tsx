import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { StandardDeck, TarotDeck, CriticalFumbleDeck, DeckOfManyThings } from '../components/decks';

type DeckTab = 'standard' | 'tarot' | 'critical_fumble' | 'deck_of_many_things';

const DECK_TABS: { id: DeckTab; label: string; icon: string; description: string; color: string }[] = [
  {
    id: 'standard',
    label: 'Naipes',
    icon: '🃏',
    description: 'Baraja estándar de 52 cartas',
    color: 'eter',
  },
  {
    id: 'tarot',
    label: 'Tarot',
    icon: '🔮',
    description: 'Arcanos Mayores con lore',
    color: 'raiz',
  },
  {
    id: 'critical_fumble',
    label: 'Críticos y Pifias',
    icon: '⚔️',
    description: 'Resultados de NAT 20 y NAT 1',
    color: 'hextech',
  },
  {
    id: 'deck_of_many_things',
    label: 'Deck of Many Things',
    icon: '✨',
    description: 'La baraja legendaria (2024)',
    color: 'amber',
  },
];

const COLOR_CLASSES: Record<string, { active: string; hover: string; indicator: string }> = {
  eter: {
    active: 'bg-eter-900/50 text-eter-400 border-eter-500',
    hover: 'hover:bg-eter-900/30 hover:text-eter-400',
    indicator: 'bg-eter-500',
  },
  raiz: {
    active: 'bg-raiz-900/50 text-raiz-400 border-raiz-500',
    hover: 'hover:bg-raiz-900/30 hover:text-raiz-400',
    indicator: 'bg-raiz-500',
  },
  hextech: {
    active: 'bg-amber-900/50 text-amber-400 border-amber-500',
    hover: 'hover:bg-amber-900/30 hover:text-amber-400',
    indicator: 'bg-amber-500',
  },
  amber: {
    active: 'bg-amber-900/50 text-amber-300 border-amber-400',
    hover: 'hover:bg-amber-900/30 hover:text-amber-300',
    indicator: 'bg-amber-400',
  },
};

export default function DecksPage() {
  const [activeTab, setActiveTab] = useState<DeckTab>('standard');

  return (
    <div className="animate-fade-in">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-display text-eter-400 mb-1">Mazos de Cartas</h1>
        <p className="text-sm text-slate-400">
          Sistema de gestión de mazos para la campaña
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {DECK_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          const colors = COLOR_CLASSES[tab.color];

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center gap-3 px-5 py-3 rounded-xl border-2 transition-all duration-300 whitespace-nowrap
                ${isActive
                  ? `${colors.active} shadow-lg`
                  : `border-slate-700 bg-slate-800/50 text-slate-400 ${colors.hover}`
                }`}
            >
              <span className="text-xl">{tab.icon}</span>
              <div className="text-left">
                <span className="block text-sm font-medium">{tab.label}</span>
                <span className={`block text-[10px] ${isActive ? 'opacity-70' : 'text-slate-500'}`}>
                  {tab.description}
                </span>
              </div>
              {isActive && (
                <motion.div
                  layoutId="deck-tab-indicator"
                  className={`absolute -bottom-0.5 left-4 right-4 h-0.5 ${colors.indicator} rounded-full`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Deck Content */}
      <div className="bg-slate-800/30 rounded-2xl border border-slate-700/50 p-6 min-h-[600px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'standard' && <StandardDeck />}
            {activeTab === 'tarot' && <TarotDeck />}
            {activeTab === 'critical_fumble' && <CriticalFumbleDeck />}
            {activeTab === 'deck_of_many_things' && <DeckOfManyThings />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
