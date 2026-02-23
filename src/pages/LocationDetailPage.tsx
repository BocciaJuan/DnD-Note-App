import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { db } from '../database';
import { useLocations } from '../hooks/useDatabase';
import { Location, NPC, Quest, GlitchState, CampaignAct } from '../models/types';
import {
  ArrowLeftIcon,
  MapPinIcon,
  ExclamationTriangleIcon,
  UserGroupIcon,
  ClipboardDocumentListIcon,
  GlobeAltIcon,
  BoltIcon,
  SignalIcon,
  BeakerIcon,
  ShieldExclamationIcon,
  EyeSlashIcon,
  BuildingLibraryIcon,
  PencilIcon,
  TrashIcon,
  CheckIcon,
  XMarkIcon,
  PhotoIcon,
} from '@heroicons/react/24/outline';
import ImageDropZone from '../components/ui/ImageDropZone';

// Imágenes predefinidas para locaciones
const LOCATION_IMAGES = [
  { name: 'Ciudad', path: '/images/locations/city.png' },
  { name: 'Bosque', path: '/images/locations/forest.png' },
  { name: 'Mazmorra', path: '/images/locations/dungeon.png' },
  { name: 'Montaña', path: '/images/locations/mountain.png' },
  { name: 'Costa', path: '/images/locations/coast.png' },
  { name: 'Subterráneo', path: '/images/locations/underground.png' },
];

/**
 * Página de detalle de Locación con funcionalidad de edición
 */
