/**
 * Formulario de edición de Personajes (PCs)
 * Usando react-hook-form y zod para validación
 */

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Character } from '../../models/types';
import { CharacterEditSchema, CharacterEditData } from '../../schemas/validation';
import {
  InputField,
  SelectField,
  TextareaField,
  CheckboxField,
  FormSection,
  TagInput,
} from './FormField';
import {
  UserIcon,
  ShieldCheckIcon,
  SparklesIcon,
  BoltIcon,
  CpuChipIcon,
} from '@heroicons/react/24/outline';

// Opciones para selects
const GLITCH_STATE_OPTIONS = [
  { value: 'none', label: 'Ninguno' },
  { value: 'minor', label: 'Menor - Parpadeo visual' },
  { value: 'moderate', label: 'Moderado - Distorsión de realidad' },
  { value: 'severe', label: 'Severo - Bucle temporal' },
  { value: 'critical', label: 'Crítico - Rasgadura en la realidad' },
];

const CAMPAIGN_ACT_OPTIONS = [
  { value: 'act_1', label: 'Acto I - Las Raíces del Conflicto' },
  { value: 'act_2', label: 'Acto II - Descenso a la Verdad' },
  { value: 'act_3', label: 'Acto III - El Crepúsculo' },
];

const CORRUPTION_TYPE_OPTIONS = [
  { value: 'icor', label: 'Icor - Exposición a Icor refinado' },
  { value: 'hextech', label: 'Hextech - Modificación tecnológica' },
  { value: 'abyssal', label: 'Abismal - Corrupción del Abismo' },
  { value: 'spore', label: 'Esporas - Infección necrótica' },
  { value: 'zestodin', label: 'Zestodin - Parásito' },
];

