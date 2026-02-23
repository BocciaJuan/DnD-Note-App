import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { db } from '../database';
import { useNPCs, useItemOwnership } from '../hooks/useDatabase';
import { NPC, Location, Quest, Item, GlitchState } from '../models/types';
import {
  ArrowLeftIcon,
  MapPinIcon,
  ExclamationTriangleIcon,
  ClipboardDocumentListIcon,
  UserGroupIcon,
  ChatBubbleLeftRightIcon,
  CubeIcon,
  PencilIcon,
  TrashIcon,
  CheckIcon,
  XMarkIcon,
  PhotoIcon,
} from '@heroicons/react/24/outline';
import ImageDropZone from '../components/ui/ImageDropZone';

// Imágenes predefinidas para NPCs
const NPC_IMAGES = [
  { name: 'Guardia', path: '/images/npcs/guard.png' },
  { name: 'Mercader', path: '/images/npcs/merchant.png' },
  { name: 'Mago', path: '/images/npcs/mage.png' },
  { name: 'Villano', path: '/images/npcs/villain.png' },
  { name: 'Noble', path: '/images/npcs/noble.png' },
  { name: 'Aventurero', path: '/images/npcs/adventurer.png' },
];

/**
 * Página de detalle de NPC con funcionalidad de edición
 */
