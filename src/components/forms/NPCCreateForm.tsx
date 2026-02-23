/**
 * Formulario simplificado para CREAR NPCs nuevos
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
import { UserIcon } from '@heroicons/react/24/outline';

const NPCCreateSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido').max(100),
  title: z.string().optional(),
  description: z.string().min(1, 'La descripción es requerida'),
  race: z.string().min(1, 'La raza es requerida'),
  occupation: z.string().optional(),
  npcType: z.enum([
    'ally', 'enemy', 'neutral', 'quest_giver', 'merchant', 'informant', 'boss'
  ]).default('neutral'),
  faction: z.enum([
    'aether_dyne', 'corona', 'resistencia', 'guardianes',
    'branquiales', 'miconidos', 'vane_loyalists', 'alaric_loyalists', 'independent'
  ]).default('independent'),
  glitchState: z.enum(['none', 'minor', 'moderate', 'severe', 'critical']).default('none'),
  challengeRating: z.number().min(0).max(30).optional(),
  hitPoints: z.number().min(1).optional(),
  armorClass: z.number().min(1).max(30).optional(),
  isGlitchResistant: z.boolean().default(false),
  isSecret: z.boolean().default(false),
  notes: z.string().optional(),
});

export type NPCCreateData = z.infer<typeof NPCCreateSchema>;

const NPC_TYPE_OPTIONS = [
  { value: 'ally', label: 'Aliado' },
  { value: 'enemy', label: 'Enemigo' },
  { value: 'neutral', label: 'Neutral' },
  { value: 'quest_giver', label: 'Dador de Misiones' },
  { value: 'merchant', label: 'Comerciante' },
  { value: 'informant', label: 'Informante' },
  { value: 'boss', label: 'Jefe' },
];

const FACTION_OPTIONS = [
  { value: 'aether_dyne', label: 'Aether-Dyne Industries' },
  { value: 'corona', label: 'La Corona de Aethelgard' },
  { value: 'resistencia', label: 'La Resistencia' },
  { value: 'guardianes', label: 'Guardianes de la Naturaleza' },
  { value: 'branquiales', label: 'Los Branquiales' },
  { value: 'miconidos', label: 'Los Micónidos' },
  { value: 'vane_loyalists', label: 'Leales a Lord Vane' },
  { value: 'alaric_loyalists', label: 'Leales a Rey Alaric' },
  { value: 'independent', label: 'Independiente' },
];

const GLITCH_STATE_OPTIONS = [
  { value: 'none', label: 'Sin Glitch' },
  { value: 'minor', label: 'Glitch Menor' },
  { value: 'moderate', label: 'Glitch Moderado' },
  { value: 'severe', label: 'Glitch Severo' },
  { value: 'critical', label: 'Glitch Crítico' },
];

const RACE_OPTIONS = [
  { value: 'Humano', label: 'Humano' },
  { value: 'Elfo', label: 'Elfo' },
  { value: 'Enano', label: 'Enano' },
  { value: 'Medio-Elfo', label: 'Medio-Elfo' },
  { value: 'Tiefling', label: 'Tiefling' },
  { value: 'Gnomo', label: 'Gnomo' },
  { value: 'Medio-Orco', label: 'Medio-Orco' },
  { value: 'Branquial', label: 'Branquial' },
  { value: 'Micónido', label: 'Micónido' },
  { value: 'Golem Hextech', label: 'Golem Hextech' },
  { value: 'Constructo', label: 'Constructo' },
  { value: 'No-muerto', label: 'No-muerto' },
  { value: 'Otro', label: 'Otro' },
];

interface NPCCreateFormProps {
  onSubmit: (data: NPCCreateData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
  prefilledData?: Partial<NPCCreateData>;
}

export default function NPCCreateForm({
  onSubmit,
  onCancel,
  isLoading = false,
  prefilledData,
}: NPCCreateFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NPCCreateData>({
    resolver: zodResolver(NPCCreateSchema),
    defaultValues: {
      name: prefilledData?.name || '',
      title: prefilledData?.title || '',
      description: prefilledData?.description || '',
      race: prefilledData?.race || 'Humano',
      occupation: prefilledData?.occupation || '',
      npcType: prefilledData?.npcType || 'neutral',
      faction: prefilledData?.faction || 'independent',
      glitchState: prefilledData?.glitchState || 'none',
      challengeRating: prefilledData?.challengeRating,
      hitPoints: prefilledData?.hitPoints,
      armorClass: prefilledData?.armorClass,
      isGlitchResistant: prefilledData?.isGlitchResistant || false,
      isSecret: prefilledData?.isSecret || false,
      notes: prefilledData?.notes || '',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <FormSection
        title="Información del NPC"
        icon={<UserIcon className="w-5 h-5" />}
        description="Datos básicos del personaje no jugador"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            label="Nombre"
            name="name"
            register={register}
            error={errors.name}
            required
            placeholder="Ej: Comandante Rictus"
          />
          <InputField
            label="Título"
            name="title"
            register={register}
            placeholder="Ej: CEO de Aether-Dyne"
          />
        </div>

        <TextareaField
          label="Descripción"
          name="description"
          register={register}
          error={errors.description}
          required
          rows={3}
          placeholder="Describe al NPC, su apariencia y personalidad"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SelectField
            label="Raza"
            name="race"
            register={register}
            options={RACE_OPTIONS}
          />
          <SelectField
            label="Tipo de NPC"
            name="npcType"
            register={register}
            options={NPC_TYPE_OPTIONS}
          />
          <SelectField
            label="Facción"
            name="faction"
            register={register}
            options={FACTION_OPTIONS}
          />
        </div>

        <InputField
          label="Ocupación"
          name="occupation"
          register={register}
          placeholder="Ej: Líder Militar, Comerciante, Espía"
        />
      </FormSection>

      <FormSection title="Estadísticas de Combate">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField
            label="Challenge Rating (CR)"
            name="challengeRating"
            type="number"
            register={register}
            placeholder="0-30"
          />
          <InputField
            label="Puntos de Golpe"
            name="hitPoints"
            type="number"
            register={register}
            placeholder="HP total"
          />
          <InputField
            label="Clase de Armadura"
            name="armorClass"
            type="number"
            register={register}
            placeholder="AC"
          />
        </div>
      </FormSection>

      <FormSection title="Estado de Glitch">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SelectField
            label="Estado de Glitch"
            name="glitchState"
            register={register}
            options={GLITCH_STATE_OPTIONS}
          />
          <div className="flex items-center">
            <CheckboxField
              label="Resistente al Glitch"
              name="isGlitchResistant"
              register={register}
              description="El NPC es inmune a efectos de Glitch"
            />
          </div>
        </div>
      </FormSection>

      <FormSection title="Opciones Adicionales">
        <CheckboxField
          label="NPC Secreto"
          name="isSecret"
          register={register}
          description="Oculto para los jugadores hasta ser revelado"
        />

        <TextareaField
          label="Notas del DM"
          name="notes"
          register={register}
          rows={4}
          placeholder="Motivaciones ocultas, secretos, pistas..."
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
            'Crear NPC'
          )}
        </button>
      </div>
    </form>
  );
}
