import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { db } from '../database';
import { Character, Item, NPC } from '../models/types';
import { useCharacters, useItemOwnership } from '../hooks/useDatabase';
import {
  ArrowLeftIcon,
  HeartIcon,
  ShieldCheckIcon,
  SparklesIcon,
  ExclamationTriangleIcon,
  CubeIcon,
  UserGroupIcon,
  PencilIcon,
  TrashIcon,
  PhotoIcon,
  CheckIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import ImageDropZone from '../components/ui/ImageDropZone';

// Imágenes disponibles para personajes
const CHARACTER_IMAGES = [
  { name: 'Kaelen', path: '/images/characters/Kaelen.png' },
  { name: 'Lyra', path: '/images/characters/Lyra.png' },
  { name: 'Zephyr', path: '/images/characters/Zephyr.png' },
  { name: 'Tinker', path: '/images/characters/Tinker.png' },
  { name: 'Vesper', path: '/images/characters/Vesper.png' },
];

/**
 * Página de detalle de Personaje Jugable
 * Con funcionalidad de edición inline
 */
export default function CharacterDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [character, setCharacter] = useState<Character | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [relatedNPCs, setRelatedNPCs] = useState<NPC[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estados de edición
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editData, setEditData] = useState<Partial<Character>>({});
  const [showImagePicker, setShowImagePicker] = useState(false);

  const { update, remove } = useCharacters();
  const { assignItem, unassignItem } = useItemOwnership();

  // Items sin dueño para el selector de asignación
  const [unownedItems, setUnownedItems] = useState<Item[]>([]);

  const loadUnownedItems = useCallback(() => {
    const allItemsResult = db.getAllItems();
    if (allItemsResult.success && allItemsResult.data) {
      setUnownedItems(allItemsResult.data.filter(i => !i.ownerId));
    }
  }, []);

  const loadRelatedData = useCallback((char: Character) => {
    // Cargar items del personaje via ownerId
    const itemsResult = db.getItemsByOwner(char.id);
    if (itemsResult.success && itemsResult.data) {
      setItems(itemsResult.data);
    } else {
      setItems([]);
    }

    // Cargar items sin dueño para el selector
    loadUnownedItems();

    // Cargar NPCs relacionados
    if (char.narrativeArc?.connections) {
      const npcsResult = db.getAllNPCs();
      if (npcsResult.success && npcsResult.data) {
        const related = npcsResult.data.filter(npc =>
          char.narrativeArc.connections.includes(npc.id)
        );
        setRelatedNPCs(related);
      }
    }
  }, [loadUnownedItems]);

  const loadCharacter = useCallback((characterId: string) => {
    const result = db.getCharacter(characterId);
    if (result.success && result.data) {
      setCharacter(result.data);
      setEditData(result.data);
      loadRelatedData(result.data);
    } else {
      setError(result.error || 'Personaje no encontrado');
    }
    setIsLoading(false);
  }, [loadRelatedData]);

  useEffect(() => {
    if (id) {
      loadCharacter(id);
    }
  }, [id, loadCharacter]);

  // Guardar cambios
  const handleSave = async () => {
    if (!id || !editData) return;
    setIsSaving(true);
    try {
      const result = await update(id, editData);
      if (result.success && result.data) {
        setCharacter(result.data);
        setEditData(result.data);
        setIsEditing(false);
      } else {
        alert('Error al guardar: ' + result.error);
      }
    } catch (err) {
      console.error('Error:', err);
      alert('Error inesperado al guardar');
    } finally {
      setIsSaving(false);
    }
  };

  // Cancelar edición
  const handleCancelEdit = () => {
    if (character) {
      setEditData(character);
    }
    setIsEditing(false);
  };

  // Eliminar personaje
  const handleDelete = async () => {
    if (!id) return;
    if (!confirm('¿Estás seguro de eliminar este personaje? Esta acción no se puede deshacer.')) {
      return;
    }
    const result = await remove(id);
    if (result.success) {
      navigate('/characters');
    } else {
      alert('Error al eliminar: ' + result.error);
    }
  };

  // Actualizar campo en editData
  const updateField = (field: string, value: unknown) => {
    setEditData(prev => {
      // Manejar campos anidados (ej: hitPoints.current, abilityScores.strength)
      if (field.includes('.')) {
        const parts = field.split('.');
        const parent = parts[0];
        const child = parts[1];
        return {
          ...prev,
          [parent]: {
            ...(prev as Record<string, Record<string, unknown>>)[parent],
            [child]: value,
          },
        };
      }
      return { ...prev, [field]: value };
    });
  };

  // Seleccionar imagen (desde galería/URL — limpiar base64)
  const selectImage = (imagePath: string) => {
    updateField('imageUrl', imagePath);
    updateField('imageBase64', '');
    setShowImagePicker(false);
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

  const getGlitchLabel = (state: string) => {
    const labels: Record<string, string> = {
      none: 'Sin Glitch',
      minor: 'Glitch Menor',
      moderate: 'Glitch Moderado',
      severe: 'Glitch Severo',
      critical: 'Glitch Crítico',
    };
    return labels[state] || 'Desconocido';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner w-12 h-12" />
      </div>
    );
  }

  if (error || !character) {
    return (
      <div className="space-y-4">
        <Link to="/characters" className="flex items-center text-eter-400 hover:text-eter-300">
          <ArrowLeftIcon className="w-5 h-5 mr-2" />
          Volver a Personajes
        </Link>
        <div className="entity-card p-8 text-center">
          <ExclamationTriangleIcon className="w-16 h-16 mx-auto text-red-500 mb-4" />
          <h2 className="text-xl text-slate-200 mb-2">Error</h2>
          <p className="text-slate-400">{error || 'Personaje no encontrado'}</p>
        </div>
      </div>
    );
  }

  // Datos a mostrar (editData si estamos editando, character si no)
  const displayData = isEditing ? editData : character;

  return (
    <div className="space-y-8">
      {/* Header con navegación */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-6">
        <div className="flex items-center gap-4">
          <Link to="/characters" className="text-slate-400 hover:text-eter-400">
            <ArrowLeftIcon className="w-6 h-6" />
          </Link>
          <div>
            {isEditing ? (
              <input
                type="text"
                className="input text-2xl font-display text-eter-400 bg-transparent border-b border-eter-500"
                value={editData.name || ''}
                onChange={(e) => updateField('name', e.target.value)}
              />
            ) : (
              <h1 className="font-display text-3xl text-eter-400 icor-text">
                {character.name}
              </h1>
            )}
            <p className="text-slate-400 mt-1">
              {isEditing ? (
                <span className="flex items-center gap-2">
                  <input
                    type="text"
                    className="input py-0 px-2 w-32"
                    value={editData.race || ''}
                    onChange={(e) => updateField('race', e.target.value)}
                    placeholder="Raza"
                  />
                  -
                  <input
                    type="text"
                    className="input py-0 px-2 w-32"
                    value={editData.class || ''}
                    onChange={(e) => updateField('class', e.target.value)}
                    placeholder="Clase"
                  />
                </span>
              ) : (
                <>
                  {character.race} - {character.class}
                  {character.subclass && ` (${character.subclass})`}
                </>
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {isEditing ? (
            <>
              <button
                onClick={handleCancelEdit}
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
                  <span className="spinner w-4 h-4" />
                ) : (
                  <CheckIcon className="w-4 h-4" />
                )}
                Guardar
              </button>
            </>
          ) : (
            <>
              <span className={`badge ${getGlitchColor(character.glitchState)} px-3 py-1`}>
                {getGlitchLabel(character.glitchState)}
              </span>
              <span className="badge badge-eter">Nivel {character.level}</span>
              <button
                onClick={() => setIsEditing(true)}
                className="btn btn-secondary flex items-center gap-2"
              >
                <PencilIcon className="w-4 h-4" />
                Editar
              </button>
              <button
                onClick={handleDelete}
                className="btn bg-red-900/50 hover:bg-red-900 text-red-300 flex items-center gap-2"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Grid principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Columna izquierda - Imagen y Estadísticas */}
        <div className="space-y-6">
          {/* Imagen del personaje */}
          <div className="entity-card">
            <div className="entity-card-body p-0">
              <ImageDropZone
                imageSrc={displayData?.imageBase64 || displayData?.imageUrl || character.imageBase64 || character.imageUrl || ''}
                alt={character.name}
                isEditing={isEditing}
                onImageDrop={(base64) => {
                  updateField('imageBase64', base64);
                  updateField('imageUrl', '');
                }}
                onOpenPicker={() => setShowImagePicker(true)}
                maxHeight="max-h-[450px]"
              />
            </div>
          </div>

          {/* Image Picker Modal */}
          {showImagePicker && (
            <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
              <div className="bg-slate-900 rounded-xl p-6 max-w-2xl w-full mx-4 border border-slate-700">
                <h3 className="font-display text-xl text-eter-400 mb-4">
                  Seleccionar Imagen de Personaje
                </h3>
                <div className="grid grid-cols-3 md:grid-cols-5 gap-4 mb-6">
                  {CHARACTER_IMAGES.map((img) => (
                    <button
                      key={img.name}
                      onClick={() => selectImage(img.path)}
                      className={`aspect-square rounded-lg overflow-hidden border-2 transition-all
                                 ${editData.imageUrl === img.path
                                   ? 'border-eter-500 ring-2 ring-eter-500/50'
                                   : 'border-transparent hover:border-slate-500'}`}
                    >
                      <img
                        src={img.path}
                        alt={img.name}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
                <div className="mb-4">
                  <label className="block text-sm text-slate-400 mb-2">
                    O ingresa una URL de imagen personalizada:
                  </label>
                  <input
                    type="text"
                    className="input w-full"
                    placeholder="https://..."
                    value={editData.imageUrl || ''}
                    onChange={(e) => {
                      updateField('imageUrl', e.target.value);
                      if (e.target.value) updateField('imageBase64', '');
                    }}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setShowImagePicker(false)}
                    className="btn btn-secondary"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Stats básicos */}
          <div className="entity-card">
            <div className="entity-card-header">
              <h2 className="font-display text-lg text-slate-200 flex items-center gap-2">
                <ShieldCheckIcon className="w-5 h-5 text-eter-400" />
                Estadísticas
              </h2>
            </div>
            <div className="entity-card-body">
              {/* HP y AC */}
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2">
                  <HeartIcon className="w-5 h-5 text-red-500" />
                  <span className="text-slate-400">HP:</span>
                  {isEditing ? (
                    <span className="flex items-center gap-1">
                      <input
                        type="number"
                        className="input w-14 py-0 px-1 text-center text-red-400"
                        value={editData.hitPoints?.current ?? character.hitPoints.current}
                        onChange={(e) => updateField('hitPoints.current', parseInt(e.target.value) || 0)}
                        min={0}
                      />
                      /
                      <input
                        type="number"
                        className="input w-14 py-0 px-1 text-center"
                        value={editData.hitPoints?.maximum ?? character.hitPoints.maximum}
                        onChange={(e) => updateField('hitPoints.maximum', parseInt(e.target.value) || 1)}
                        min={1}
                      />
                    </span>
                  ) : (
                    <span className="text-slate-200 font-bold">
                      {character.hitPoints.current}/{character.hitPoints.maximum}
                      {character.hitPoints.temporary > 0 && (
                        <span className="text-cyan-400"> (+{character.hitPoints.temporary})</span>
                      )}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheckIcon className="w-5 h-5 text-blue-500" />
                  <span className="text-slate-400">CA:</span>
                  {isEditing ? (
                    <input
                      type="number"
                      className="input w-14 py-0 px-1 text-center"
                      value={editData.armorClass ?? character.armorClass}
                      onChange={(e) => updateField('armorClass', parseInt(e.target.value) || 10)}
                      min={1}
                      max={30}
                    />
                  ) : (
                    <span className="text-slate-200 font-bold">{character.armorClass}</span>
                  )}
                </div>
              </div>

              {/* Ability Scores */}
              <div className="grid grid-cols-3 gap-2">
                {Object.entries(character.abilityScores).map(([ability, score]) => {
                  const currentScore = isEditing
                    ? (editData.abilityScores as Record<string, number>)?.[ability] ?? score
                    : score;
                  const modifier = Math.floor((currentScore - 10) / 2);
                  const modStr = modifier >= 0 ? `+${modifier}` : `${modifier}`;
                  const abilityNames: Record<string, string> = {
                    strength: 'FUE',
                    dexterity: 'DES',
                    constitution: 'CON',
                    intelligence: 'INT',
                    wisdom: 'SAB',
                    charisma: 'CAR',
                  };
                  return (
                    <div
                      key={ability}
                      className="bg-slate-800/50 rounded p-2 text-center"
                    >
                      <div className="text-xs text-slate-500">{abilityNames[ability]}</div>
                      {isEditing ? (
                        <input
                          type="number"
                          className="input w-14 py-0 px-1 text-center text-lg font-bold"
                          value={currentScore}
                          onChange={(e) => updateField(`abilityScores.${ability}`, parseInt(e.target.value) || 10)}
                          min={1}
                          max={30}
                        />
                      ) : (
                        <div className="text-lg font-bold text-slate-200">{score}</div>
                      )}
                      <div className={`text-sm ${modifier >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {modStr}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 pt-4 border-t border-slate-700">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Nivel</span>
                  {isEditing ? (
                    <input
                      type="number"
                      className="input w-14 py-0 px-1 text-center"
                      value={editData.level ?? character.level}
                      onChange={(e) => updateField('level', parseInt(e.target.value) || 1)}
                      min={1}
                      max={20}
                    />
                  ) : (
                    <span className="text-slate-200">{character.level}</span>
                  )}
                </div>
                <div className="flex justify-between text-sm mt-2">
                  <span className="text-slate-400">Bonus de Competencia</span>
                  <span className="text-slate-200">+{character.proficiencyBonus}</span>
                </div>
                <div className="flex justify-between text-sm mt-2">
                  <span className="text-slate-400">Experiencia</span>
                  {isEditing ? (
                    <input
                      type="number"
                      className="input w-20 py-0 px-1 text-center"
                      value={editData.experience ?? character.experience}
                      onChange={(e) => updateField('experience', parseInt(e.target.value) || 0)}
                      min={0}
                    />
                  ) : (
                    <span className="text-slate-200">{character.experience} XP</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Información de campaña */}
          <div className="entity-card">
            <div className="entity-card-header">
              <h2 className="font-display text-lg text-slate-200">Campaña</h2>
            </div>
            <div className="entity-card-body space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Acto Actual</span>
                {isEditing ? (
                  <select
                    className="input py-1 px-2 w-auto"
                    value={editData.currentAct ?? character.currentAct}
                    onChange={(e) => updateField('currentAct', e.target.value)}
                  >
                    <option value="act_1">Acto 1</option>
                    <option value="act_2">Acto 2</option>
                    <option value="act_3">Acto 3</option>
                  </select>
                ) : (
                  <span className="text-slate-200">
                    {character.currentAct.replace('act_', 'Acto ')}
                  </span>
                )}
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Estado de Glitch</span>
                {isEditing ? (
                  <select
                    className="input py-1 px-2 w-auto"
                    value={editData.glitchState ?? character.glitchState}
                    onChange={(e) => updateField('glitchState', e.target.value)}
                  >
                    <option value="none">Ninguno</option>
                    <option value="minor">Menor</option>
                    <option value="moderate">Moderado</option>
                    <option value="severe">Severo</option>
                    <option value="critical">Crítico</option>
                  </select>
                ) : (
                  <span className={`badge ${getGlitchColor(character.glitchState)} px-2 py-0.5`}>
                    {getGlitchLabel(character.glitchState)}
                  </span>
                )}
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Camino de Evolución</span>
                {isEditing ? (
                  <input
                    type="text"
                    className="input py-1 px-2 w-40"
                    value={editData.evolutionPath ?? character.evolutionPath ?? ''}
                    onChange={(e) => updateField('evolutionPath', e.target.value)}
                    placeholder="Ej: Protector"
                  />
                ) : (
                  <span className="text-slate-200">{character.evolutionPath || '-'}</span>
                )}
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Filosofía</span>
                {isEditing ? (
                  <input
                    type="text"
                    className="input py-1 px-2 w-40"
                    value={editData.philosophyChoice ?? character.philosophyChoice ?? ''}
                    onChange={(e) => updateField('philosophyChoice', e.target.value)}
                    placeholder="Ej: Pacificador"
                  />
                ) : (
                  <span className="text-slate-200">{character.philosophyChoice || '-'}</span>
                )}
              </div>
            </div>
          </div>

          {/* Corrupción */}
          {character.corruptionTypes && character.corruptionTypes.length > 0 && (
            <div className="entity-card border-red-900/50">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-red-400 flex items-center gap-2">
                  <ExclamationTriangleIcon className="w-5 h-5" />
                  Corrupción
                </h2>
              </div>
              <div className="entity-card-body">
                <div className="flex flex-wrap gap-2">
                  {character.corruptionTypes.map(type => (
                    <span
                      key={type}
                      className="px-2 py-1 bg-red-900/30 text-red-400 rounded text-sm capitalize"
                    >
                      {type}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Columna central - Descripción y Notas */}
        <div className="lg:col-span-2 space-y-6">
          {/* Descripción */}
          <div className="entity-card">
            <div className="entity-card-header">
              <h2 className="font-display text-lg text-slate-200">Descripción</h2>
            </div>
            <div className="entity-card-body">
              {isEditing ? (
                <textarea
                  className="input w-full"
                  rows={4}
                  value={editData.description ?? character.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="Descripción del personaje..."
                />
              ) : (
                <p className="text-slate-300 leading-relaxed">{character.description}</p>
              )}

              <div className="mt-4 pt-4 border-t border-slate-700">
                <span className="text-slate-400 text-sm">Trasfondo: </span>
                {isEditing ? (
                  <input
                    type="text"
                    className="input w-full mt-1"
                    value={editData.background ?? character.background ?? ''}
                    onChange={(e) => updateField('background', e.target.value)}
                    placeholder="Ej: Soldado, Criminal"
                  />
                ) : (
                  <span className="text-slate-200">{character.background || 'No especificado'}</span>
                )}
              </div>

              <div className="mt-2">
                <span className="text-slate-400 text-sm">Alineamiento: </span>
                {isEditing ? (
                  <select
                    className="input w-full mt-1"
                    value={editData.alignment ?? character.alignment ?? 'N'}
                    onChange={(e) => updateField('alignment', e.target.value)}
                  >
                    <option value="LG">Legal Bueno</option>
                    <option value="NG">Neutral Bueno</option>
                    <option value="CG">Caótico Bueno</option>
                    <option value="LN">Legal Neutral</option>
                    <option value="N">Neutral</option>
                    <option value="CN">Caótico Neutral</option>
                    <option value="LE">Legal Maligno</option>
                    <option value="NE">Neutral Maligno</option>
                    <option value="CE">Caótico Maligno</option>
                  </select>
                ) : (
                  <span className="text-slate-200">{character.alignment || 'Neutral'}</span>
                )}
              </div>

              <div className="mt-2">
                <span className="text-slate-400 text-sm">Jugador: </span>
                {isEditing ? (
                  <input
                    type="text"
                    className="input w-full mt-1"
                    value={editData.playerName ?? character.playerName}
                    onChange={(e) => updateField('playerName', e.target.value)}
                    placeholder="Nombre del jugador"
                  />
                ) : (
                  <span className="text-slate-200">{character.playerName}</span>
                )}
              </div>
            </div>
          </div>

          {/* Notas (Markdown) */}
          <div className="entity-card">
            <div className="entity-card-header">
              <h2 className="font-display text-lg text-slate-200">Notas del DM</h2>
            </div>
            <div className="entity-card-body">
              {isEditing ? (
                <textarea
                  className="input w-full font-mono text-sm"
                  rows={8}
                  value={editData.notes ?? character.notes ?? ''}
                  onChange={(e) => updateField('notes', e.target.value)}
                  placeholder="Notas privadas, secretos, planes..."
                />
              ) : character.notes ? (
                <pre className="whitespace-pre-wrap text-slate-300 font-sans text-sm">
                  {character.notes}
                </pre>
              ) : (
                <p className="text-slate-500 italic">Sin notas</p>
              )}
            </div>
          </div>

          {/* Rasgos específicos del lore */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Transformación (Kaelen) */}
            {character.transformationState && (
              <div className="entity-card border-hextech-gold/30">
                <div className="entity-card-header">
                  <h2 className="font-display text-lg text-hextech-gold">
                    Estado de Transformación
                  </h2>
                </div>
                <div className="entity-card-body space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Transformado</span>
                    <span className={character.transformationState.isTransformed ? 'text-red-400' : 'text-green-400'}>
                      {character.transformationState.isTransformed ? 'Sí' : 'No (Curado)'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Nivel de Icor</span>
                    <span className="text-icor-cyan">{character.transformationState.icorLevel}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Collar de Supresión</span>
                    <span className={character.transformationState.hasSuppressionCollar ? 'text-red-400' : 'text-green-400'}>
                      {character.transformationState.hasSuppressionCollar ? 'Activo' : 'Roto'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Infección de esporas (Lyra) */}
            {character.sporeInfection && (
              <div className="entity-card border-mycelia-lime/30">
                <div className="entity-card-header">
                  <h2 className="font-display text-lg text-mycelia-lime">
                    Simbiosis Micótica
                  </h2>
                </div>
                <div className="entity-card-body space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Tipo de Espora</span>
                    <span className="text-mycelia-lime capitalize">
                      {character.sporeInfection.sporeType}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Conexión con Colonia</span>
                    <span className={character.sporeInfection.connectionToColony ? 'text-green-400' : 'text-slate-500'}>
                      {character.sporeInfection.connectionToColony ? 'Activa' : 'Inactiva'}
                    </span>
                  </div>
                  {character.sporeInfection.immunities.length > 0 && (
                    <div className="mt-2">
                      <span className="text-slate-400 block mb-1">Inmunidades:</span>
                      <div className="flex flex-wrap gap-1">
                        {character.sporeInfection.immunities.map(imm => (
                          <span key={imm} className="px-2 py-0.5 bg-green-900/30 text-green-400 rounded text-xs">
                            {imm}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tecnología fusionada (Zephyr) */}
            {character.fusedTechnology && (
              <div className="entity-card border-glitch-magenta/30">
                <div className="entity-card-header">
                  <h2 className="font-display text-lg text-glitch-magenta">
                    Tecnología Fusionada
                  </h2>
                </div>
                <div className="entity-card-body space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Dispositivo</span>
                    <span className="text-glitch-magenta">{character.fusedTechnology.deviceName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Nivel de Fusión</span>
                    <span className="text-slate-200">{character.fusedTechnology.fusionLevel}/10</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Inestable</span>
                    <span className={character.fusedTechnology.isUnstable ? 'text-red-400' : 'text-green-400'}>
                      {character.fusedTechnology.isUnstable ? 'Sí' : 'No'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Rango Fallo Crítico</span>
                    <span className="text-red-400">
                      {character.fusedTechnology.critFailRange.join('-')}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Habilidad de hackeo (Tinker) */}
            {character.hackingAbility && (
              <div className="entity-card border-eter-500/30">
                <div className="entity-card-header">
                  <h2 className="font-display text-lg text-eter-400">
                    Habilidades de Hackeo
                  </h2>
                </div>
                <div className="entity-card-body space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Hackear Red Ley</span>
                    <span className={character.hackingAbility.canHackLeyNetwork ? 'text-green-400' : 'text-slate-500'}>
                      {character.hackingAbility.canHackLeyNetwork ? 'Sí' : 'No'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Nivel de Acceso</span>
                    <span className="text-eter-400">{character.hackingAbility.accessLevel}/10</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Llave Aether-Dyne</span>
                    <span className={character.hackingAbility.hasAetherDyneKey ? 'text-hextech-gold' : 'text-slate-500'}>
                      {character.hackingAbility.hasAetherDyneKey ? 'Obtenida' : 'No'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Red de contactos (Vesper) */}
            {character.contactNetwork && (
              <div className="entity-card border-raiz-500/30">
                <div className="entity-card-header">
                  <h2 className="font-display text-lg text-raiz-400">
                    Red de Contactos
                  </h2>
                </div>
                <div className="entity-card-body space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Identidad Revelada</span>
                    <span className={character.contactNetwork.trueIdentityRevealed ? 'text-red-400' : 'text-green-400'}>
                      {character.contactNetwork.trueIdentityRevealed ? 'Sí' : 'No'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Derecho al Trono</span>
                    <span className={character.contactNetwork.hasRoyalClaim ? 'text-hextech-gold' : 'text-slate-500'}>
                      {character.contactNetwork.hasRoyalClaim ? 'Sí (Secreto)' : 'No'}
                    </span>
                  </div>
                  {character.contactNetwork.infiltratedFactions.length > 0 && (
                    <div className="mt-2">
                      <span className="text-slate-400 block mb-1">Facciones Infiltradas:</span>
                      <div className="flex flex-wrap gap-1">
                        {character.contactNetwork.infiltratedFactions.map(faction => (
                          <span key={faction} className="px-2 py-0.5 bg-raiz-900/30 text-raiz-400 rounded text-xs capitalize">
                            {faction.replace('_', ' ')}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Items / Equipamiento */}
          <div className="entity-card">
            <div className="entity-card-header">
              <h2 className="font-display text-lg text-slate-200 flex items-center gap-2">
                <CubeIcon className="w-5 h-5 text-hextech-gold" />
                Equipamiento
                {items.length > 0 && (
                  <span className="badge bg-slate-700 text-slate-300 text-xs ml-1">
                    {items.length}
                  </span>
                )}
              </h2>
            </div>
            <div className="entity-card-body">
              {items.length > 0 ? (
                <div className="space-y-2">
                  {items.map(itm => (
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
                              if (character) loadRelatedData(character);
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
                        if (character) loadRelatedData(character);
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

          {/* NPCs Relacionados */}
          {relatedNPCs.length > 0 && (
            <div className="entity-card">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-slate-200 flex items-center gap-2">
                  <UserGroupIcon className="w-5 h-5 text-raiz-400" />
                  NPCs Relacionados
                </h2>
              </div>
              <div className="entity-card-body">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {relatedNPCs.map(npc => (
                    <Link
                      key={npc.id}
                      to={`/npcs/${npc.id}`}
                      className="p-3 bg-slate-800/50 rounded-lg hover:bg-slate-800 transition-colors"
                    >
                      <h3 className="text-slate-200 font-medium">{npc.name}</h3>
                      {npc.title && (
                        <p className="text-slate-500 text-sm">{npc.title}</p>
                      )}
                      <span className={`badge text-xs mt-2 ${
                        npc.npcType === 'ally' ? 'badge-mycelia' :
                        npc.npcType === 'enemy' ? 'bg-red-900 text-red-200' :
                        'badge-eter'
                      }`}>
                        {npc.npcType === 'ally' ? 'Aliado' :
                         npc.npcType === 'enemy' ? 'Enemigo' :
                         npc.npcType === 'quest_giver' ? 'Quest Giver' :
                         'Neutral'}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Arco Narrativo */}
          {character.narrativeArc && (
            <div className="entity-card">
              <div className="entity-card-header">
                <h2 className="font-display text-lg text-slate-200 flex items-center gap-2">
                  <SparklesIcon className="w-5 h-5 text-eter-400" />
                  Arco Narrativo
                </h2>
              </div>
              <div className="entity-card-body">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <h3 className="text-slate-400 text-sm mb-2">Objetivos Acto I</h3>
                    <ul className="space-y-1">
                      {character.narrativeArc.act1Goals.map((goal, i) => (
                        <li key={i} className="text-slate-300 text-sm flex items-start gap-2">
                          <span className="text-eter-400">•</span>
                          {goal}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-slate-400 text-sm mb-2">Objetivos Acto II</h3>
                    <ul className="space-y-1">
                      {character.narrativeArc.act2Goals.map((goal, i) => (
                        <li key={i} className="text-slate-300 text-sm flex items-start gap-2">
                          <span className="text-raiz-400">•</span>
                          {goal}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-slate-400 text-sm mb-2">Objetivos Acto III</h3>
                    <ul className="space-y-1">
                      {character.narrativeArc.act3Goals.map((goal, i) => (
                        <li key={i} className="text-slate-300 text-sm flex items-start gap-2">
                          <span className="text-hextech-gold">•</span>
                          {goal}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {character.narrativeArc.secrets.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-slate-700">
                    <h3 className="text-slate-400 text-sm mb-2">Secretos</h3>
                    <div className="space-y-1">
                      {character.narrativeArc.secrets.map((secret, i) => (
                        <p key={i} className="text-slate-300 text-sm bg-slate-800/50 p-2 rounded">
                          {secret}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
