import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../database';
import { Location, LocationType, CampaignAct } from '../models/types';
import { useLocations } from '../hooks/useDatabase';
import Modal from '../components/common/Modal';
import LocationCreateForm, { LocationCreateData } from '../components/forms/LocationCreateForm';
import { PlusIcon, FunnelIcon } from '@heroicons/react/24/outline';
import AdaptiveImage from '../components/ui/AdaptiveImage';

/**
 * Página de Locaciones
 * Gestión de lugares del mundo de Othloria
 */
export default function LocationsPage() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterType, setFilterType] = useState<LocationType | 'all'>('all');
  const [filterAct, setFilterAct] = useState<CampaignAct | 'all'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { create } = useLocations();

  const loadLocations = useCallback(() => {
    const filter: { locationType?: LocationType; act?: CampaignAct } = {};
    if (filterType !== 'all') filter.locationType = filterType;
    if (filterAct !== 'all') filter.act = filterAct;

    const result = db.getAllLocations(Object.keys(filter).length > 0 ? filter : undefined);
    if (result.success && result.data) {
      setLocations(result.data);
    }
    setIsLoading(false);
  }, [filterType, filterAct]);

  useEffect(() => {
    loadLocations();
  }, [loadLocations]);

  // Crear locación
  const handleCreateLocation = async (data: LocationCreateData) => {
    setIsSubmitting(true);
    try {
      const locationData = {
        ...data,
        entityType: 'location' as const,
        tags: [],
        isSecret: false,
        childLocationIds: [],
        recommendedLevel: {
          min: data.associatedAct === 'act_1' ? 1 : data.associatedAct === 'act_2' ? 6 : 11,
          max: data.associatedAct === 'act_1' ? 5 : data.associatedAct === 'act_2' ? 10 : 14,
        },
        nucleosHexPresence: {
          hasNucleos: data.hasNucleos || false,
          extractionActive: false,
          corruptionLevel: 0,
        },
        leyLineConnection: {
          isConnected: true,
          signalStrength: 50,
          canBeHacked: true,
        },
        presentFactions: [],
        pointsOfInterest: [],
        residentNPCIds: [],
        visitingNPCIds: [],
        availableQuestIds: [],
        hazards: [],
        enemyTypes: [],
        hiddenAreas: [],
      };

      const result = await create(locationData as Omit<Location, 'id' | 'createdAt' | 'updatedAt'>);

      if (result.success) {
        setIsModalOpen(false);
        loadLocations();
      } else {
        console.error('Error al crear locación:', result.error);
        alert('Error al crear la locación: ' + result.error);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error inesperado al crear la locación');
    } finally {
      setIsSubmitting(false);
    }
  };

  const locationTypeLabels: Record<string, string> = {
    ciudad: 'Ciudad',
    pueblo: 'Pueblo',
    dungeon: 'Mazmorra',
    wilderness: 'Tierras Salvajes',
    subterranean: 'Subterráneo',
    underwater: 'Submarino',
    facility: 'Instalación',
    sacred: 'Lugar Sagrado',
  };

  const locationTypeColors: Record<string, string> = {
    ciudad: 'border-amber-500 bg-amber-950/30',
    pueblo: 'border-emerald-500 bg-emerald-950/30',
    dungeon: 'border-red-500 bg-red-950/30',
    wilderness: 'border-green-500 bg-green-950/30',
    subterranean: 'border-purple-500 bg-purple-950/30',
    underwater: 'border-cyan-500 bg-cyan-950/30',
    facility: 'border-orange-500 bg-orange-950/30',
    sacred: 'border-yellow-500 bg-yellow-950/30',
  };

  const glitchBadges: Record<string, { class: string; label: string }> = {
    none: { class: 'badge-mycelia', label: 'Sin Glitch' },
    minor: { class: 'badge-eter', label: 'Glitch Menor' },
    moderate: { class: 'badge-glitch', label: 'Glitch Moderado' },
    severe: { class: 'badge-raiz', label: 'Glitch Severo' },
    critical: { class: 'bg-white text-black', label: 'Glitch Crítico' },
  };

  const factionNames: Record<string, string> = {
    aether_dyne: 'Aether-Dyne Industries',
    corona: 'La Corona de Aethelgard',
    resistencia: 'La Resistencia',
    guardianes: 'Guardianes de la Naturaleza',
    branquiales: 'Los Branquiales',
    miconidos: 'Los Micónidos',
    vane_loyalists: 'Leales a Lord Vane',
    alaric_loyalists: 'Leales a Rey Alaric',
    independent: 'Independiente',
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner w-12 h-12" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-6">
        <div>
          <h1 className="font-display text-3xl text-cyan-400">
            Locaciones de Othloria
          </h1>
          <p className="text-slate-400 mt-2">
            Lugares, ciudades y territorios del mundo
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn btn-primary flex items-center"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Nueva Locación
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <FunnelIcon className="w-5 h-5 text-slate-400" />
          <span className="text-slate-400 text-sm">Tipo:</span>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as LocationType | 'all')}
            className="input py-1 px-2 w-auto"
          >
            <option value="all">Todos</option>
            {Object.entries(locationTypeLabels).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-400 text-sm">Acto:</span>
          <select
            value={filterAct}
            onChange={(e) => setFilterAct(e.target.value as CampaignAct | 'all')}
            className="input py-1 px-2 w-auto"
          >
            <option value="all">Todos</option>
            <option value="act_1">Acto I - La Disrupción</option>
            <option value="act_2">Acto II - La Escalada</option>
            <option value="act_3">Acto III - La Convergencia</option>
          </select>
        </div>

        <span className="text-slate-500 text-sm ml-auto">
          {locations.length} locacion{locations.length !== 1 ? 'es' : ''}
        </span>
      </div>

      {/* Locations Grid */}
      {locations.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {locations.map((loc) => (
            <Link
              key={loc.id}
              to={`/locations/${loc.id}`}
              className={`entity-card ${locationTypeColors[loc.locationType] || ''} glitch-${loc.glitchIntensity} hover:border-eter-500/50 transition-colors block`}
            >
              {/* Imagen de locación si tiene */}
              {loc.imageUrl && (
                <AdaptiveImage
                  src={loc.imageUrl}
                  alt={loc.name}
                  maxHeight="max-h-48"
                  containerClass="-mx-px -mt-px"
                  rounded="rounded-t-lg"
                />
              )}
              <div className="entity-card-header">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-slate-500 mb-1">
                      {locationTypeLabels[loc.locationType]}
                    </p>
                    <h3 className="font-display text-lg text-slate-200">{loc.name}</h3>
                    {loc.terrain && loc.climate && (
                      <p className="text-xs text-slate-500">{loc.terrain} - {loc.climate}</p>
                    )}
                  </div>
                  <span className={`badge ${glitchBadges[loc.glitchIntensity]?.class || 'badge-eter'}`}>
                    {glitchBadges[loc.glitchIntensity]?.label}
                  </span>
                </div>
              </div>
              <div className="entity-card-body">
                <p className="text-slate-400 text-sm line-clamp-2">{loc.description}</p>

                {/* Facción controladora */}
                {loc.controllingFaction && loc.controllingFaction !== 'independent' && (
                  <p className="text-xs text-slate-500 mt-2">
                    Control: {factionNames[loc.controllingFaction] || loc.controllingFaction}
                  </p>
                )}

                <div className="mt-4 flex items-center justify-between">
                  <div className="flex gap-2">
                    <span className="text-xs text-slate-500">
                      Acto {loc.associatedAct.replace('act_', '')}
                    </span>
                    <span className="text-xs text-hextech-gold">
                      Nv. {loc.recommendedLevel.min}-{loc.recommendedLevel.max}
                    </span>
                    {loc.nucleosHexPresence?.hasNucleos && (
                      <span className="badge badge-hextech text-xs">Núcleos Hex</span>
                    )}
                  </div>
                  <span className="text-eter-400 text-sm hover:underline">
                    Ver detalles →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="entity-card p-12 text-center">
          <p className="text-slate-400 text-lg mb-4">
            No hay locaciones que coincidan con los filtros.
          </p>
          <p className="text-slate-500 text-sm mb-6">
            Prueba cambiando los filtros o crea una nueva locación.
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn btn-primary"
          >
            <PlusIcon className="w-5 h-5 mr-2 inline" />
            Crear Locación
          </button>
        </div>
      )}

      {/* Mapa del mundo - referencia rápida */}
      <div className="entity-card">
        <div className="entity-card-header">
          <h3 className="font-display text-lg text-slate-200">
            Mapa del Mundo - Othloria
          </h3>
        </div>
        <div className="entity-card-body">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-800/50 rounded-lg">
              <h4 className="font-display text-eter-400 mb-2">Acto I - La Disrupción</h4>
              <p className="text-xs text-slate-500 mb-2">Niveles 1-5</p>
              <ul className="text-sm text-slate-400 space-y-1">
                <li>• Hollowsrest (inicio)</li>
                <li>• Ciénagas de Resina</li>
                <li>• Minas Abandonadas</li>
                <li>• Bosque Verdante</li>
                <li>• Capilla Druídica</li>
              </ul>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-lg">
              <h4 className="font-display text-raiz-400 mb-2">Acto II - La Escalada</h4>
              <p className="text-xs text-slate-500 mb-2">Niveles 6-10</p>
              <ul className="text-sm text-slate-400 space-y-1">
                <li>• Neothalassa (Ruta A)</li>
                <li>• Colonia Mycelia (Ruta B)</li>
              </ul>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-lg">
              <h4 className="font-display text-abismo-purple mb-2">Acto III - La Convergencia</h4>
              <p className="text-xs text-slate-500 mb-2">Niveles 11-14</p>
              <ul className="text-sm text-slate-400 space-y-1">
                <li>• Aethelgard (capital)</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Creación */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Crear Nueva Locación"
        subtitle="Añade un nuevo lugar al mundo de Othloria"
        size="lg"
      >
        <LocationCreateForm
          onSubmit={handleCreateLocation}
          onCancel={() => setIsModalOpen(false)}
          isLoading={isSubmitting}
        />
      </Modal>
    </div>
  );
}