export default function LocationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [location, setLocation] = useState<Location | null>(null);
  const [parentLocation, setParentLocation] = useState<Location | null>(null);
  const [childLocations, setChildLocations] = useState<Location[]>([]);
  const [residentNPCs, setResidentNPCs] = useState<NPC[]>([]);
  const [visitingNPCs, setVisitingNPCs] = useState<NPC[]>([]);
  const [availableQuests, setAvailableQuests] = useState<Quest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estados de edición
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editData, setEditData] = useState<Location | null>(null);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const { update, remove } = useLocations();

  useEffect(() => {
    if (id) {
      loadLocation(id);
    }
  }, [id]);

  const loadLocation = (locId: string) => {
    const result = db.getLocation(locId);
    if (result.success && result.data) {
      setLocation(result.data);
      setEditData(result.data);
      loadRelatedData(result.data);
    } else {
      setError(result.error || 'Locación no encontrada');
    }
    setIsLoading(false);
  };

  const loadRelatedData = (loc: Location) => {
    // Cargar locación padre
    if (loc.parentLocationId) {
      const parentResult = db.getLocation(loc.parentLocationId);
      if (parentResult.success && parentResult.data) {
        setParentLocation(parentResult.data);
      }
    }

    // Cargar sub-locaciones
    if (loc.childLocationIds && loc.childLocationIds.length > 0) {
      const allLocs = db.getAllLocations();
      if (allLocs.success && allLocs.data) {
        const children = allLocs.data.filter(l => loc.childLocationIds.includes(l.id));
        setChildLocations(children);
      }
    }

    // Cargar NPCs residentes
    if (loc.residentNPCIds && loc.residentNPCIds.length > 0) {
      const allNPCs = db.getAllNPCs();
      if (allNPCs.success && allNPCs.data) {
        const residents = allNPCs.data.filter(n => loc.residentNPCIds.includes(n.id));
        setResidentNPCs(residents);
      }
    }

    // Cargar NPCs visitantes
    if (loc.visitingNPCIds && loc.visitingNPCIds.length > 0) {
      const allNPCs = db.getAllNPCs();
      if (allNPCs.success && allNPCs.data) {
        const visitors = allNPCs.data.filter(n => loc.visitingNPCIds.includes(n.id));
        setVisitingNPCs(visitors);
      }
    }

    // Cargar quests disponibles
    if (loc.availableQuestIds && loc.availableQuestIds.length > 0) {
      const allQuests = db.getAllQuests();
      if (allQuests.success && allQuests.data) {
        const quests = allQuests.data.filter(q => loc.availableQuestIds.includes(q.id));
        setAvailableQuests(quests);
      }
    }
  };

  // Función para actualizar campos del editData
  const updateField = <K extends keyof Location>(field: K, value: Location[K]) => {
    if (editData) {
      setEditData({ ...editData, [field]: value });
    }
  };

  // Función para actualizar campos anidados
  const updateNestedField = <K extends keyof Location>(
    field: K,
    subField: string,
    value: unknown
  ) => {
    if (editData && editData[field] && typeof editData[field] === 'object') {
      setEditData({
        ...editData,
        [field]: {
          ...(editData[field] as Record<string, unknown>),
          [subField]: value,
        },
      });
    }
  };

  // Guardar cambios
  const handleSave = async () => {
    if (!editData || !id) return;

    setIsSaving(true);
    try {
      const result = await update(id, editData);
      if (result.success) {
        setLocation(editData);
        setIsEditing(false);
      } else {
        alert('Error al guardar: ' + result.error);
      }
    } catch (err) {
      console.error('Error saving:', err);
      alert('Error inesperado al guardar');
    } finally {
      setIsSaving(false);
    }
  };

  // Cancelar edición
  const handleCancel = () => {
    setEditData(location);
    setIsEditing(false);
  };

  // Eliminar locación
  const handleDelete = async () => {
    if (!id) return;

    try {
      const result = await remove(id);
      if (result.success) {
        navigate('/locations');
      } else {
        alert('Error al eliminar: ' + result.error);
      }
    } catch (err) {
      console.error('Error deleting:', err);
      alert('Error inesperado al eliminar');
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
    ciudad: 'bg-amber-900/50 text-amber-300',
    pueblo: 'bg-green-900/50 text-green-300',
    dungeon: 'bg-red-900/50 text-red-300',
    wilderness: 'bg-emerald-900/50 text-emerald-300',
    subterranean: 'bg-purple-900/50 text-purple-300',
    underwater: 'bg-cyan-900/50 text-cyan-300',
    facility: 'bg-slate-700 text-slate-300',
    sacred: 'bg-yellow-900/50 text-yellow-300',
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

  const factionColors: Record<string, string> = {
    aether_dyne: 'text-amber-400 bg-amber-950/50',
    corona: 'text-yellow-400 bg-yellow-950/50',
    resistencia: 'text-red-400 bg-red-950/50',
    guardianes: 'text-green-400 bg-green-950/50',
    branquiales: 'text-cyan-400 bg-cyan-950/50',
    miconidos: 'text-lime-400 bg-lime-950/50',
    vane_loyalists: 'text-slate-300 bg-slate-800',
    alaric_loyalists: 'text-purple-400 bg-purple-950/50',
    independent: 'text-slate-400 bg-slate-800',
  };

  const getGlitchColor = (state: string) => {
    const colors: Record<string, string> = {
      none: 'text-green-400 bg-green-900/30',
      minor: 'text-cyan-400 bg-cyan-900/30',
      moderate: 'text-yellow-400 bg-yellow-900/30',
      severe: 'text-orange-400 bg-orange-900/30',
      critical: 'text-red-400 bg-red-900/30',
    };
    return colors[state] || colors.none;
  };

  const actLabels: Record<string, string> = {
    act_1: 'Acto I',
    act_2: 'Acto II',
    act_3: 'Acto III',
  };

  // Datos a mostrar (editData cuando se edita, location cuando no)
  const displayData = isEditing ? editData : location;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner w-12 h-12" />
      </div>
    );
  }

  if (error || !displayData) {
    return (
      <div className="space-y-4">
        <Link to="/locations" className="flex items-center text-eter-400 hover:text-eter-300">
          <ArrowLeftIcon className="w-5 h-5 mr-2" />
          Volver a Locaciones
        </Link>
        <div className="entity-card p-8 text-center">
          <ExclamationTriangleIcon className="w-16 h-16 mx-auto text-red-500 mb-4" />
          <h2 className="text-xl text-slate-200 mb-2">Error</h2>
          <p className="text-slate-400">{error || 'Locación no encontrada'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header con botones de edición */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-6">
        <div className="flex items-center gap-4">
          <Link to="/locations" className="text-slate-400 hover:text-eter-400">
            <ArrowLeftIcon className="w-6 h-6" />
          </Link>
          <div>
            {parentLocation && (
              <Link
                to={`/locations/${parentLocation.id}`}
                className="text-slate-500 text-sm hover:text-eter-400 flex items-center gap-1"
              >
                <MapPinIcon className="w-3 h-3" />
                {parentLocation.name}
              </Link>
            )}
            {isEditing ? (
              <input
                type="text"
                value={editData?.name || ''}
                onChange={(e) => updateField('name', e.target.value)}
                className="input text-2xl font-display text-eter-400 bg-transparent border-b border-eter-500/50"
              />
            ) : (
              <h1 className="font-display text-3xl text-eter-400">
                {displayData.name}
              </h1>
            )}
            {isEditing ? (
              <div className="flex gap-2 mt-1">
                <input
                  type="text"
                  value={editData?.terrain || ''}
                  onChange={(e) => updateField('terrain', e.target.value)}
                  placeholder="Terreno"
                  className="input text-sm w-32"
                />
                <input
                  type="text"
                  value={editData?.climate || ''}
                  onChange={(e) => updateField('climate', e.target.value)}
                  placeholder="Clima"
                  className="input text-sm w-32"
                />
              </div>
            ) : (
              <p className="text-slate-400 mt-1">
                {displayData.terrain} - {displayData.climate}
              </p>
            )}
          </div>
        </div>

        {/* Botones de acción */}
        <div className="flex items-center gap-3">
          {isEditing ? (
            <>
              <button
                onClick={handleCancel}
                className="btn btn-secondary flex items-center gap-2"
                disabled={isSaving}
              >
                <XMarkIcon className="w-4 h-4" />
                Cancelar
              </button>
              <button
                onClick={handleSave}
                className="btn btn-primary flex items-center gap-2"
                disabled={isSaving}
              >
                {isSaving ? (
                  <div className="spinner w-4 h-4" />
                ) : (
                  <CheckIcon className="w-4 h-4" />
                )}
                Guardar
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="btn btn-secondary flex items-center gap-2"
              >
                <PencilIcon className="w-4 h-4" />
                Editar
              </button>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="btn bg-red-900/50 text-red-400 hover:bg-red-900 flex items-center gap-2"
              >
                <TrashIcon className="w-4 h-4" />
                Eliminar
              </button>
            </>
          )}
        </div>
      </div>

      {/* Badges de tipo y acto */}
      <div className="flex items-center gap-3">
        {isEditing ? (
          <>
            <select
              value={editData?.locationType || 'ciudad'}
              onChange={(e) => updateField('locationType', e.target.value as Location['locationType'])}
              className="input text-sm"
            >
              {Object.entries(locationTypeLabels).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
            <select
              value={editData?.associatedAct || 'act_1'}
              onChange={(e) => updateField('associatedAct', e.target.value as CampaignAct)}
              className="input text-sm"
            >
              {Object.entries(actLabels).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
            <input
              type="number"
              value={editData?.population || 0}
              onChange={(e) => updateField('population', parseInt(e.target.value) || 0)}
              placeholder="Población"
              className="input text-sm w-28"
            />
          </>
        ) : (
          <>
            <span className={`badge ${locationTypeColors[displayData.locationType]}`}>
              {locationTypeLabels[displayData.locationType] || displayData.locationType}
            </span>
            <span className="badge bg-slate-700 text-slate-300">
              {actLabels[displayData.associatedAct]}
            </span>
            {displayData.population && (
              <span className="badge bg-slate-700 text-slate-300">
                Pob: {displayData.population.toLocaleString()}
              </span>
            )}
          </>
        )}
      </div>

      {/* Grid principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Columna izquierda */}
        <div className="space-y-6">
          {/* Imagen de locación */}
          <div className="entity-card">
            <div className="entity-card-header">
              <h2 className="font-display text-lg text-slate-200">Imagen</h2>
            </div>
            <div className="entity-card-body">
              <ImageDropZone
                imageSrc={displayData?.imageBase64 || displayData?.imageUrl || ''}
                alt={displayData.name}
                isEditing={isEditing}
                onImageDrop={(base64) => {
                  updateField('imageBase64', base64);
                  updateField('imageUrl', '');
                }}
                onOpenPicker={() => setShowImagePicker(true)}
                maxHeight="max-h-[400px]"
              />
            </div>
          </div>

          {/* Nivel recomendado */}
          <div className="entity-card">
            <div className="entity-card-header">
              <h2 className="font-display text-lg text-slate-200">Nivel Recomendado</h2>
            </div>
            <div className="entity-card-body text-center">
              {isEditing ? (
                <div className="flex items-center justify-center gap-2">
                  <input
                    type="number"
                    value={editData?.recommendedLevel?.min || 1}
                    onChange={(e) => updateNestedField('recommendedLevel', 'min', parseInt(e.target.value) || 1)}
                    className="input w-16 text-center"
                    min="1"
                    max="20"
                  />
                  <span className="text-slate-400">-</span>
                  <input
                    type="number"
                    value={editData?.recommendedLevel?.max || 1}
                    onChange={(e) => updateNestedField('recommendedLevel', 'max', parseInt(e.target.value) || 1)}
                    className="input w-16 text-center"
                    min="1"
                    max="20"
                  />
                </div>
              ) : (
                <span className="text-3xl font-bold text-hextech-gold">
                  {displayData.recommendedLevel.min} - {displayData.recommendedLevel.max}
                </span>
              )}
            </div>
          </div>

          {/* Facción controladora */}
          <div className="entity-card">
            <div className="entity-card-header">
              <h2 className="font-display text-lg text-slate-200 flex items-center gap-2">
                <BuildingLibraryIcon className="w-5 h-5 text-hextech-gold" />
                Control
              </h2>
            </div>
            <div className="entity-card-body">
              {isEditing ? (
                <select
                  value={editData?.controllingFaction || 'independent'}
                  onChange={(e) => updateField('controllingFaction', e.target.value as import('../models/types').Faction)}
                  className="input w-full"
                >
                  {Object.entries(factionNames).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              ) : displayData.controllingFaction ? (
                <span className={`inline-block px-3 py-1 rounded ${factionColors[displayData.controllingFaction]}`}>
                  {factionNames[displayData.controllingFaction] || displayData.controllingFaction}
                </span>
              ) : (
                <span className="text-slate-500">Sin control establecido</span>
              )}
            </div>
          </div>

          {/* Estado de Glitch */}
          <div className="entity-card">
            <div className="entity-card-header">
              <h2 className="font-display text-lg text-slate-200 flex items-center gap-2">
                <BoltIcon className="w-5 h-5 text-cyan-400" />
                Estado de Glitch
              </h2>
            </div>
            <div className="entity-card-body space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Intensidad</span>
                {isEditing ? (
                  <select
                    value={editData?.glitchIntensity || 'none'}
                    onChange={(e) => updateField('glitchIntensity', e.target.value as GlitchState)}
                    className="input text-sm"
                  >
                    <option value="none">Sin Glitch</option>
                    <option value="minor">Menor</option>
                    <option value="moderate">Moderado</option>
                    <option value="severe">Severo</option>
                    <option value="critical">Crítico</option>
                  </select>
                ) : (
                  <span className={`px-2 py-1 rounded text-sm ${getGlitchColor(displayData.glitchIntensity)}`}>
                    {displayData.glitchIntensity === 'none' ? 'Sin Glitch' : displayData.glitchIntensity}
                  </span>
                )}
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Zona de Glitch</span>
                {isEditing ? (
                  <input
                    type="checkbox"
                    checked={editData?.isGlitchZone || false}
                    onChange={(e) => updateField('isGlitchZone', e.target.checked)}
                    className="w-5 h-5"
                  />
                ) : (
                  <span className={displayData.isGlitchZone ? 'text-red-400' : 'text-green-400'}>
                    {displayData.isGlitchZone ? 'Sí' : 'No'}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Núcleos Hex */}
          <div className="entity-card border-hextech-gold/30">
            <div className="entity-card-header">
              <h2 className="font-display text-lg text-hextech-gold flex items-center gap-2">
                <BeakerIcon className="w-5 h-5" />
                Núcleos Hex
              </h2>
            </div>
            <div className="entity-card-body space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Presencia</span>
                {isEditing ? (
                  <input
                    type="checkbox"
                    checked={editData?.nucleosHexPresence?.hasNucleos || false}
                    onChange={(e) => updateNestedField('nucleosHexPresence', 'hasNucleos', e.target.checked)}
                    className="w-5 h-5"
                  />
                ) : (
                  <span className={displayData.nucleosHexPresence?.hasNucleos ? 'text-hextech-gold' : 'text-slate-500'}>
                    {displayData.nucleosHexPresence?.hasNucleos ? 'Sí' : 'No'}
                  </span>
                )}
              </div>
              {(isEditing || displayData.nucleosHexPresence?.hasNucleos) && (
                <>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Extracción Activa</span>
                    {isEditing ? (
                      <input
                        type="checkbox"
                        checked={editData?.nucleosHexPresence?.extractionActive || false}
                        onChange={(e) => updateNestedField('nucleosHexPresence', 'extractionActive', e.target.checked)}
                        className="w-5 h-5"
                      />
                    ) : (
                      <span className={displayData.nucleosHexPresence?.extractionActive ? 'text-red-400' : 'text-green-400'}>
                        {displayData.nucleosHexPresence?.extractionActive ? 'Sí' : 'No'}
                      </span>
                    )}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Corrupción</span>
                    {isEditing ? (
                      <input
                        type="number"
                        value={editData?.nucleosHexPresence?.corruptionLevel || 0}
                        onChange={(e) => updateNestedField('nucleosHexPresence', 'corruptionLevel', parseInt(e.target.value) || 0)}
                        className="input w-20 text-sm"
                        min="0"
                        max="100"
                      />
                    ) : (
                      <span className="text-orange-400">
                        {displayData.nucleosHexPresence?.corruptionLevel}%
                      </span>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Red Ley */}
          <div className="entity-card border-eter-500/30">
            <div className="entity-card-header">
              <h2 className="font-display text-lg text-eter-400 flex items-center gap-2">
                <SignalIcon className="w-5 h-5" />
                Red Ley
              </h2>
            </div>
            <div className="entity-card-body space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Conectado</span>
                {isEditing ? (
                  <input
                    type="checkbox"
                    checked={editData?.leyLineConnection?.isConnected || false}
                    onChange={(e) => updateNestedField('leyLineConnection', 'isConnected', e.target.checked)}
                    className="w-5 h-5"
                  />
                ) : (
                  <span className={displayData.leyLineConnection?.isConnected ? 'text-eter-400' : 'text-slate-500'}>
                    {displayData.leyLineConnection?.isConnected ? 'Sí' : 'No'}
                  </span>
                )}
              </div>
              {(isEditing || displayData.leyLineConnection?.isConnected) && (
                <>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Señal</span>
                    {isEditing ? (
                      <input
                        type="number"
                        value={editData?.leyLineConnection?.signalStrength || 0}
                        onChange={(e) => updateNestedField('leyLineConnection', 'signalStrength', parseInt(e.target.value) || 0)}
                        className="input w-20 text-sm"
                        min="0"
                        max="100"
                      />
                    ) : (
                      <span className="text-eter-400">
                        {displayData.leyLineConnection?.signalStrength}%
                      </span>
                    )}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Hackeable</span>
                    {isEditing ? (
                      <input
                        type="checkbox"
                        checked={editData?.leyLineConnection?.canBeHacked || false}
                        onChange={(e) => updateNestedField('leyLineConnection', 'canBeHacked', e.target.checked)}
                        className="w-5 h-5"
                      />
                    ) : (
                      <span className={displayData.leyLineConnection?.canBeHacked ? 'text-green-400' : 'text-red-400'}>
                        {displayData.leyLineConnection?.canBeHacked ? 'Sí' : 'No'}
                      </span>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Facciones presentes (solo vista) */}
          {!isEditing && displayData.presentFactions && displayData.presentFactions.length > 0 && (
            <div className="entity-card">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-slate-200 flex items-center gap-2">
                  <UserGroupIcon className="w-5 h-5 text-eter-400" />
                  Facciones Presentes
                </h2>
              </div>
              <div className="entity-card-body space-y-2">
                {displayData.presentFactions.map((faction, i) => (
                  <span
                    key={i}
                    className={`inline-block px-3 py-1 rounded mr-2 mb-2 ${factionColors[faction]}`}
                  >
                    {factionNames[faction] || faction}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Efectos de Glitch (solo vista) */}
          {!isEditing && displayData.glitchEffects && displayData.glitchEffects.length > 0 && (
            <div className="entity-card border-cyan-900/30">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-cyan-400">
                  Efectos de Glitch
                </h2>
              </div>
              <div className="entity-card-body space-y-3">
                {displayData.glitchEffects.map((effect, i) => (
                  <div key={i} className="p-3 bg-cyan-900/20 rounded-lg">
                    <h3 className="text-cyan-300 font-medium">{effect.name}</h3>
                    <p className="text-slate-400 text-sm mt-1">{effect.description}</p>
                    {effect.mechanicalEffect && (
                      <p className="text-cyan-400/70 text-xs mt-2 font-mono">
                        {effect.mechanicalEffect}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Zona de Presión (solo vista) */}
          {!isEditing && displayData.pressureZone && (
            <div className="entity-card border-cyan-500/30">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-cyan-400">
                  Zona de Presión
                </h2>
              </div>
              <div className="entity-card-body space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Requiere Traje</span>
                  <span className={displayData.pressureZone.requiresSuit ? 'text-red-400' : 'text-green-400'}>
                    {displayData.pressureZone.requiresSuit ? 'Sí' : 'No'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Nivel de Presión</span>
                  <span className="text-cyan-400">{displayData.pressureZone.pressureLevel}</span>
                </div>
                {displayData.pressureZone.damagePerMinute > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-400">Daño/min</span>
                    <span className="text-red-400">{displayData.pressureZone.damagePerMinute}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Zona de Esporas (solo vista) */}
          {!isEditing && displayData.sporeZone && (
            <div className="entity-card border-mycelia-lime/30">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-mycelia-lime">
                  Zona de Esporas
                </h2>
              </div>
              <div className="entity-card-body space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Toxicidad</span>
                  <span className="text-mycelia-lime">{displayData.sporeZone.toxicityLevel}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Red Micelial</span>
                  <span className={displayData.sporeZone.mycelialNetworkPresent ? 'text-mycelia-lime' : 'text-slate-500'}>
                    {displayData.sporeZone.mycelialNetworkPresent ? 'Activa' : 'Inactiva'}
                  </span>
                </div>
                {displayData.sporeZone.sporeTypes && displayData.sporeZone.sporeTypes.length > 0 && (
                  <div className="pt-2 border-t border-slate-700">
                    <span className="text-slate-400 block mb-2">Tipos de Esporas:</span>
                    <div className="flex flex-wrap gap-1">
                      {displayData.sporeZone.sporeTypes.map((type, i) => (
                        <span key={i} className="px-2 py-0.5 bg-mycelia-lime/20 text-mycelia-lime rounded text-xs">
                          {type}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Columna central y derecha */}
        <div className="lg:col-span-2 space-y-6">
          {/* Descripción */}
          <div className="entity-card">
            <div className="entity-card-header">
              <h2 className="font-display text-lg text-slate-200">Descripción</h2>
            </div>
            <div className="entity-card-body">
              {isEditing ? (
                <textarea
                  value={editData?.description || ''}
                  onChange={(e) => updateField('description', e.target.value)}
                  className="input w-full h-32"
                  placeholder="Descripción de la locación..."
                />
              ) : (
                <p className="text-slate-300 leading-relaxed">{displayData.description}</p>
              )}
            </div>
          </div>

          {/* Notas del DM */}
          <div className="entity-card">
            <div className="entity-card-header">
              <h2 className="font-display text-lg text-slate-200">Notas del DM</h2>
            </div>
            <div className="entity-card-body">
              {isEditing ? (
                <textarea
                  value={editData?.notes || ''}
                  onChange={(e) => updateField('notes', e.target.value)}
                  className="input w-full h-32"
                  placeholder="Notas privadas del DM..."
                />
              ) : displayData.notes ? (
                <pre className="whitespace-pre-wrap text-slate-300 font-sans text-sm">
                  {displayData.notes}
                </pre>
              ) : (
                <p className="text-slate-500 italic">Sin notas</p>
              )}
            </div>
          </div>

          {/* Sub-locaciones (solo vista) */}
          {!isEditing && childLocations.length > 0 && (
            <div className="entity-card">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-slate-200 flex items-center gap-2">
                  <GlobeAltIcon className="w-5 h-5 text-eter-400" />
                  Sub-locaciones
                </h2>
              </div>
              <div className="entity-card-body">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {childLocations.map(child => (
                    <Link
                      key={child.id}
                      to={`/locations/${child.id}`}
                      className="block p-3 bg-slate-800/50 rounded-lg hover:bg-slate-800 transition-colors"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-slate-200 font-medium">{child.name}</h3>
                          <p className="text-slate-500 text-sm capitalize">
                            {locationTypeLabels[child.locationType] || child.locationType}
                          </p>
                        </div>
                        <span className={`badge text-xs ${locationTypeColors[child.locationType]}`}>
                          Nv. {child.recommendedLevel.min}-{child.recommendedLevel.max}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Puntos de Interés (solo vista) */}
          {!isEditing && displayData.pointsOfInterest && displayData.pointsOfInterest.length > 0 && (
            <div className="entity-card">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-slate-200 flex items-center gap-2">
                  <MapPinIcon className="w-5 h-5 text-hextech-gold" />
                  Puntos de Interés
                </h2>
              </div>
              <div className="entity-card-body space-y-3">
                {displayData.pointsOfInterest.map(poi => (
                  <div
                    key={poi.id}
                    className={`p-4 rounded-lg ${poi.isDiscovered ? 'bg-slate-800/50' : 'bg-slate-800/30 border border-dashed border-slate-700'}`}
                  >
                    <div className="flex items-start justify-between">
                      <h3 className="text-slate-200 font-medium">{poi.name}</h3>
                      {!poi.isDiscovered && (
                        <span className="badge bg-slate-700 text-slate-400 text-xs">
                          No Descubierto
                        </span>
                      )}
                    </div>
                    <p className="text-slate-400 text-sm mt-1">{poi.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Peligros (solo vista) */}
          {!isEditing && displayData.hazards && displayData.hazards.length > 0 && (
            <div className="entity-card border-red-900/30">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-red-400 flex items-center gap-2">
                  <ShieldExclamationIcon className="w-5 h-5" />
                  Peligros
                </h2>
              </div>
              <div className="entity-card-body space-y-3">
                {displayData.hazards.map((hazard, i) => (
                  <div key={i} className="p-3 bg-red-900/20 rounded-lg">
                    <div className="flex items-center justify-between">
                      <h3 className="text-red-300 font-medium">{hazard.name}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded ${hazard.isActive ? 'bg-red-900 text-red-200' : 'bg-slate-700 text-slate-400'}`}>
                        {hazard.isActive ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>
                    <p className="text-slate-400 text-sm mt-1">{hazard.description}</p>
                    {hazard.mechanicalEffect && (
                      <p className="text-red-400/70 text-xs mt-2 font-mono">
                        {hazard.mechanicalEffect}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tipos de Enemigos (solo vista) */}
          {!isEditing && displayData.enemyTypes && displayData.enemyTypes.length > 0 && (
            <div className="entity-card">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-slate-200">Enemigos Comunes</h2>
              </div>
              <div className="entity-card-body">
                <div className="flex flex-wrap gap-2">
                  {displayData.enemyTypes.map((enemy, i) => (
                    <span key={i} className="px-3 py-1 bg-red-900/30 text-red-300 rounded text-sm">
                      {enemy}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Áreas Ocultas (solo vista) */}
          {!isEditing && displayData.hiddenAreas && displayData.hiddenAreas.length > 0 && (
            <div className="entity-card border-purple-900/30">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-purple-400 flex items-center gap-2">
                  <EyeSlashIcon className="w-5 h-5" />
                  Áreas Ocultas
                </h2>
              </div>
              <div className="entity-card-body space-y-3">
                {displayData.hiddenAreas.map((area, i) => (
                  <div key={i} className={`p-3 rounded-lg ${area.isDiscovered ? 'bg-purple-900/30' : 'bg-slate-800/50 border border-dashed border-purple-900/50'}`}>
                    <div className="flex items-start justify-between">
                      <h3 className="text-purple-300 font-medium">{area.name}</h3>
                      {!area.isDiscovered && (
                        <span className="badge bg-purple-900/50 text-purple-300 text-xs">
                          Oculta
                        </span>
                      )}
                    </div>
                    <p className="text-slate-400 text-sm mt-1">
                      <span className="text-purple-400/70">Método:</span> {area.discoveryMethod}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* NPCs en la locación (solo vista) */}
          {!isEditing && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {residentNPCs.length > 0 && (
                <div className="entity-card">
                  <div className="entity-card-header">
                    <h2 className="font-display text-lg text-slate-200 flex items-center gap-2">
                      <UserGroupIcon className="w-5 h-5 text-eter-400" />
                      Residentes
                    </h2>
                  </div>
                  <div className="entity-card-body space-y-2">
                    {residentNPCs.map(npc => (
                      <Link
                        key={npc.id}
                        to={`/npcs/${npc.id}`}
                        className="block p-2 bg-slate-800/50 rounded hover:bg-slate-800 transition-colors"
                      >
                        <span className="text-slate-200">{npc.name}</span>
                        {npc.title && (
                          <span className="text-slate-500 text-sm ml-2">({npc.title})</span>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {visitingNPCs.length > 0 && (
                <div className="entity-card">
                  <div className="entity-card-header">
                    <h2 className="font-display text-lg text-slate-200 flex items-center gap-2">
                      <UserGroupIcon className="w-5 h-5 text-raiz-400" />
                      Visitantes
                    </h2>
                  </div>
                  <div className="entity-card-body space-y-2">
                    {visitingNPCs.map(npc => (
                      <Link
                        key={npc.id}
                        to={`/npcs/${npc.id}`}
                        className="block p-2 bg-slate-800/50 rounded hover:bg-slate-800 transition-colors"
                      >
                        <span className="text-slate-200">{npc.name}</span>
                        {npc.title && (
                          <span className="text-slate-500 text-sm ml-2">({npc.title})</span>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quests disponibles (solo vista) */}
          {!isEditing && availableQuests.length > 0 && (
            <div className="entity-card">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-slate-200 flex items-center gap-2">
                  <ClipboardDocumentListIcon className="w-5 h-5 text-hextech-gold" />
                  Quests Disponibles
                </h2>
              </div>
              <div className="entity-card-body space-y-3">
                {availableQuests.map(quest => (
                  <Link
                    key={quest.id}
                    to={`/quests/${quest.id}`}
                    className="block p-3 bg-slate-800/50 rounded-lg hover:bg-slate-800 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-slate-200 font-medium">{quest.name}</h3>
                        <p className="text-slate-500 text-sm line-clamp-1">
                          {quest.description}
                        </p>
                      </div>
                      <span className={`badge text-xs ${
                        quest.status === 'active' ? 'badge-eter' :
                        quest.status === 'completed' ? 'badge-mycelia' :
                        quest.status === 'failed' ? 'bg-red-900 text-red-200' :
                        'bg-slate-700 text-slate-300'
                      }`}>
                        {quest.status}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal de selección de imagen */}
      {showImagePicker && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-slate-900 rounded-xl p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-display text-xl text-eter-400">Seleccionar Imagen</h3>
              <button
                onClick={() => setShowImagePicker(false)}
                className="text-slate-400 hover:text-white"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>

            {/* URL personalizada */}
            <div className="mb-4">
              <label className="block text-sm text-slate-400 mb-2">URL de imagen personalizada</label>
              <input
                type="text"
                value={editData?.imageUrl || ''}
                onChange={(e) => {
                  updateField('imageUrl', e.target.value);
                  if (e.target.value) updateField('imageBase64', '');
                }}
                className="input w-full"
                placeholder="https://..."
              />
            </div>

            {/* Imágenes predefinidas */}
            <div className="grid grid-cols-3 gap-4">
              {LOCATION_IMAGES.map((img) => (
                <button
                  key={img.path}
                  onClick={() => {
                    updateField('imageUrl', img.path);
                    updateField('imageBase64', '');
                    setShowImagePicker(false);
                  }}
                  className={`relative aspect-video rounded-lg overflow-hidden border-2 transition-all ${
                    editData?.imageUrl === img.path
                      ? 'border-eter-500'
                      : 'border-transparent hover:border-slate-600'
                  }`}
                >
                  <img
                    src={img.path}
                    alt={img.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300x200?text=' + img.name;
                    }}
                  />
                  <div className="absolute bottom-0 left-0 right-0 bg-black/70 p-1 text-xs text-white text-center">
                    {img.name}
                  </div>
                </button>
              ))}
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => {
                  updateField('imageUrl', '');
                  setShowImagePicker(false);
                }}
                className="btn btn-secondary"
              >
                Sin imagen
              </button>
              <button
                onClick={() => setShowImagePicker(false)}
                className="btn btn-primary"
              >
                Aceptar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmación de eliminación */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-slate-900 rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="font-display text-xl text-red-400 mb-4">Confirmar Eliminación</h3>
            <p className="text-slate-300 mb-6">
              ¿Estás seguro de que deseas eliminar la locación "{displayData.name}"? Esta acción no se puede deshacer.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="btn btn-secondary"
              >
                Cancelar
              </button>
              <button
                onClick={handleDelete}
                className="btn bg-red-600 text-white hover:bg-red-700"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
