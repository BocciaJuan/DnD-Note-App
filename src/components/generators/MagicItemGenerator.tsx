import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ItemRarity, ItemType, Item } from '../../models/types';
import {
  MagicProperty,
  generateRandomMagicItem,
  getCompatibleProperties,
  MAGIC_PROPERTY_PREFIXES,
} from '../../models/lootTypes';
import { useItems } from '../../hooks/useDatabase';

const ITEM_TYPE_OPTIONS: { value: ItemType; label: string; icon: string }[] = [
  { value: 'weapon', label: 'Arma', icon: '⚔️' },
  { value: 'armor', label: 'Armadura', icon: '🛡️' },
  { value: 'ring', label: 'Anillo', icon: '💍' },
  { value: 'wand', label: 'Varita', icon: '🪄' },
  { value: 'wondrous', label: 'Objeto Maravilloso', icon: '✨' },
  { value: 'potion', label: 'Poción', icon: '🧪' },
  { value: 'scroll', label: 'Pergamino', icon: '📜' },
  { value: 'hextech', label: 'Hextech', icon: '⚙️' },
];

const RARITY_OPTIONS: { value: ItemRarity; label: string; color: string; borderClass: string }[] = [
  { value: 'common', label: 'Común', color: '#94a3b8', borderClass: 'border-slate-500' },
  { value: 'uncommon', label: 'Poco Común', color: '#22c55e', borderClass: 'border-green-500' },
  { value: 'rare', label: 'Raro', color: '#3b82f6', borderClass: 'border-blue-500' },
  { value: 'very_rare', label: 'Muy Raro', color: '#a855f7', borderClass: 'border-purple-500' },
  { value: 'legendary', label: 'Legendario', color: '#f59e0b', borderClass: 'border-amber-500' },
  { value: 'artifact', label: 'Artefacto', color: '#ef4444', borderClass: 'border-red-500' },
];

interface EditableItemData {
  name: string;
  description: string;
  itemType: ItemType;
  rarity: ItemRarity;
  isHextech: boolean;
  requiresAttunement: boolean;
  damage: string;
  properties: string;
  origin: string;
  notes: string;
}

