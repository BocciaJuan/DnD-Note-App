import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../database';
import { Quest, QuestStatus, CampaignAct } from '../models/types';
import { useQuests } from '../hooks/useDatabase';
import Modal from '../components/common/Modal';
import QuestCreateForm, { QuestCreateData } from '../components/forms/QuestCreateForm';
import { PlusIcon, FunnelIcon } from '@heroicons/react/24/outline';
import AdaptiveImage from '../components/ui/AdaptiveImage';

/**
 * Página de Misiones (Quests)
 * Gestión de quests de "Crónicas del Éter y la Raíz"
 */
export default function QuestsPage() {
  const [quests, setQuests] = useState<Quest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<QuestStatus | 'all'>('all');
  const [filterAct, setFilterAct] = useState<CampaignAct | 'all'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { create } = useQuests();

  const loadQuests = useCallback(() => {
    const filter: { questStatus?: QuestStatus; act?: CampaignAct } = {};
    if (filterStatus !== 'all') filter.questStatus = filterStatus;
    if (filterAct !== 'all') filter.act = filterAct;

    const result = db.getAllQuests(Object.keys(filter).length > 0 ? filter : undefined);
    if (result.success && result.data) {
      setQuests(result.data);
    }
    setIsLoading(false);
  }, [filterStatus, filterAct]);

  useEffect(() => {
    loadQuests();
  }, [loadQuests]);

  // Crear quest
  const handleCreateQuest = async (data: QuestCreateData) => {
    setIsSubmitting(true);
    try {
      const questData = {
        ...data,
        entityType: 'quest' as const,
        tags: [],
        isSecret: data.status === 'hidden',
        startLocationId: '',
        involvedLocationIds: [],
        objectives: [],
        involvedNPCIds: [],
        moralChoices: [],
        rewards: [],
        consequences: [],
        prerequisites: {
          requiredQuestIds: [],
        },
        unlocksQuestIds: [],
        recommendedLevel: {
          min: 1,
          max: 5,
        },
      };

      const result = await create(questData as Omit<Quest, 'id' | 'createdAt' | 'updatedAt'>);

      if (result.success) {
        setIsModalOpen(false);
        loadQuests();
      } else {
        console.error('Error al crear quest:', result.error);
        alert('Error al crear la misión: ' + result.error);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error inesperado al crear la misión');
    } finally {
      setIsSubmitting(false);
    }
  };

  const statusBadges: Record<string, { class: string; label: string }> = {
    available: { class: 'badge-eter', label: 'Disponible' },
    active: { class: 'bg-yellow-900 text-yellow-200', label: 'Activa' },
    completed: { class: 'badge-mycelia', label: 'Completada' },
    failed: { class: 'bg-red-900 text-red-200', label: 'Fallida' },
    hidden: { class: 'bg-slate-700 text-slate-400', label: 'Oculta' },
  };

  const questTypeBadges: Record<string, { class: string; label: string }> = {
    main: { class: 'bg-amber-900 text-amber-200', label: 'Principal' },
    secondary: { class: 'badge-eter', label: 'Secundaria' },
    optional: { class: 'badge-raiz', label: 'Opcional' },
    personal: { class: 'badge-glitch', label: 'Personal' },
  };

  const actLabels: Record<string, string> = {
    act_1: 'Acto I',
    act_2: 'Acto II',
    act_3: 'Acto III',
  };

  // Agrupar quests por estado para la vista organizada
  const activeQuests = quests.filter(q => q.status === 'active');
  const availableQuests = quests.filter(q => q.status === 'available');
  const hiddenQuests = quests.filter(q => q.status === 'hidden');
  const finishedQuests = quests.filter(q => q.status === 'completed' || q.status === 'failed');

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
          <h1 className="font-display text-3xl text-amber-400">
            Misiones de la Campaña
          </h1>
          <p className="text-slate-400 mt-2">
            Quests principales, secundarias y personales
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn btn-primary flex items-center"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Nueva Misión
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <FunnelIcon className="w-5 h-5 text-slate-400" />
          <span className="text-slate-400 text-sm">Estado:</span>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as QuestStatus | 'all')}
            className="input py-1 px-2 w-auto"
          >
            <option value="all">Todos</option>
            <option value="available">Disponible</option>
            <option value="active">Activa</option>
            <option value="completed">Completada</option>
            <option value="failed">Fallida</option>
            <option value="hidden">Oculta</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-400 text-sm">Acto:</span>
          <select
            value={filterAct}
            onChange={(e) => setFilterAct(e.target.value as CampaignAct | 'all')}
            className="input py-1 px-2 w-auto"
          >
            <option value="all">Todos</option>
            <option value="act_1">Acto I - La Disrupción</option>
            <option value="act_2">Acto II - La Escalada</option>
            <option value="act_3">Acto III - La Convergencia</option>
          </select>
        </div>

        <span className="text-slate-500 text-sm ml-auto">
          {quests.length} mision{quests.length !== 1 ? 'es' : ''}
        </span>
      </div>

      {/* Quests organizadas por estado */}
      {quests.length > 0 ? (
        <div className="space-y-8">
          {/* Misiones Activas */}
          {activeQuests.length > 0 && (
            <QuestSection
              title="Misiones Activas"
              titleColor="text-yellow-400"
              quests={activeQuests}
              statusBadges={statusBadges}
              questTypeBadges={questTypeBadges}
              actLabels={actLabels}
              columns={2}
            />
          )}

          {/* Misiones Disponibles */}
          {availableQuests.length > 0 && (
            <QuestSection
              title="Misiones Disponibles"
              titleColor="text-eter-400"
              quests={availableQuests}
              statusBadges={statusBadges}
              questTypeBadges={questTypeBadges}
              actLabels={actLabels}
            />
          )}

          {/* Misiones Ocultas (Solo DM) */}
          {hiddenQuests.length > 0 && (
            <QuestSection
              title="Misiones Ocultas (Solo DM)"
              titleColor="text-slate-500"
              quests={hiddenQuests}
              statusBadges={statusBadges}
              questTypeBadges={questTypeBadges}
              actLabels={actLabels}
            />
          )}

          {/* Misiones Finalizadas */}
          {finishedQuests.length > 0 && (
            <QuestSection
              title="Misiones Finalizadas"
              titleColor="text-slate-400"
              quests={finishedQuests}
              statusBadges={statusBadges}
              questTypeBadges={questTypeBadges}
              actLabels={actLabels}
            />
          )}
        </div>
      ) : (
        <div className="entity-card p-12 text-center">
          <p className="text-slate-400 text-lg mb-4">
            No hay misiones que coincidan con los filtros.
          </p>
          <p className="text-slate-500 text-sm mb-6">
            Prueba cambiando los filtros o crea una nueva misión.
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn btn-primary"
          >
            <PlusIcon className="w-5 h-5 mr-2 inline" />
            Crear Misión
          </button>
        </div>
      )}

      {/* Estructura de la Campaña - referencia rápida */}
      <div className="entity-card">
        <div className="entity-card-header">
          <h3 className="font-display text-lg text-slate-200">
            Estructura de la Campaña
          </h3>
        </div>
        <div className="entity-card-body">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-800/50 rounded-lg border-l-4 border-eter-500">
              <h4 className="font-display text-eter-400 mb-2">Acto I: La Disrupción</h4>
              <p className="text-sm text-slate-400">
                Niveles 1-5. Despertar, descubrimiento de identidades,
                introducción al conflicto Aether-Dyne vs Resistencia.
              </p>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-lg border-l-4 border-raiz-500">
              <h4 className="font-display text-raiz-400 mb-2">Acto II: La Escalada</h4>
              <p className="text-sm text-slate-400">
                Niveles 6-10. Elección de ruta (Neothalassa/Mycelia),
                profundización en el conflicto Vane vs Alaric.
              </p>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-lg border-l-4 border-abismo-purple">
              <h4 className="font-display text-abismo-purple mb-2">Acto III: La Convergencia</h4>
              <p className="text-sm text-slate-400">
                Niveles 11-14. Batalla final, decisión entre
                Orden/Caos o tercera vía, cierre de arcos.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Creación */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Crear Nueva Misión"
        subtitle="Añade una nueva quest a la campaña"
        size="lg"
      >
        <QuestCreateForm
          onSubmit={handleCreateQuest}
          onCancel={() => setIsModalOpen(false)}
          isLoading={isSubmitting}
        />
      </Modal>
    </div>
  );
}

