import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AbilityType, AbilityCooldown, CharacterClass,
  ABILITY_TYPE_OPTIONS, CLASS_OPTIONS, COOLDOWN_LABELS, LEVEL_TIERS,
  generateRandomAbility, getCompatibleAbilities,
  type GeneratedAbility, type Ability,
} from '../../models/abilityTypes';

interface EditableAbilityData {
  name: string;
  description: string;
  mechanicalEffect: string;
  abilityType: AbilityType;
  characterClass: CharacterClass;
  levelRequirement: number;
  cooldown: AbilityCooldown;
  isLoreSpecific: boolean;
  tags: string;
}

const COOLDOWN_OPTIONS: { value: AbilityCooldown; label: string }[] = [
  { value: 'at_will', label: 'A voluntad' },
  { value: 'per_short_rest', label: '1/descanso corto' },
  { value: 'per_long_rest', label: '1/descanso largo' },
  { value: 'per_day', label: '1/día' },
  { value: 'per_week', label: '1/semana' },
  { value: 'passive', label: 'Pasiva (siempre activa)' },
  { value: 'concentration', label: 'Concentración' },
];

function getTypeBorderClass(type: AbilityType): string {
  const colorMap: Record<AbilityType, string> = {
    combat: 'border-red-500',
    utility: 'border-blue-500',
    social: 'border-purple-500',
    hextech: 'border-amber-500',
    nature: 'border-green-500',
    arcane: 'border-eter-500',
    passive: 'border-slate-500',
  };
  return colorMap[type] || 'border-slate-500';
}

function getTypeBgClass(type: AbilityType): string {
  const colorMap: Record<AbilityType, string> = {
    combat: 'bg-red-900/30 text-red-300 border-red-700/30',
    utility: 'bg-blue-900/30 text-blue-300 border-blue-700/30',
    social: 'bg-purple-900/30 text-purple-300 border-purple-700/30',
    hextech: 'bg-amber-900/30 text-amber-300 border-amber-700/30',
    nature: 'bg-green-900/30 text-green-300 border-green-700/30',
    arcane: 'bg-eter-900/30 text-eter-300 border-eter-700/30',
    passive: 'bg-slate-700/30 text-slate-300 border-slate-600/30',
  };
  return colorMap[type] || 'bg-slate-700/30 text-slate-300 border-slate-600/30';
}

function getLevelTierColor(level: number): string {
  const tier = LEVEL_TIERS.find(t => level >= t.min && level <= t.max);
  return tier?.color || '#94a3b8';
}

