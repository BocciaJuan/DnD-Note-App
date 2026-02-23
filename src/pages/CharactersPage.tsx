import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../database';
import { Character, GlitchState, CampaignAct } from '../models/types';
import { useCharacters } from '../hooks/useDatabase';
import Modal from '../components/common/Modal';
import CharacterCreateForm, { CharacterCreateData } from '../components/forms/CharacterCreateForm';
import { PlusIcon, PhotoIcon, CubeIcon } from '@heroicons/react/24/outline';
import AdaptiveImage from '../components/ui/AdaptiveImage';

// Mapeo de nombres de personaje a sus imágenes
const CHARACTER_IMAGE_MAP: Record<string, string> = {
  'Kaelen': '/images/characters/Kaelen.png',
  'Kael': '/images/characters/Kaelen.png',
  'Lyra': '/images/characters/Lyra.png',
  'Espora': '/images/characters/Lyra.png',
  'Zephyr': '/images/characters/Zephyr.png',
  'Tormenta': '/images/characters/Zephyr.png',
  'Tinker': '/images/characters/Tinker.png',
  'Gears': '/images/characters/Tinker.png',
  'Vesper': '/images/characters/Vesper.png',
  'Sombra': '/images/characters/Vesper.png',
};

// Función para obtener imagen de personaje basado en nombre
const getCharacterImage = (name: string, imageUrl?: string): string | undefined => {
  if (imageUrl) return imageUrl;
  // Buscar en el mapeo por coincidencia parcial
  for (const [key, path] of Object.entries(CHARACTER_IMAGE_MAP)) {
    if (name.toLowerCase().includes(key.toLowerCase())) {
      return path;
    }
  }
  return undefined;
};

/**
 * Página de Personajes Jugables (PCs)
 * Gestión de los 5 personajes principales de "Crónicas del Éter y la Raíz"
 */
