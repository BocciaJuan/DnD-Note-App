import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DeckOfManyThingsCard,
  DrawDeclaration,
  createDeckOfManyThings,
  shuffleDeck,
  drawCard,
} from '../../models/deckTypes';

const CATEGORY_CONFIG: Record<string, { label: string; color: string; bgClass: string; icon: string }> = {
  stars: { label: 'Estrellas', color: '#fbbf24', bgClass: 'bg-amber-900/30', icon: '⭐' },
  moons: { label: 'Lunas', color: '#94a3b8', bgClass: 'bg-slate-700/50', icon: '🌙' },
  suns: { label: 'Soles', color: '#f97316', bgClass: 'bg-orange-900/30', icon: '☀️' },
  voids: { label: 'Vacíos', color: '#7c3aed', bgClass: 'bg-purple-900/30', icon: '🌑' },
};

export default function DeckOfManyThings() {
  const [deck, setDeck] = useState<DeckOfManyThingsCard[]>(() => shuffleDeck(createDeckOfManyThings()));
  const [declaration, setDeclaration] = useState<DrawDeclaration | null>(null);
  const [characterName, setCharacterName] = useState('');
  const [drawCount, setDrawCount] = useState(1);
  const [currentCard, setCurrentCard] = useState<DeckOfManyThingsCard | null>(null);
  const [viewingCard, setViewingCard] = useState<DeckOfManyThingsCard | null>(null);
  const [allDeclarations, setAllDeclarations] = useState<DrawDeclaration[]>([]);
  const [showRules, setShowRules] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);

  const handleStartDeclaration = useCallback(() => {
    if (!characterName.trim() || drawCount < 1) return;

    const newDeclaration: DrawDeclaration = {
      characterName: characterName.trim(),
      numberOfCards: Math.min(drawCount, deck.length),
      drawnCards: [],
      isComplete: false,
      timestamp: new Date().toISOString(),
    };

    setDeclaration(newDeclaration);
    setCurrentCard(null);
  }, [characterName, drawCount, deck.length]);

  const handleDrawCard = useCallback(() => {
    if (!declaration || declaration.isComplete) return;

    setIsDrawing(true);
    setTimeout(() => {
      const result = drawCard(deck);
      if (!result) {
        setIsDrawing(false);
        return;
      }

      const revealed: DeckOfManyThingsCard = {
        ...result.card,
        isRevealed: true,
        isFaceUp: true,
      };

      setCurrentCard(revealed);
      setDeck(result.remaining);

      const updatedDeclaration: DrawDeclaration = {
        ...declaration,
        drawnCards: [...declaration.drawnCards, revealed],
        isComplete: declaration.drawnCards.length + 1 >= declaration.numberOfCards,
      };

      setDeclaration(updatedDeclaration);

      if (updatedDeclaration.isComplete) {
        setAllDeclarations(prev => [updatedDeclaration, ...prev]);
      }

      setIsDrawing(false);
    }, 600);
  }, [declaration, deck]);

  const handleResetDeck = useCallback(() => {
    setDeck(shuffleDeck(createDeckOfManyThings()));
    setDeclaration(null);
    setCurrentCard(null);
  }, []);

  const handleEndDeclaration = useCallback(() => {
    if (declaration && declaration.drawnCards.length > 0) {
      const completed: DrawDeclaration = { ...declaration, isComplete: true };
      setAllDeclarations(prev => [completed, ...prev]);
    }
    setDeclaration(null);
    setCurrentCard(null);
  }, [declaration]);

  const remainingDraws = declaration
    ? declaration.numberOfCards - declaration.drawnCards.length
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-display text-hextech-gold flex items-center gap-2">
            <span>Deck of Many Things</span>
            <span className="text-sm px-2 py-1 rounded bg-amber-900/30 text-amber-400 font-mono">2024</span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            {deck.length} cartas en el mazo | La baraja más peligrosa de D&D
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowRules(!showRules)}
            className={`btn ${showRules ? 'btn-primary' : 'btn-secondary'} flex items-center gap-2`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            Reglas
          </button>
          <button onClick={handleResetDeck} className="btn btn-secondary">
            Reiniciar Mazo
          </button>
        </div>
      </div>

      {/* Rules Panel */}
      <AnimatePresence>
        {showRules && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-amber-950/20 rounded-xl border border-amber-800/30 p-6 space-y-4">
              <h3 className="text-lg font-display text-amber-400">Reglas del Deck of Many Things (2024)</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-300">
                <div className="space-y-3">
                  <div>
                    <h4 className="text-amber-300 font-medium mb-1">Declaración de Robos</h4>
                    <p>Antes de robar, debes declarar cuántas cartas robarás. Este número es un compromiso vinculante. No puedes cambiar de opinión una vez que comienzas a robar.</p>
                  </div>
                  <div>
                    <h4 className="text-amber-300 font-medium mb-1">Robos Obligatorios</h4>
                    <p>Si declaras robar cartas, debes robar exactamente ese número. Si no lo haces en un plazo de 1 hora, las cartas restantes se roban automáticamente.</p>
                  </div>
                  <div>
                    <h4 className="text-amber-300 font-medium mb-1">Efectos Inmediatos</h4>
                    <p>Los efectos de cada carta se aplican inmediatamente al ser robada, antes de robar la siguiente carta. No puedes "acumular" cartas.</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <h4 className="text-amber-300 font-medium mb-1">Cartas Únicas</h4>
                    <p>Cada carta existe una sola vez en el mazo. Una vez robada, desaparece del mazo y no puede volver a aparecer (excepto El Bufón y El Bufón Alegre que se rebarajan).</p>
                  </div>
                  <div>
                    <h4 className="text-amber-300 font-medium mb-1">El Vacío y la Mazmorra</h4>
                    <p>Si robas El Vacío o la Mazmorra, tu personaje es removido del juego inmediatamente. Las cartas restantes de tu declaración se pierden.</p>
                  </div>
                  <div>
                    <h4 className="text-amber-300 font-medium mb-1">Versión 2024</h4>
                    <p>Esta implementación usa los efectos actualizados de la versión 2024 del DMG, con ajustes de balance para campañas modernas.</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Declaration Form or Active Declaration */}
      {!declaration ? (
        <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-6">
          <h3 className="text-lg font-display text-amber-300 mb-4 flex items-center gap-2">
            <span>📜</span>
            <span>Declaración de Robos</span>
          </h3>
          <p className="text-sm text-slate-400 mb-6">
            El personaje debe declarar cuántas cartas robará antes de tocar el mazo. Esta decisión es irrevocable.
          </p>

          <div className="flex items-end gap-4 flex-wrap">
            <div className="flex-1 min-w-48">
              <label className="input-label">Nombre del Personaje</label>
              <input
                type="text"
                value={characterName}
                onChange={(e) => setCharacterName(e.target.value)}
                placeholder="Ej: Kaelen, Lyra, Zephyr..."
                className="input"
              />
            </div>
            <div className="w-40">
              <label className="input-label">Cartas a Robar</label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setDrawCount(Math.max(1, drawCount - 1))}
                  className="btn btn-secondary px-3 py-2"
                >
                  -
                </button>
                <span className="text-xl font-display text-amber-300 w-8 text-center">{drawCount}</span>
                <button
                  onClick={() => setDrawCount(Math.min(deck.length, drawCount + 1))}
                  className="btn btn-secondary px-3 py-2"
                >
                  +
                </button>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleStartDeclaration}
              disabled={!characterName.trim() || drawCount < 1}
              className="btn bg-gradient-to-r from-amber-600 to-amber-800 text-white px-6 py-2
                         border border-amber-500/50 shadow-lg shadow-amber-500/20
                         disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Declarar y Comenzar
            </motion.button>
          </div>

          <div className="mt-4 p-3 rounded-lg bg-red-950/20 border border-red-800/30">
            <p className="text-xs text-red-400 flex items-center gap-2">
              <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <span>Una vez declarado el número de robos, no hay vuelta atrás. Los efectos son permanentes e inmediatos.</span>
            </p>
          </div>
        </div>
      ) : (
        <div className={`bg-slate-800/50 rounded-xl border p-6 ${
          declaration.isComplete ? 'border-green-600/40' : 'border-amber-600/40'
        }`}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-display text-amber-300 flex items-center gap-2">
                <span>📜</span>
                Declaración de {declaration.characterName}
              </h3>
              <p className="text-sm text-slate-400">
                {declaration.drawnCards.length} de {declaration.numberOfCards} cartas robadas
              </p>
            </div>
            <div className="flex items-center gap-3">
              {!declaration.isComplete && (
                <button onClick={handleEndDeclaration} className="btn btn-danger text-sm">
                  Cancelar Declaración
                </button>
              )}
              {declaration.isComplete && (
                <span className="text-sm px-3 py-1 rounded-full bg-green-900/30 text-green-400 border border-green-600/30">
                  Declaración Completada
                </span>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-700 rounded-full h-2 mb-4">
            <motion.div
              className={`h-2 rounded-full ${declaration.isComplete ? 'bg-green-500' : 'bg-amber-500'}`}
              initial={{ width: 0 }}
              animate={{ width: `${(declaration.drawnCards.length / declaration.numberOfCards) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>

          {/* Drawn Cards in Declaration */}
          {declaration.drawnCards.length > 0 && (
            <div className="flex flex-wrap gap-3 mb-4">
              {declaration.drawnCards.map((card, index) => (
                <motion.div
                  key={card.id}
                  initial={{ scale: 0, rotateY: 180 }}
                  animate={{ scale: 1, rotateY: 0 }}
                  transition={{ delay: index * 0.1, type: "spring" }}
                  onClick={() => setViewingCard(card)}
                  className={`w-24 h-36 rounded-lg cursor-pointer flex flex-col items-center justify-center p-2
                    border-2 transition-all hover:scale-105
                    ${card.isPositive
                      ? 'bg-gradient-to-br from-amber-900/50 to-amber-950 border-amber-500/40'
                      : 'bg-gradient-to-br from-purple-900/50 to-purple-950 border-purple-500/40'
                    }`}
                >
                  <span className="text-xl mb-1">{card.imageSymbol}</span>
                  <span className="text-[10px] font-display text-center leading-tight text-slate-200">
                    {card.name}
                  </span>
                  <span className={`text-[9px] mt-1 ${card.isPositive ? 'text-amber-400' : 'text-purple-400'}`}>
                    {card.isPositive ? 'Positiva' : 'Negativa'}
                  </span>
                </motion.div>
              ))}
            </div>
          )}

          {/* Draw Button */}
          {!declaration.isComplete && (
            <div className="flex justify-center">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleDrawCard}
                disabled={isDrawing || deck.length === 0}
                className="px-8 py-4 rounded-xl bg-gradient-to-br from-amber-600 via-amber-700 to-red-800
                           text-white font-display text-lg shadow-2xl shadow-amber-500/30
                           border border-amber-500/50 disabled:opacity-50 relative overflow-hidden"
              >
                <span className="relative z-10 flex items-center gap-3">
                  {isDrawing ? (
                    <>
                      <span className="animate-spin text-xl">🌀</span>
                      <span>Revelando...</span>
                    </>
                  ) : (
                    <>
                      <span className="text-xl">🃏</span>
                      <span>Robar Carta ({remainingDraws} restantes)</span>
                    </>
                  )}
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-pulse" />
              </motion.button>
            </div>
          )}
        </div>
      )}

      {/* Current Card Display */}
      <AnimatePresence mode="wait">
        {currentCard && (
          <motion.div
            key={currentCard.id}
            initial={{ opacity: 0, scale: 0.5, rotateY: 180 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.8, type: "spring", stiffness: 100 }}
            className="flex justify-center"
          >
            <div
              onClick={() => setViewingCard(currentCard)}
              className={`w-96 rounded-2xl border-2 overflow-hidden cursor-pointer shadow-2xl
                ${currentCard.isPositive
                  ? 'border-amber-500/60 shadow-amber-500/20'
                  : 'border-purple-500/60 shadow-purple-500/20'
                }`}
            >
              {/* Card Header */}
              <div className={`p-8 bg-gradient-to-br relative overflow-hidden ${
                currentCard.isPositive
                  ? 'from-amber-900 via-amber-950 to-slate-900'
                  : 'from-purple-900 via-purple-950 to-slate-900'
              }`}>
                <div className="relative z-10 text-center">
                  <span className="text-xs px-2 py-1 rounded-full font-mono"
                        style={{
                          backgroundColor: CATEGORY_CONFIG[currentCard.category]?.bgClass ? undefined : 'rgba(100,100,100,0.3)',
                          color: CATEGORY_CONFIG[currentCard.category]?.color || '#ccc',
                        }}>
                    {CATEGORY_CONFIG[currentCard.category]?.icon} {CATEGORY_CONFIG[currentCard.category]?.label}
                  </span>

                  <div className="text-6xl my-4">{currentCard.imageSymbol}</div>

                  <h3 className="text-2xl font-display text-white">
                    {currentCard.name}
                  </h3>
                  <p className="text-sm text-slate-400 mt-1 font-mono">
                    {currentCard.originalName}
                  </p>
                </div>

                {/* Background decoration */}
                <div className="absolute inset-0 opacity-5">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[200px]">
                    {currentCard.isPositive ? '✦' : '✧'}
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 bg-slate-900">
                <div className="flex items-center gap-2 mb-3">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                    currentCard.isPositive
                      ? 'bg-amber-900/30 text-amber-300'
                      : 'bg-red-900/30 text-red-300'
                  }`}>
                    {currentCard.isPositive ? 'BENEFICIO' : 'MALDICIÓN'}
                  </span>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {currentCard.mechanicalEffect}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Declaration History */}
      {allDeclarations.length > 0 && (
        <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-4">
          <h3 className="text-sm font-display text-slate-300 mb-3 flex items-center gap-2">
            <span>📋</span>
            Historial de Declaraciones
          </h3>
          <div className="space-y-3">
            {allDeclarations.map((decl, dIndex) => (
              <div key={dIndex} className="p-4 rounded-lg bg-slate-800 border border-slate-700">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <span className="font-display text-amber-300">{decl.characterName}</span>
                    <span className="text-xs text-slate-500 ml-2">
                      {decl.drawnCards.length} carta{decl.drawnCards.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500">
                    {new Date(decl.timestamp).toLocaleString('es-ES', {
                      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                    })}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {decl.drawnCards.map((card) => (
                    <span
                      key={card.id}
                      onClick={() => setViewingCard(card)}
                      className={`text-xs px-2 py-1 rounded cursor-pointer hover:brightness-125 transition-all
                        ${card.isPositive
                          ? 'bg-amber-900/30 text-amber-300 border border-amber-700/30'
                          : 'bg-purple-900/30 text-purple-300 border border-purple-700/30'
                        }`}
                    >
                      {card.imageSymbol} {card.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Card Detail Modal */}
      <AnimatePresence>
        {viewingCard && (
          <DoMTCardModal card={viewingCard} onClose={() => setViewingCard(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}

function DoMTCardModal({ card, onClose }: { card: DeckOfManyThingsCard; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.7, y: 50, rotateX: 10 }}
        animate={{ scale: 1, y: 0, rotateX: 0 }}
        exit={{ scale: 0.7, y: 50 }}
        transition={{ type: "spring", stiffness: 150 }}
        className={`bg-slate-900 rounded-2xl border-2 shadow-2xl max-w-lg w-full overflow-hidden
          ${card.isPositive ? 'border-amber-500/40' : 'border-purple-500/40'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`p-8 bg-gradient-to-br relative overflow-hidden ${
          card.isPositive
            ? 'from-amber-900 via-amber-950 to-slate-900'
            : 'from-purple-900 via-purple-950 to-slate-900'
        }`}>
          <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <div className="text-center">
            <span className="text-xs px-2 py-1 rounded-full"
                  style={{ color: CATEGORY_CONFIG[card.category]?.color }}>
              {CATEGORY_CONFIG[card.category]?.icon} {CATEGORY_CONFIG[card.category]?.label}
            </span>
            <div className="text-7xl my-4">{card.imageSymbol}</div>
            <h2 className="text-3xl font-display text-white">{card.name}</h2>
            <p className="text-sm text-slate-400 mt-1 font-mono italic">{card.originalName}</p>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <span className={`text-sm px-3 py-1 rounded-full font-medium ${
              card.isPositive
                ? 'bg-amber-900/30 text-amber-300 border border-amber-700/30'
                : 'bg-red-900/30 text-red-300 border border-red-700/30'
            }`}>
              {card.isPositive ? 'BENEFICIO' : 'MALDICIÓN'}
            </span>
          </div>

          <div className={`p-4 rounded-lg border ${
            card.isPositive
              ? 'bg-amber-950/20 border-amber-800/30'
              : 'bg-purple-950/20 border-purple-800/30'
          }`}>
            <h3 className="text-sm font-display text-slate-400 mb-2">Efecto</h3>
            <p className="text-sm text-slate-200 leading-relaxed">
              {card.mechanicalEffect}
            </p>
          </div>

          {!card.isPositive && (
            <div className="p-3 rounded-lg bg-red-950/20 border border-red-800/30">
              <p className="text-xs text-red-400 flex items-center gap-2">
                <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <span>Este efecto es permanente y se aplica inmediatamente al robar la carta.</span>
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
