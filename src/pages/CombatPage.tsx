import { CombatTracker } from '../components/combat';

/**
 * Portal de Combate — Página principal del Combat Tracker
 * Gestión de encuentros en tiempo real para "Crónicas del Éter y la Raíz"
 */
export default function CombatPage() {
  return (
    <div className="animate-fade-in">
      {/* Page Header */}
      <div className="mb-4">
        <h1 className="text-3xl font-display text-red-400 mb-1">Portal de Combate</h1>
        <p className="text-sm text-slate-400">
          Tracker de iniciativa, HP, estados y log de batalla en tiempo real
        </p>
      </div>

      {/* Combat Tracker */}
      <CombatTracker />
    </div>
  );
}