// Sección de quests agrupada
function QuestSection({
  title,
  titleColor,
  quests,
  statusBadges,
  questTypeBadges,
  actLabels,
  columns = 3,
}: {
  title: string;
  titleColor: string;
  quests: Quest[];
  statusBadges: Record<string, { class: string; label: string }>;
  questTypeBadges: Record<string, { class: string; label: string }>;
  actLabels: Record<string, string>;
  columns?: number;
}) {
  const gridClass = columns === 2
    ? 'grid grid-cols-1 md:grid-cols-2 gap-6'
    : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6';

  return (
    <div>
      <h2 className={`font-display text-xl ${titleColor} mb-4`}>
        {title}
      </h2>
      <div className={gridClass}>
        {quests.map((quest) => (
          <QuestCard
            key={quest.id}
            quest={quest}
            statusBadges={statusBadges}
            questTypeBadges={questTypeBadges}
            actLabels={actLabels}
          />
        ))}
      </div>
    </div>
  );
}

// Componente de tarjeta de quest
function QuestCard({
  quest,
  statusBadges,
  questTypeBadges,
  actLabels,
}: {
  quest: Quest;
  statusBadges: Record<string, { class: string; label: string }>;
  questTypeBadges: Record<string, { class: string; label: string }>;
  actLabels: Record<string, string>;
}) {
  return (
    <Link to={`/quests/${quest.id}`} className="entity-card hover:border-hextech-gold/50 transition-colors block">
      {/* Imagen si tiene */}
      {quest.imageUrl && (
        <AdaptiveImage
          src={quest.imageUrl}
          alt={quest.name}
          maxHeight="max-h-44"
          containerClass="-mx-px -mt-px"
          rounded="rounded-t-lg"
        />
      )}
      <div className="entity-card-header">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-slate-500 mb-1">
              {actLabels[quest.associatedAct] || quest.associatedAct}
            </p>
            <h3 className="font-display text-lg text-slate-200">{quest.name}</h3>
          </div>
          <div className="flex gap-2">
            <span className={`badge ${questTypeBadges[quest.questType]?.class || 'badge-eter'}`}>
              {questTypeBadges[quest.questType]?.label}
            </span>
            <span className={`badge ${statusBadges[quest.status]?.class || 'badge-eter'}`}>
              {statusBadges[quest.status]?.label}
            </span>
          </div>
        </div>
      </div>
      <div className="entity-card-body">
        <p className="text-slate-400 text-sm line-clamp-2">{quest.description}</p>

        {/* Objetivos preview */}
        {quest.objectives && quest.objectives.length > 0 && (
          <div className="mt-3">
            <p className="text-xs text-slate-500 mb-1">Objetivos:</p>
            <ul className="text-sm text-slate-400 space-y-1">
              {quest.objectives.slice(0, 3).map((obj, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${obj.isCompleted ? 'bg-lime-500' : 'bg-slate-600'}`} />
                  <span className={`truncate ${obj.isCompleted ? 'line-through text-slate-500' : ''}`}>
                    {obj.description}
                  </span>
                </li>
              ))}
              {quest.objectives.length > 3 && (
                <li className="text-xs text-slate-600">+{quest.objectives.length - 3} más...</li>
              )}
            </ul>
          </div>
        )}

        <div className="mt-4 flex items-center justify-between">
          <div className="flex gap-2">
            {quest.involvesGlitch && (
              <span className="badge badge-glitch text-xs">Glitch</span>
            )}
            {quest.involvesHextech && (
              <span className="badge badge-hextech text-xs">Hextech</span>
            )}
            {quest.involvesAbyssal && (
              <span className="badge badge-abismo text-xs">Abismo</span>
            )}
            {quest.involvesMycelia && (
              <span className="badge badge-mycelia text-xs">Mycelia</span>
            )}
          </div>
          <span className="text-eter-400 text-sm hover:underline">
            Ver detalles →
          </span>
        </div>
      </div>
    </Link>
  );
}