export default function MagicItemGenerator() {
  const [selectedType, setSelectedType] = useState<ItemType>('weapon');
  const [selectedRarity, setSelectedRarity] = useState<ItemRarity>('uncommon');
  const [editData, setEditData] = useState<EditableItemData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<MagicProperty | null>(null);
  const [showPropertyBrowser, setShowPropertyBrowser] = useState(false);

  const { create } = useItems();

  const handleGenerate = useCallback(() => {
    const result = generateRandomMagicItem(selectedType, selectedRarity);
    setSaveSuccess(false);

    const description = result.property
      ? `${result.property.description}\n\n${result.property.mechanicalEffect}`
      : 'Un objeto mágico de poder considerable.';

    setEditData({
      name: result.name,
      description,
      itemType: result.itemType,
      rarity: result.rarity,
      isHextech: result.property?.isHextech || false,
      requiresAttunement: result.rarity !== 'common',
      damage: result.itemType === 'weapon' ? '1d8' : '',
      properties: result.property ? result.property.name : '',
      origin: result.property?.loreTag
        ? `Creado con tecnología ${result.property.loreTag} de Othloria`
        : 'Othloria',
      notes: result.property?.loreTag
        ? `[${result.property.loreTag}] ${result.property.mechanicalEffect}`
        : '',
    });

    setSelectedProperty(result.property);
    setIsEditing(false);
  }, [selectedType, selectedRarity]);

  const handleSelectProperty = useCallback((property: MagicProperty) => {
    if (!editData) return;
    setSelectedProperty(property);
    setEditData({
      ...editData,
      description: `${property.description}\n\n${property.mechanicalEffect}`,
      properties: property.name,
      isHextech: property.isHextech,
      origin: property.loreTag
        ? `Creado con tecnología ${property.loreTag} de Othloria`
        : editData.origin,
      notes: property.loreTag
        ? `[${property.loreTag}] ${property.mechanicalEffect}`
        : property.mechanicalEffect,
    });
    setShowPropertyBrowser(false);
  }, [editData]);

  const handleSaveItem = useCallback(async () => {
    if (!editData) return;
    setIsSaving(true);

    const itemData = {
      entityType: 'item' as const,
      name: editData.name,
      description: editData.description,
      itemType: editData.itemType,
      rarity: editData.rarity,
      isHextech: editData.isHextech,
      requiresAttunement: editData.requiresAttunement,
      damage: editData.damage || undefined,
      properties: editData.properties ? editData.properties.split(',').map(p => p.trim()) : [],
      origin: editData.origin || 'Generado mágicamente',
      notes: editData.notes || '',
      tags: ['generado', editData.rarity, editData.isHextech ? 'hextech' : 'mágico'].filter(Boolean),
      isSecret: false,
      history: `Generado por el sistema de recompensas. Tipo: ${editData.itemType}, Rareza: ${editData.rarity}.`,
      relatedQuestIds: [],
    } as Omit<Item, 'id' | 'createdAt' | 'updatedAt'>;

    const result = await create(itemData);

    if (result.success) {
      setSaveSuccess(true);
      setIsEditing(false);
    } else {
      alert('Error al guardar: ' + (result.error || 'Error desconocido'));
    }

    setIsSaving(false);
  }, [editData, create]);

  const compatibleProps = getCompatibleProperties(selectedType, selectedRarity);
  const currentRarityConfig = RARITY_OPTIONS.find(r => r.value === selectedRarity)!;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-display text-raiz-400">Generador de Objetos Mágicos</h2>
        <p className="text-sm text-slate-400 mt-1">
          Genera objetos mágicos customizables y guárdalos en la base de datos
        </p>
      </div>

      {/* Item Type Selector */}
      <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-5">
        <h3 className="input-label mb-3">Tipo de Objeto</h3>
        <div className="grid grid-cols-4 gap-2">
          {ITEM_TYPE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setSelectedType(opt.value)}
              className={`p-3 rounded-lg border-2 text-center transition-all
                ${selectedType === opt.value
                  ? 'border-raiz-500 bg-raiz-950/30 text-raiz-300'
                  : 'border-slate-700 bg-slate-800/50 text-slate-400 hover:border-slate-600'
                }`}
            >
              <span className="text-xl block mb-1">{opt.icon}</span>
              <span className="text-xs">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Rarity Selector */}
      <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-5">
        <h3 className="input-label mb-3">Rareza</h3>
        <div className="grid grid-cols-6 gap-2">
          {RARITY_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setSelectedRarity(opt.value)}
              className={`p-3 rounded-lg border-2 text-center transition-all
                ${selectedRarity === opt.value
                  ? `${opt.borderClass} bg-slate-800`
                  : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
                }`}
            >
              <div
                className="w-3 h-3 rounded-full mx-auto mb-1"
                style={{ backgroundColor: opt.color }}
              />
              <span className="text-[10px]" style={{ color: selectedRarity === opt.value ? opt.color : '#94a3b8' }}>
                {opt.label}
              </span>
            </button>
          ))}
        </div>
        <div className="mt-3 text-xs text-slate-500">
          {compatibleProps.length} propiedades mágicas disponibles para esta combinación
        </div>
      </div>

      {/* Generate Button */}
      <div className="flex justify-center">
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleGenerate}
          className="px-10 py-4 rounded-xl bg-gradient-to-r from-raiz-600 to-raiz-800 text-white font-display text-lg
                     shadow-lg shadow-raiz-500/20 border border-raiz-500/50 hover:shadow-xl transition-shadow"
        >
          <span className="flex items-center gap-3">
            <span className="text-2xl">🔮</span>
            <span>Generar Objeto Mágico</span>
          </span>
        </motion.button>
      </div>

      {/* Generated Item Display / Editor */}
      <AnimatePresence mode="wait">
        {editData && (
          <motion.div
            key={editData.name + editData.rarity}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-4"
          >
            {/* Item Card Preview / Edit */}
            <div className={`rounded-2xl border-2 overflow-hidden ${currentRarityConfig.borderClass}`}>
              {/* Item Header */}
              <div className="p-6 bg-gradient-to-br from-slate-800 to-slate-900 relative">
                {saveSuccess && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1 rounded-full bg-green-900/50 border border-green-500/40"
                  >
                    <svg className="w-4 h-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-xs text-green-300">Guardado en la BD</span>
                  </motion.div>
                )}

                <div className="flex items-start gap-4">
                  <div className="text-4xl">
                    {ITEM_TYPE_OPTIONS.find(t => t.value === editData.itemType)?.icon || '✨'}
                  </div>
                  <div className="flex-1">
                    {isEditing ? (
                      <input
                        type="text"
                        value={editData.name}
                        onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                        className="input text-xl font-display mb-2"
                        placeholder="Nombre del objeto"
                      />
                    ) : (
                      <h3 className="text-2xl font-display text-slate-100">{editData.name}</h3>
                    )}
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className="text-xs px-2 py-1 rounded-full border"
                        style={{ color: currentRarityConfig.color, borderColor: currentRarityConfig.color + '40' }}
                      >
                        {currentRarityConfig.label}
                      </span>
                      <span className="text-xs text-slate-500">
                        {ITEM_TYPE_OPTIONS.find(t => t.value === editData.itemType)?.label}
                      </span>
                      {editData.isHextech && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-amber-900/30 text-amber-300 border border-amber-700/30">
                          Hextech
                        </span>
                      )}
                      {editData.requiresAttunement && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-raiz-900/30 text-raiz-300 border border-raiz-700/30">
                          Sintonía
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Selected Property */}
              {selectedProperty && !isEditing && (
                <div className="px-6 py-4 bg-slate-800/50 border-y border-slate-700">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-display text-raiz-400">Propiedad Mágica</h4>
                    <button
                      onClick={() => setShowPropertyBrowser(!showPropertyBrowser)}
                      className="text-xs text-eter-400 hover:text-eter-300 transition-colors"
                    >
                      Cambiar propiedad
                    </button>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-800 border border-slate-700">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-slate-200">{selectedProperty.name}</span>
                      {selectedProperty.loreTag && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-raiz-900/30 text-raiz-300">
                          {selectedProperty.loreTag}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400">{selectedProperty.description}</p>
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed">{selectedProperty.mechanicalEffect}</p>
                  </div>
                </div>
              )}

              {/* Property Browser */}
              <AnimatePresence>
                {showPropertyBrowser && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 py-4 bg-slate-900 border-y border-slate-700 max-h-64 overflow-y-auto">
                      <h4 className="text-sm font-display text-slate-300 mb-3">
                        Propiedades Compatibles ({compatibleProps.length})
                      </h4>
                      <div className="space-y-2">
                        {compatibleProps.map((prop) => (
                          <button
                            key={prop.id}
                            onClick={() => handleSelectProperty(prop)}
                            className={`w-full text-left p-3 rounded-lg border transition-all
                              ${selectedProperty?.id === prop.id
                                ? 'border-raiz-500/50 bg-raiz-950/30'
                                : 'border-slate-700 bg-slate-800 hover:border-slate-600'
                              }`}
                          >
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-sm font-medium text-slate-200">{prop.name}</span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded"
                                    style={{ color: RARITY_OPTIONS.find(r => r.value === prop.rarity)?.color, backgroundColor: 'rgba(0,0,0,0.3)' }}>
                                {RARITY_OPTIONS.find(r => r.value === prop.rarity)?.label}
                              </span>
                              {prop.isHextech && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-900/30 text-amber-300">
                                  Hextech
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500">{prop.description}</p>
                          </button>
                        ))}
                        {compatibleProps.length === 0 && (
                          <p className="text-sm text-slate-500 text-center py-4">
                            No hay propiedades compatibles para esta combinación
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Edit Form */}
              {isEditing ? (
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="form-group">
                      <label className="input-label">Tipo de Objeto</label>
                      <select
                        value={editData.itemType}
                        onChange={(e) => setEditData({ ...editData, itemType: e.target.value as ItemType })}
                        className="input"
                      >
                        {ITEM_TYPE_OPTIONS.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="input-label">Rareza</label>
                      <select
                        value={editData.rarity}
                        onChange={(e) => setEditData({ ...editData, rarity: e.target.value as ItemRarity })}
                        className="input"
                      >
                        {RARITY_OPTIONS.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="input-label">Descripción</label>
                    <textarea
                      value={editData.description}
                      onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                      className="input resize-y"
                      rows={4}
                      placeholder="Describe el objeto, su apariencia y efectos..."
                    />
                  </div>

                  {(editData.itemType === 'weapon' || editData.itemType === 'hextech') && (
                    <div className="form-group">
                      <label className="input-label">Daño</label>
                      <input
                        type="text"
                        value={editData.damage}
                        onChange={(e) => setEditData({ ...editData, damage: e.target.value })}
                        className="input"
                        placeholder="Ej: 1d8+2 cortante, 2d6 fuego"
                      />
                    </div>
                  )}

                  <div className="form-group">
                    <label className="input-label">Propiedades (separadas por coma)</label>
                    <input
                      type="text"
                      value={editData.properties}
                      onChange={(e) => setEditData({ ...editData, properties: e.target.value })}
                      className="input"
                      placeholder="Ej: Flamígero, Versátil, Finesse"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="edit-hextech"
                        checked={editData.isHextech}
                        onChange={(e) => setEditData({ ...editData, isHextech: e.target.checked })}
                        className="h-4 w-4 rounded border-slate-600 bg-slate-800 text-eter-500"
                      />
                      <label htmlFor="edit-hextech" className="text-sm text-slate-300 cursor-pointer">
                        Tecnología Hextech
                      </label>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="edit-attunement"
                        checked={editData.requiresAttunement}
                        onChange={(e) => setEditData({ ...editData, requiresAttunement: e.target.checked })}
                        className="h-4 w-4 rounded border-slate-600 bg-slate-800 text-eter-500"
                      />
                      <label htmlFor="edit-attunement" className="text-sm text-slate-300 cursor-pointer">
                        Requiere Sintonía
                      </label>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="input-label">Origen</label>
                    <input
                      type="text"
                      value={editData.origin}
                      onChange={(e) => setEditData({ ...editData, origin: e.target.value })}
                      className="input"
                      placeholder="Ej: Forjado en las fraguas de Aethelgard"
                    />
                  </div>

                  <div className="form-group">
                    <label className="input-label">Notas del DM</label>
                    <textarea
                      value={editData.notes}
                      onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
                      className="input resize-y"
                      rows={3}
                      placeholder="Secretos, historia oculta, efectos secundarios..."
                    />
                  </div>
                </div>
              ) : (
                /* Read-only preview */
                <div className="p-6">
                  <h4 className="text-xs font-display text-slate-500 mb-2">Descripción</h4>
                  <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {editData.description}
                  </p>

                  {editData.damage && (
                    <div className="mt-3">
                      <span className="text-xs text-slate-500">Daño: </span>
                      <span className="text-sm text-red-400 font-mono">{editData.damage}</span>
                    </div>
                  )}

                  {editData.origin && (
                    <div className="mt-3">
                      <span className="text-xs text-slate-500">Origen: </span>
                      <span className="text-sm text-slate-400">{editData.origin}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="px-6 py-4 bg-slate-800/30 border-t border-slate-700 flex items-center justify-between">
                <div className="flex gap-2">
                  <button
                    onClick={() => setIsEditing(!isEditing)}
                    className={`btn ${isEditing ? 'btn-primary' : 'btn-secondary'} text-sm flex items-center gap-2`}
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    {isEditing ? 'Vista Previa' : 'Editar'}
                  </button>
                  <button
                    onClick={handleGenerate}
                    className="btn btn-secondary text-sm flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Re-generar
                  </button>
                </div>

                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleSaveItem}
                  disabled={isSaving || saveSuccess}
                  className={`btn text-sm flex items-center gap-2 ${
                    saveSuccess
                      ? 'bg-green-700 text-white cursor-default'
                      : 'bg-gradient-to-r from-raiz-600 to-raiz-800 text-white border border-raiz-500/50'
                  } disabled:opacity-70`}
                >
                  {isSaving ? (
                    <>
                      <div className="spinner w-4 h-4" />
                      Guardando...
                    </>
                  ) : saveSuccess ? (
                    <>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Guardado
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                      </svg>
                      Guardar en Campaña
                    </>
                  )}
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Property Reference */}
      {!editData && (
        <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-5">
          <h3 className="text-sm font-display text-slate-300 mb-3 flex items-center gap-2">
            <span>📖</span>
            Referencia de Propiedades Mágicas ({MAGIC_PROPERTY_PREFIXES.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-72 overflow-y-auto">
            {MAGIC_PROPERTY_PREFIXES.map((prop) => {
              const rarityConfig = RARITY_OPTIONS.find(r => r.value === prop.rarity);
              return (
                <div
                  key={prop.id}
                  className="p-3 rounded-lg bg-slate-800 border border-slate-700 hover:border-slate-600 transition-colors"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-slate-200">{prop.name}</span>
                    <span
                      className="text-[10px] px-1.5 py-0.5 rounded"
                      style={{ color: rarityConfig?.color, backgroundColor: 'rgba(0,0,0,0.3)' }}
                    >
                      {rarityConfig?.label}
                    </span>
                    {prop.isHextech && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-900/30 text-amber-300">
                        Hextech
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">{prop.description}</p>
                  <div className="flex gap-1 mt-1.5 flex-wrap">
                    {prop.compatibleTypes.slice(0, 4).map(t => (
                      <span key={t} className="text-[9px] px-1 py-0.5 rounded bg-slate-700 text-slate-400">
                        {ITEM_TYPE_OPTIONS.find(o => o.value === t)?.label || t}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
