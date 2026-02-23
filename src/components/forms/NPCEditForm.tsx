/**
 * Formulario de edición de NPCs
 * Usando react-hook-form y zod para validación
 */

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { NPC } from '../../models/types';
import { NPCEditSchema, NPCEditData } from '../../schemas/validation';
import {
  InputField,
  SelectField,
  TextareaField,
  CheckboxField,
  RangeField,
  FormSection,
  TagInput,
} from './FormField';
import {
  UserIcon,
  ShieldCheckIcon,
  BoltIcon,
  ChatBubbleBottomCenterTextIcon,
  CpuChipIcon,
} from '@heroicons/react/24/outline';

// Opciones para selects
const GLITCH_STATE_OPTIONS = [
  { value: 'none', label: 'Ninguno' },
  { value: 'minor', label: 'Menor' },
  { value: 'moderate', label: 'Moderado' },
  { value: 'severe', label: 'Severo' },
  { value: 'critical', label: 'Crítico' },
];

const NPC_TYPE_OPTIONS = [
  { value: 'ally', label: 'Aliado' },
  { value: 'enemy', label: 'Enemigo' },
  { value: 'neutral', label: 'Neutral' },
  { value: 'quest_giver', label: 'Dador de Misiones' },
  { value: 'merchant', label: 'Mercader' },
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

const CORRUPTION_TYPE_OPTIONS = [
  { value: 'icor', label: 'Icor' },
  { value: 'hextech', label: 'Hextech' },
  { value: 'abyssal', label: 'Abismal' },
  { value: 'spore', label: 'Esporas' },
  { value: 'zestodin', label: 'Zestodin' },
];

interface NPCEditFormProps {
  npc?: NPC;
  onSubmit: (data: Partial<NPC>) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function NPCEditForm({
  npc,
  onSubmit,
  onCancel,
  isLoading = false,
}: NPCEditFormProps) {
  const defaultValues: Partial<NPCEditData> = {
    name: npc?.name || '',
    title: npc?.title || '',
    description: npc?.description || '',
    notes: npc?.notes || '',
    imageUrl: npc?.imageUrl || '',
    tags: npc?.tags || [],
    isSecret: npc?.isSecret || false,
    race: npc?.race || '',
    occupation: npc?.occupation || '',
    npcType: npc?.npcType || 'neutral',
    faction: npc?.faction || 'independent',
    currentLocationId: npc?.currentLocationId || '',
    homeLocationId: npc?.homeLocationId || '',
    challengeRating: npc?.challengeRating,
    hitPoints: npc?.hitPoints,
    armorClass: npc?.armorClass,
    glitchState: npc?.glitchState || 'none',
    corruptionTypes: npc?.corruptionTypes || [],
    isGlitchResistant: npc?.isGlitchResistant || false,
    hextechModifications: npc?.hextechModifications,
    zestodinInfection: npc?.zestodinInfection,
    personality: npc?.personality || [],
    motivations: npc?.motivations || [],
    fears: npc?.fears || [],
    secrets: npc?.secrets || [],
    allies: npc?.allies || [],
    enemies: npc?.enemies || [],
    questsGiven: npc?.questsGiven || [],
    questsInvolved: npc?.questsInvolved || [],
    keyDialogues: npc?.keyDialogues || [],
  };

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isDirty },
  } = useForm<NPCEditData>({
    resolver: zodResolver(NPCEditSchema),
    defaultValues,
  });

  const watchGlitchState = watch('glitchState');
  const watchNpcType = watch('npcType');

  const handleFormSubmit = async (data: NPCEditData) => {
    await onSubmit(data as Partial<NPC>);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Información Básica */}
      <FormSection
        title="Información Básica"
        icon={<UserIcon className="w-5 h-5" />}
        description="Datos generales del NPC"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            label="Nombre"
            name="name"
            register={register}
            error={errors.name}
            required
            placeholder="Ej: Valeria Aether"
          />
          <InputField
            label="Título"
            name="title"
            register={register}
            placeholder="Ej: Comandante, Maestra"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField
            label="Raza"
            name="race"
            register={register}
            error={errors.race}
            required
            placeholder="Ej: Humano, Elfo"
          />
          <InputField
            label="Ocupación"
            name="occupation"
            register={register}
            error={errors.occupation}
            required
            placeholder="Ej: Capitán de la Guardia"
          />
          <SelectField
            label="Tipo de NPC"
            name="npcType"
            register={register}
            options={NPC_TYPE_OPTIONS}
          />
        </div>

        <SelectField
          label="Facción"
          name="faction"
          register={register}
          options={FACTION_OPTIONS}
        />

        <TextareaField
          label="Descripción"
          name="description"
          register={register}
          rows={3}
          placeholder="Descripción física y de personalidad"
        />

        <CheckboxField
          label="Información Secreta"
          name="isSecret"
          register={register}
          description="Ocultar este NPC a los jugadores"
        />
      </FormSection>

      {/* Estadísticas de Combate (solo si es enemigo o boss) */}
      {(watchNpcType === 'enemy' || watchNpcType === 'boss') && (
        <FormSection
          title="Estadísticas de Combate"
          icon={<ShieldCheckIcon className="w-5 h-5" />}
          description="Para encuentros de combate"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InputField
              label="CR (Desafío)"
              name="challengeRating"
              type="number"
              register={register}
              min={0}
              max={30}
              step={0.25}
            />
            <InputField
              label="Puntos de Golpe"
              name="hitPoints"
              type="number"
              register={register}
              min={1}
            />
            <InputField
              label="Clase de Armadura"
              name="armorClass"
              type="number"
              register={register}
              min={0}
              max={30}
            />
          </div>
        </FormSection>
      )}

      {/* Estado de Glitch */}
      <FormSection
        title="Estado de Glitch y Corrupción"
        icon={<BoltIcon className="w-5 h-5" />}
        description="Efectos de la Disonancia Aetérica"
        className={watchGlitchState !== 'none' ? `glitch-${watchGlitchState}` : ''}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SelectField
            label="Estado de Glitch"
            name="glitchState"
            register={register}
            options={GLITCH_STATE_OPTIONS}
          />
          <CheckboxField
            label="Resistente al Glitch"
            name="isGlitchResistant"
            register={register}
            description="Como los miembros de La Resistencia"
          />
        </div>

        <Controller
          name="corruptionTypes"
          control={control}
          render={({ field }) => (
            <div className="form-group">
              <label className="input-label">Tipos de Corrupción</label>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                {CORRUPTION_TYPE_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className="flex items-center gap-2 p-2 bg-slate-800 rounded cursor-pointer hover:bg-slate-700"
                  >
                    <input
                      type="checkbox"
                      checked={field.value?.includes(opt.value as never) || false}
                      onChange={(e) => {
                        const newValue = e.target.checked
                          ? [...(field.value || []), opt.value]
                          : (field.value || []).filter((v: string) => v !== opt.value);
                        field.onChange(newValue);
                      }}
                      className="h-4 w-4 rounded border-slate-600 bg-slate-800 text-eter-500"
                    />
                    <span className="text-sm text-slate-300">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
        />

        {/* Modificaciones Hextech */}
        <div className="p-3 bg-slate-800/50 rounded-lg border-l-4 border-hextech-gold">
          <h4 className="text-sm font-medium text-hextech-gold mb-3">Modificaciones Hextech</h4>
          <div className="space-y-3">
            <CheckboxField
              label="Tiene Servo-Armadura"
              name="hextechModifications.hasServoArmor"
              register={register}
            />
            <RangeField
              label="Nivel de Dependencia Hextech"
              name="hextechModifications.dependencyLevel"
              register={register}
              min={0}
              max={100}
              colorClass="text-hextech-gold"
            />
          </div>
        </div>
      </FormSection>

      {/* Personalidad */}
      <FormSection
        title="Personalidad y Motivaciones"
        icon={<ChatBubbleBottomCenterTextIcon className="w-5 h-5" />}
        description="Rasgos de carácter"
      >
        <Controller
          name="personality"
          control={control}
          render={({ field }) => (
            <TagInput
              label="Rasgos de Personalidad"
              value={field.value || []}
              onChange={field.onChange}
              placeholder="Ej: Desconfiado, Leal, Calculador"
            />
          )}
        />

        <Controller
          name="motivations"
          control={control}
          render={({ field }) => (
            <TagInput
              label="Motivaciones"
              value={field.value || []}
              onChange={field.onChange}
              placeholder="¿Qué impulsa a este NPC?"
            />
          )}
        />

        <Controller
          name="fears"
          control={control}
          render={({ field }) => (
            <TagInput
              label="Miedos"
              value={field.value || []}
              onChange={field.onChange}
              placeholder="¿Qué teme este NPC?"
            />
          )}
        />

        <Controller
          name="secrets"
          control={control}
          render={({ field }) => (
            <TagInput
              label="Secretos"
              value={field.value || []}
              onChange={field.onChange}
              placeholder="Secretos que guarda el NPC"
            />
          )}
        />
      </FormSection>

      {/* Etiquetas */}
      <FormSection
        title="Clasificación"
        icon={<CpuChipIcon className="w-5 h-5" />}
      >
        <Controller
          name="tags"
          control={control}
          render={({ field }) => (
            <TagInput
              label="Etiquetas"
              value={field.value || []}
              onChange={field.onChange}
              placeholder="Para búsqueda y filtrado"
            />
          )}
        />
      </FormSection>

      {/* Notas */}
      <FormSection title="Notas del DM" description="Información privada (soporta Markdown)">
        <TextareaField
          label="Notas"
          name="notes"
          register={register}
          rows={6}
          placeholder="Planes futuros, información secreta..."
        />
      </FormSection>

      {/* Botones */}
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
          disabled={isLoading || !isDirty}
        >
          {isLoading ? (
            <>
              <span className="spinner mr-2" />
              Guardando...
            </>
          ) : (
            'Guardar Cambios'
          )}
        </button>
      </div>
    </form>
  );
}
