import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { db } from '../database';
import { useQuests } from '../hooks/useDatabase';
import { Quest, NPC, Location, QuestStatus, CampaignAct, QuestObjective } from '../models/types';
import {
  ArrowLeftIcon,
  MapPinIcon,
  ExclamationTriangleIcon,
  FlagIcon,
  UserGroupIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  SparklesIcon,
  BeakerIcon,
  GlobeAltIcon,
  PencilIcon,
  TrashIcon,
  CheckIcon,
  XMarkIcon,
  PlusIcon,
} from '@heroicons/react/24/outline';

/**
 * Página de detalle de Quest con funcionalidad de edición
 */
export default function QuestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [quest, setQuest] = useState<Quest | null>(null);
  const [questGiver, setQuestGiver] = useState<NPC | null>(null);
  const [startLocation, setStartLocation] = useState<Location | null>(null);
  const [involvedLocations, setInvolvedLocations] = useState<Location[]>([]);
  const [involvedNPCs, setInvolvedNPCs] = useState<NPC[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estados de edición
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editData, setEditData] = useState<Quest | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const { update, remove } = useQuests();

  useEffect(() => {
    if (id) {
      loadQuest(id);
    }
  }, [id]);

  const loadQuest = (questId: string) => {
    const result = db.getQuest(questId);
    if (result.success && result.data) {
      setQuest(result.data);
      setEditData(result.data);
      loadRelatedData(result.data);
    } else {
      setError(result.error || 'Quest no encontrada');
    }
    setIsLoading(false);
  };

  const loadRelatedData = (questData: Quest) => {
    // Cargar NPC que da la quest
    if (questData.questGiverId) {
      const npcResult = db.getNPC(questData.questGiverId);
      if (npcResult.success && npcResult.data) {
        setQuestGiver(npcResult.data);
      }
    }

    // Cargar locación de inicio
    if (questData.startLocationId) {
      const locResult = db.getLocation(questData.startLocationId);
      if (locResult.success && locResult.data) {
        setStartLocation(locResult.data);
      }
    }

    // Cargar locaciones involucradas
    if (questData.involvedLocationIds && questData.involvedLocationIds.length > 0) {
      const allLocs = db.getAllLocations();
      if (allLocs.success && allLocs.data) {
        const locs = allLocs.data.filter(l => questData.involvedLocationIds.includes(l.id));
        setInvolvedLocations(locs);
      }
    }

    // Cargar NPCs involucrados
    if (questData.involvedNPCIds && questData.involvedNPCIds.length > 0) {
      const allNPCs = db.getAllNPCs();
      if (allNPCs.success && allNPCs.data) {
        const npcs = allNPCs.data.filter(n => questData.involvedNPCIds.includes(n.id));
        setInvolvedNPCs(npcs);
      }
    }
  };

  // Función para actualizar campos
  const updateField = <K extends keyof Quest>(field: K, value: Quest[K]) => {
    if (editData) {
      setEditData({ ...editData, [field]: value });
    }
  };

  // Función para actualizar campos anidados
  const updateNestedField = <K extends keyof Quest>(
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
        setQuest(editData);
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
    setEditData(quest);
    setIsEditing(false);
  };

  // Toggle objetivo completado (modo lectura — auto-save inmediato)
  const handleToggleObjective = async (objectiveId: string) => {
    if (!quest || !id) return;

    const updatedObjectives = (quest.objectives || []).map(obj =>
      obj.id === objectiveId ? { ...obj, isCompleted: !obj.isCompleted } : obj
    );

    const result = await update(id, { objectives: updatedObjectives } as Partial<Quest>);
    if (result.success && result.data) {
      setQuest(result.data);
      if (editData) setEditData(result.data);
    }
  };

  // Agregar objetivo (modo edición)
  const handleAddObjective = () => {
    if (!editData) return;
    const newObjective: QuestObjective = {
      id: `obj-${Date.now()}`,
      description: '',
      isCompleted: false,
      isOptional: false,
      requiredForCompletion: true,
    };
    updateField('objectives', [...(editData.objectives || []), newObjective]);
  };

  // Actualizar un campo de un objetivo (modo edición)
  const handleUpdateObjective = (
    objectiveId: string,
    field: keyof QuestObjective,
    value: string | boolean
  ) => {
    if (!editData) return;
    const updatedObjectives = (editData.objectives || []).map(obj =>
      obj.id === objectiveId ? { ...obj, [field]: value } : obj
    );
    updateField('objectives', updatedObjectives);
  };

  // Eliminar objetivo (modo edición)
  const handleRemoveObjective = (objectiveId: string) => {
    if (!editData) return;
    const updatedObjectives = (editData.objectives || []).filter(obj => obj.id !== objectiveId);
    updateField('objectives', updatedObjectives);
  };

  // Eliminar quest
  const handleDelete = async () => {
    if (!id) return;

    try {
      const result = await remove(id);
      if (result.success) {
        navigate('/quests');
      } else {
        alert('Error al eliminar: ' + result.error);
      }
    } catch (err) {
      console.error('Error deleting:', err);
      alert('Error inesperado al eliminar');
    }
  };

  const questTypeLabels: Record<string, string> = {
    main: 'Principal',
    secondary: 'Secundaria',
    optional: 'Opcional',
    personal: 'Personal',
  };

  const questTypeColors: Record<string, string> = {
    main: 'bg-hextech-gold/20 text-hextech-gold',
    secondary: 'bg-eter-500/20 text-eter-400',
    optional: 'bg-slate-700 text-slate-300',
    personal: 'bg-purple-900/50 text-purple-300',
  };

  const statusLabels: Record<string, string> = {
    available: 'Disponible',
    active: 'Activa',
    completed: 'Completada',
    failed: 'Fallida',
    hidden: 'Oculta',
  };

  const statusColors: Record<string, string> = {
    available: 'bg-blue-900/50 text-blue-300',
    active: 'bg-eter-500/20 text-eter-400',
    completed: 'bg-green-900/50 text-green-300',
    failed: 'bg-red-900/50 text-red-300',
    hidden: 'bg-slate-700 text-slate-400',
  };

  const actLabels: Record<string, string> = {
    act_1: 'Acto I',
    act_2: 'Acto II',
    act_3: 'Acto III',
  };

  // Datos a mostrar
  const displayData = isEditing ? editData : quest;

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
        <Link to="/quests" className="flex items-center text-eter-400 hover:text-eter-300">
          <ArrowLeftIcon className="w-5 h-5 mr-2" />
          Volver a Quests
        </Link>
        <div className="entity-card p-8 text-center">
          <ExclamationTriangleIcon className="w-16 h-16 mx-auto text-red-500 mb-4" />
          <h2 className="text-xl text-slate-200 mb-2">Error</h2>
          <p className="text-slate-400">{error || 'Quest no encontrada'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header con botones de edición */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-6">
        <div className="flex items-center gap-4">
          <Link to="/quests" className="text-slate-400 hover:text-eter-400">
            <ArrowLeftIcon className="w-6 h-6" />
          </Link>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <FlagIcon className="w-5 h-5 text-hextech-gold" />
              {isEditing ? (
                <select
                  value={editData?.questType || 'secondary'}
                  onChange={(e) => updateField('questType', e.target.value as Quest['questType'])}
                  className="input text-sm"
                >
                  {Object.entries(questTypeLabels).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              ) : (
                <span className={`badge text-xs ${questTypeColors[displayData.questType]}`}>
                  {questTypeLabels[displayData.questType]}
                </span>
              )}
            </div>
            {isEditing ? (
              <input
                type="text"
                value={editData?.name || ''}
                onChange={(e) => updateField('name', e.target.value)}
                className="input text-2xl font-display text-hextech-gold bg-transparent border-b border-hextech-gold/50"
              />
            ) : (
              <h1 className="font-display text-3xl text-hextech-gold">
                {displayData.name}
              </h1>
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

      {/* Badges de estado y acto */}
      <div className="flex items-center gap-3 flex-wrap">
        {isEditing ? (
          <>
            <select
              value={editData?.status || 'available'}
              onChange={(e) => updateField('status', e.target.value as QuestStatus)}
              className="input text-sm"
            >
              {Object.entries(statusLabels).map(([key, label]) => (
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
          </>
        ) : (
          <>
            <span className={`badge ${statusColors[displayData.status]}`}>
              {displayData.status === 'active' && <ClockIcon className="w-4 h-4 mr-1" />}
              {displayData.status === 'completed' && <CheckCircleIcon className="w-4 h-4 mr-1" />}
              {displayData.status === 'failed' && <XCircleIcon className="w-4 h-4 mr-1" />}
              {statusLabels[displayData.status]}
            </span>
            <span className="badge bg-slate-700 text-slate-300">
              {actLabels[displayData.associatedAct]}
            </span>
          </>
        )}

        {/* Tags de temáticas */}
        {!isEditing && (
          <>
            {displayData.involvesGlitch && (
              <span className="badge bg-cyan-900/50 text-cyan-300">
                <SparklesIcon className="w-4 h-4 mr-1" />
                Glitch
              </span>
            )}
            {displayData.involvesHextech && (
              <span className="badge bg-amber-900/50 text-amber-300">
                <BeakerIcon className="w-4 h-4 mr-1" />
                Hextech
              </span>
            )}
            {displayData.involvesAbyssal && (
              <span className="badge bg-blue-900/50 text-blue-300">
                <GlobeAltIcon className="w-4 h-4 mr-1" />
                Abismal
              </span>
            )}
            {displayData.involvesMycelia && (
              <span className="badge bg-lime-900/50 text-lime-300">
                Mycelia
              </span>
            )}
          </>
        )}
      </div>

      {/* Grid principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Columna izquierda */}
        <div className="space-y-6">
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

          {/* Quest Giver */}
          {!isEditing && questGiver && (
            <div className="entity-card">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-slate-200 flex items-center gap-2">
                  <UserGroupIcon className="w-5 h-5 text-raiz-400" />
                  Quest Giver
                </h2>
              </div>
              <div className="entity-card-body">
                <Link
                  to={`/npcs/${questGiver.id}`}
                  className="block p-3 bg-slate-800/50 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <h3 className="text-slate-200 font-medium">{questGiver.name}</h3>
                  {questGiver.title && (
                    <p className="text-slate-500 text-sm">{questGiver.title}</p>
                  )}
                </Link>
              </div>
            </div>
          )}

          {/* Locación de inicio */}
          {!isEditing && startLocation && (
            <div className="entity-card">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-slate-200 flex items-center gap-2">
                  <MapPinIcon className="w-5 h-5 text-eter-400" />
                  Locación de Inicio
                </h2>
              </div>
              <div className="entity-card-body">
                <Link
                  to={`/locations/${startLocation.id}`}
                  className="block p-3 bg-slate-800/50 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <h3 className="text-slate-200 font-medium">{startLocation.name}</h3>
                  <p className="text-slate-500 text-sm capitalize">{startLocation.locationType}</p>
                </Link>
              </div>
            </div>
          )}

          {/* Temáticas (solo edición) */}
          {isEditing && (
            <div className="entity-card">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-slate-200">Temáticas</h2>
              </div>
              <div className="entity-card-body space-y-3">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editData?.involvesGlitch || false}
                    onChange={(e) => updateField('involvesGlitch', e.target.checked)}
                    className="w-5 h-5"
                  />
                  <span className="text-cyan-400">Involucra Glitch</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editData?.involvesHextech || false}
                    onChange={(e) => updateField('involvesHextech', e.target.checked)}
                    className="w-5 h-5"
                  />
                  <span className="text-amber-400">Involucra Hextech</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editData?.involvesAbyssal || false}
                    onChange={(e) => updateField('involvesAbyssal', e.target.checked)}
                    className="w-5 h-5"
                  />
                  <span className="text-blue-400">Involucra Abismo</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editData?.involvesMycelia || false}
                    onChange={(e) => updateField('involvesMycelia', e.target.checked)}
                    className="w-5 h-5"
                  />
                  <span className="text-lime-400">Involucra Mycelia</span>
                </label>
              </div>
            </div>
          )}

          {/* NPCs involucrados */}
          {!isEditing && involvedNPCs.length > 0 && (
            <div className="entity-card">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-slate-200 flex items-center gap-2">
                  <UserGroupIcon className="w-5 h-5 text-eter-400" />
                  NPCs Involucrados
                </h2>
              </div>
              <div className="entity-card-body space-y-2">
                {involvedNPCs.map(npc => (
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

          {/* Locaciones involucradas */}
          {!isEditing && involvedLocations.length > 0 && (
            <div className="entity-card">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-slate-200 flex items-center gap-2">
                  <MapPinIcon className="w-5 h-5 text-eter-400" />
                  Locaciones
                </h2>
              </div>
              <div className="entity-card-body space-y-2">
                {involvedLocations.map(loc => (
                  <Link
                    key={loc.id}
                    to={`/locations/${loc.id}`}
                    className="block p-2 bg-slate-800/50 rounded hover:bg-slate-800 transition-colors"
                  >
                    <span className="text-slate-200">{loc.name}</span>
                    <span className="text-slate-500 text-sm ml-2 capitalize">({loc.locationType})</span>
                  </Link>
                ))}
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
                  placeholder="Descripción de la quest..."
                />
              ) : (
                <p className="text-slate-300 leading-relaxed">{displayData.description}</p>
              )}
            </div>
          </div>

          {/* Objetivos */}
          {((displayData.objectives && displayData.objectives.length > 0) || isEditing) && (
            <div className="entity-card">
              <div className="entity-card-header flex items-center justify-between">
                <h2 className="font-display text-lg text-slate-200">Objetivos</h2>
                {isEditing && (
                  <button
                    onClick={handleAddObjective}
                    className="text-eter-400 hover:text-eter-300 text-sm flex items-center gap-1 transition-colors"
                  >
                    <PlusIcon className="w-4 h-4" />
                    Agregar
                  </button>
                )}
              </div>
              <div className="entity-card-body space-y-3">
                {(displayData.objectives || []).map((obj, i) => (
                  <div
                    key={obj.id || i}
                    className={`p-3 rounded-lg flex items-start gap-3 transition-colors ${
                      obj.isCompleted
                        ? 'bg-green-900/20 border border-green-900/30'
                        : 'bg-slate-800/50'
                    }`}
                  >
                    {/* Checkbox clickeable en ambos modos */}
                    <button
                      onClick={() =>
                        isEditing
                          ? handleUpdateObjective(obj.id, 'isCompleted', !obj.isCompleted)
                          : handleToggleObjective(obj.id)
                      }
                      className={`mt-0.5 flex-shrink-0 transition-colors ${
                        obj.isCompleted ? 'text-green-400' : 'text-slate-500 hover:text-eter-400'
                      }`}
                      title={obj.isCompleted ? 'Marcar como pendiente' : 'Marcar como completado'}
                    >
                      {obj.isCompleted ? (
                        <CheckCircleIcon className="w-5 h-5" />
                      ) : (
                        <div className="w-5 h-5 border-2 border-current rounded-full" />
                      )}
                    </button>

                    {/* Contenido */}
                    <div className="flex-1 min-w-0">
                      {isEditing ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={obj.description}
                            onChange={(e) => handleUpdateObjective(obj.id, 'description', e.target.value)}
                            className="input w-full text-sm"
                            placeholder="Descripción del objetivo..."
                          />
                          <div className="flex items-center gap-4 text-sm">
                            <label className="flex items-center gap-1.5 text-slate-400 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={obj.isOptional}
                                onChange={(e) => handleUpdateObjective(obj.id, 'isOptional', e.target.checked)}
                                className="w-3.5 h-3.5 rounded border-slate-600 bg-slate-800 text-eter-500"
                              />
                              Opcional
                            </label>
                            <label className="flex items-center gap-1.5 text-slate-400 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={obj.requiredForCompletion}
                                onChange={(e) => handleUpdateObjective(obj.id, 'requiredForCompletion', e.target.checked)}
                                className="w-3.5 h-3.5 rounded border-slate-600 bg-slate-800 text-hextech-gold"
                              />
                              Requerido
                            </label>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className={obj.isCompleted ? 'text-green-300 line-through' : 'text-slate-200'}>
                            {obj.description}
                          </p>
                          <div className="flex gap-2 mt-1">
                            {obj.isOptional && (
                              <span className="text-xs text-slate-500">(Opcional)</span>
                            )}
                            {obj.requiredForCompletion && (
                              <span className="text-xs text-hextech-gold">(Requerido)</span>
                            )}
                          </div>
                        </>
                      )}
                    </div>

                    {/* Botón eliminar (solo modo edición) */}
                    {isEditing && (
                      <button
                        onClick={() => handleRemoveObjective(obj.id)}
                        className="flex-shrink-0 text-red-400 hover:text-red-300 mt-0.5 transition-colors"
                        title="Eliminar objetivo"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}

                {/* Empty state */}
                {(!displayData.objectives || displayData.objectives.length === 0) && !isEditing && (
                  <p className="text-slate-500 italic text-sm">Sin objetivos definidos</p>
                )}
              </div>
            </div>
          )}

          {/* Recompensas */}
          {!isEditing && displayData.rewards && displayData.rewards.length > 0 && (
            <div className="entity-card border-hextech-gold/30">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-hextech-gold">Recompensas</h2>
              </div>
              <div className="entity-card-body space-y-2">
                {displayData.rewards.map((reward, i) => (
                  <div key={i} className="p-3 bg-hextech-gold/10 rounded-lg">
                    <div className="flex items-center gap-2">
                      <span className="text-hextech-gold capitalize">{reward.type}</span>
                      {reward.amount && (
                        <span className="text-slate-200 font-bold">{reward.amount}</span>
                      )}
                    </div>
                    <p className="text-slate-400 text-sm">{reward.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Consecuencias */}
          {!isEditing && displayData.consequences && displayData.consequences.length > 0 && (
            <div className="entity-card border-red-900/30">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-red-400">Consecuencias</h2>
              </div>
              <div className="entity-card-body space-y-3">
                {displayData.consequences.map((cons, i) => (
                  <div key={i} className={`p-3 rounded-lg ${
                    cons.condition === 'success' ? 'bg-green-900/20' :
                    cons.condition === 'failure' ? 'bg-red-900/20' :
                    'bg-purple-900/20'
                  }`}>
                    <span className={`text-xs uppercase tracking-wide ${
                      cons.condition === 'success' ? 'text-green-400' :
                      cons.condition === 'failure' ? 'text-red-400' :
                      'text-purple-400'
                    }`}>
                      {cons.condition === 'success' ? 'Éxito' :
                       cons.condition === 'failure' ? 'Fracaso' :
                       'Elección'}
                    </span>
                    {cons.choiceDescription && (
                      <p className="text-slate-400 text-sm mt-1">{cons.choiceDescription}</p>
                    )}
                    <p className="text-slate-200 mt-2">{cons.consequence}</p>
                    {cons.worldImpact && (
                      <p className="text-slate-500 text-sm mt-1 italic">
                        Impacto: {cons.worldImpact}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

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
        </div>
      </div>

      {/* Modal de confirmación de eliminación */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-slate-900 rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="font-display text-xl text-red-400 mb-4">Confirmar Eliminación</h3>
            <p className="text-slate-300 mb-6">
              ¿Estás seguro de que deseas eliminar la quest "{displayData.name}"? Esta acción no se puede deshacer.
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
