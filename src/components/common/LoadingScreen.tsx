/**
 * Pantalla de carga con tema de "Crónicas del Éter y la Raíz"
 */

interface LoadingScreenProps {
  message?: string;
}

export default function LoadingScreen({ message = 'Cargando...' }: LoadingScreenProps) {
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center">
      {/* Logo animado */}
      <div className="relative mb-8">
        {/* Círculo exterior con efecto de Icor */}
        <div className="w-24 h-24 rounded-full border-4 border-eter-500/30 animate-pulse-glow" />

        {/* Círculo interior girando */}
        <div className="absolute inset-2 rounded-full border-4 border-transparent border-t-eter-400 animate-spin" />

        {/* Centro con efecto de glitch */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-8 bg-raiz-500/50 rounded-full animate-pulse" />
        </div>
      </div>

      {/* Título */}
      <h1 className="font-display text-2xl text-eter-400 mb-2 icor-text">
        Crónicas del Éter
      </h1>
      <p className="font-display text-lg text-raiz-400 mb-6">
        y la Raíz
      </p>

      {/* Mensaje de carga */}
      <p className="text-slate-400 animate-pulse">
        {message}
      </p>

      {/* Barra de progreso estilizada */}
      <div className="mt-8 w-64 h-1 bg-slate-800 rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-eter-500 via-raiz-500 to-eter-500 animate-icor-flow bg-[length:200%_100%]" />
      </div>

      {/* Texto decorativo */}
      <p className="mt-8 text-xs text-slate-600 font-mono">
        Inicializando Red Ley...
      </p>
    </div>
  );
}
