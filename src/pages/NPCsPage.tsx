import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../database';
import { NPC, Faction, NPCType, GlitchState, CampaignAct } from '../models/types';
import { useNPCs } from '../hooks/useDatabase';
import Modal from '../components/common/Modal';
import NPCCreateForm, { NPCCreateData } from '../components/forms/NPCCreateForm';
import { PlusIcon, FunnelIcon, CubeIcon } from '@heroicons/react/24/outline';
import AdaptiveImage from '../components/ui/AdaptiveImage';

/**
 * Página de NPCs
 * Gestión de personajes no jugadores de "Crónicas del Éter y la Raíz"
 */
export default function NPCsPage() {
  const [npcs, setNpcs] = useState<NPC[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterFaction, setFilterFaction] = useState<Faction | 'all'>('all');
  const [filterAct, setFilterAct] = useState<CampaignAct | 'all'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [prefilledData, setPrefilledData] = useState<Partial<NPCCreateData> | undefined>();

  const { create } = useNPCs();
  const [itemCountMap, setItemCountMap] = useState<Map<string, number>>(new Map());

  const loadNPCs = useCallback(() => {
    const filter: Record<string, unknown> = {};
    if (filterFaction !== 'all') filter.faction = filterFaction;
    if (filterAct !== 'all') filter.act = filterAct;
    const hasFilter = Object.keys(filter).length > 0;
    const result = db.getAllNPCs(hasFilter ? filter as import('../models/types').FilterOptions : undefined);
    if (result.success && result.data) {
      setNpcs(result.data);
      // Build item count map for all NPCs
      const countMap = new Map<string, number>();
      const allItems = db.getAllItems();
      if (allItems.success && allItems.data) {
        allItems.data.forEach(item => {
          if (item.ownerId) {
            countMap.set(item.ownerId, (countMap.get(item.ownerId) || 0) + 1);
          }
        });
      }
      setItemCountMap(countMap);
    }
    setIsLoading(false);
  }, [filterFaction, filterAct]);

  useEffect(() => {
    loadNPCs();
  }, [loadNPCs]);

  // Abrir modal para nuevo NPC
  const handleOpenCreateModal = (prefilled?: Partial<NPCCreateData>) => {
    setPrefilledData(prefilled);
    setIsModalOpen(true);
  };

  // Crear NPC
  const handleCreateNPC = async (data: NPCCreateData) => {
    setIsSubmitting(true);
    try {
      const npcData = {
        ...data,
        entityType: 'npc' as const,
        tags: [],
        corruptionTypes: [],
        personality: [],
        motivations: [],
        fears: [],
        secrets: [],
        allies: [],
        enemies: [],
        questsGiven: [],
        questsInvolved: [],
        keyDialogues: [],
      };

      const result = await create(npcData as Omit<NPC, 'id' | 'createdAt' | 'updatedAt'>);

      if (result.success) {
        setIsModalOpen(false);
        setPrefilledData(undefined);
        loadNPCs();
      } else {
        console.error('Error al crear NPC:', result.error);
        alert('Error al crear el NPC: ' + result.error);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error inesperado al crear el NPC');
    } finally {
      setIsSubmitting(false);
    }
  };

  // NPCs predefinidos de la campaña (principales)
  const presetNPCs: Array<{
    name: string;
    title: string;
    faction: Faction;
    npcType: NPCType;
    description: string;
    challengeRating: number;
    race: string;
    glitchState: GlitchState;
  }> = [
    {
      name: 'Directora Valeria Aether',
      title: 'CEO de Aether-Dyne Industries',
      faction: 'aether_dyne',
      npcType: 'enemy',
      description: 'Fundadora de la corporación. 120 años, modificada con Hextech. Calculadora y despiadada.',
      challengeRating: 15,
      race: 'Humano',
      glitchState: 'none',
    },
    {
      name: 'Rey Alaric',
      title: 'El Príncipe Dorado',
      faction: 'corona',
      npcType: 'enemy',
      description: 'Gobernante de Aethelgard. Brujo del Abismo que busca "liberar" el mundo.',
      challengeRating: 18,
      race: 'Humano',
      glitchState: 'moderate',
    },
    {
      name: 'Lord Vane',
      title: 'El Arquitecto de Hierro',
      faction: 'vane_loyalists',
      npcType: 'enemy',
      description: 'Cyborg vigilante de las grietas planares. Cree que el orden es la única salvación.',
      challengeRating: 16,
      race: 'Humano',
      glitchState: 'none',
    },
    {
      name: 'Comandante Rictus',
      title: 'Líder de Operaciones de Campo',
      faction: 'aether_dyne',
      npcType: 'enemy',
      description: 'Soldado brutal de Aether-Dyne. Responsable de capturar a Kaelen.',
      challengeRating: 10,
      race: 'Humano',
      glitchState: 'none',
    },
    {
      name: 'Maestra Elara',
      title: 'Druida Anciana',
      faction: 'guardianes',
      npcType: 'ally',
      description: 'Elfa que curó a Kaelen. Conoce el ritual para romper el Glitch.',
      challengeRating: 16,
      race: 'Elfo',
      glitchState: 'none',
    },
    {
      name: 'Maestra Ingeniera Helena',
      title: 'Líder de la Resistencia Tecnológica',
      faction: 'resistencia',
      npcType: 'ally',
      description: 'Ex-ingeniera de Aether-Dyne. Mentora de Tinker.',
      challengeRating: 14,
      race: 'Humano',
      glitchState: 'minor',
    },
    {
      name: 'Kai "Branquias" Marinus',
      title: 'Líder de la Resistencia Branquial',
      faction: 'branquiales',
      npcType: 'quest_giver',
      description: 'Líder carismática que lucha por los derechos de los Branquiales.',
      challengeRating: 8,
      race: 'Branquial',
      glitchState: 'none',
    },
    {
      name: 'Anciano Mycelius',
      title: 'Líder Espiritual de los Micónidos',
      faction: 'miconidos',
      npcType: 'neutral',
      description: 'Conoce la verdad sobre los Zestodin pero no puede revelarla.',
      challengeRating: 12,
      race: 'Micónido',
      glitchState: 'none',
    },
  ];

  // Crear NPC desde preset
  const handleCreateFromPreset = (preset: typeof presetNPCs[0]) => {
    handleOpenCreateModal({
      name: preset.name,
      title: preset.title,
      description: preset.description,
      faction: preset.faction,
      npcType: preset.npcType,
      challengeRating: preset.challengeRating,
      race: preset.race,
      glitchState: preset.glitchState,
    });
  };

  const factionColors: Record<string, string> = {
    aether_dyne: 'border-amber-600 bg-amber-950/30',
    corona: 'border-yellow-500 bg-yellow-950/30',
    resistencia: 'border-red-600 bg-red-950/30',
    guardianes: 'border-green-600 bg-green-950/30',
    branquiales: 'border-cyan-500 bg-cyan-950/30',
    miconidos: 'border-lime-500 bg-lime-950/30',
    vane_loyalists: 'border-slate-400 bg-slate-950/30',
    alaric_loyalists: 'border-purple-500 bg-purple-950/30',
    independent: 'border-slate-600 bg-slate-950/30',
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

  const npcTypeBadges: Record<string, { class: string; label: string }> = {
    ally: { class: 'badge-mycelia', label: 'Aliado' },
    enemy: { class: 'bg-red-900 text-red-200', label: 'Enemigo' },
    neutral: { class: 'badge-eter', label: 'Neutral' },
    quest_giver: { class: 'badge-hextech', label: 'Quest Giver' },
    merchant: { class: 'bg-emerald-900 text-emerald-200', label: 'Comerciante' },
    informant: { class: 'badge-raiz', label: 'Informante' },
    boss: { class: 'bg-red-800 text-white', label: 'Jefe' },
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
          <h1 className="font-display text-3xl text-raiz-400">
            NPCs de Othloria
          </h1>
          <p className="text-slate-400 mt-2">
            Personajes no jugadores y facciones del mundo
          </p>
        </div>
        <button
          onClick={() => handleOpenCreateModal()}
          className="btn btn-primary flex items-center"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Nuevo NPC
        </button>
      </div>

      {/* Filters */}
      <div className="space-y-4">
        {/* Filtro por facción */}
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <FunnelIcon className="w-5 h-5 text-slate-400" />
            <span className="text-slate-400 text-sm">Facción:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFilterFaction('all')}
              className={`px-3 py-1 rounded-full text-sm transition-colors ${
                filterFaction === 'all'
                  ? 'bg-eter-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              Todos
            </button>
            {Object.entries(factionNames).map(([key, name]) => (
              <button
                key={key}
                onClick={() => setFilterFaction(key as Faction)}
                className={`px-3 py-1 rounded-full text-sm transition-colors ${
                  filterFaction === key
                    ? 'bg-eter-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        {/* Filtro por acto */}
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-slate-400 text-sm ml-7">Acto:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {([
              { value: 'all', label: 'Todos' },
              { value: 'act_1', label: 'Acto I' },
              { value: 'act_2', label: 'Acto II' },
              { value: 'act_3', label: 'Acto III' },
            ] as const).map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setFilterAct(value as CampaignAct | 'all')}
                className={`px-3 py-1 rounded-full text-sm transition-colors ${
                  filterAct === value
                    ? 'bg-raiz-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* NPC Grid */}
      {npcs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {npcs.map((npc) => (
            <Link
              key={npc.id}
              to={`/npcs/${npc.id}`}
              className={`entity-card ${factionColors[npc.faction] || ''} hover:border-raiz-500/50 transition-colors block`}
            >
              {/* Imagen del NPC si tiene */}
              {npc.imageUrl && (
                <AdaptiveImage
                  src={npc.imageUrl}
                  alt={npc.name}
                  maxHeight="max-h-48"
                  containerClass="-mx-px -mt-px"
                  rounded="rounded-t-lg"
                />
              )}
              <div className="entity-card-header">
                <div className="flex items-start justify-between">
                  <div>
                    {npc.title && (
                      <p className="text-xs text-slate-500 mb-1">{npc.title}</p>
                    )}
                    <h3 className="font-display text-lg text-slate-200">{npc.name}</h3>
                    <p className="text-sm text-slate-500">{factionNames[npc.faction]}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={`badge ${npcTypeBadges[npc.npcType]?.class || 'badge-eter'}`}>
                      {npcTypeBadges[npc.npcType]?.label || npc.npcType}
                    </span>
                    {npc.associatedAct && (
                      <span className="text-[10px] text-slate-500">
                        {npc.associatedAct === 'act_1' ? 'Acto I' : npc.associatedAct === 'act_2' ? 'Acto II' : 'Acto III'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="entity-card-body">
                <p className="text-slate-400 text-sm line-clamp-2">{npc.description}</p>
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex gap-2">
                    {npc.challengeRating && (
                      <span className="text-xs text-slate-500">
                        CR {npc.challengeRating}
                      </span>
                    )}
                    {npc.hitPoints && (
                      <span className="text-xs text-red-400">
                        HP {npc.hitPoints}
                      </span>
                    )}
                    {npc.armorClass && (
                      <span className="text-xs text-blue-400">
                        CA {npc.armorClass}
                      </span>
                    )}
                    {(itemCountMap.get(npc.id) || 0) > 0 && (
                      <span className="flex items-center gap-1 text-xs text-hextech-gold">
                        <CubeIcon className="w-3 h-3" />
                        {itemCountMap.get(npc.id)}
                      </span>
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
        /* Preset NPCs */
        <div>
          <div className="text-center mb-8">
            <p className="text-slate-400">
              Comienza con los NPCs principales de la campaña o crea los tuyos propios.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {presetNPCs.map((preset, index) => (
              <div
                key={index}
                className={`entity-card border-dashed border-2 hover:border-solid cursor-pointer ${
                  factionColors[preset.faction] || 'border-slate-700'
                }`}
              >
                <div className="entity-card-header">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs text-slate-500 mb-1">{preset.title}</p>
                      <h3 className="font-display text-lg text-slate-200">{preset.name}</h3>
                      <p className="text-sm text-slate-500">
                        {factionNames[preset.faction]}
                      </p>
                    </div>
                    <span className={`badge ${npcTypeBadges[preset.npcType]?.class || 'badge-eter'}`}>
                      {npcTypeBadges[preset.npcType]?.label}
                    </span>
                  </div>
                </div>
                <div className="entity-card-body">
                  <p className="text-slate-400 text-sm">{preset.description}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs text-slate-500">CR {preset.challengeRating}</span>
                    <button
                      onClick={() => handleCreateFromPreset(preset)}
                      className="btn btn-primary text-sm py-1 px-3"
                    >
                      Crear
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Faction Summary */}
      <div className="entity-card">
        <div className="entity-card-header">
          <h3 className="font-display text-lg text-slate-200">
            Resumen de Facciones
          </h3>
        </div>
        <div className="entity-card-body">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div className={`p-3 rounded ${factionColors.aether_dyne}`}>
              <p className="font-medium text-amber-400">Aether-Dyne Industries</p>
              <p className="text-slate-400">"Progreso a través de la Magia Industrial"</p>
            </div>
            <div className={`p-3 rounded ${factionColors.corona}`}>
              <p className="font-medium text-yellow-400">La Corona</p>
              <p className="text-slate-400">"Libertad a través del Poder Arcano"</p>
            </div>
            <div className={`p-3 rounded ${factionColors.resistencia}`}>
              <p className="font-medium text-red-400">La Resistencia</p>
              <p className="text-slate-400">"Libertad a través de la Acción"</p>
            </div>
            <div className={`p-3 rounded ${factionColors.guardianes}`}>
              <p className="font-medium text-green-400">Guardianes de la Naturaleza</p>
              <p className="text-slate-400">"Equilibrio a través de la Naturaleza"</p>
            </div>
            <div className={`p-3 rounded ${factionColors.branquiales}`}>
              <p className="font-medium text-cyan-400">Los Branquiales</p>
              <p className="text-slate-400">"Supervivencia a través de la Unidad"</p>
            </div>
            <div className={`p-3 rounded ${factionColors.miconidos}`}>
              <p className="font-medium text-lime-400">Los Micónidos</p>
              <p className="text-slate-400">"Unidad a través de la Simbiosis"</p>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Creación */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setPrefilledData(undefined);
        }}
        title="Crear Nuevo NPC"
        subtitle="Añade un personaje no jugador al mundo de Othloria"
        size="lg"
      >
        <NPCCreateForm
          onSubmit={handleCreateNPC}
          onCancel={() => {
            setIsModalOpen(false);
            setPrefilledData(undefined);
          }}
          isLoading={isSubmitting}
          prefilledData={prefilledData}
        />
      </Modal>
    </div>
  );
}
