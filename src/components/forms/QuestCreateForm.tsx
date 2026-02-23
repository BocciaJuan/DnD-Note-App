/**
 * Formulario simplificado para CREAR misiones nuevas
 */

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  InputField,
  SelectField,
  TextareaField,
  CheckboxField,
  FormSection,
} from './FormField';
import { FlagIcon } from '@heroicons/react/24/outline';

const QuestCreateSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido').max(100),
  description: z.string().min(1, 'La descripción es requerida'),
  questType: z.enum(['main', 'secondary', 'optional', 'personal']).default('secondary'),
  status: z.enum(['available', 'active', 'completed', 'failed', 'hidden']).default('available'),
  associatedAct: z.enum(['act_1', 'act_2', 'act_3']).default('act_1'),
  involvesGlitch: z.boolean().default(false),
  involvesHextech: z.boolean().default(false),
  involvesAbyssal: z.boolean().default(false),
  involvesMycelia: z.boolean().default(false),
  notes: z.string().optional(),
});

export type QuestCreateData = z.infer<typeof QuestCreateSchema>;

const QUEST_TYPE_OPTIONS = [
  { value: 'main', label: 'Principal' },
  { value: 'secondary', label: 'Secundaria' },
  { value: 'optional', label: 'Opcional' },
  { value: 'personal', label: 'Personal' },
];

const QUEST_STATUS_OPTIONS = [
  { value: 'available', label: 'Disponible' },
  { value: 'active', label: 'Activa' },
  { value: 'hidden', label: 'Oculta' },
  { value: 'completed', label: 'Completada' },
  { value: 'failed', label: 'Fallida' },
];

const CAMPAIGN_ACT_OPTIONS = [
  { value: 'act_1', label: 'Acto I - La Disrupción' },
  { value: 'act_2', label: 'Acto II - La Escalada' },
  { value: 'act_3', label: 'Acto III - La Convergencia' },
];

interface QuestCreateFormProps {
  onSubmit: (data: QuestCreateData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
  prefilledData?: Partial<QuestCreateData>;
}

export default function QuestCreateForm({
  onSubmit,
  onCancel,
  isLoading = false,
  prefilledData,
}: QuestCreateFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<QuestCreateData>({
    resolver: zodResolver(QuestCreateSchema),
    defaultValues: {
      name: prefilledData?.name || '',
      description: prefilledData?.description || '',
      questType: prefilledData?.questType || 'secondary',
      status: prefilledData?.status || 'available',
      associatedAct: prefilledData?.associatedAct || 'act_1',
      involvesGlitch: prefilledData?.involvesGlitch || false,
      involvesHextech: prefilledData?.involvesHextech || false,
      involvesAbyssal: prefilledData?.involvesAbyssal || false,
      involvesMycelia: prefilledData?.involvesMycelia || false,
      notes: prefilledData?.notes || '',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <FormSection
        title="Información de la Misión"
        icon={<FlagIcon className="w-5 h-5" />}
        description="Datos básicos de la quest"
      >
        <InputField
          label="Nombre de la Misión"
          name="name"
          register={register}
          error={errors.name}
          required
          placeholder="Ej: Despertar en Hollowsrest"
        />

        <TextareaField
          label="Descripción"
          name="description"
          register={register}
          error={errors.description}
          required
          rows={3}
          placeholder="Describe los objetivos y contexto de la misión"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SelectField
            label="Tipo"
            name="questType"
            register={register}
            options={QUEST_TYPE_OPTIONS}
          />
          <SelectField
            label="Estado"
            name="status"
            register={register}
            options={QUEST_STATUS_OPTIONS}
          />
          <SelectField
            label="Acto"
            name="associatedAct"
            register={register}
            options={CAMPAIGN_ACT_OPTIONS}
          />
        </div>
      </FormSection>

      <FormSection title="Elementos Involucrados">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <CheckboxField
            label="Involucra Glitch"
            name="involvesGlitch"
            register={register}
            description="Anomalías temporales"
          />
          <CheckboxField
            label="Involucra Hextech"
            name="involvesHextech"
            register={register}
            description="Tecnología mágica"
          />
          <CheckboxField
            label="Involucra Abismo"
            name="involvesAbyssal"
            register={register}
            description="Corrupción abismal"
          />
          <CheckboxField
            label="Involucra Mycelia"
            name="involvesMycelia"
            register={register}
            description="Colonia de hongos"
          />
        </div>
      </FormSection>

      <FormSection title="Notas del DM">
        <TextareaField
          label="Notas"
          name="notes"
          register={register}
          rows={4}
          placeholder="Notas privadas, secretos, pistas..."
        />
      </FormSection>

      <div className="flex justify-end gap-3 pt-6 border-t border-slate-700">
        <button
          type="button"
          onClick={onCancel}
          className="btn btn-secondary"
          disabled={isLoading}
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <span className="spinner mr-2" />
              Creando...
            </>
          ) : (
            'Crear Misión'
          )}
        </button>
      </div>
    </form>
  );
}