export default function AbilityGenerator() {
  // States for selection
  const [selectedType, setSelectedType] = useState<AbilityType | 'any'>('any');
  const [selectedClass, setSelectedClass] = useState<CharacterClass>('any');
  const [selectedLevel, setSelectedLevel] = useState(5);

  // States for generated ability
  const [editData, setEditData] = useState<EditableAbilityData | null>(null);
  const [generatedAbility, setGeneratedAbility] = useState<GeneratedAbility | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [showAbilityBrowser, setShowAbilityBrowser] = useState(false);

  const handleGenerate = useCallback(() => {
    const result = generateRandomAbility(selectedType, selectedClass, selectedLevel);
    setCopySuccess(false);

    setGeneratedAbility(result);
    setEditData({
      name: result.name,
      description: result.description,
      mechanicalEffect: result.mechanicalEffect,
      abilityType: result.abilityType,
      characterClass: result.characterClass,
      levelRequirement: result.levelRequirement,
      cooldown: result.cooldown,
      isLoreSpecific: result.isLoreSpecific,
      tags: result.tags.join(', '),
    });

    setIsEditing(false);
  }, [selectedType, selectedClass, selectedLevel]);

  const handleSelectAbility = useCallback((ability: Ability) => {
    setCopySuccess(false);
    setGeneratedAbility({
      name: ability.name,
      description: ability.description,
      mechanicalEffect: ability.mechanicalEffect,
      characterClass: ability.characterClass,
      faction: ability.faction,
      levelRequirement: ability.levelRequirement,
      abilityType: ability.abilityType,
      cooldown: ability.cooldown,
      isLoreSpecific: ability.isLoreSpecific,
      tags: ability.tags,
    });
    setEditData({
      name: ability.name,
      description: ability.description,
      mechanicalEffect: ability.mechanicalEffect,
      abilityType: ability.abilityType,
      characterClass: ability.characterClass,
      levelRequirement: ability.levelRequirement,
      cooldown: ability.cooldown,
      isLoreSpecific: ability.isLoreSpecific,
      tags: ability.tags.join(', '),
    });
    setShowAbilityBrowser(false);
    setIsEditing(false);
  }, []);

  const handleCopy = useCallback(async () => {
    if (!editData) return;

    const classLabel = CLASS_OPTIONS.find(c => c.value === editData.characterClass)?.label || editData.characterClass;
    const typeLabel = ABILITY_TYPE_OPTIONS.find(t => t.value === editData.abilityType)?.label || editData.abilityType;

    const text = [
      `=== ${editData.name} ===`,
      `Tipo: ${typeLabel}`,
      `Clase: ${classLabel}`,
      `Nivel requerido: ${editData.levelRequirement}`,
      `Cooldown: ${COOLDOWN_LABELS[editData.cooldown]}`,
      editData.isLoreSpecific ? `[Lore-Specific: Othloria]` : '',
      '',
      `Descripción:`,
      editData.description,
      '',
      `Efecto Mecánico:`,
      editData.mechanicalEffect,
      '',
      editData.tags ? `Tags: ${editData.tags}` : '',
    ].filter(Boolean).join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 3000);
    } catch {
      // Fallback for environments where clipboard API is not available
      alert(text);
    }
  }, [editData]);

  const compatibleAbilities = getCompatibleAbilities(selectedType, selectedClass, selectedLevel);
  const currentTypeConfig = editData
    ? ABILITY_TYPE_OPTIONS.find(t => t.value === editData.abilityType)
    : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-display text-eter-400">Generador de Habilidades</h2>
        <p className="text-sm text-slate-400 mt-1">
          Genera habilidades especiales de Othloria y copia el resultado al portapapeles
        </p>
      </div>

      {/* Ability Type Selector */}
      <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-5">
        <h3 className="input-label mb-3">Tipo de Habilidad</h3>
        <div className="grid grid-cols-4 gap-2">
          {/* "Any" option */}
          <button
            onClick={() => setSelectedType('any')}
            className={`p-3 rounded-lg border-2 text-center transition-all
              ${selectedType === 'any'
                ? 'border-eter-500 bg-eter-950/30 text-eter-300'
                : 'border-slate-700 bg-slate-800/50 text-slate-400 hover:border-slate-600'
              }`}
          >
            <span className="text-xl block mb-1">🎲</span>
            <span className="text-xs">Aleatorio</span>
          </button>
          {ABILITY_TYPE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setSelectedType(opt.value)}
              className={`p-3 rounded-lg border-2 text-center transition-all
                ${selectedType === opt.value
                  ? 'border-eter-500 bg-eter-950/30 text-eter-300'
                  : 'border-slate-700 bg-slate-800/50 text-slate-400 hover:border-slate-600'
                }`}
            >
              <span className="text-xl block mb-1">{opt.icon}</span>
              <span className="text-xs">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Class Selector */}
      <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-5">
        <h3 className="input-label mb-3">Clase del Personaje</h3>
        <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-7 gap-2">
          {CLASS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setSelectedClass(opt.value)}
              className={`p-3 rounded-lg border-2 text-center transition-all
                ${selectedClass === opt.value
                  ? 'border-eter-500 bg-eter-950/30 text-eter-300'
                  : 'border-slate-700 bg-slate-800/50 text-slate-400 hover:border-slate-600'
                }`}
            >
              <span className="text-xs">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Level Selector */}
      <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-5">
        <h3 className="input-label mb-3">Nivel Máximo</h3>
        <div className="flex items-center gap-4">
          <input
            type="range"
            min={1}
            max={20}
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(Number(e.target.value))}
            className="flex-1 accent-eter-500"
          />
          <div className="flex items-center gap-2 min-w-[80px]">
            <span
              className="text-2xl font-display font-bold"
              style={{ color: getLevelTierColor(selectedLevel) }}
            >
              {selectedLevel}
            </span>
          </div>
        </div>
        <div className="flex gap-2 mt-3 flex-wrap">
          {LEVEL_TIERS.map((tier) => (
            <button
              key={tier.min}
              onClick={() => setSelectedLevel(tier.max)}
              className={`px-3 py-1 rounded-full text-[10px] border transition-all
                ${selectedLevel >= tier.min && selectedLevel <= tier.max
                  ? 'bg-slate-800'
                  : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
                }`}
              style={{
                color: selectedLevel >= tier.min && selectedLevel <= tier.max ? tier.color : '#94a3b8',
                borderColor: selectedLevel >= tier.min && selectedLevel <= tier.max ? tier.color + '60' : undefined,
              }}
            >
              {tier.label}
            </button>
          ))}
        </div>
        <div className="mt-3 text-xs text-slate-500">
          {compatibleAbilities.length} habilidades compatibles para esta combinación
        </div>
      </div>

      {/* Generate Button */}
      <div className="flex justify-center">
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleGenerate}
          className="px-10 py-4 rounded-xl bg-gradient-to-r from-eter-600 to-eter-800 text-white font-display text-lg
                     shadow-lg shadow-eter-500/20 border border-eter-500/50 hover:shadow-xl transition-shadow"
        >
          <span className="flex items-center gap-3">
            <span className="text-2xl">⚡</span>
            <span>Generar Habilidad</span>
          </span>
        </motion.button>
      </div>

      {/* Generated Ability Display / Editor */}
      <AnimatePresence mode="wait">
        {editData && (
          <motion.div
            key={editData.name + editData.abilityType}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-4"
          >
            {/* Ability Card Preview / Edit */}
            <div className={`rounded-2xl border-2 overflow-hidden ${getTypeBorderClass(editData.abilityType)}`}>
              {/* Ability Header */}
              <div className="p-6 bg-gradient-to-br from-slate-800 to-slate-900 relative">
                {copySuccess && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1 rounded-full bg-green-900/50 border border-green-500/40"
                  >
                    <svg className="w-4 h-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-xs text-green-300">Copiado al portapapeles</span>
                  </motion.div>
                )}

                <div className="flex items-start gap-4">
                  <div className="text-4xl">
                    {currentTypeConfig?.icon || '⚡'}
                  </div>
                  <div className="flex-1">
                    {isEditing ? (
                      <input
                        type="text"
                        value={editData.name}
                        onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                        className="input text-xl font-display mb-2"
                        placeholder="Nombre de la habilidad"
                      />
                    ) : (
                      <h3 className="text-2xl font-display text-slate-100">{editData.name}</h3>
                    )}
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      {/* Type Badge */}
                      <span
                        className={`text-xs px-2 py-1 rounded-full border ${getTypeBgClass(editData.abilityType)}`}
                      >
                        {currentTypeConfig?.icon} {currentTypeConfig?.label}
                      </span>
                      {/* Class Badge */}
                      <span className="text-xs px-2 py-0.5 rounded-full bg-slate-700/50 text-slate-300 border border-slate-600/30">
                        {CLASS_OPTIONS.find(c => c.value === editData.characterClass)?.label}
                      </span>
                      {/* Level Badge */}
                      <span
                        className="text-xs px-2 py-0.5 rounded-full border"
                        style={{ color: getLevelTierColor(editData.levelRequirement), borderColor: getLevelTierColor(editData.levelRequirement) + '40' }}
                      >
                        Nv. {editData.levelRequirement}
                      </span>
                      {/* Cooldown Badge */}
                      <span className="text-xs px-2 py-0.5 rounded-full bg-slate-700/30 text-slate-400 border border-slate-600/30">
                        {COOLDOWN_LABELS[editData.cooldown]}
                      </span>
                      {/* Lore Badge */}
                      {editData.isLoreSpecific && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-raiz-900/30 text-raiz-300 border border-raiz-700/30">
                          Othloria
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Ability Details (Read-only) */}
              {!isEditing && (
                <div className="p-6 space-y-4">
                  <div>
                    <h4 className="text-xs font-display text-slate-500 mb-2">Descripción</h4>
                    <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {editData.description}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-display text-slate-500 mb-2">Efecto Mecánico</h4>
                    <p className="text-sm text-slate-200 leading-relaxed font-body bg-slate-800/50 rounded-lg p-3 border border-slate-700">
                      {editData.mechanicalEffect}
                    </p>
                  </div>

                  {/* Tags */}
                  {editData.tags && (
                    <div className="flex gap-1.5 flex-wrap">
                      {editData.tags.split(',').map((tag, i) => (
                        <span
                          key={i}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-slate-700/50 text-slate-400 border border-slate-600/30"
                        >
                          {tag.trim()}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Faction info */}
                  {generatedAbility?.faction && (
                    <div className="mt-2">
                      <span className="text-xs text-slate-500">Facción: </span>
                      <span className="text-xs text-raiz-300">{generatedAbility.faction}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Ability Browser Toggle */}
              {!isEditing && (
                <div className="px-6 py-3 bg-slate-800/50 border-y border-slate-700">
                  <button
                    onClick={() => setShowAbilityBrowser(!showAbilityBrowser)}
                    className="text-xs text-eter-400 hover:text-eter-300 transition-colors flex items-center gap-1"
                  >
                    <svg className={`w-3 h-3 transition-transform ${showAbilityBrowser ? 'rotate-90' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                    {showAbilityBrowser ? 'Ocultar' : 'Explorar'} habilidades compatibles ({compatibleAbilities.length})
                  </button>
                </div>
              )}

              {/* Ability Browser */}
              <AnimatePresence>
                {showAbilityBrowser && !isEditing && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 py-4 bg-slate-900 border-y border-slate-700 max-h-72 overflow-y-auto">
                      <h4 className="text-sm font-display text-slate-300 mb-3">
                        Habilidades Compatibles ({compatibleAbilities.length})
                      </h4>
                      <div className="space-y-2">
                        {compatibleAbilities.map((ability) => {
                          const typeOpt = ABILITY_TYPE_OPTIONS.find(t => t.value === ability.abilityType);
                          return (
                            <button
                              key={ability.id}
                              onClick={() => handleSelectAbility(ability)}
                              className={`w-full text-left p-3 rounded-lg border transition-all
                                ${generatedAbility?.name === ability.name
                                  ? 'border-eter-500/50 bg-eter-950/30'
                                  : 'border-slate-700 bg-slate-800 hover:border-slate-600'
                                }`}
                            >
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-sm">{typeOpt?.icon}</span>
                                <span className="text-sm font-medium text-slate-200">{ability.name}</span>
                                <span className={`text-[10px] px-1.5 py-0.5 rounded ${getTypeBgClass(ability.abilityType)}`}>
                                  {typeOpt?.label}
                                </span>
                                <span
                                  className="text-[10px] px-1.5 py-0.5 rounded"
                                  style={{ color: getLevelTierColor(ability.levelRequirement), backgroundColor: 'rgba(0,0,0,0.3)' }}
                                >
                                  Nv.{ability.levelRequirement}
                                </span>
                                {ability.isLoreSpecific && (
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-raiz-900/30 text-raiz-300">
                                    Lore
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500">{ability.description}</p>
                              <p className="text-[10px] text-slate-600 mt-1">{COOLDOWN_LABELS[ability.cooldown]} | {CLASS_OPTIONS.find(c => c.value === ability.characterClass)?.label}</p>
                            </button>
                          );
                        })}
                        {compatibleAbilities.length === 0 && (
                          <p className="text-sm text-slate-500 text-center py-4">
                            No hay habilidades compatibles para esta combinación
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Edit Form */}
              {isEditing && (
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="form-group">
                      <label className="input-label">Tipo de Habilidad</label>
                      <select
                        value={editData.abilityType}
                        onChange={(e) => setEditData({ ...editData, abilityType: e.target.value as AbilityType })}
                        className="input"
                      >
                        {ABILITY_TYPE_OPTIONS.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.icon} {opt.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="input-label">Clase</label>
                      <select
                        value={editData.characterClass}
                        onChange={(e) => setEditData({ ...editData, characterClass: e.target.value as CharacterClass })}
                        className="input"
                      >
                        {CLASS_OPTIONS.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="form-group">
                      <label className="input-label">Nivel Requerido</label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={editData.levelRequirement}
                        onChange={(e) => setEditData({ ...editData, levelRequirement: Math.max(1, Math.min(20, Number(e.target.value))) })}
                        className="input"
                      />
                    </div>
                    <div className="form-group">
                      <label className="input-label">Cooldown</label>
                      <select
                        value={editData.cooldown}
                        onChange={(e) => setEditData({ ...editData, cooldown: e.target.value as AbilityCooldown })}
                        className="input"
                      >
                        {COOLDOWN_OPTIONS.map(opt => (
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
                      rows={3}
                      placeholder="Describe la habilidad, su apariencia y contexto narrativo..."
                    />
                  </div>

                  <div className="form-group">
                    <label className="input-label">Efecto Mecánico</label>
                    <textarea
                      value={editData.mechanicalEffect}
                      onChange={(e) => setEditData({ ...editData, mechanicalEffect: e.target.value })}
                      className="input resize-y"
                      rows={4}
                      placeholder="Describe el efecto mecánico en términos de D&D 5e..."
                    />
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="edit-lore"
                      checked={editData.isLoreSpecific}
                      onChange={(e) => setEditData({ ...editData, isLoreSpecific: e.target.checked })}
                      className="h-4 w-4 rounded border-slate-600 bg-slate-800 text-eter-500"
                    />
                    <label htmlFor="edit-lore" className="text-sm text-slate-300 cursor-pointer">
                      Específica de Othloria (Lore-Specific)
                    </label>
                  </div>

                  <div className="form-group">
                    <label className="input-label">Tags (separados por coma)</label>
                    <input
                      type="text"
                      value={editData.tags}
                      onChange={(e) => setEditData({ ...editData, tags: e.target.value })}
                      className="input"
                      placeholder="Ej: hextech, combate, red ley"
                    />
                  </div>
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
                  onClick={handleCopy}
                  disabled={copySuccess}
                  className={`btn text-sm flex items-center gap-2 ${
                    copySuccess
                      ? 'bg-green-700 text-white cursor-default'
                      : 'bg-gradient-to-r from-eter-600 to-eter-800 text-white border border-eter-500/50'
                  } disabled:opacity-70`}
                >
                  {copySuccess ? (
                    <>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Copiado
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                      </svg>
                      Copiar al Portapapeles
                    </>
                  )}
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ability Reference (shown when no ability is generated) */}
      {!editData && (
        <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-5">
          <h3 className="text-sm font-display text-slate-300 mb-3 flex items-center gap-2">
            <span>📖</span>
            Referencia de Habilidades ({compatibleAbilities.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-72 overflow-y-auto">
            {compatibleAbilities.map((ability) => {
              const typeOpt = ABILITY_TYPE_OPTIONS.find(t => t.value === ability.abilityType);
              return (
                <div
                  key={ability.id}
                  className="p-3 rounded-lg bg-slate-800 border border-slate-700 hover:border-slate-600 transition-colors"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm">{typeOpt?.icon}</span>
                    <span className="text-sm font-medium text-slate-200">{ability.name}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${getTypeBgClass(ability.abilityType)}`}>
                      {typeOpt?.label}
                    </span>
                    <span
                      className="text-[10px] px-1.5 py-0.5 rounded"
                      style={{ color: getLevelTierColor(ability.levelRequirement), backgroundColor: 'rgba(0,0,0,0.3)' }}
                    >
                      Nv.{ability.levelRequirement}
                    </span>
                    {ability.isLoreSpecific && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-raiz-900/30 text-raiz-300">
                        Lore
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">{ability.description}</p>
                  <div className="flex gap-1 mt-1.5 flex-wrap">
                    <span className="text-[9px] px-1 py-0.5 rounded bg-slate-700 text-slate-400">
                      {COOLDOWN_LABELS[ability.cooldown]}
                    </span>
                    <span className="text-[9px] px-1 py-0.5 rounded bg-slate-700 text-slate-400">
                      {CLASS_OPTIONS.find(c => c.value === ability.characterClass)?.label}
                    </span>
                    {ability.tags.slice(0, 2).map(tag => (
                      <span key={tag} className="text-[9px] px-1 py-0.5 rounded bg-slate-700 text-slate-400">
                        {tag}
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