export default function CharactersPage() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [prefilledData, setPrefilledData] = useState<(Partial<CharacterCreateData> & { imageUrl?: string }) | undefined>();

  const { create } = useCharacters();
  const [itemCountMap, setItemCountMap] = useState<Map<string, number>>(new Map());

  const loadCharacters = useCallback(() => {
    const result = db.getAllCharacters();
    if (result.success && result.data) {
      setCharacters(result.data);
      // Build item count map for all characters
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
  }, []);

  useEffect(() => {
    loadCharacters();
  }, [loadCharacters]);

  // Abrir modal para nuevo personaje
  const handleOpenCreateModal = (prefilled?: Partial<CharacterCreateData> & { imageUrl?: string }) => {
    setPrefilledData(prefilled);
    setIsModalOpen(true);
  };

  // Crear personaje
  const handleCreateCharacter = async (data: CharacterCreateData) => {
    setIsSubmitting(true);
    try {
      // Construir objeto completo usando los valores del formulario
      // Obtener imageUrl del prefilled data o buscar por nombre
      const imageUrl = prefilledData?.imageUrl || getCharacterImage(data.name);

      const characterData = {
        name: data.name,
        playerName: data.playerName,
        race: data.race,
        class: data.class,
        subclass: data.subclass || '',
        level: data.level,
        background: data.background || '',
        description: data.description || '',
        glitchState: data.glitchState,
        currentAct: data.currentAct,
        entityType: 'character' as const,
        notes: '',
        tags: [],
        isSecret: false,
        alignment: data.alignment || 'N',
        experience: data.experience || 0,
        imageUrl: imageUrl || '',
        // Ability scores del formulario
        abilityScores: {
          strength: data.strength || 10,
          dexterity: data.dexterity || 10,
          constitution: data.constitution || 10,
          intelligence: data.intelligence || 10,
          wisdom: data.wisdom || 10,
          charisma: data.charisma || 10,
        },
        // Hit points del formulario
        hitPoints: {
          current: data.hitPointsCurrent || data.hitPointsMax || 10,
          maximum: data.hitPointsMax || 10,
          temporary: data.hitPointsTemp || 0,
        },
        // Combat stats del formulario
        armorClass: data.armorClass || 10,
        proficiencyBonus: data.proficiencyBonus || Math.ceil((data.level || 1) / 4) + 1,
        // Campos adicionales con valores por defecto
        corruptionTypes: [],
        specialItems: [],
        unlockedAbilities: [],
        narrativeArc: {
          act1Goals: [],
          act2Goals: [],
          act3Goals: [],
          currentGoals: [],
          completedGoals: [],
          secrets: [],
          connections: [],
        },
        factionRelations: {},
      };

      const result = await create(characterData as Omit<Character, 'id' | 'createdAt' | 'updatedAt'>);

      if (result.success) {
        setIsModalOpen(false);
        setPrefilledData(undefined);
        loadCharacters(); // Recargar la lista
      } else {
        console.error('Error al crear personaje:', result.error);
        alert('Error al crear el personaje: ' + result.error);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error inesperado al crear el personaje');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Personajes predefinidos de la campaña
  const presetCharacters: Array<{
    name: string;
    title: string;
    race: string;
    class: string;
    description: string;
    glitchState: GlitchState;
    playerName: string;
    background: string;
    imageUrl: string;
  }> = [
    {
      name: 'Kaelen "Kael" Ironheart',
      title: 'El Grandote Bondadoso',
      race: 'Goliat',
      class: 'Bárbaro / Paladín',
      description: 'De Bestia a Guardián. Experimento de Aether-Dyne que busca redención.',
      glitchState: 'minor',
      playerName: 'Jugador 1',
      background: 'Experimento de Laboratorio',
      imageUrl: '/images/characters/Kaelen.png',
    },
    {
      name: 'Lyra "Espora" Nightshade',
      title: 'El Druida de la Muerte',
      race: 'Elfo del Bosque',
      class: 'Druida / Clérigo',
      description: 'El Sanador Cínico. Inmune a esporas, profeta de la podredumbre.',
      glitchState: 'none',
      playerName: 'Jugador 2',
      background: 'Ermitaño',
      imageUrl: '/images/characters/Lyra.png',
    },
    {
      name: 'Zephyr "Tormenta" Blackforge',
      title: 'El Artillero Inestable',
      race: 'Tiefling',
      class: 'Hechicero / Artificiero',
      description: 'El Catalizador del Caos. Fusionado con un cañón arcano experimental.',
      glitchState: 'moderate',
      playerName: 'Jugador 3',
      imageUrl: '/images/characters/Zephyr.png',
      background: 'Artesano de Gremio',
    },
    {
      name: 'Tinker "Gears" Cogsworth',
      title: 'El Pequeño Ingenioso',
      race: 'Gnomo',
      class: 'Artificiero',
      description: 'El Hacker de la Red Ley. Genio técnico que descubrió los secretos de Aether-Dyne.',
      glitchState: 'none',
      playerName: 'Jugador 4',
      background: 'Técnico de Aether-Dyne',
      imageUrl: '/images/characters/Tinker.png',
    },
    {
      name: 'Vesper "Sombra" Moonwhisper',
      title: 'El Carismático Seductor',
      race: 'Cambiante',
      class: 'Bardo',
      description: 'La Máscara de Mil Rostros. Espía político con identidad secreta.',
      glitchState: 'minor',
      playerName: 'Jugador 5',
      background: 'Charlatán',
      imageUrl: '/images/characters/Vesper.png',
    },
  ];

  const getGlitchBadge = (state: string) => {
    const badges: Record<string, string> = {
      none: 'badge-eter',
      minor: 'badge-glitch',
      moderate: 'badge-raiz',
      severe: 'badge-abismo',
      critical: 'bg-white text-black',
    };
    return badges[state] || 'badge-eter';
  };

  // Crear personaje desde preset
  const handleCreateFromPreset = (preset: typeof presetCharacters[0]) => {
    handleOpenCreateModal({
      name: preset.name,
      race: preset.race,
      class: preset.class,
      description: preset.description,
      glitchState: preset.glitchState,
      playerName: preset.playerName,
      background: preset.background,
      level: 1,
      currentAct: 'act_1',
      imageUrl: preset.imageUrl,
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
          <h1 className="font-display text-3xl text-eter-400 icor-text">
            Personajes Jugables
          </h1>
          <p className="text-slate-400 mt-2">
            Los 5 protagonistas de Crónicas del Éter y la Raíz
          </p>
        </div>
        <button
          onClick={() => handleOpenCreateModal()}
          className="btn btn-primary flex items-center"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Nuevo Personaje
        </button>
      </div>

      {/* Character Grid */}
      {characters.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {characters.map((char) => {
            const charImage = getCharacterImage(char.name, char.imageUrl);
            return (
              <Link
                key={char.id}
                to={`/characters/${char.id}`}
                className={`entity-card glitch-${char.glitchState} hover:border-eter-500/50 transition-colors block`}
              >
                {/* Imagen del personaje */}
                <div className="-mx-4 -mt-4 mb-4">
                  {charImage ? (
                    <AdaptiveImage
                      src={charImage}
                      alt={char.name}
                      maxHeight="max-h-56"
                      rounded="rounded-t-lg"
                    />
                  ) : (
                    <div className="h-48 bg-slate-800 overflow-hidden rounded-t-lg flex items-center justify-center">
                      <PhotoIcon className="w-16 h-16 text-slate-600" />
                    </div>
                  )}
                </div>

                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-display text-lg text-slate-200">{char.name}</h3>
                    <p className="text-sm text-slate-500">{char.race} - {char.class}</p>
                  </div>
                  <span className={`badge ${getGlitchBadge(char.glitchState)}`}>
                    Nv {char.level}
                  </span>
                </div>

                <p className="text-slate-400 text-sm line-clamp-2 mt-2">{char.description}</p>

                {/* Stats rápidos */}
                <div className="mt-3 flex items-center gap-4 text-xs">
                  <span className="text-red-400">
                    HP: {char.hitPoints?.current || 0}/{char.hitPoints?.maximum || 0}
                  </span>
                  <span className="text-blue-400">
                    CA: {char.armorClass || 10}
                  </span>
                  <span className="text-slate-500">
                    Acto {char.currentAct?.replace('act_', '')}
                  </span>
                  {(itemCountMap.get(char.id) || 0) > 0 && (
                    <span className="flex items-center gap-1 text-hextech-gold">
                      <CubeIcon className="w-3 h-3" />
                      {itemCountMap.get(char.id)}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        /* Preset Characters */
        <div>
          <div className="text-center mb-8">
            <p className="text-slate-400">
              Comienza con los personajes predefinidos de la campaña o crea los tuyos propios.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {presetCharacters.map((preset, index) => (
              <div
                key={index}
                className={`entity-card border-dashed border-2 border-slate-700 hover:border-eter-500/50 cursor-pointer glitch-${preset.glitchState} overflow-hidden`}
              >
                {/* Imagen del personaje */}
                <div className="-mx-4 -mt-4 mb-4">
                  <AdaptiveImage
                    src={preset.imageUrl}
                    alt={preset.name}
                    maxHeight="max-h-56"
                    rounded="rounded-t-lg"
                    imgClass="opacity-80 hover:opacity-100 transition-opacity"
                  />
                </div>

                <div className="entity-card-header p-0 pb-2">
                  <p className="text-xs text-eter-400 mb-1">{preset.title}</p>
                  <h3 className="font-display text-lg text-slate-200">{preset.name}</h3>
                  <p className="text-sm text-slate-500">{preset.race} - {preset.class}</p>
                </div>
                <div className="entity-card-body p-0 pt-2">
                  <p className="text-slate-400 text-sm">{preset.description}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className={`badge ${getGlitchBadge(preset.glitchState)}`}>
                      {preset.glitchState === 'none' ? 'Sin Glitch' : `Glitch: ${preset.glitchState}`}
                    </span>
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

      {/* Character Roles Legend */}
      <div className="entity-card">
        <div className="entity-card-header">
          <h3 className="font-display text-lg text-slate-200">
            Roles y Evoluciones
          </h3>
        </div>
        <div className="entity-card-body">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div className="p-3 bg-slate-800/50 rounded">
              <p className="font-medium text-eter-400">Kaelen - Tanque</p>
              <p className="text-slate-500">Pacificador (Grappler) o Protector (Wall)</p>
            </div>
            <div className="p-3 bg-slate-800/50 rounded">
              <p className="font-medium text-lime-400">Lyra - Sanador</p>
              <p className="text-slate-500">Sanador Sombrío o Necromante Utilitario</p>
            </div>
            <div className="p-3 bg-slate-800/50 rounded">
              <p className="font-medium text-glitch-magenta">Zephyr - DPS</p>
              <p className="text-slate-500">Modo Francotirador o Modo Cataclismo</p>
            </div>
            <div className="p-3 bg-slate-800/50 rounded">
              <p className="font-medium text-hextech-gold">Tinker - Soporte Técnico</p>
              <p className="text-slate-500">Ludismo o Tecnocracia</p>
            </div>
            <div className="p-3 bg-slate-800/50 rounded">
              <p className="font-medium text-raiz-400">Vesper - Face/Espía</p>
              <p className="text-slate-500">Diplomacia, Infiltración, Manipulación</p>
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
        title="Crear Nuevo Personaje"
        subtitle="Añade un nuevo personaje jugable a la campaña"
        size="lg"
      >
        <CharacterCreateForm
          onSubmit={handleCreateCharacter}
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
