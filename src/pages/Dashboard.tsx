import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../database';
import { Character, Quest } from '../models/types';
import { useGlitch } from '../contexts/GlitchContext';
import {
  UserGroupIcon,
  UsersIcon,
  MapPinIcon,
  ClipboardDocumentListIcon,
  ExclamationTriangleIcon,
  BoltIcon,
  Cog6ToothIcon,
} from '@heroicons/react/24/outline';

/**
 * Dashboard principal - Vista general de la campaña
 * Conectado a campaign_state para datos en tiempo real
 */
export default function Dashboard() {
  const {
    glitchLevel,
    abyssalThreatLevel,
    currentAct,
    currentPhase,
    sessionCount,
    isGlitchIntense,
    campaignState,
    updateCampaignState,
  } = useGlitch();

  const [stats, setStats] = useState({
    characters: 0,
    npcs: 0,
    locations: 0,
    quests: 0,
    activeQuests: 0,
  });
  const [, setRecentCharacters] = useState<Character[]>([]);
  const [activeQuests, setActiveQuests] = useState<Quest[]>([]);
  const [isEditingCampaign, setIsEditingCampaign] = useState(false);
  const [editValues, setEditValues] = useState({
    globalGlitchLevel: 0,
    abyssalThreatLevel: 0,
    currentPhase: '',
  });

  useEffect(() => {
    loadDashboardData();
    // Recargar datos cada 5 segundos para mantener sincronizado
    const interval = setInterval(loadDashboardData, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (campaignState) {
      setEditValues({
        globalGlitchLevel: campaignState.globalGlitchLevel || 0,
        abyssalThreatLevel: campaignState.abyssalThreatLevel || 0,
        currentPhase: campaignState.currentPhase || '',
      });
    }
  }, [campaignState]);

  const loadDashboardData = async () => {
    const characters = db.getAllCharacters();
    const npcs = db.getAllNPCs();
    const locations = db.getAllLocations();
    const quests = db.getAllQuests();
    const active = db.getAllQuests({ questStatus: 'active' });

    setStats({
      characters: characters.data?.length || 0,
      npcs: npcs.data?.length || 0,
      locations: locations.data?.length || 0,
      quests: quests.data?.length || 0,
      activeQuests: active.data?.length || 0,
    });

    if (characters.data) {
      setRecentCharacters(characters.data.slice(0, 5));
    }
    if (active.data) {
      setActiveQuests(active.data.slice(0, 5));
    }
  };

  const handleSaveCampaignState = async () => {
    await updateCampaignState(editValues);
    setIsEditingCampaign(false);
  };

  const getActLabel = (act: string) => {
    switch (act) {
      case 'act_1': return 'Acto I';
      case 'act_2': return 'Acto II';
      case 'act_3': return 'Acto III';
      default: return act;
    }
  };

  const getGlitchColorClass = (level: number) => {
    if (level >= 70) return 'text-red-400';
    if (level >= 40) return 'text-yellow-400';
    return 'text-glitch-cyan';
  };

  const statCards = [
    {
      title: 'Personajes',
      value: stats.characters,
      icon: UserGroupIcon,
      link: '/characters',
      color: 'eter',
    },
    {
      title: 'NPCs',
      value: stats.npcs,
      icon: UsersIcon,
      link: '/npcs',
      color: 'raiz',
    },
    {
      title: 'Locaciones',
      value: stats.locations,
      icon: MapPinIcon,
      link: '/locations',
      color: 'icor',
    },
    {
      title: 'Misiones',
      value: stats.quests,
      icon: ClipboardDocumentListIcon,
      link: '/quests',
      color: 'hextech',
      subtitle: `${stats.activeQuests} activas`,
    },
  ];

  return (
    <div className={`space-y-8 ${isGlitchIntense ? 'glitch-scanline' : ''}`}>
      {/* Header */}
      <div className="border-b border-slate-800 pb-6">
        <h1 className="font-display text-3xl text-eter-400 icor-text">
          Dashboard de Campaña
        </h1>
        <p className="text-slate-400 mt-2">
          Crónicas del Éter y la Raíz - Sistema D&D 5e - Niveles 1-14
        </p>
        {isGlitchIntense && (
          <div className="mt-3 flex items-center gap-2 text-red-400 text-sm animate-pulse">
            <BoltIcon className="w-4 h-4" />
            <span>⚠ Nivel de Glitch Crítico - Efectos visuales activos</span>
          </div>
        )}
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card) => (
          <Link
            key={card.title}
            to={card.link}
            className="entity-card p-6 hover:scale-105 transition-transform"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">{card.title}</p>
                <p className="text-3xl font-bold text-slate-100 mt-1">
                  {card.value}
                </p>
                {card.subtitle && (
                  <p className="text-xs text-slate-500 mt-1">{card.subtitle}</p>
                )}
              </div>
              <card.icon className={`w-12 h-12 text-${card.color}-500 opacity-50`} />
            </div>
          </Link>
        ))}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Quick Actions */}
        <div className="entity-card">
          <div className="entity-card-header">
            <h2 className="font-display text-xl text-slate-200">
              Acciones Rápidas
            </h2>
          </div>
          <div className="entity-card-body space-y-3">
            <Link
              to="/characters"
              className="btn btn-primary w-full flex items-center justify-center"
            >
              <UserGroupIcon className="w-5 h-5 mr-2" />
              Ver Personajes
            </Link>
            <Link
              to="/npcs"
              className="btn btn-secondary w-full flex items-center justify-center"
            >
              <UsersIcon className="w-5 h-5 mr-2" />
              Ver NPCs
            </Link>
            <Link
              to="/quests"
              className="btn btn-secondary w-full flex items-center justify-center"
            >
              <ClipboardDocumentListIcon className="w-5 h-5 mr-2" />
              Ver Misiones
            </Link>
          </div>
        </div>

        {/* Campaign Status - REACTIVO */}
        <div className={`entity-card ${isGlitchIntense ? 'glitch-severe' : ''}`}>
          <div className="entity-card-header flex items-center justify-between">
            <h2 className="font-display text-xl text-slate-200">
              Estado de la Campaña
            </h2>
            <div className="flex items-center gap-2">
              <span className="badge badge-eter">{getActLabel(currentAct)}</span>
              <button
                onClick={() => setIsEditingCampaign(!isEditingCampaign)}
                className="p-1 text-slate-400 hover:text-eter-400 transition-colors"
                title="Editar estado"
              >
                <Cog6ToothIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="entity-card-body">
            <div className="space-y-4">
              {/* Glitch Level */}
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-400">Nivel de Glitch Global</span>
                  {isEditingCampaign ? (
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={editValues.globalGlitchLevel}
                      onChange={(e) => setEditValues(prev => ({
                        ...prev,
                        globalGlitchLevel: parseInt(e.target.value) || 0
                      }))}
                      className="w-16 px-2 py-0.5 bg-slate-700 rounded text-right text-sm"
                    />
                  ) : (
                    <span className={getGlitchColorClass(glitchLevel)}>{glitchLevel}%</span>
                  )}
                </div>
                <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      glitchLevel >= 70
                        ? 'bg-gradient-to-r from-red-500 to-red-400 animate-pulse'
                        : 'bg-gradient-to-r from-glitch-cyan to-glitch-magenta'
                    }`}
                    style={{ width: `${isEditingCampaign ? editValues.globalGlitchLevel : glitchLevel}%` }}
                  />
                </div>
                {glitchLevel >= 70 && !isEditingCampaign && (
                  <p className="text-xs text-red-400 mt-1">
                    ⚠ Nivel crítico - Efectos de scanline activos
                  </p>
                )}
              </div>

              {/* Abyssal Threat */}
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-400">Amenaza del Abismo</span>
                  {isEditingCampaign ? (
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={editValues.abyssalThreatLevel}
                      onChange={(e) => setEditValues(prev => ({
                        ...prev,
                        abyssalThreatLevel: parseInt(e.target.value) || 0
                      }))}
                      className="w-16 px-2 py-0.5 bg-slate-700 rounded text-right text-sm"
                    />
                  ) : (
                    <span className="text-abismo-purple">{abyssalThreatLevel}%</span>
                  )}
                </div>
                <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-abismo-shadow to-abismo-purple transition-all duration-500"
                    style={{ width: `${isEditingCampaign ? editValues.abyssalThreatLevel : abyssalThreatLevel}%` }}
                  />
                </div>
              </div>

              {/* Current Phase */}
              <div className="pt-4 border-t border-slate-700">
                <p className="text-sm text-slate-400">Fase Actual</p>
                {isEditingCampaign ? (
                  <input
                    type="text"
                    value={editValues.currentPhase}
                    onChange={(e) => setEditValues(prev => ({
                      ...prev,
                      currentPhase: e.target.value
                    }))}
                    className="w-full mt-1 px-2 py-1 bg-slate-700 rounded text-eter-400"
                    placeholder="Ej: Introducción, Investigación"
                  />
                ) : (
                  <p className="text-lg text-eter-400 font-display">{currentPhase || 'No definida'}</p>
                )}
                <p className="text-xs text-slate-500 mt-1">
                  Sesiones jugadas: {sessionCount}
                </p>
              </div>

              {/* Save Button */}
              {isEditingCampaign && (
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => setIsEditingCampaign(false)}
                    className="btn btn-secondary flex-1"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleSaveCampaignState}
                    className="btn btn-primary flex-1"
                  >
                    Guardar
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Active Quests */}
        <div className="entity-card">
          <div className="entity-card-header flex items-center justify-between">
            <h2 className="font-display text-xl text-slate-200">
              Misiones Activas
            </h2>
            <Link to="/quests" className="text-sm text-eter-400 hover:text-eter-300">
              Ver todas →
            </Link>
          </div>
          <div className="entity-card-body">
            {activeQuests.length > 0 ? (
              <ul className="space-y-3">
                {activeQuests.map((quest) => (
                  <li
                    key={quest.id}
                    className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg hover:bg-slate-700/50 transition-colors"
                  >
                    <Link to={`/quests/${quest.id}`} className="flex-1">
                      <p className="text-slate-200 hover:text-eter-400">{quest.name}</p>
                      <p className="text-xs text-slate-500">
                        {quest.questType === 'main' ? 'Principal' : 'Secundaria'}
                        {quest.involvesGlitch && ' • Involucra Glitch'}
                      </p>
                    </Link>
                    <span className="badge badge-eter">Activa</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-center py-8 text-slate-500">
                <ClipboardDocumentListIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No hay misiones activas</p>
                <Link to="/quests" className="text-eter-400 text-sm hover:underline">
                  Ver misiones
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* World Lore Summary */}
        <div className="entity-card">
          <div className="entity-card-header">
            <h2 className="font-display text-xl text-slate-200">
              Resumen del Mundo
            </h2>
          </div>
          <div className="entity-card-body">
            <div className="space-y-4 text-sm">
              <div className={`p-3 bg-slate-800/50 rounded-lg border-l-4 border-eter-500 ${isGlitchIntense ? 'glitch-minor' : ''}`}>
                <p className="font-medium text-eter-400">Disonancia Aetérica</p>
                <p className="text-slate-400 mt-1">
                  La extracción de Núcleos Hex debilita la barrera entre planos,
                  causando anomalías temporales conocidas como "Glitch".
                </p>
                {glitchLevel > 50 && (
                  <p className="text-glitch-magenta mt-2 text-xs">
                    ⚡ La realidad se debilita. Nivel actual: {glitchLevel}%
                  </p>
                )}
              </div>

              <div className="p-3 bg-slate-800/50 rounded-lg border-l-4 border-hextech-gold">
                <p className="font-medium text-hextech-gold">Aether-Dyne Industries</p>
                <p className="text-slate-400 mt-1">
                  Corporación dominante que controla la tecnología Hextech.
                  Responsable de experimentos inhumanos.
                </p>
              </div>

              <div className="p-3 bg-slate-800/50 rounded-lg border-l-4 border-abismo-purple">
                <p className="font-medium text-abismo-purple">El Conflicto</p>
                <p className="text-slate-400 mt-1">
                  Lord Vane (Orden/Control) vs Rey Alaric (Caos/Libertad).
                  Ambos caminos tienen consecuencias.
                </p>
                {abyssalThreatLevel > 30 && (
                  <p className="text-abismo-purple mt-2 text-xs">
                    🌀 Amenaza del Abismo: {abyssalThreatLevel}%
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Getting Started (if empty) */}
      {stats.characters === 0 && (
        <div className="entity-card border-dashed border-2 border-eter-500/30">
          <div className="p-8 text-center">
            <ExclamationTriangleIcon className="w-16 h-16 mx-auto text-eter-500/50 mb-4" />
            <h3 className="font-display text-xl text-slate-200 mb-2">
              ¡Bienvenido a Crónicas del Éter y la Raíz!
            </h3>
            <p className="text-slate-400 mb-6 max-w-md mx-auto">
              Comienza creando los personajes jugables (PCs) del grupo.
              La campaña está diseñada para 5 personajes con arcos narrativos
              únicos en el mundo de Othloria.
            </p>
            <Link to="/characters" className="btn btn-primary">
              Crear Primer Personaje
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
