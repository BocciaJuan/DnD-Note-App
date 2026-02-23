import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { db } from '../database';
import { useItems, useItemOwnership } from '../hooks/useDatabase';
import { Item, Character, NPC, GlitchState } from '../models/types';
import {
  ArrowLeftIcon,
  ExclamationTriangleIcon,
  CubeIcon,
  SparklesIcon,
  BeakerIcon,
  PencilIcon,
  TrashIcon,
  CheckIcon,
  XMarkIcon,
  PhotoIcon,
  UserIcon,
} from '@heroicons/react/24/outline';
import ImageDropZone from '../components/ui/ImageDropZone';

// Imágenes predefinidas para items
const ITEM_IMAGES = [
  { name: 'Espada', path: '/images/items/sword.png' },
  { name: 'Escudo', path: '/images/items/shield.png' },
  { name: 'Poción', path: '/images/items/potion.png' },
  { name: 'Anillo', path: '/images/items/ring.png' },
  { name: 'Pergamino', path: '/images/items/scroll.png' },
  { name: 'Cristal', path: '/images/items/crystal.png' },
];

/**
 * Página de detalle de Item con funcionalidad de edición
 */
export default function ItemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [item, setItem] = useState<Item | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estados de edición
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editData, setEditData] = useState<Item | null>(null);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const { update, remove } = useItems();
  const { resolveOwner, assignItem, unassignItem } = useItemOwnership();

  // Listas de personajes y NPCs para el selector de propietario
  const [allCharacters, setAllCharacters] = useState<Character[]>([]);
  const [allNPCs, setAllNPCs] = useState<NPC[]>([]);

  useEffect(() => {
    if (id) {
      loadItem(id);
    }
    // Cargar personajes y NPCs para el selector
    const charsResult = db.getAllCharacters();
    if (charsResult.success && charsResult.data) setAllCharacters(charsResult.data);
    const npcsResult = db.getAllNPCs();
    if (npcsResult.success && npcsResult.data) setAllNPCs(npcsResult.data);
  }, [id]);

  const loadItem = (itemId: string) => {
    const result = db.getItem(itemId);
    if (result.success && result.data) {
      setItem(result.data);
      setEditData(result.data);
    } else {
      setError(result.error || 'Item no encontrado');
    }
    setIsLoading(false);
  };

  // Función para actualizar campos
  const updateField = <K extends keyof Item>(field: K, value: Item[K]) => {
    if (editData) {
      setEditData({ ...editData, [field]: value });
    }
  };

  // Guardar cambios
  const handleSave = async () => {
    if (!editData || !id) return;

    setIsSaving(true);
    try {
      // Si cambió el propietario, actualizar por separado via assignItemOwner
      if (editData.ownerId !== item?.ownerId) {
        if (editData.ownerId) {
          await assignItem(id, editData.ownerId);
        } else {
          await unassignItem(id);
        }
      }

      const result = await update(id, editData);
      if (result.success) {
        // Recargar item desde DB para tener datos frescos
        loadItem(id);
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
    setEditData(item);
    setIsEditing(false);
  };

  // Eliminar item
  const handleDelete = async () => {
    if (!id) return;

    try {
      const result = await remove(id);
      if (result.success) {
        navigate('/items');
      } else {
        alert('Error al eliminar: ' + result.error);
      }
    } catch (err) {
      console.error('Error deleting:', err);
      alert('Error inesperado al eliminar');
    }
  };

  const itemTypeLabels: Record<string, string> = {
    weapon: 'Arma',
    armor: 'Armadura',
    consumable: 'Consumible',
    hextech_device: 'Dispositivo Hextech',
    quest_item: 'Objeto de Quest',
    material: 'Material',
    misc: 'Misceláneo',
  };

  const itemTypeColors: Record<string, string> = {
    weapon: 'bg-red-900/50 text-red-300',
    armor: 'bg-blue-900/50 text-blue-300',
    consumable: 'bg-green-900/50 text-green-300',
    hextech_device: 'bg-amber-900/50 text-amber-300',
    quest_item: 'bg-purple-900/50 text-purple-300',
    material: 'bg-slate-700 text-slate-300',
    misc: 'bg-slate-700 text-slate-300',
  };

  const rarityLabels: Record<string, string> = {
    common: 'Común',
    uncommon: 'Poco Común',
    rare: 'Raro',
    very_rare: 'Muy Raro',
    legendary: 'Legendario',
    artifact: 'Artefacto',
  };

  const rarityColors: Record<string, string> = {
    common: 'text-slate-400',
    uncommon: 'text-green-400',
    rare: 'text-blue-400',
    very_rare: 'text-purple-400',
    legendary: 'text-hextech-gold',
    artifact: 'text-red-400',
  };

  const glitchStateLabels: Record<string, string> = {
    none: 'Ninguno',
    minor: 'Menor',
    moderate: 'Moderado',
    severe: 'Severo',
    critical: 'Crítico',
  };

  // Datos a mostrar
  const displayData = isEditing ? editData : item;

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
        <Link to="/items" className="flex items-center text-eter-400 hover:text-eter-300">
          <ArrowLeftIcon className="w-5 h-5 mr-2" />
          Volver a Items
        </Link>
        <div className="entity-card p-8 text-center">
          <ExclamationTriangleIcon className="w-16 h-16 mx-auto text-red-500 mb-4" />
          <h2 className="text-xl text-slate-200 mb-2">Error</h2>
          <p className="text-slate-400">{error || 'Item no encontrado'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header con botones de edición */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-6">
        <div className="flex items-center gap-4">
          <Link to="/items" className="text-slate-400 hover:text-eter-400">
            <ArrowLeftIcon className="w-6 h-6" />
          </Link>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <CubeIcon className="w-5 h-5 text-hextech-gold" />
              {isEditing ? (
                <select
                  value={editData?.itemType || 'misc'}
                  onChange={(e) => updateField('itemType', e.target.value as Item['itemType'])}
                  className="input text-sm"
                >
                  {Object.entries(itemTypeLabels).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              ) : (
                <span className={`badge text-xs ${itemTypeColors[displayData.itemType]}`}>
                  {itemTypeLabels[displayData.itemType]}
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
              <h1 className={`font-display text-3xl ${rarityColors[displayData.rarity]}`}>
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

      {/* Badges de rareza */}
      <div className="flex items-center gap-3 flex-wrap">
        {isEditing ? (
          <select
            value={editData?.rarity || 'common'}
            onChange={(e) => updateField('rarity', e.target.value as Item['rarity'])}
            className="input text-sm"
          >
            {Object.entries(rarityLabels).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        ) : (
          <span className={`badge bg-slate-800 ${rarityColors[displayData.rarity]}`}>
            <SparklesIcon className="w-4 h-4 mr-1" />
            {rarityLabels[displayData.rarity]}
          </span>
        )}

        {!isEditing && displayData.requiresAttunement && (
          <span className="badge bg-purple-900/50 text-purple-300">
            Requiere Sintonización
          </span>
        )}

        {!isEditing && displayData.isHextech && (
          <span className="badge bg-amber-900/50 text-amber-300">
            <BeakerIcon className="w-4 h-4 mr-1" />
            Hextech
          </span>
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
                imageSrc={displayData.imageBase64 || displayData.imageUrl || ''}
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

          {/* Propiedades básicas */}
          <div className="entity-card">
            <div className="entity-card-header">
              <h2 className="font-display text-lg text-slate-200">Propiedades</h2>
            </div>
            <div className="entity-card-body space-y-3">
              {/* Daño (para armas) */}
              {(displayData.itemType === 'weapon' || isEditing) && (
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Daño</span>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editData?.damage || ''}
                      onChange={(e) => updateField('damage', e.target.value)}
                      className="input w-28 text-sm text-center"
                      placeholder="1d8+2"
                    />
                  ) : (
                    <span className="text-red-400 font-mono">{displayData.damage || '-'}</span>
                  )}
                </div>
              )}

              {/* Bonus de CA (para armaduras) */}
              {(displayData.itemType === 'armor' || isEditing) && (
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Bonus CA</span>
                  {isEditing ? (
                    <input
                      type="number"
                      value={editData?.armorClassBonus || 0}
                      onChange={(e) => updateField('armorClassBonus', parseInt(e.target.value) || 0)}
                      className="input w-20 text-sm text-center"
                    />
                  ) : (
                    <span className="text-blue-400 font-bold">
                      {displayData.armorClassBonus ? `+${displayData.armorClassBonus}` : '-'}
                    </span>
                  )}
                </div>
              )}

              <div className="flex justify-between items-center">
                <span className="text-slate-400">Sintonización</span>
                {isEditing ? (
                  <input
                    type="checkbox"
                    checked={editData?.requiresAttunement || false}
                    onChange={(e) => updateField('requiresAttunement', e.target.checked)}
                    className="w-5 h-5"
                  />
                ) : (
                  <span className={displayData.requiresAttunement ? 'text-purple-400' : 'text-slate-500'}>
                    {displayData.requiresAttunement ? 'Sí' : 'No'}
                  </span>
                )}
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Hextech</span>
                {isEditing ? (
                  <input
                    type="checkbox"
                    checked={editData?.isHextech || false}
                    onChange={(e) => updateField('isHextech', e.target.checked)}
                    className="w-5 h-5"
                  />
                ) : (
                  <span className={displayData.isHextech ? 'text-amber-400' : 'text-slate-500'}>
                    {displayData.isHextech ? 'Sí' : 'No'}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Contenido de Icor y Riesgo de Glitch */}
          {(displayData.isHextech || isEditing) && (
            <div className="entity-card border-hextech-gold/30">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-hextech-gold">Propiedades Hextech</h2>
              </div>
              <div className="entity-card-body space-y-3 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Contenido de Icor</span>
                  {isEditing ? (
                    <input
                      type="number"
                      value={editData?.icorContent || 0}
                      onChange={(e) => updateField('icorContent', parseInt(e.target.value) || 0)}
                      className="input w-20 text-sm text-center"
                      min="0"
                      max="100"
                    />
                  ) : (
                    <span className="text-hextech-gold font-bold">
                      {displayData.icorContent ?? 0}%
                    </span>
                  )}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Riesgo de Glitch</span>
                  {isEditing ? (
                    <select
                      value={editData?.glitchRisk || 'none'}
                      onChange={(e) => updateField('glitchRisk', e.target.value as GlitchState)}
                      className="input text-sm"
                    >
                      {Object.entries(glitchStateLabels).map(([key, label]) => (
                        <option key={key} value={key}>{label}</option>
                      ))}
                    </select>
                  ) : (
                    <span className="text-cyan-400">
                      {glitchStateLabels[displayData.glitchRisk || 'none']}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Propiedades especiales */}
          {(displayData.properties.length > 0 || isEditing) && (
            <div className="entity-card">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-slate-200">Propiedades Especiales</h2>
              </div>
              <div className="entity-card-body">
                {isEditing ? (
                  <textarea
                    value={editData?.properties?.join('\n') || ''}
                    onChange={(e) => updateField('properties', e.target.value.split('\n').filter((s: string) => s.trim()))}
                    className="input w-full h-24"
                    placeholder="Una propiedad por línea..."
                  />
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {displayData.properties.map((prop: string, i: number) => (
                      <span key={i} className="px-2 py-1 bg-slate-800 text-slate-300 rounded text-xs">
                        {prop}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Propietario */}
          <div className="entity-card">
            <div className="entity-card-header">
              <h2 className="font-display text-lg text-slate-200 flex items-center gap-2">
                <UserIcon className="w-5 h-5 text-eter-400" />
                Propietario
              </h2>
            </div>
            <div className="entity-card-body">
              {isEditing ? (
                <select
                  value={editData?.ownerId || ''}
                  onChange={(e) => updateField('ownerId', e.target.value || undefined)}
                  className="input w-full text-sm"
                >
                  <option value="">Sin propietario</option>
                  <optgroup label="Personajes">
                    {allCharacters.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </optgroup>
                  <optgroup label="NPCs">
                    {allNPCs.map((n) => (
                      <option key={n.id} value={n.id}>{n.name}</option>
                    ))}
                  </optgroup>
                </select>
              ) : (() => {
                const ownerInfo = resolveOwner(displayData.ownerId);
                if (ownerInfo) {
                  const ownerPath = ownerInfo.type === 'character'
                    ? `/characters/${ownerInfo.id}`
                    : `/npcs/${ownerInfo.id}`;
                  return (
                    <div className="flex items-center gap-2">
                      <Link
                        to={ownerPath}
                        className="text-eter-400 hover:text-eter-300 font-medium transition-colors"
                      >
                        {ownerInfo.name}
                      </Link>
                      <span className={`badge text-xs ${
                        ownerInfo.type === 'character'
                          ? 'bg-purple-900/50 text-purple-300'
                          : 'bg-emerald-900/50 text-emerald-300'
                      }`}>
                        {ownerInfo.type === 'character' ? 'PC' : 'NPC'}
                      </span>
                    </div>
                  );
                }
                return (
                  <p className="text-slate-500 italic text-sm">Sin propietario</p>
                );
              })()}
            </div>
          </div>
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
                  placeholder="Descripción del item..."
                />
              ) : (
                <p className="text-slate-300 leading-relaxed">{displayData.description}</p>
              )}
            </div>
          </div>

          {/* Origen */}
          <div className="entity-card">
            <div className="entity-card-header">
              <h2 className="font-display text-lg text-slate-200">Origen</h2>
            </div>
            <div className="entity-card-body">
              {isEditing ? (
                <textarea
                  value={editData?.origin || ''}
                  onChange={(e) => updateField('origin', e.target.value)}
                  className="input w-full h-24"
                  placeholder="Origen del item..."
                />
              ) : displayData.origin ? (
                <p className="text-slate-300 leading-relaxed">{displayData.origin}</p>
              ) : (
                <p className="text-slate-500 italic">Sin información de origen</p>
              )}
            </div>
          </div>

          {/* Historia / Lore */}
          <div className="entity-card">
            <div className="entity-card-header">
              <h2 className="font-display text-lg text-slate-200 flex items-center gap-2">
                <SparklesIcon className="w-5 h-5 text-purple-400" />
                Historia / Lore
              </h2>
            </div>
            <div className="entity-card-body">
              {isEditing ? (
                <textarea
                  value={editData?.history || ''}
                  onChange={(e) => updateField('history', e.target.value)}
                  className="input w-full h-32"
                  placeholder="Historia del item..."
                />
              ) : displayData.history ? (
                <p className="text-slate-300 leading-relaxed italic">{displayData.history}</p>
              ) : (
                <p className="text-slate-500 italic">Sin historia registrada</p>
              )}
            </div>
          </div>

          {/* Evolución de personaje específico */}
          {!isEditing && displayData.characterSpecific && (
            <div className="entity-card border-purple-900/30">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-purple-400">Evolución del Item</h2>
              </div>
              <div className="entity-card-body space-y-3">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-slate-400">Etapa actual</span>
                  <span className="text-purple-400 font-bold">
                    {displayData.characterSpecific.currentStage} / {displayData.characterSpecific.evolutionStages.length}
                  </span>
                </div>
                {displayData.characterSpecific.evolutionStages.map((stage) => (
                  <div
                    key={stage.stage}
                    className={`p-3 rounded-lg ${
                      stage.stage <= displayData.characterSpecific!.currentStage
                        ? 'bg-purple-900/30 border border-purple-700/50'
                        : 'bg-slate-800/50 border border-slate-700/30'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-sm font-bold ${
                        stage.stage <= displayData.characterSpecific!.currentStage ? 'text-purple-400' : 'text-slate-500'
                      }`}>
                        Etapa {stage.stage}: {stage.name}
                      </span>
                    </div>
                    {stage.bonuses.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {stage.bonuses.map((bonus: string, i: number) => (
                          <span key={i} className="text-xs text-purple-300 bg-purple-900/50 px-2 py-0.5 rounded">
                            {bonus}
                          </span>
                        ))}
                      </div>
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

      {/* Modal de selección de imagen */}
      {showImagePicker && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-slate-900 rounded-xl p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-display text-xl text-hextech-gold">Seleccionar Imagen</h3>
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
              {ITEM_IMAGES.map((img) => (
                <button
                  key={img.path}
                  onClick={() => {
                    updateField('imageUrl', img.path);
                    updateField('imageBase64', '');
                    setShowImagePicker(false);
                  }}
                  className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                    editData?.imageUrl === img.path
                      ? 'border-hextech-gold'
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
              ¿Estás seguro de que deseas eliminar el item "{displayData.name}"? Esta acción no se puede deshacer.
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
