import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LootGenerator, MagicItemGenerator, NPCGenerator, AbilityGenerator } from '../components/generators';

type GeneratorTab = 'loot' | 'magic_item' | 'npc' | 'ability';

const TABS: { id: GeneratorTab; label: string; icon: string; description: string }[] = [
  {
    id: 'loot',
    label: 'Generador de Botín',
    icon: '🪙',
    description: 'Monedas, gemas y objetos de arte por CR',
  },
  {
    id: 'magic_item',
    label: 'Objetos Mágicos',
    icon: '🔮',
    description: 'Genera y personaliza objetos mágicos',
  },
  {
    id: 'npc',
    label: 'Fábrica de NPCs',
    icon: '🧬',
    description: 'Genera NPCs procedurales de Othloria',
  },
  {
    id: 'ability',
    label: 'Habilidades',
    icon: '⚡',
    description: 'Genera habilidades y hechizos de Othloria',
  },
];

export default function GeneratorsPage() {
  const [activeTab, setActiveTab] = useState<GeneratorTab>('loot');

  return (
    <div className="animate-fade-in">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-display text-hextech-gold mb-1">Generadores</h1>
        <p className="text-sm text-slate-400">
          Herramientas para generar botín, objetos mágicos, NPCs y habilidades para la campaña
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-3 mb-6">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center gap-3 px-6 py-4 rounded-xl border-2 transition-all duration-300
                ${isActive
                  ? tab.id === 'loot'
                    ? 'border-hextech-gold bg-amber-950/30 text-amber-300 shadow-lg shadow-amber-500/10'
                    : tab.id === 'npc'
                    ? 'border-eter-500 bg-eter-950/30 text-eter-300 shadow-lg shadow-eter-500/10'
                    : tab.id === 'ability'
                    ? 'border-eter-400 bg-eter-950/30 text-eter-300 shadow-lg shadow-eter-400/10'
                    : 'border-raiz-500 bg-raiz-950/30 text-raiz-300 shadow-lg shadow-raiz-500/10'
                  : 'border-slate-700 bg-slate-800/50 text-slate-400 hover:border-slate-600'
                }`}
            >
              <span className="text-2xl">{tab.icon}</span>
              <div className="text-left">
                <span className="block text-sm font-medium">{tab.label}</span>
                <span className={`block text-[10px] ${isActive ? 'opacity-70' : 'text-slate-500'}`}>
                  {tab.description}
                </span>
              </div>
              {isActive && (
                <motion.div
                  layoutId="gen-tab-indicator"
                  className={`absolute -bottom-0.5 left-4 right-4 h-0.5 rounded-full ${
                    tab.id === 'loot' ? 'bg-hextech-gold' : tab.id === 'npc' ? 'bg-eter-500' : tab.id === 'ability' ? 'bg-eter-400' : 'bg-raiz-500'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Generator Content */}
      <div className="bg-slate-800/30 rounded-2xl border border-slate-700/50 p-6 min-h-[600px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'loot' && <LootGenerator />}
            {activeTab === 'magic_item' && <MagicItemGenerator />}
            {activeTab === 'npc' && <NPCGenerator />}
            {activeTab === 'ability' && <AbilityGenerator />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
