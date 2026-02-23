import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TarotCard,
  createTarotDeck,
  shuffleDeck,
  drawCard,
  TAROT_MAJOR_ARCANA,
} from '../../models/deckTypes';

export default function TarotDeck() {
  const [deck, setDeck] = useState<TarotCard[]>(() => shuffleDeck(createTarotDeck()));
  const [drawnCards, setDrawnCards] = useState<TarotCard[]>([]);
  const [currentCard, setCurrentCard] = useState<TarotCard | null>(null);
  const [isShuffling, setIsShuffling] = useState(false);
  const [selectedSpread, setSelectedSpread] = useState<'single' | 'three' | 'celtic'>('single');
  const [spreadCards, setSpreadCards] = useState<TarotCard[]>([]);
  const [viewingCard, setViewingCard] = useState<TarotCard | null>(null);

  const handleShuffle = useCallback(() => {
    setIsShuffling(true);
    setCurrentCard(null);
    setSpreadCards([]);
    setTimeout(() => {
      setDeck(shuffleDeck(createTarotDeck()));
      setDrawnCards([]);
      setIsShuffling(false);
    }, 1000);
  }, []);

  const handleDraw = useCallback(() => {
    if (selectedSpread === 'single') {
      const result = drawCard(deck);
      if (!result) return;
      const revealed: TarotCard = {
        ...result.card,
        isRevealed: true,
        isFaceUp: true,
        isReversed: Math.random() > 0.5,
      };
      setCurrentCard(revealed);
      setDeck(result.remaining);
      setDrawnCards(prev => [revealed, ...prev]);
    } else {
      const count = selectedSpread === 'three' ? 3 : 10;
      const cards: TarotCard[] = [];
      let remaining = [...deck];

      for (let i = 0; i < count && remaining.length > 0; i++) {
        const result = drawCard(remaining);
        if (!result) break;
        cards.push({
          ...result.card,
          isRevealed: true,
          isFaceUp: true,
          isReversed: Math.random() > 0.5,
        });
        remaining = result.remaining;
      }

      setSpreadCards(cards);
      setDeck(remaining);
      setDrawnCards(prev => [...cards, ...prev]);
      setCurrentCard(null);
    }
  }, [deck, selectedSpread]);

  const spreadLabels: Record<string, string[]> = {
    three: ['Pasado', 'Presente', 'Futuro'],
    celtic: [
      'Situación Actual', 'Desafío', 'Pasado', 'Futuro',
      'Meta', 'Subconsciente', 'Consejo', 'Influencias Externas',
      'Esperanzas/Miedos', 'Resultado Final'
    ],
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-display text-raiz-400">Tarot - Arcanos Mayores</h2>
          <p className="text-sm text-slate-400 mt-1">
            {deck.length} cartas en el mazo | 22 Arcanos Mayores
          </p>
        </div>
        <div className="flex gap-3 flex-wrap">
          {/* Spread Selector */}
          <div className="flex rounded-md overflow-hidden border border-slate-600">
            {([
              ['single', '1 Carta'],
              ['three', '3 Cartas'],
              ['celtic', 'Cruz Celta'],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                onClick={() => { setSelectedSpread(value); setSpreadCards([]); setCurrentCard(null); }}
                className={`px-3 py-2 text-xs font-medium transition-colors
                  ${selectedSpread === value
                    ? 'bg-raiz-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                  }`}
              >
                {label}
              </button>
            ))}
          </div>
          <button onClick={handleShuffle} disabled={isShuffling} className="btn btn-secondary">
            {isShuffling ? 'Barajando...' : 'Barajar'}
          </button>
          <button
            onClick={handleDraw}
            disabled={deck.length === 0 || isShuffling}
            className="btn bg-raiz-600 text-white hover:bg-raiz-700"
          >
            {selectedSpread === 'single' ? 'Robar Carta' : `Tirada de ${selectedSpread === 'three' ? '3' : '10'}`}
          </button>
        </div>
      </div>

      {/* Single Card View */}
      {selectedSpread === 'single' && (
        <div className="flex items-start gap-8">
          {/* Deck Pile */}
          <div className="flex flex-col items-center gap-2">
            <motion.div
              animate={isShuffling ? {
                rotateZ: [0, -8, 8, -4, 4, 0],
                scale: [1, 1.05, 0.95, 1.02, 0.98, 1],
              } : {}}
              transition={{ duration: 1 }}
              className={`relative w-36 h-56 rounded-xl cursor-pointer select-none
                ${deck.length > 0
                  ? 'bg-gradient-to-br from-raiz-800 to-abismo-void border-2 border-raiz-500/50 shadow-lg shadow-raiz-500/20'
                  : 'bg-slate-800 border-2 border-slate-600 border-dashed'
                }`}
              onClick={deck.length > 0 ? handleDraw : undefined}
            >
              {deck.length > 0 ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-3xl mb-2 opacity-50">🌟</div>
                  <div className="text-xs text-raiz-300 font-mono">{deck.length}</div>
                  <div className="absolute inset-4 border border-raiz-500/20 rounded-lg" />
                  <div className="absolute inset-6 border border-raiz-400/10 rounded-md" />
                </div>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-slate-500 text-sm">
                  Vacío
                </div>
              )}
              {deck.length > 2 && (
                <>
                  <div className="absolute -bottom-1 -right-1 w-full h-full rounded-xl bg-raiz-900 border border-raiz-600/30 -z-10" />
                  <div className="absolute -bottom-2 -right-2 w-full h-full rounded-xl bg-abismo-void border border-raiz-700/20 -z-20" />
                </>
              )}
            </motion.div>
            <span className="text-xs text-slate-500">Haz clic para robar</span>
          </div>

          {/* Current Card */}
          <div className="flex-1 flex justify-center">
            <AnimatePresence mode="wait">
              {currentCard ? (
                <TarotCardDisplay
                  key={currentCard.id + (currentCard.isReversed ? '-r' : '')}
                  card={currentCard}
                  size="large"
                  onClick={() => setViewingCard(currentCard)}
                />
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="w-52 h-80 rounded-xl border-2 border-dashed border-slate-600 flex items-center justify-center text-slate-500 text-sm text-center p-4"
                >
                  Roba una carta del Arcano Mayor
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Three Card Spread */}
      {selectedSpread === 'three' && spreadCards.length > 0 && (
        <div className="flex justify-center gap-6">
          {spreadCards.map((card, index) => (
            <div key={card.id} className="flex flex-col items-center gap-2">
              <span className="text-xs font-display text-raiz-400">{spreadLabels.three[index]}</span>
              <TarotCardDisplay card={card} size="medium" onClick={() => setViewingCard(card)} />
            </div>
          ))}
        </div>
      )}

      {/* Celtic Cross Spread */}
      {selectedSpread === 'celtic' && spreadCards.length > 0 && (
        <div className="relative mx-auto" style={{ width: '600px', height: '500px' }}>
          {spreadCards.map((card, index) => {
            const positions = [
              { top: '160px', left: '200px' },   // 0: Situación actual
              { top: '160px', left: '200px', rotate: 90 },  // 1: Desafío (cruzada)
              { top: '320px', left: '200px' },   // 2: Pasado lejano
              { top: '0px', left: '200px' },      // 3: Futuro cercano
              { top: '160px', left: '60px' },     // 4: Pasado reciente
              { top: '160px', left: '340px' },    // 5: Futuro
              { top: '360px', left: '480px' },    // 6: Tú mismo
              { top: '260px', left: '480px' },    // 7: Entorno
              { top: '160px', left: '480px' },    // 8: Esperanzas
              { top: '60px', left: '480px' },     // 9: Resultado
            ];

            const pos = positions[index];
            if (!pos) return null;

            return (
              <div
                key={card.id}
                className="absolute flex flex-col items-center gap-1"
                style={{
                  top: pos.top,
                  left: pos.left,
                  transform: pos.rotate ? `rotate(${pos.rotate}deg)` : undefined,
                }}
              >
                {!pos.rotate && (
                  <span className="text-[10px] font-display text-raiz-400 whitespace-nowrap">
                    {spreadLabels.celtic[index]}
                  </span>
                )}
                <TarotCardDisplay card={card} size="small" onClick={() => setViewingCard(card)} />
              </div>
            );
          })}
        </div>
      )}

      {/* Drawn Cards History */}
      {drawnCards.length > 0 && (
        <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-4">
          <h3 className="text-sm font-display text-slate-300 mb-3">
            Historial de Lecturas ({drawnCards.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {drawnCards.map((card, index) => (
              <motion.div
                key={`history-${card.id}-${index}`}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.03 }}
                className="w-12 h-18 rounded-md bg-gradient-to-br from-raiz-800 to-abismo-void border border-raiz-600/40 flex items-center justify-center text-lg cursor-pointer hover:scale-110 transition-transform"
                style={{ transform: card.isReversed ? 'rotate(180deg)' : undefined }}
                onClick={() => setViewingCard(card)}
                title={`${card.name} ${card.isReversed ? '(Invertida)' : ''}`}
              >
                {card.imageSymbol}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Card Detail Modal */}
      <AnimatePresence>
        {viewingCard && (
          <TarotCardModal card={viewingCard} onClose={() => setViewingCard(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}

// ============================================================================
// Sub-components
// ============================================================================

function TarotCardDisplay({
  card,
  size,
  onClick,
}: {
  card: TarotCard;
  size: 'small' | 'medium' | 'large';
  onClick?: () => void;
}) {
  const sizeClasses = {
    small: 'w-20 h-32',
    medium: 'w-36 h-56',
    large: 'w-52 h-80',
  };

  const textSizes = {
    small: { number: 'text-[10px]', symbol: 'text-xl', name: 'text-[8px]' },
    medium: { number: 'text-xs', symbol: 'text-3xl', name: 'text-xs' },
    large: { number: 'text-sm', symbol: 'text-5xl', name: 'text-sm' },
  };

  const arcanaData = TAROT_MAJOR_ARCANA[card.number];

  return (
    <motion.div
      initial={{ rotateY: 180, opacity: 0 }}
      animate={{ rotateY: 0, opacity: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ duration: 0.6, type: "spring" }}
      onClick={onClick}
      className={`${sizeClasses[size]} rounded-xl cursor-pointer select-none
        bg-gradient-to-br from-slate-900 via-raiz-950 to-abismo-void
        border-2 ${card.isReversed ? 'border-red-500/60' : 'border-raiz-400/60'}
        shadow-lg ${card.isReversed ? 'shadow-red-500/20' : 'shadow-raiz-500/20'}
        hover:shadow-xl hover:scale-105 transition-all duration-300
        flex flex-col items-center justify-between p-2 relative overflow-hidden`}
      style={{ transform: card.isReversed ? 'rotate(180deg)' : undefined }}
    >
      {/* Decorative border */}
      <div className="absolute inset-2 border border-raiz-500/20 rounded-lg pointer-events-none" />

      {/* Number */}
      <span className={`${textSizes[size].number} font-display text-raiz-300 z-10`}>
        {card.numeralRoman}
      </span>

      {/* Symbol */}
      <div className="flex flex-col items-center z-10">
        <span className={textSizes[size].symbol}>{card.imageSymbol}</span>
        {size !== 'small' && (
          <span className={`${textSizes[size].name} font-display text-raiz-200 mt-1 text-center`}>
            {card.name}
          </span>
        )}
      </div>

      {/* Keywords */}
      {size === 'large' && arcanaData && (
        <div className="flex flex-wrap gap-1 justify-center z-10">
          {arcanaData.keywords.slice(0, 3).map((kw) => (
            <span key={kw} className="text-[10px] px-1.5 py-0.5 rounded-full bg-raiz-900/50 text-raiz-300 border border-raiz-700/30">
              {kw}
            </span>
          ))}
        </div>
      )}

      {/* Reversed Indicator */}
      {card.isReversed && (
        <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-500/80 flex items-center justify-center z-20"
             style={{ transform: 'rotate(180deg)' }}>
          <span className="text-[8px] text-white font-bold">R</span>
        </div>
      )}

      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-to-t from-raiz-500/10 to-transparent pointer-events-none" />
    </motion.div>
  );
}

function TarotCardModal({ card, onClose }: { card: TarotCard; onClose: () => void }) {
  const arcanaData = TAROT_MAJOR_ARCANA[card.number];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.8, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 50 }}
        className="bg-slate-900 rounded-2xl border border-raiz-500/40 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Card Header */}
        <div className="relative bg-gradient-to-br from-raiz-900 to-abismo-void p-8 rounded-t-2xl">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <div className="flex items-center gap-6">
            <div className="text-7xl">{card.imageSymbol}</div>
            <div>
              <span className="text-raiz-400 font-display text-sm">{card.numeralRoman}</span>
              <h2 className="text-3xl font-display text-raiz-200">{card.name}</h2>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs px-2 py-1 rounded bg-raiz-800 text-raiz-300">{arcanaData?.element}</span>
                {card.isReversed && (
                  <span className="text-xs px-2 py-1 rounded bg-red-900 text-red-300">Invertida</span>
                )}
              </div>
            </div>
          </div>

          {/* Keywords */}
          {arcanaData && (
            <div className="flex flex-wrap gap-2 mt-4">
              {arcanaData.keywords.map((kw) => (
                <span key={kw} className="text-xs px-2 py-1 rounded-full bg-raiz-800/50 text-raiz-300 border border-raiz-600/30">
                  {kw}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Card Content */}
        <div className="p-6 space-y-6">
          {/* Meaning */}
          <div className="space-y-4">
            <div className={`p-4 rounded-lg border ${
              card.isReversed
                ? 'bg-red-950/30 border-red-800/40'
                : 'bg-raiz-950/30 border-raiz-800/40'
            }`}>
              <h3 className={`text-sm font-display ${card.isReversed ? 'text-red-400' : 'text-raiz-400'} mb-2`}>
                {card.isReversed ? 'Significado Invertido' : 'Significado Derecho'}
              </h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                {card.isReversed ? card.reversedMeaning : card.uprightMeaning}
              </p>
            </div>

            {/* Show opposite meaning too */}
            <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700/40">
              <h3 className="text-sm font-display text-slate-500 mb-2">
                {card.isReversed ? 'Significado Derecho' : 'Significado Invertido'}
              </h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                {card.isReversed ? card.uprightMeaning : card.reversedMeaning}
              </p>
            </div>
          </div>

          {/* Lore */}
          {arcanaData && (
            <div className="p-4 rounded-lg bg-abismo-void/30 border border-abismo-shadow/40">
              <h3 className="text-sm font-display text-abismo-purple mb-2">Lore del Arcano</h3>
              <p className="text-slate-400 text-sm leading-relaxed italic">
                {arcanaData.lore}
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