interface CharacterEditFormProps {
  character?: Character;
  onSubmit: (data: Partial<Character>) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function CharacterEditForm({
  character,
  onSubmit,
  onCancel,
  isLoading = false,
}: CharacterEditFormProps) {
  // Preparar valores por defecto
  const defaultValues: Partial<CharacterEditData> = {
    name: character?.name || '',
    playerName: character?.playerName || '',
    description: character?.description || '',
    notes: character?.notes || '',
    imageUrl: character?.imageUrl || '',
    tags: character?.tags || [],
    isSecret: character?.isSecret || false,
    race: character?.race || '',
    class: character?.class || '',
    subclass: character?.subclass || '',
    level: character?.level || 1,
    experience: character?.experience || 0,
    background: character?.background || '',
    alignment: character?.alignment || 'Neutral',
    abilityScores: character?.abilityScores || {
      strength: 10,
      dexterity: 10,
      constitution: 10,
      intelligence: 10,
      wisdom: 10,
      charisma: 10,
    },
    hitPoints: character?.hitPoints || {
      current: 10,
      maximum: 10,
      temporary: 0,
    },
    armorClass: character?.armorClass || 10,
    proficiencyBonus: character?.proficiencyBonus || 2,
    currentAct: character?.currentAct || 'act_1',
    evolutionPath: character?.evolutionPath || '',
    philosophyChoice: character?.philosophyChoice || '',
    glitchState: character?.glitchState || 'none',
    corruptionTypes: character?.corruptionTypes || [],
    specialItems: character?.specialItems || [],
    unlockedAbilities: character?.unlockedAbilities || [],
    narrativeArc: character?.narrativeArc || {
      act1Goals: [],
      act2Goals: [],
      act3Goals: [],
      currentGoals: [],
      completedGoals: [],
      secrets: [],
      connections: [],
    },
  };

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isDirty },
  } = useForm<CharacterEditData>({
    resolver: zodResolver(CharacterEditSchema),
    defaultValues,
  });

  const watchGlitchState = watch('glitchState');

  const handleFormSubmit = async (data: CharacterEditData) => {
    await onSubmit(data as Partial<Character>);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Información Básica */}
      <FormSection
        title="Información Básica"
        icon={<UserIcon className="w-5 h-5" />}
        description="Datos generales del personaje"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            label="Nombre del Personaje"
            name="name"
            register={register}
            error={errors.name}
            required
            placeholder="Ej: Kaelen Ironforge"
          />
          <InputField
            label="Nombre del Jugador"
            name="playerName"
            register={register}
            error={errors.playerName}
            required
            placeholder="Nombre real del jugador"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField
            label="Raza"
            name="race"
            register={register}
            error={errors.race}
            required
            placeholder="Ej: Goliat, Elfo, Tiefling"
          />
          <InputField
            label="Clase"
            name="class"
            register={register}
            error={errors.class}
            required
            placeholder="Ej: Bárbaro, Druida"
          />
          <InputField
            label="Subclase"
            name="subclass"
            register={register}
            placeholder="Opcional"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField
            label="Nivel"
            name="level"
            type="number"
            register={register}
            error={errors.level}
            min={1}
            max={20}
          />
          <InputField
            label="Experiencia"
            name="experience"
            type="number"
            register={register}
            min={0}
          />
          <InputField
            label="Trasfondo"
            name="background"
            register={register}
            placeholder="Ej: Soldado, Criminal"
          />
        </div>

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
          description="Ocultar este personaje a los jugadores"
        />
      </FormSection>

      {/* Estadísticas D&D */}
      <FormSection
        title="Estadísticas"
        icon={<ShieldCheckIcon className="w-5 h-5" />}
        description="Atributos y puntos de vida"
      >
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <InputField
            label="FUE"
            name="abilityScores.strength"
            type="number"
            register={register}
            min={1}
            max={30}
          />
          <InputField
            label="DES"
            name="abilityScores.dexterity"
            type="number"
            register={register}
            min={1}
            max={30}
          />
          <InputField
            label="CON"
            name="abilityScores.constitution"
            type="number"
            register={register}
            min={1}
            max={30}
          />
          <InputField
            label="INT"
            name="abilityScores.intelligence"
            type="number"
            register={register}
            min={1}
            max={30}
          />
          <InputField
            label="SAB"
            name="abilityScores.wisdom"
            type="number"
            register={register}
            min={1}
            max={30}
          />
          <InputField
            label="CAR"
            name="abilityScores.charisma"
            type="number"
            register={register}
            min={1}
            max={30}
          />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <InputField
            label="PG Actuales"
            name="hitPoints.current"
            type="number"
            register={register}
            min={0}
          />
          <InputField
            label="PG Máximos"
            name="hitPoints.maximum"
            type="number"
            register={register}
            min={1}
          />
          <InputField
            label="CA"
            name="armorClass"
            type="number"
            register={register}
            min={0}
            max={30}
          />
          <InputField
            label="Bonificación de Competencia"
            name="proficiencyBonus"
            type="number"
            register={register}
            min={2}
            max={6}
          />
        </div>
      </FormSection>

      {/* Estado de Campaña */}
      <FormSection
        title="Estado de Campaña"
        icon={<SparklesIcon className="w-5 h-5" />}
        description="Progreso en la historia"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SelectField
            label="Acto Actual"
            name="currentAct"
            register={register}
            options={CAMPAIGN_ACT_OPTIONS}
          />
          <InputField
            label="Camino de Evolución"
            name="evolutionPath"
            register={register}
            placeholder="Ej: Camino del Protector"
          />
        </div>

        <InputField
          label="Elección Filosófica"
          name="philosophyChoice"
          register={register}
          placeholder="Ej: Pacificador, Protector, Vengador"
        />
      </FormSection>

      {/* Campos Específicos del Lore */}
      <FormSection
        title="Estado de Glitch y Corrupción"
        icon={<BoltIcon className="w-5 h-5" />}
        description="Efectos de la Disonancia Aetérica"
        className={watchGlitchState !== 'none' ? `glitch-${watchGlitchState}` : ''}
      >
        <SelectField
          label="Estado de Glitch"
          name="glitchState"
          register={register}
          options={GLITCH_STATE_OPTIONS}
          hint="Nivel de afectación por anomalías temporales"
        />

        <Controller
          name="corruptionTypes"
          control={control}
          render={({ field }) => (
            <div className="form-group">
              <label className="input-label">Tipos de Corrupción</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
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
      </FormSection>

      {/* Habilidades y Items */}
      <FormSection
        title="Habilidades e Items"
        icon={<CpuChipIcon className="w-5 h-5" />}
        description="Capacidades especiales desbloqueadas"
      >
        <Controller
          name="unlockedAbilities"
          control={control}
          render={({ field }) => (
            <TagInput
              label="Habilidades Desbloqueadas"
              value={field.value || []}
              onChange={field.onChange}
              placeholder="Presiona Enter para añadir"
              hint="Habilidades únicas del personaje"
            />
          )}
        />

        <Controller
          name="tags"
          control={control}
          render={({ field }) => (
            <TagInput
              label="Etiquetas"
              value={field.value || []}
              onChange={field.onChange}
              placeholder="Ej: protagonista, transformado"
              hint="Para búsqueda y filtrado"
            />
          )}
        />
      </FormSection>

      {/* Notas del DM */}
      <FormSection
        title="Notas del DM"
        description="Información privada (soporta Markdown)"
      >
        <TextareaField
          label="Notas"
          name="notes"
          register={register}
          rows={6}
          placeholder="Notas privadas sobre el personaje, secretos, planes futuros..."
        />
      </FormSection>

      {/* Botones de acción */}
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
