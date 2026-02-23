import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { db } from './database';
import { GlitchProvider } from './contexts/GlitchContext';
import Sidebar from './components/layout/Sidebar';
import Dashboard from './pages/Dashboard';
import CharactersPage from './pages/CharactersPage';
import CharacterDetailPage from './pages/CharacterDetailPage';
import NPCsPage from './pages/NPCsPage';
import NPCDetailPage from './pages/NPCDetailPage';
import LocationsPage from './pages/LocationsPage';
import LocationDetailPage from './pages/LocationDetailPage';
import QuestsPage from './pages/QuestsPage';
import QuestDetailPage from './pages/QuestDetailPage';
import ItemsPage from './pages/ItemsPage';
import ItemDetailPage from './pages/ItemDetailPage';
import DecksPage from './pages/DecksPage';
import GeneratorsPage from './pages/GeneratorsPage';
import CombatPage from './pages/CombatPage';
import LoadingScreen from './components/common/LoadingScreen';
import DiceFAB from './components/dice/DiceFAB';

/**
 * Componente principal de la aplicación
 * Crónicas del Éter y la Raíz - Sistema de Gestión de Campaña D&D
 *
 * Fase 4: Motor de Dados y Heatmeter + CRUD Funcional
 * - GlitchProvider para efectos visuales dinámicos
 * - Dashboard reactivo conectado a campaign_state
 * - Barra de búsqueda global inteligente
 * - Sistema CRUD con modales para todas las entidades
 * - Lanzador de dados con Heatmeter visual
 */
function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Inicializar la base de datos
        await db.initialize();
        console.log('✅ Base de datos inicializada correctamente');

        // Aplicar migraciones de schema (ALTER TABLE, no destructivo)
        db.migrateSchema();

        // Verificar si el seed necesita actualizarse (nueva versión de datos)
        if (db.needsSeedUpdate()) {
          // Nueva versión de seed detectada — resetear y repoblar con datos actualizados
          console.log('🔄 Nueva versión de datos detectada, reseteando y re-poblando...');
          const seedResult = await db.resetAndSeed();
          if (seedResult.success) {
            console.log('✅ Re-seeding completado:', seedResult.data);
          } else {
            console.warn('⚠️ Error en re-seeding:', seedResult.error);
          }
        } else if (!db.hasData()) {
          console.log('🌱 Base de datos vacía, iniciando seeding...');
          const seedResult = await db.seedDatabase();
          if (seedResult.success) {
            console.log('✅ Seeding completado:', seedResult.data);
          } else {
            console.warn('⚠️ Error en seeding:', seedResult.error);
          }
        } else {
          console.log('📦 Base de datos ya tiene datos completos');
        }

        setIsLoading(false);
      } catch (err) {
        console.error('❌ Error al inicializar la aplicación:', err);
        setError((err as Error).message);
        setIsLoading(false);
      }
    };

    initializeApp();
  }, []);

  if (isLoading) {
    return <LoadingScreen message="Inicializando Crónicas del Éter y la Raíz..." />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="bg-red-900/50 border border-red-500 rounded-lg p-8 max-w-md text-center">
          <h1 className="text-2xl font-display text-red-400 mb-4">
            Error de Inicialización
          </h1>
          <p className="text-slate-300 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="btn btn-danger"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <GlitchProvider pollInterval={5000}>
        <div className="min-h-screen bg-slate-900">
          <Sidebar />

          <main className="ml-64 p-6">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/characters" element={<CharactersPage />} />
              <Route path="/characters/:id" element={<CharacterDetailPage />} />
              <Route path="/npcs" element={<NPCsPage />} />
              <Route path="/npcs/:id" element={<NPCDetailPage />} />
              <Route path="/locations" element={<LocationsPage />} />
              <Route path="/locations/:id" element={<LocationDetailPage />} />
              <Route path="/quests" element={<QuestsPage />} />
              <Route path="/quests/:id" element={<QuestDetailPage />} />
              <Route path="/items" element={<ItemsPage />} />
              <Route path="/items/:id" element={<ItemDetailPage />} />
              <Route path="/decks" element={<DecksPage />} />
              <Route path="/generators" element={<GeneratorsPage />} />
              <Route path="/combat" element={<CombatPage />} />
            </Routes>
          </main>

          {/* Botón flotante del lanzador de dados */}
          <DiceFAB />
        </div>
      </GlitchProvider>
    </Router>
  );
}

export default App;
