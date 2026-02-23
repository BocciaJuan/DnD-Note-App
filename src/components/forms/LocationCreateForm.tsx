/**
 * Formulario simplificado para CREAR locaciones nuevas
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
import { MapPinIcon } from '@heroicons/react/24/outline';

const LocationCreateSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido').max(100),
  description: z.string().min(1, 'La descripción es requerida'),
  locationType: z.enum([
    'ciudad', 'pueblo', 'dungeon', 'wilderness',
    'subterranean', 'underwater', 'facility', 'sacred'
  ]).default('pueblo'),
  associatedAct: z.enum(['act_1', 'act_2', 'act_3']).default('act_1'),
  glitchIntensity: z.enum(['none', 'minor', 'moderate', 'severe', 'critical']).default('none'),
  isGlitchZone: z.boolean().default(false),
  hasNucleos: z.boolean().default(false),
  climate: z.string().optional(),
  terrain: z.string().optional(),
  notes: z.string().optional(),
});

export type LocationCreateData = z.infer<typeof LocationCreateSchema>;

const LOCATION_TYPE_OPTIONS = [
  { value: 'ciudad', label: 'Ciudad' },
  { value: 'pueblo', label: 'Pueblo' },
  { value: 'dungeon', label: 'Mazmorra' },
  { value: 'wilderness', label: 'Tierras Salvajes' },
  { value: 'subterranean', label: 'Subterráneo' },
  { value: 'underwater', label: 'Submarino' },
  { value: 'facility', label: 'Instalación' },
  { value: 'sacred', label: 'Lugar Sagrado' },
];

const GLITCH_INTENSITY_OPTIONS = [
  { value: 'none', label: 'Sin Glitch' },
  { value: 'minor', label: 'Glitch Menor' },
  { value: 'moderate', label: 'Glitch Moderado' },
  { value: 'severe', label: 'Glitch Severo' },
  { value: 'critical', label: 'Glitch Crítico' },
];

const CAMPAIGN_ACT_OPTIONS = [
  { value: 'act_1', label: 'Acto I - La Disrupción' },
  { value: 'act_2', label: 'Acto II - La Escalada' },
  { value: 'act_3', label: 'Acto III - La Convergencia' },
];

interface LocationCreateFormProps {
  onSubmit: (data: LocationCreateData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
  prefilledData?: Partial<LocationCreateData>;
}

export default function LocationCreateForm({
  onSubmit,
  onCancel,
  isLoading = false,
  prefilledData,
}: LocationCreateFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LocationCreateData>({
    resolver: zodResolver(LocationCreateSchema),
    defaultValues: {
      name: prefilledData?.name || '',
      description: prefilledData?.description || '',
      locationType: prefilledData?.locationType || 'pueblo',
      associatedAct: prefilledData?.associatedAct || 'act_1',
      glitchIntensity: prefilledData?.glitchIntensity || 'none',
      isGlitchZone: prefilledData?.isGlitchZone || false,
      hasNucleos: prefilledData?.hasNucleos || false,
      climate: prefilledData?.climate || '',
      terrain: prefilledData?.terrain || '',
      notes: prefilledData?.notes || '',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <FormSection
        title="Información de la Locación"
        icon={<MapPinIcon className="w-5 h-5" />}
        description="Datos básicos del lugar"
      >
        <InputField
          label="Nombre"
          name="name"
          register={register}
          error={errors.name}
          required
          placeholder="Ej: Hollowsrest, Neothalassa"
        />

        <TextareaField
          label="Descripción"
          name="description"
          register={register}
          error={errors.description}
          required
          rows={3}
          placeholder="Describe el lugar, su atmósfera y características"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SelectField
            label="Tipo de Locación"
            name="locationType"
            register={register}
            options={LOCATION_TYPE_OPTIONS}
          />
          <SelectField
            label="Acto Asociado"
            name="associatedAct"
            register={register}
            options={CAMPAIGN_ACT_OPTIONS}
          />
          <SelectField
            label="Intensidad de Glitch"
            name="glitchIntensity"
            register={register}
            options={GLITCH_INTENSITY_OPTIONS}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            label="Clima"
            name="climate"
            register={register}
            placeholder="Ej: Húmedo, Templado, Árido"
          />
          <InputField
            label="Terreno"
            name="terrain"
            register={register}
            placeholder="Ej: Pantano, Bosque, Urbano"
          />
        </div>
      </FormSection>

      <FormSection title="Características Especiales">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CheckboxField
            label="Zona de Glitch Activa"
            name="isGlitchZone"
            register={register}
            description="Las anomalías temporales están activas"
          />
          <CheckboxField
            label="Presencia de Núcleos Hex"
            name="hasNucleos"
            register={register}
            description="Hay extracción de Icor activa"
          />
        </div>
      </FormSection>

      <FormSection title="Notas del DM">
        <TextareaField
          label="Notas"
          name="notes"
          register={register}
          rows={4}
          placeholder="Secretos, encuentros, pistas ocultas..."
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
            'Crear Locación'
          )}
        </button>
      </div>
    </form>
  );
}