export default function NPCDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [npc, setNpc] = useState<NPC | null>(null);
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [relatedQuests, setRelatedQuests] = useState<Quest[]>([]);
  const [npcItems, setNpcItems] = useState<Item[]>([]);
  const [unownedItems, setUnownedItems] = useState<Item[]>([]);
  const [allies, setAllies] = useState<NPC[]>([]);
  const [enemies, setEnemies] = useState<NPC[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estados de edición
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editData, setEditData] = useState<NPC | null>(null);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const { update, remove } = useNPCs();
  const { assignItem, unassignItem } = useItemOwnership();

  useEffect(() => {
    if (id) {
      loadNPC(id);
    }
  }, [id]);

  const loadNPC = (npcId: string) => {
    const result = db.getNPC(npcId);
    if (result.success && result.data) {
      setNpc(result.data);
      setEditData(result.data);
      loadRelatedData(result.data);
    } else {
      setError(result.error || 'NPC no encontrado');
    }
    setIsLoading(false);
  };

  const loadRelatedData = (npcData: NPC) => {
    // Cargar ubicación actual
    if (npcData.currentLocationId) {
      const locResult = db.getLocation(npcData.currentLocationId);
      if (locResult.success && locResult.data) {
        setCurrentLocation(locResult.data);
      }
    }

    // Cargar items del NPC via ownerId
    const itemsResult = db.getItemsByOwner(npcData.id);
    if (itemsResult.success && itemsResult.data) {
      setNpcItems(itemsResult.data);
    } else {
      setNpcItems([]);
    }

    // Cargar items sin dueño para el selector
    const allItemsResult = db.getAllItems();
    if (allItemsResult.success && allItemsResult.data) {
      setUnownedItems(allItemsResult.data.filter(i => !i.ownerId));
    }

    // Cargar quests relacionadas
    const allQuests: string[] = [
      ...(npcData.questsGiven || []),
      ...(npcData.questsInvolved || []),
    ];
    if (allQuests.length > 0) {
      const questsResult = db.getAllQuests();
      if (questsResult.success && questsResult.data) {
        const related = questsResult.data.filter(q => allQuests.includes(q.id));
        setRelatedQuests(related);
      }
    }

    // Cargar aliados y enemigos
    const allNPCs = db.getAllNPCs();
    if (allNPCs.success && allNPCs.data) {
      if (npcData.allies && npcData.allies.length > 0) {
        setAllies(allNPCs.data.filter(n => npcData.allies.includes(n.id)));
      }
      if (npcData.enemies && npcData.enemies.length > 0) {
        setEnemies(allNPCs.data.filter(n => npcData.enemies.includes(n.id)));
      }
    }
  };

  // Función para actualizar campos del editData
  const updateField = <K extends keyof NPC>(field: K, value: NPC[K]) => {
    if (editData) {
      setEditData({ ...editData, [field]: value });
    }
  };

  // Función para actualizar campos anidados
  const updateNestedField = <K extends keyof NPC>(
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
        setNpc(editData);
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
    setEditData(npc);
    setIsEditing(false);
  };

  // Eliminar NPC
  const handleDelete = async () => {
    if (!id) return;

    try {
      const result = await remove(id);
      if (result.success) {
        navigate('/npcs');
      } else {
        alert('Error al eliminar: ' + result.error);
      }
    } catch (err) {
      console.error('Error deleting:', err);
      alert('Error inesperado al eliminar');
    }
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

  const npcTypeBadges: Record<string, { class: string; label: string }> = {
    ally: { class: 'bg-green-900 text-green-200', label: 'Aliado' },
    enemy: { class: 'bg-red-900 text-red-200', label: 'Enemigo' },
    neutral: { class: 'bg-slate-700 text-slate-200', label: 'Neutral' },
    quest_giver: { class: 'bg-hextech-gold/20 text-hextech-gold', label: 'Quest Giver' },
    merchant: { class: 'bg-emerald-900 text-emerald-200', label: 'Comerciante' },
    informant: { class: 'bg-raiz-900/50 text-raiz-400', label: 'Informante' },
    boss: { class: 'bg-red-800 text-white', label: 'Jefe' },
  };

  const npcTypeOptions = [
    { value: 'ally', label: 'Aliado' },
    { value: 'enemy', label: 'Enemigo' },
    { value: 'neutral', label: 'Neutral' },
    { value: 'quest_giver', label: 'Quest Giver' },
    { value: 'merchant', label: 'Comerciante' },
    { value: 'informant', label: 'Informante' },
    { value: 'boss', label: 'Jefe' },
  ];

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

  // Datos a mostrar
  const displayData = isEditing ? editData : npc;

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
        <Link to="/npcs" className="flex items-center text-eter-400 hover:text-eter-300">
          <ArrowLeftIcon className="w-5 h-5 mr-2" />
          Volver a NPCs
        </Link>
        <div className="entity-card p-8 text-center">
          <ExclamationTriangleIcon className="w-16 h-16 mx-auto text-red-500 mb-4" />
          <h2 className="text-xl text-slate-200 mb-2">Error</h2>
          <p className="text-slate-400">{error || 'NPC no encontrado'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header con botones de edición */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-6">
        <div className="flex items-center gap-4">
          <Link to="/npcs" className="text-slate-400 hover:text-eter-400">
            <ArrowLeftIcon className="w-6 h-6" />
          </Link>
          <div>
            {isEditing ? (
              <input
                type="text"
                value={editData?.title || ''}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="Título (opcional)"
                className="input text-sm text-slate-500 mb-1"
              />
            ) : (
              displayData.title && (
                <p className="text-slate-500 text-sm">{displayData.title}</p>
              )
            )}
            {isEditing ? (
              <input
                type="text"
                value={editData?.name || ''}
                onChange={(e) => updateField('name', e.target.value)}
                className="input text-2xl font-display text-raiz-400 bg-transparent border-b border-raiz-500/50"
              />
            ) : (
              <h1 className="font-display text-3xl text-raiz-400">
                {displayData.name}
              </h1>
            )}
            {isEditing ? (
              <div className="flex gap-2 mt-1">
                <input
                  type="text"
                  value={editData?.race || ''}
                  onChange={(e) => updateField('race', e.target.value)}
                  placeholder="Raza"
                  className="input text-sm w-32"
                />
                <input
                  type="text"
                  value={editData?.occupation || ''}
                  onChange={(e) => updateField('occupation', e.target.value)}
                  placeholder="Ocupación"
                  className="input text-sm w-40"
                />
              </div>
            ) : (
              <p className="text-slate-400 mt-1">
                {displayData.race} - {displayData.occupation}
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

      {/* Badges de tipo y CR */}
      <div className="flex items-center gap-3">
        {isEditing ? (
          <>
            <select
              value={editData?.npcType || 'neutral'}
              onChange={(e) => updateField('npcType', e.target.value as NPC['npcType'])}
              className="input text-sm"
            >
              {npcTypeOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <input
              type="number"
              value={editData?.challengeRating || 0}
              onChange={(e) => updateField('challengeRating', parseFloat(e.target.value) || 0)}
              placeholder="CR"
              className="input text-sm w-20"
              step="0.25"
              min="0"
            />
          </>
        ) : (
          <>
            <span className={`badge ${npcTypeBadges[displayData.npcType]?.class || 'badge-eter'}`}>
              {npcTypeBadges[displayData.npcType]?.label || displayData.npcType}
            </span>
            {displayData.challengeRating && (
              <span className="badge bg-slate-700 text-slate-200">
                CR {displayData.challengeRating}
              </span>
            )}
          </>
        )}
      </div>

      {/* Grid principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Columna izquierda */}
        <div className="space-y-6">
          {/* Imagen */}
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

          {/* Facción y Acto */}
          <div className="entity-card">
            <div className="entity-card-header">
              <h2 className="font-display text-lg text-slate-200">Facción y Acto</h2>
            </div>
            <div className="entity-card-body space-y-3">
              <div>
                <span className="text-slate-400 text-sm block mb-1">Facción</span>
                {isEditing ? (
                  <select
                    value={editData?.faction || 'independent'}
                    onChange={(e) => updateField('faction', e.target.value as import('../models/types').Faction)}
                    className="input w-full"
                  >
                    {Object.entries(factionNames).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                ) : (
                  <span className={`inline-block px-3 py-1 rounded ${factionColors[displayData.faction]}`}>
                    {factionNames[displayData.faction] || displayData.faction}
                  </span>
                )}
              </div>
              <div>
                <span className="text-slate-400 text-sm block mb-1">Acto</span>
                {isEditing ? (
                  <select
                    value={editData?.associatedAct || 'act_1'}
                    onChange={(e) => updateField('associatedAct', e.target.value as import('../models/types').CampaignAct)}
                    className="input w-full"
                  >
                    <option value="act_1">Acto I</option>
                    <option value="act_2">Acto II</option>
                    <option value="act_3">Acto III</option>
                  </select>
                ) : (
                  <span className="text-slate-200">
                    {displayData.associatedAct === 'act_1' ? 'Acto I' :
                     displayData.associatedAct === 'act_2' ? 'Acto II' :
                     displayData.associatedAct === 'act_3' ? 'Acto III' : 'No especificado'}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Estadísticas de combate */}
          <div className="entity-card">
            <div className="entity-card-header">
              <h2 className="font-display text-lg text-slate-200">Estadísticas</h2>
            </div>
            <div className="entity-card-body space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">HP</span>
                {isEditing ? (
                  <input
                    type="number"
                    value={editData?.hitPoints || 0}
                    onChange={(e) => updateField('hitPoints', parseInt(e.target.value) || 0)}
                    className="input w-20 text-sm text-center"
                  />
                ) : (
                  <span className="text-red-400 font-bold">{displayData.hitPoints || '-'}</span>
                )}
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">CA</span>
                {isEditing ? (
                  <input
                    type="number"
                    value={editData?.armorClass || 0}
                    onChange={(e) => updateField('armorClass', parseInt(e.target.value) || 0)}
                    className="input w-20 text-sm text-center"
                  />
                ) : (
                  <span className="text-blue-400 font-bold">{displayData.armorClass || '-'}</span>
                )}
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Challenge Rating</span>
                {isEditing ? (
                  <input
                    type="number"
                    value={editData?.challengeRating || 0}
                    onChange={(e) => updateField('challengeRating', parseFloat(e.target.value) || 0)}
                    className="input w-20 text-sm text-center"
                    step="0.25"
                  />
                ) : (
                  <span className="text-hextech-gold font-bold">{displayData.challengeRating || '-'}</span>
                )}
              </div>
            </div>
          </div>

          {/* Ubicación */}
          {!isEditing && currentLocation && (
            <div className="entity-card">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-slate-200 flex items-center gap-2">
                  <MapPinIcon className="w-5 h-5 text-eter-400" />
                  Ubicación Actual
                </h2>
              </div>
              <div className="entity-card-body">
                <Link
                  to={`/locations/${currentLocation.id}`}
                  className="block p-3 bg-slate-800/50 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <h3 className="text-slate-200 font-medium">{currentLocation.name}</h3>
                  <p className="text-slate-500 text-sm capitalize">
                    {currentLocation.locationType}
                  </p>
                </Link>
              </div>
            </div>
          )}

          {/* Estado de Glitch */}
          <div className="entity-card">
            <div className="entity-card-header">
              <h2 className="font-display text-lg text-slate-200">Estado de Glitch</h2>
            </div>
            <div className="entity-card-body space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Nivel</span>
                {isEditing ? (
                  <select
                    value={editData?.glitchState || 'none'}
                    onChange={(e) => updateField('glitchState', e.target.value as GlitchState)}
                    className="input text-sm"
                  >
                    <option value="none">Sin Glitch</option>
                    <option value="minor">Menor</option>
                    <option value="moderate">Moderado</option>
                    <option value="severe">Severo</option>
                    <option value="critical">Crítico</option>
                  </select>
                ) : (
                  <span className={`px-2 py-1 rounded text-sm ${getGlitchColor(displayData.glitchState)}`}>
                    {displayData.glitchState === 'none' ? 'Sin Glitch' : displayData.glitchState}
                  </span>
                )}
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Resistente al Glitch</span>
                {isEditing ? (
                  <input
                    type="checkbox"
                    checked={editData?.isGlitchResistant || false}
                    onChange={(e) => updateField('isGlitchResistant', e.target.checked)}
                    className="w-5 h-5"
                  />
                ) : (
                  <span className={displayData.isGlitchResistant ? 'text-green-400' : 'text-slate-500'}>
                    {displayData.isGlitchResistant ? 'Sí' : 'No'}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Modificaciones Hextech */}
          {(isEditing || displayData.hextechModifications) && (
            <div className="entity-card border-hextech-gold/30">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-hextech-gold">
                  Modificaciones Hextech
                </h2>
              </div>
              <div className="entity-card-body space-y-3 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Servoarmadura</span>
                  {isEditing ? (
                    <input
                      type="checkbox"
                      checked={editData?.hextechModifications?.hasServoArmor || false}
                      onChange={(e) => updateNestedField('hextechModifications', 'hasServoArmor', e.target.checked)}
                      className="w-5 h-5"
                    />
                  ) : (
                    <span className={displayData.hextechModifications?.hasServoArmor ? 'text-green-400' : 'text-slate-500'}>
                      {displayData.hextechModifications?.hasServoArmor ? 'Sí' : 'No'}
                    </span>
                  )}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Dependencia</span>
                  {isEditing ? (
                    <input
                      type="number"
                      value={editData?.hextechModifications?.dependencyLevel || 0}
                      onChange={(e) => updateNestedField('hextechModifications', 'dependencyLevel', parseInt(e.target.value) || 0)}
                      className="input w-16 text-sm text-center"
                      min="0"
                      max="10"
                    />
                  ) : (
                    <span className="text-hextech-gold">
                      {displayData.hextechModifications?.dependencyLevel || 0}/10
                    </span>
                  )}
                </div>
                {!isEditing && displayData.hextechModifications?.cyberneticParts && displayData.hextechModifications.cyberneticParts.length > 0 && (
                  <div className="pt-2 border-t border-slate-700">
                    <span className="text-slate-400 block mb-2">Partes Cibernéticas:</span>
                    <div className="flex flex-wrap gap-1">
                      {displayData.hextechModifications.cyberneticParts.map((part, i) => (
                        <span key={i} className="px-2 py-0.5 bg-hextech-gold/20 text-hextech-gold rounded text-xs">
                          {part}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Infección Zestodin */}
          {(isEditing || displayData.zestodinInfection) && (
            <div className="entity-card border-mycelia-lime/30">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-mycelia-lime">
                  Estado Zestodin
                </h2>
              </div>
              <div className="entity-card-body space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Infectado</span>
                  {isEditing ? (
                    <input
                      type="checkbox"
                      checked={editData?.zestodinInfection?.isInfected || false}
                      onChange={(e) => updateNestedField('zestodinInfection', 'isInfected', e.target.checked)}
                      className="w-5 h-5"
                    />
                  ) : (
                    <span className={displayData.zestodinInfection?.isInfected ? 'text-red-400' : 'text-green-400'}>
                      {displayData.zestodinInfection?.isInfected ? 'Sí' : 'No'}
                    </span>
                  )}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Receptáculo de Dolor</span>
                  {isEditing ? (
                    <input
                      type="checkbox"
                      checked={editData?.zestodinInfection?.isPainReceptacle || false}
                      onChange={(e) => updateNestedField('zestodinInfection', 'isPainReceptacle', e.target.checked)}
                      className="w-5 h-5"
                    />
                  ) : displayData.zestodinInfection?.isPainReceptacle ? (
                    <span className="text-red-400">Sí</span>
                  ) : (
                    <span className="text-slate-500">No</span>
                  )}
                </div>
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
                  placeholder="Descripción del NPC..."
                />
              ) : (
                <p className="text-slate-300 leading-relaxed">{displayData.description}</p>
              )}
            </div>
          </div>

          {/* Notas */}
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

          {/* Personalidad, Motivaciones, etc. (solo vista) */}
          {!isEditing && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {displayData.personality && displayData.personality.length > 0 && (
                <div className="entity-card">
                  <div className="entity-card-header">
                    <h2 className="font-display text-lg text-slate-200">Personalidad</h2>
                  </div>
                  <div className="entity-card-body">
                    <div className="flex flex-wrap gap-2">
                      {displayData.personality.map((trait, i) => (
                        <span key={i} className="px-2 py-1 bg-slate-800 text-slate-300 rounded text-sm">
                          {trait}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {displayData.motivations && displayData.motivations.length > 0 && (
                <div className="entity-card">
                  <div className="entity-card-header">
                    <h2 className="font-display text-lg text-slate-200">Motivaciones</h2>
                  </div>
                  <div className="entity-card-body">
                    <ul className="space-y-1">
                      {displayData.motivations.map((mot, i) => (
                        <li key={i} className="text-slate-300 text-sm flex items-start gap-2">
                          <span className="text-eter-400">•</span>
                          {mot}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {displayData.fears && displayData.fears.length > 0 && (
                <div className="entity-card border-red-900/30">
                  <div className="entity-card-header">
                    <h2 className="font-display text-lg text-red-400">Miedos</h2>
                  </div>
                  <div className="entity-card-body">
                    <ul className="space-y-1">
                      {displayData.fears.map((fear, i) => (
                        <li key={i} className="text-slate-300 text-sm flex items-start gap-2">
                          <span className="text-red-400">•</span>
                          {fear}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {displayData.secrets && displayData.secrets.length > 0 && (
                <div className="entity-card border-purple-900/30">
                  <div className="entity-card-header">
                    <h2 className="font-display text-lg text-purple-400">Secretos</h2>
                  </div>
                  <div className="entity-card-body">
                    <ul className="space-y-2">
                      {displayData.secrets.map((secret, i) => (
                        <li key={i} className="text-slate-300 text-sm p-2 bg-purple-900/20 rounded">
                          {secret}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Diálogos Clave (solo vista) */}
          {!isEditing && displayData.keyDialogues && displayData.keyDialogues.length > 0 && (
            <div className="entity-card">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-slate-200 flex items-center gap-2">
                  <ChatBubbleLeftRightIcon className="w-5 h-5 text-eter-400" />
                  Diálogos Clave
                </h2>
              </div>
              <div className="entity-card-body space-y-4">
                {displayData.keyDialogues.map((dialogue, i) => (
                  <div key={i} className="p-4 bg-slate-800/50 rounded-lg">
                    <p className="text-slate-500 text-sm mb-2">
                      Situación: {dialogue.situation}
                    </p>
                    <blockquote className="text-slate-200 italic border-l-2 border-eter-500 pl-4">
                      "{dialogue.dialogue}"
                    </blockquote>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Equipamiento */}
          <div className="entity-card">
            <div className="entity-card-header">
              <h2 className="font-display text-lg text-slate-200 flex items-center gap-2">
                <CubeIcon className="w-5 h-5 text-hextech-gold" />
                Equipamiento
                {npcItems.length > 0 && (
                  <span className="badge bg-slate-700 text-slate-300 text-xs ml-1">
                    {npcItems.length}
                  </span>
                )}
              </h2>
            </div>
            <div className="entity-card-body">
              {npcItems.length > 0 ? (
                <div className="space-y-2">
                  {npcItems.map(itm => (
                    <div
                      key={itm.id}
                      className="p-3 bg-slate-800/50 rounded-lg flex justify-between items-center group"
                    >
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/items/${itm.id}`}
                          className="text-slate-200 hover:text-hextech-gold font-medium transition-colors"
                        >
                          {itm.name}
                        </Link>
                        <p className="text-slate-400 text-sm line-clamp-1">
                          {itm.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 ml-2 shrink-0">
                        <span className={`badge text-xs ${
                          itm.rarity === 'legendary' ? 'bg-yellow-900/50 text-yellow-300' :
                          itm.rarity === 'artifact' ? 'bg-red-900/50 text-red-300' :
                          itm.rarity === 'very_rare' ? 'bg-purple-900/50 text-purple-300' :
                          itm.rarity === 'rare' ? 'bg-blue-900/50 text-blue-300' :
                          itm.rarity === 'uncommon' ? 'bg-green-900/50 text-green-300' :
                          'bg-slate-700 text-slate-300'
                        }`}>
                          {itm.rarity.replace('_', ' ')}
                        </span>
                        {isEditing && (
                          <button
                            onClick={async () => {
                              await unassignItem(itm.id);
                              if (npc) loadRelatedData(npc);
                            }}
                            className="text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Quitar item"
                          >
                            <XMarkIcon className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 italic text-sm">Sin equipamiento asignado</p>
              )}

              {/* Selector para asignar items (solo en modo edición) */}
              {isEditing && unownedItems.length > 0 && (
                <div className="mt-3 pt-3 border-t border-slate-700">
                  <select
                    className="input w-full text-sm"
                    value=""
                    onChange={async (e) => {
                      if (e.target.value && id) {
                        await assignItem(e.target.value, id);
                        if (npc) loadRelatedData(npc);
                      }
                    }}
                  >
                    <option value="">Asignar item...</option>
                    {unownedItems.map(itm => (
                      <option key={itm.id} value={itm.id}>
                        {itm.name} ({itm.rarity.replace('_', ' ')})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Aliados y Enemigos (solo vista) */}
          {!isEditing && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {allies.length > 0 && (
                <div className="entity-card border-green-900/30">
                  <div className="entity-card-header">
                    <h2 className="font-display text-lg text-green-400 flex items-center gap-2">
                      <UserGroupIcon className="w-5 h-5" />
                      Aliados
                    </h2>
                  </div>
                  <div className="entity-card-body space-y-2">
                    {allies.map(ally => (
                      <Link
                        key={ally.id}
                        to={`/npcs/${ally.id}`}
                        className="block p-2 bg-green-900/20 rounded hover:bg-green-900/30 transition-colors"
                      >
                        <span className="text-slate-200">{ally.name}</span>
                        {ally.title && (
                          <span className="text-slate-500 text-sm ml-2">({ally.title})</span>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {enemies.length > 0 && (
                <div className="entity-card border-red-900/30">
                  <div className="entity-card-header">
                    <h2 className="font-display text-lg text-red-400 flex items-center gap-2">
                      <UserGroupIcon className="w-5 h-5" />
                      Enemigos
                    </h2>
                  </div>
                  <div className="entity-card-body space-y-2">
                    {enemies.map(enemy => (
                      <Link
                        key={enemy.id}
                        to={`/npcs/${enemy.id}`}
                        className="block p-2 bg-red-900/20 rounded hover:bg-red-900/30 transition-colors"
                      >
                        <span className="text-slate-200">{enemy.name}</span>
                        {enemy.title && (
                          <span className="text-slate-500 text-sm ml-2">({enemy.title})</span>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quests relacionadas (solo vista) */}
          {!isEditing && relatedQuests.length > 0 && (
            <div className="entity-card">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-slate-200 flex items-center gap-2">
                  <ClipboardDocumentListIcon className="w-5 h-5 text-hextech-gold" />
                  Quests Relacionadas
                </h2>
              </div>
              <div className="entity-card-body space-y-3">
                {relatedQuests.map(quest => (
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
              <h3 className="font-display text-xl text-raiz-400">Seleccionar Imagen</h3>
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
              {NPC_IMAGES.map((img) => (
                <button
                  key={img.path}
                  onClick={() => {
                    updateField('imageUrl', img.path);
                    updateField('imageBase64', '');
                    setShowImagePicker(false);
                  }}
                  className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                    editData?.imageUrl === img.path
                      ? 'border-raiz-500'
                      : 'border-transparent hover:border-slate-600'
                  }`}
                >
                  <img
                    src={img.path}
                    alt={img.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://via.placeholder.com/200?text=' + img.name;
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
              ¿Estás seguro de que deseas eliminar el NPC "{displayData.name}"? Esta acción no se puede deshacer.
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
