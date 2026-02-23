import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  StandardCard,
  createStandardDeck,
  shuffleDeck,
  drawCard,
  SUIT_SYMBOLS,
  SUIT_COLORS,
} from '../../models/deckTypes';

export default function StandardDeck() {
  const [deck, setDeck] = useState<StandardCard[]>(() => shuffleDeck(createStandardDeck()));
  const [drawnCards, setDrawnCards] = useState<StandardCard[]>([]);
  const [currentCard, setCurrentCard] = useState<StandardCard | null>(null);
  const [isShuffling, setIsShuffling] = useState(false);
  const [showHand, setShowHand] = useState(false);

  const handleShuffle = useCallback(() => {
    setIsShuffling(true);
    setCurrentCard(null);
    setTimeout(() => {
      setDeck(shuffleDeck(createStandardDeck()));
      setDrawnCards([]);
      setIsShuffling(false);
    }, 800);
  }, []);

  const handleDraw = useCallback(() => {
    const result = drawCard(deck);
    if (!result) return;

    const revealed = { ...result.card, isRevealed: true, isFaceUp: true };
    setCurrentCard(revealed);
    setDeck(result.remaining);
    setDrawnCards(prev => [revealed, ...prev]);
  }, [deck]);

  const getSuitDisplayName = (suit: string): string => {
    switch (suit) {
      case 'hearts': return 'Corazones';
      case 'diamonds': return 'Diamantes';
      case 'clubs': return 'Tréboles';
      case 'spades': return 'Picas';
      default: return suit;
    }
  };

  const getRankDisplayName = (rank: string): string => {
    switch (rank) {
      case 'A': return 'As';
      case 'J': return 'Jota';
      case 'Q': return 'Reina';
      case 'K': return 'Rey';
      default: return rank;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-display text-eter-400">Baraja de Naipes</h2>
          <p className="text-sm text-slate-400 mt-1">
            {deck.length} cartas en el mazo | {drawnCards.length} robadas
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleShuffle}
            disabled={isShuffling}
            className="btn btn-secondary flex items-center gap-2"
          >
            <svg className={`w-4 h-4 ${isShuffling ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            {isShuffling ? 'Barajando...' : 'Barajar'}
          </button>
          <button
            onClick={handleDraw}
            disabled={deck.length === 0 || isShuffling}
            className="btn btn-primary flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
            </svg>
            Robar Carta
          </button>
          <button
            onClick={() => setShowHand(!showHand)}
            className={`btn ${showHand ? 'btn-primary' : 'btn-secondary'} flex items-center gap-2`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            Mano ({drawnCards.length})
          </button>
        </div>
      </div>

      {/* Deck Visual + Current Card */}
      <div className="flex items-start gap-8">
        {/* Deck Pile */}
        <div className="flex flex-col items-center gap-2">
          <div className="relative">
            <motion.div
              animate={isShuffling ? {
                rotateZ: [0, -5, 5, -3, 3, 0],
                y: [0, -10, 0, -5, 0],
              } : {}}
              transition={{ duration: 0.8, ease: "easeInOut" }}
              className={`relative w-36 h-52 rounded-xl cursor-pointer select-none
                ${deck.length > 0
                  ? 'bg-gradient-to-br from-eter-700 to-eter-900 border-2 border-eter-500/50 shadow-lg shadow-eter-500/20'
                  : 'bg-slate-800 border-2 border-slate-600 border-dashed'
                }`}
              onClick={deck.length > 0 ? handleDraw : undefined}
            >
              {deck.length > 0 ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-4xl mb-2 opacity-30">🂠</div>
                  <div className="text-xs text-eter-300 font-mono">{deck.length}</div>
                </div>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-slate-500 text-sm">
                  Vacío
                </div>
              )}

              {/* Stack effect */}
              {deck.length > 2 && (
                <>
                  <div className="absolute -bottom-1 -right-1 w-full h-full rounded-xl bg-eter-800 border border-eter-600/30 -z-10" />
                  <div className="absolute -bottom-2 -right-2 w-full h-full rounded-xl bg-eter-900 border border-eter-700/20 -z-20" />
                </>
              )}
            </motion.div>
          </div>
          <span className="text-xs text-slate-500">Haz clic para robar</span>
        </div>

        {/* Current Card */}
        <div className="flex-1 flex justify-center">
          <AnimatePresence mode="wait">
            {currentCard ? (
              <motion.div
                key={currentCard.id}
                initial={{ rotateY: 180, opacity: 0, scale: 0.8 }}
                animate={{ rotateY: 0, opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8, y: -20 }}
                transition={{ duration: 0.5, type: "spring", stiffness: 200 }}
                className="w-48 h-72 rounded-xl bg-white border-2 border-slate-300 shadow-2xl p-4 flex flex-col justify-between relative overflow-hidden"
              >
                {/* Top-left rank & suit */}
                <div className="flex flex-col items-start leading-tight">
                  <span
                    className="text-2xl font-bold"
                    style={{ color: SUIT_COLORS[currentCard.suit] }}
                  >
                    {currentCard.rank}
                  </span>
                  <span
                    className="text-xl -mt-1"
                    style={{ color: SUIT_COLORS[currentCard.suit] }}
                  >
                    {SUIT_SYMBOLS[currentCard.suit]}
                  </span>
                </div>

                {/* Center Symbol */}
                <div className="flex items-center justify-center">
                  <span
                    className="text-6xl"
                    style={{ color: SUIT_COLORS[currentCard.suit] }}
                  >
                    {SUIT_SYMBOLS[currentCard.suit]}
                  </span>
                </div>

                {/* Bottom-right rank & suit (inverted) */}
                <div className="flex flex-col items-end leading-tight rotate-180">
                  <span
                    className="text-2xl font-bold"
                    style={{ color: SUIT_COLORS[currentCard.suit] }}
                  >
                    {currentCard.rank}
                  </span>
                  <span
                    className="text-xl -mt-1"
                    style={{ color: SUIT_COLORS[currentCard.suit] }}
                  >
                    {SUIT_SYMBOLS[currentCard.suit]}
                  </span>
                </div>

                {/* Card Name */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2 pt-6">
                  <p className="text-white text-xs text-center font-medium">
                    {getRankDisplayName(currentCard.rank)} de {getSuitDisplayName(currentCard.suit)}
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="w-48 h-72 rounded-xl border-2 border-dashed border-slate-600 flex items-center justify-center text-slate-500 text-sm text-center p-4"
              >
                Roba una carta del mazo
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Drawn Cards Hand */}
      <AnimatePresence>
        {showHand && drawnCards.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-4">
              <h3 className="text-sm font-display text-slate-300 mb-3">
                Cartas Robadas ({drawnCards.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {drawnCards.map((card, index) => (
                  <motion.div
                    key={card.id}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="w-16 h-24 rounded-lg bg-white border border-slate-300 flex flex-col items-center justify-center shadow-sm hover:shadow-md hover:scale-110 transition-all cursor-default"
                    title={`${getRankDisplayName(card.rank)} de ${getSuitDisplayName(card.suit)}`}
                  >
                    <span
                      className="text-lg font-bold"
                      style={{ color: SUIT_COLORS[card.suit] }}
                    >
                      {card.rank}
                    </span>
                    <span
                      className="text-xl"
                      style={{ color: SUIT_COLORS[card.suit] }}
                    >
                      {SUIT_SYMBOLS[card.suit]}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
