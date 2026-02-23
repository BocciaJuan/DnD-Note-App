import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../database';
import { Item, ItemRarity, ItemType } from '../models/types';
import { useItems, useItemOwnership } from '../hooks/useDatabase';
import Modal from '../components/common/Modal';
import ItemCreateForm, { ItemCreateData } from '../components/forms/ItemCreateForm';
import { PlusIcon, FunnelIcon, SparklesIcon, UserIcon } from '@heroicons/react/24/outline';

/**
 * Página de Items
 * Gestión de objetos y equipo de "Crónicas del Éter y la Raíz"
 */
export default function ItemsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterRarity, setFilterRarity] = useState<ItemRarity | 'all'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [prefilledData, setPrefilledData] = useState<Partial<ItemCreateData> | undefined>();

  const { create } = useItems();
  const { buildOwnerMap } = useItemOwnership();
  const [ownerMap, setOwnerMap] = useState<Map<string, { name: string; type: 'character' | 'npc' }>>(new Map());

  const loadItems = useCallback(() => {
    const result = db.getAllItems();
    if (result.success && result.data) {
      let filteredItems = result.data;
      if (filterRarity !== 'all') {
        filteredItems = filteredItems.filter(i => i.rarity === filterRarity);
      }
      setItems(filteredItems);
    }
    setOwnerMap(buildOwnerMap());
    setIsLoading(false);
  }, [filterRarity, buildOwnerMap]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  // Abrir modal para nuevo item
  const handleOpenCreateModal = (prefilled?: Partial<ItemCreateData>) => {
    setPrefilledData(prefilled);
    setIsModalOpen(true);
  };

  // Crear item
  const handleCreateItem = async (data: ItemCreateData) => {
    setIsSubmitting(true);
    try {
      const itemData = {
        ...data,
        entityType: 'item' as const,
        tags: [],
        isSecret: false,
        properties: data.properties ? data.properties.split(',').map(p => p.trim()) : [],
        relatedQuestIds: [],
        history: '',
      };

      const result = await create(itemData as Omit<Item, 'id' | 'createdAt' | 'updatedAt'>);

      if (result.success) {
        setIsModalOpen(false);
        setPrefilledData(undefined);
        loadItems();
      } else {
        console.error('Error al crear item:', result.error);
        alert('Error al crear el item: ' + result.error);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error inesperado al crear el item');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Items especiales predefinidos de la campaña
  const presetItems: Array<{
    name: string;
    itemType: ItemType;
    rarity: ItemRarity;
    isHextech: boolean;
    description: string;
    characterSpecific: string | null;
    requiresAttunement?: boolean;
  }> = [
    // Items de Kaelen
    {
      name: 'Collar de Supresión',
      itemType: 'hextech',
      rarity: 'rare',
      isHextech: true,
      description: 'Collar que suprime las transformaciones de Kaelen. Puede romperse en momentos críticos.',
      characterSpecific: 'Kaelen',
      requiresAttunement: true,
    },
    // Items de Zephyr
    {
      name: 'Cañón Arcano Experimental',
      itemType: 'weapon',
      rarity: 'legendary',
      isHextech: true,
      description: 'Arma fusionada con el cuerpo de Zephyr. Tres modos: Preciso, Dispersión, Sobrecarga.',
      characterSpecific: 'Zephyr',
      requiresAttunement: true,
    },
    // Items de Tinker
    {
      name: 'Kit de Hackeo de Red Ley',
      itemType: 'hextech',
      rarity: 'very_rare',
      isHextech: true,
      description: 'Herramientas para hackear la Red Ley. Incluye backdoors y exploits.',
      characterSpecific: 'Tinker',
    },
    {
      name: 'Llave Maestra de Aether-Dyne',
      itemType: 'key',
      rarity: 'legendary',
      isHextech: true,
      description: 'Acceso universal a instalaciones de Aether-Dyne. Robada de alta seguridad.',
      characterSpecific: 'Tinker',
    },
    // Items de Lyra
    {
      name: 'Báculo de Esporas',
      itemType: 'weapon',
      rarity: 'rare',
      isHextech: false,
      description: 'Foco druídico que canaliza esporas necróticas. Otorga resistencias.',
      characterSpecific: 'Lyra',
      requiresAttunement: true,
    },
    // Items de Vesper
    {
      name: 'Máscara de Mil Rostros',
      itemType: 'wondrous',
      rarity: 'very_rare',
      isHextech: false,
      description: 'Permite cambiar de apariencia. Conectada a las identidades de Vesper.',
      characterSpecific: 'Vesper',
      requiresAttunement: true,
    },
    // Items generales de la campaña
    {
      name: 'Núcleo Hex Estabilizado',
      itemType: 'component',
      rarity: 'uncommon',
      isHextech: true,
      description: 'Cristal de energía mágica. Base de toda la tecnología Hextech.',
      characterSpecific: null,
    },
    {
      name: 'Fragmento de Memoria',
      itemType: 'memory',
      rarity: 'rare',
      isHextech: false,
      description: 'Cristal que contiene recuerdos perdidos. Puede revelar secretos del pasado.',
      characterSpecific: null,
    },
    {
      name: 'Poción Anti-Glitch',
      itemType: 'potion',
      rarity: 'uncommon',
      isHextech: false,
      description: 'Reduce los efectos del Glitch temporalmente. Sabor a metal y ozono.',
      characterSpecific: null,
    },
  ];

  const rarityColors: Record<string, string> = {
    common: 'border-slate-500 bg-slate-950/30',
    uncommon: 'border-green-500 bg-green-950/30',
    rare: 'border-blue-500 bg-blue-950/30',
    very_rare: 'border-purple-500 bg-purple-950/30',
    legendary: 'border-amber-500 bg-amber-950/30',
    artifact: 'border-red-500 bg-red-950/30',
  };

  const rarityLabels: Record<string, string> = {
    common: 'Común',
    uncommon: 'Poco Común',
    rare: 'Raro',
    very_rare: 'Muy Raro',
    legendary: 'Legendario',
    artifact: 'Artefacto',
  };

  const rarityBadges: Record<string, string> = {
    common: 'bg-slate-700 text-slate-300',
    uncommon: 'bg-green-900 text-green-200',
    rare: 'bg-blue-900 text-blue-200',
    very_rare: 'bg-purple-900 text-purple-200',
    legendary: 'bg-amber-900 text-amber-200',
    artifact: 'bg-red-900 text-red-200',
  };

  const itemTypeLabels: Record<string, string> = {
    weapon: 'Arma',
    armor: 'Armadura',
    potion: 'Poción',
    scroll: 'Pergamino',
    wand: 'Varita',
    ring: 'Anillo',
    wondrous: 'Objeto Maravilloso',
    hextech: 'Hextech',
    memory: 'Fragmento de Memoria',
    component: 'Componente',
    key: 'Llave',
    quest: 'Item de Quest',
  };

  // Crear item desde preset
  const handleCreateFromPreset = (preset: typeof presetItems[0]) => {
    handleOpenCreateModal({
      name: preset.name,
      description: preset.description,
      itemType: preset.itemType,
      rarity: preset.rarity,
      isHextech: preset.isHextech,
      requiresAttunement: preset.requiresAttunement || false,
      origin: preset.characterSpecific ? `Item personal de ${preset.characterSpecific}` : 'Othloria',
    });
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
          <h1 className="font-display text-3xl text-hextech-gold">
            Items y Equipo
          </h1>
          <p className="text-slate-400 mt-2">
            Objetos mágicos, tecnología Hextech y equipo especial
          </p>
        </div>
        <button
          onClick={() => handleOpenCreateModal()}
          className="btn btn-primary flex items-center"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Nuevo Item
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <FunnelIcon className="w-5 h-5 text-slate-400" />
          <span className="text-slate-400 text-sm">Rareza:</span>
          <select
            value={filterRarity}
            onChange={(e) => setFilterRarity(e.target.value as ItemRarity | 'all')}
            className="input py-1 px-2 w-auto"
          >
            <option value="all">Todas</option>
            {Object.entries(rarityLabels).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Items Grid */}
      {items.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <Link
              key={item.id}
              to={`/items/${item.id}`}
              className={`entity-card ${rarityColors[item.rarity] || ''} hover:border-hextech-gold/50 transition-colors block`}
            >
              <div className="entity-card-header">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-slate-500 mb-1">
                      {itemTypeLabels[item.itemType]}
                    </p>
                    <h3 className="font-display text-lg text-slate-200">{item.name}</h3>
                  </div>
                  <span className={`badge ${rarityBadges[item.rarity] || ''}`}>
                    {rarityLabels[item.rarity]}
                  </span>
                </div>
              </div>
              <div className="entity-card-body">
                <p className="text-slate-400 text-sm line-clamp-2">{item.description}</p>
                {item.ownerId && ownerMap.has(item.ownerId) && (
                  <div className="mt-2 flex items-center gap-1.5 text-xs">
                    <UserIcon className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-slate-400">
                      {ownerMap.get(item.ownerId)!.name}
                    </span>
                    <span className={`badge text-[10px] px-1.5 py-0 ${
                      ownerMap.get(item.ownerId)!.type === 'character'
                        ? 'bg-purple-900/50 text-purple-300'
                        : 'bg-emerald-900/50 text-emerald-300'
                    }`}>
                      {ownerMap.get(item.ownerId)!.type === 'character' ? 'PC' : 'NPC'}
                    </span>
                  </div>
                )}
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex gap-2">
                    {item.isHextech && (
                      <span className="badge badge-hextech text-xs">Hextech</span>
                    )}
                    {item.requiresAttunement && (
                      <span className="badge badge-raiz text-xs">Sintonía</span>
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
        /* Preset Items */
        <div>
          <div className="text-center mb-8">
            <p className="text-slate-400">
              Comienza con los items especiales de la campaña.
            </p>
          </div>

          {/* Character-specific items */}
          <div className="mb-8">
            <h2 className="font-display text-xl text-eter-400 mb-4">
              Items de Personajes
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {presetItems.filter(i => i.characterSpecific).map((preset, index) => (
                <div
                  key={index}
                  className={`entity-card border-dashed border-2 hover:border-solid cursor-pointer ${
                    rarityColors[preset.rarity] || 'border-slate-700'
                  }`}
                >
                  <div className="entity-card-header">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xs text-slate-500 mb-1">
                          {itemTypeLabels[preset.itemType]} - {preset.characterSpecific}
                        </p>
                        <h3 className="font-display text-lg text-slate-200">{preset.name}</h3>
                      </div>
                      <span className={`badge ${rarityBadges[preset.rarity] || ''}`}>
                        {rarityLabels[preset.rarity]}
                      </span>
                    </div>
                  </div>
                  <div className="entity-card-body">
                    <p className="text-slate-400 text-sm">{preset.description}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex gap-2">
                        {preset.isHextech && (
                          <span className="badge badge-hextech text-xs">Hextech</span>
                        )}
                        {preset.requiresAttunement && (
                          <span className="badge badge-raiz text-xs">Sintonía</span>
                        )}
                      </div>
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

          {/* General items */}
          <div>
            <h2 className="font-display text-xl text-slate-400 mb-4">
              Items Generales
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {presetItems.filter(i => !i.characterSpecific).map((preset, index) => (
                <div
                  key={index}
                  className={`entity-card border-dashed border-2 hover:border-solid cursor-pointer ${
                    rarityColors[preset.rarity] || 'border-slate-700'
                  }`}
                >
                  <div className="entity-card-header">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xs text-slate-500 mb-1">
                          {itemTypeLabels[preset.itemType]}
                        </p>
                        <h3 className="font-display text-lg text-slate-200">{preset.name}</h3>
                      </div>
                      <span className={`badge ${rarityBadges[preset.rarity] || ''}`}>
                        {rarityLabels[preset.rarity]}
                      </span>
                    </div>
                  </div>
                  <div className="entity-card-body">
                    <p className="text-slate-400 text-sm">{preset.description}</p>
                    <div className="mt-4 flex items-center justify-between">
                      {preset.isHextech && (
                        <span className="badge badge-hextech text-xs">Hextech</span>
                      )}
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
        </div>
      )}

      {/* Hextech Info */}
      <div className="entity-card">
        <div className="entity-card-header">
          <h3 className="font-display text-lg text-hextech-gold flex items-center gap-2">
            <SparklesIcon className="w-5 h-5" />
            Tecnología Hextech
          </h3>
        </div>
        <div className="entity-card-body">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="p-4 bg-slate-800/50 rounded-lg">
              <h4 className="font-medium text-hextech-gold mb-2">Núcleos Hex</h4>
              <p className="text-slate-400">
                Cristales de Icor refinado que alimentan toda la tecnología mágica.
                Su extracción debilita la barrera planar.
              </p>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-lg">
              <h4 className="font-medium text-hextech-gold mb-2">Riesgos de Uso</h4>
              <p className="text-slate-400">
                Los items Hextech pueden causar estados de Glitch.
                La exposición prolongada causa corrupción.
              </p>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-lg">
              <h4 className="font-medium text-hextech-gold mb-2">Niveles de Icor</h4>
              <p className="text-slate-400">
                0-25%: Seguro. 26-50%: Riesgo menor.
                51-75%: Peligroso. 76-100%: Crítico.
              </p>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-lg">
              <h4 className="font-medium text-hextech-gold mb-2">Aether-Dyne</h4>
              <p className="text-slate-400">
                La corporación controla la producción de Hextech.
                Sus items son potentes pero tienen dependencia.
              </p>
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
        title="Crear Nuevo Item"
        subtitle="Añade un objeto mágico o tecnológico"
        size="lg"
      >
        <ItemCreateForm
          onSubmit={handleCreateItem}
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
