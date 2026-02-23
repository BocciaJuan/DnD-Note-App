/**
 * Formulario completo para CREAR personajes nuevos
 * Con estadísticas D&D 5e completas
 * Usando react-hook-form y zod para validación
 */

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  InputField,
  SelectField,
  TextareaField,
  FormSection,
} from './FormField';
import { UserIcon, ShieldCheckIcon, HeartIcon, SparklesIcon } from '@heroicons/react/24/outline';

// Schema completo para creación de personajes D&D 5e
const CharacterCreateSchema = z.object({
  // Información básica
  name: z.string().min(1, 'El nombre es requerido').max(100),
  playerName: z.string().min(1, 'El nombre del jugador es requerido'),
  race: z.string().min(1, 'La raza es requerida'),
  class: z.string().min(1, 'La clase es requerida'),
  subclass: z.string().optional(),
  level: z.coerce.number().min(1).max(20).default(1),
  background: z.string().optional(),
  alignment: z.string().optional(),
  description: z.string().optional(),

  // Ability Scores (D&D 5e stats)
  strength: z.coerce.number().min(1).max(30).default(10),
  dexterity: z.coerce.number().min(1).max(30).default(10),
  constitution: z.coerce.number().min(1).max(30).default(10),
  intelligence: z.coerce.number().min(1).max(30).default(10),
  wisdom: z.coerce.number().min(1).max(30).default(10),
  charisma: z.coerce.number().min(1).max(30).default(10),

  // Combat stats
  hitPointsMax: z.coerce.number().min(1).default(10),
  hitPointsCurrent: z.coerce.number().min(0).optional(),
  hitPointsTemp: z.coerce.number().min(0).default(0),
  armorClass: z.coerce.number().min(1).max(30).default(10),
  speed: z.coerce.number().min(0).default(30),
  proficiencyBonus: z.coerce.number().min(2).max(6).default(2),

  // Campaign state
  glitchState: z.enum(['none', 'minor', 'moderate', 'severe', 'critical']).default('none'),
  currentAct: z.enum(['act_1', 'act_2', 'act_3']).default('act_1'),
  experience: z.coerce.number().min(0).default(0),
});

export type CharacterCreateData = z.infer<typeof CharacterCreateSchema>;

const GLITCH_STATE_OPTIONS = [
  { value: 'none', label: 'Ninguno' },
  { value: 'minor', label: 'Menor' },
  { value: 'moderate', label: 'Moderado' },
  { value: 'severe', label: 'Severo' },
  { value: 'critical', label: 'Crítico' },
];

const CAMPAIGN_ACT_OPTIONS = [
  { value: 'act_1', label: 'Acto I - Las Raíces del Conflicto' },
  { value: 'act_2', label: 'Acto II - Descenso a la Verdad' },
  { value: 'act_3', label: 'Acto III - El Crepúsculo' },
];

const RACE_OPTIONS = [
  { value: 'Humano', label: 'Humano' },
  { value: 'Elfo', label: 'Elfo' },
  { value: 'Enano', label: 'Enano' },
  { value: 'Medio-Elfo', label: 'Medio-Elfo' },
  { value: 'Tiefling', label: 'Tiefling' },
  { value: 'Goliat', label: 'Goliat' },
  { value: 'Gnomo', label: 'Gnomo' },
  { value: 'Medio-Orco', label: 'Medio-Orco' },
  { value: 'Draconato', label: 'Draconato' },
  { value: 'Halfling', label: 'Halfling' },
  { value: 'Otro', label: 'Otro' },
];

const CLASS_OPTIONS = [
  { value: 'Bárbaro', label: 'Bárbaro' },
  { value: 'Bardo', label: 'Bardo' },
  { value: 'Clérigo', label: 'Clérigo' },
  { value: 'Druida', label: 'Druida' },
  { value: 'Guerrero', label: 'Guerrero' },
  { value: 'Monje', label: 'Monje' },
  { value: 'Paladín', label: 'Paladín' },
  { value: 'Explorador', label: 'Explorador' },
  { value: 'Pícaro', label: 'Pícaro' },
  { value: 'Hechicero', label: 'Hechicero' },
  { value: 'Brujo', label: 'Brujo' },
  { value: 'Mago', label: 'Mago' },
  { value: 'Artífice', label: 'Artífice' },
];

const ALIGNMENT_OPTIONS = [
  { value: 'LG', label: 'Legal Bueno' },
  { value: 'NG', label: 'Neutral Bueno' },
  { value: 'CG', label: 'Caótico Bueno' },
  { value: 'LN', label: 'Legal Neutral' },
  { value: 'N', label: 'Neutral' },
  { value: 'CN', label: 'Caótico Neutral' },
  { value: 'LE', label: 'Legal Maligno' },
  { value: 'NE', label: 'Neutral Maligno' },
  { value: 'CE', label: 'Caótico Maligno' },
];

interface CharacterCreateFormProps {
  onSubmit: (data: CharacterCreateData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
  prefilledData?: Partial<CharacterCreateData>;
}

// Helper para calcular modificador de habilidad
function getModifier(score: number): string {
  const mod = Math.floor((score - 10) / 2);
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

// Componente para stat de habilidad
function AbilityScoreInput({
  label,
  name,
  abbr,
  register,
  watch,
  error,
}: {
  label: string;
  name: string;
  abbr: string;
  register: ReturnType<typeof useForm<CharacterCreateData>>['register'];
  watch: ReturnType<typeof useForm<CharacterCreateData>>['watch'];
  error?: { message?: string };
}) {
  const value = watch(name as keyof CharacterCreateData) as number || 10;
  const modifier = getModifier(value);

  return (
    <div className="flex flex-col items-center bg-slate-800/50 rounded-lg p-3 border border-slate-700">
      <span className="text-xs text-slate-400 uppercase tracking-wider">{abbr}</span>
      <input
        type="number"
        min={1}
        max={30}
        {...register(name as keyof CharacterCreateData)}
        className="w-16 h-12 text-center text-2xl font-display bg-transparent border-b-2 border-slate-600
                   focus:border-eter-500 focus:outline-none text-white mt-1"
      />
      <div className={`mt-1 text-lg font-bold ${
        parseInt(modifier) >= 0 ? 'text-green-400' : 'text-red-400'
      }`}>
        {modifier}
      </div>
      <span className="text-[10px] text-slate-500 mt-1">{label}</span>
      {error && <span className="text-xs text-red-400">{error.message}</span>}
    </div>
  );
}

export default function CharacterCreateForm({
  onSubmit,
  onCancel,
  isLoading = false,
  prefilledData,
}: CharacterCreateFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CharacterCreateData>({
    resolver: zodResolver(CharacterCreateSchema),
    defaultValues: {
      name: prefilledData?.name || '',
      playerName: prefilledData?.playerName || '',
      race: prefilledData?.race || '',
      class: prefilledData?.class || '',
      subclass: prefilledData?.subclass || '',
      level: prefilledData?.level || 1,
      background: prefilledData?.background || '',
      alignment: prefilledData?.alignment || 'N',
      description: prefilledData?.description || '',
      strength: prefilledData?.strength || 10,
      dexterity: prefilledData?.dexterity || 10,
      constitution: prefilledData?.constitution || 10,
      intelligence: prefilledData?.intelligence || 10,
      wisdom: prefilledData?.wisdom || 10,
      charisma: prefilledData?.charisma || 10,
      hitPointsMax: prefilledData?.hitPointsMax || 10,
      hitPointsCurrent: prefilledData?.hitPointsCurrent,
      hitPointsTemp: prefilledData?.hitPointsTemp || 0,
      armorClass: prefilledData?.armorClass || 10,
      speed: prefilledData?.speed || 30,
      proficiencyBonus: prefilledData?.proficiencyBonus || 2,
      glitchState: prefilledData?.glitchState || 'none',
      currentAct: prefilledData?.currentAct || 'act_1',
      experience: prefilledData?.experience || 0,
    },
  });

  // Auto-calcular proficiency bonus por nivel
  const level = watch('level');
  const profBonus = level ? Math.ceil(level / 4) + 1 : 2;

  const handleFormSubmit = async (data: CharacterCreateData) => {
    // Si hitPointsCurrent no está definido, usar hitPointsMax
    if (!data.hitPointsCurrent) {
      data.hitPointsCurrent = data.hitPointsMax;
    }
    await onSubmit(data);
  };

  // Generar stats aleatorios (4d6 drop lowest)
  const rollStats = () => {
    const rollStat = () => {
      const rolls = Array.from({ length: 4 }, () => Math.floor(Math.random() * 6) + 1);
      rolls.sort((a, b) => b - a);
      return rolls.slice(0, 3).reduce((a, b) => a + b, 0);
    };

    setValue('strength', rollStat());
    setValue('dexterity', rollStat());
    setValue('constitution', rollStat());
    setValue('intelligence', rollStat());
    setValue('wisdom', rollStat());
    setValue('charisma', rollStat());
  };

  // Standard array (15, 14, 13, 12, 10, 8)
  const useStandardArray = () => {
    setValue('strength', 15);
    setValue('dexterity', 14);
    setValue('constitution', 13);
    setValue('intelligence', 12);
    setValue('wisdom', 10);
    setValue('charisma', 8);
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
            placeholder="Ej: Kaelen Ironheart"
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

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <SelectField
            label="Raza"
            name="race"
            register={register}
            options={RACE_OPTIONS}
            error={errors.race}
          />
          <SelectField
            label="Clase"
            name="class"
            register={register}
            options={CLASS_OPTIONS}
            error={errors.class}
          />
          <InputField
            label="Subclase"
            name="subclass"
            register={register}
            placeholder="Opcional"
          />
          <InputField
            label="Nivel"
            name="level"
            type="number"
            register={register}
            error={errors.level}
            min={1}
            max={20}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField
            label="Trasfondo"
            name="background"
            register={register}
            placeholder="Ej: Soldado, Criminal"
          />
          <SelectField
            label="Alineamiento"
            name="alignment"
            register={register}
            options={ALIGNMENT_OPTIONS}
          />
          <InputField
            label="Experiencia (XP)"
            name="experience"
            type="number"
            register={register}
            min={0}
          />
        </div>

        <TextareaField
          label="Descripción"
          name="description"
          register={register}
          rows={3}
          placeholder="Descripción física y de personalidad"
        />
      </FormSection>

      {/* Ability Scores */}
      <FormSection
        title="Puntuaciones de Habilidad"
        icon={<SparklesIcon className="w-5 h-5" />}
        description="Estadísticas base del personaje (1-30)"
      >
        <div className="flex gap-2 mb-4">
          <button
            type="button"
            onClick={rollStats}
            className="btn btn-secondary text-sm py-1 px-3"
          >
            🎲 Tirar Stats (4d6)
          </button>
          <button
            type="button"
            onClick={useStandardArray}
            className="btn btn-secondary text-sm py-1 px-3"
          >
            📊 Standard Array
          </button>
        </div>

        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          <AbilityScoreInput
            label="Fuerza"
            name="strength"
            abbr="FUE"
            register={register}
            watch={watch}
            error={errors.strength}
          />
          <AbilityScoreInput
            label="Destreza"
            name="dexterity"
            abbr="DES"
            register={register}
            watch={watch}
            error={errors.dexterity}
          />
          <AbilityScoreInput
            label="Constitución"
            name="constitution"
            abbr="CON"
            register={register}
            watch={watch}
            error={errors.constitution}
          />
          <AbilityScoreInput
            label="Inteligencia"
            name="intelligence"
            abbr="INT"
            register={register}
            watch={watch}
            error={errors.intelligence}
          />
          <AbilityScoreInput
            label="Sabiduría"
            name="wisdom"
            abbr="SAB"
            register={register}
            watch={watch}
            error={errors.wisdom}
          />
          <AbilityScoreInput
            label="Carisma"
            name="charisma"
            abbr="CAR"
            register={register}
            watch={watch}
            error={errors.charisma}
          />
        </div>
      </FormSection>

      {/* Combat Stats */}
      <FormSection
        title="Estadísticas de Combate"
        icon={<ShieldCheckIcon className="w-5 h-5" />}
        description="HP, AC, velocidad y bonificadores"
      >
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="col-span-2 md:col-span-1">
            <label className="block text-sm font-medium text-slate-300 mb-1">
              Clase de Armadura
            </label>
            <div className="flex items-center gap-2">
              <div className="relative">
                <input
                  type="number"
                  min={1}
                  max={30}
                  {...register('armorClass')}
                  className="input w-20 text-center text-xl font-display"
                />
                <ShieldCheckIcon className="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 text-slate-500" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              HP Máximo
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                {...register('hitPointsMax')}
                className="input w-20 text-center text-xl font-display text-red-400"
              />
              <HeartIcon className="w-5 h-5 text-red-500" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              HP Actual
            </label>
            <input
              type="number"
              min={0}
              {...register('hitPointsCurrent')}
              className="input w-20 text-center text-xl font-display"
              placeholder="="
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              HP Temporal
            </label>
            <input
              type="number"
              min={0}
              {...register('hitPointsTemp')}
              className="input w-20 text-center text-xl font-display text-cyan-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              Velocidad
            </label>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min={0}
                {...register('speed')}
                className="input w-20 text-center"
              />
              <span className="text-slate-500 text-sm">ft</span>
            </div>
          </div>
        </div>

        <div className="mt-4 p-3 bg-slate-800/50 rounded-lg inline-block">
          <span className="text-sm text-slate-400">Bonificación de Competencia: </span>
          <span className="text-lg font-display text-eter-400">+{profBonus}</span>
          <span className="text-xs text-slate-500 ml-2">(basado en nivel {level || 1})</span>
        </div>
      </FormSection>

      {/* Campaign State */}
      <FormSection title="Estado de Campaña">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SelectField
            label="Acto Actual"
            name="currentAct"
            register={register}
            options={CAMPAIGN_ACT_OPTIONS}
          />
          <SelectField
            label="Estado de Glitch"
            name="glitchState"
            register={register}
            options={GLITCH_STATE_OPTIONS}
          />
        </div>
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
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <span className="spinner mr-2" />
              Creando...
            </>
          ) : (
            'Crear Personaje'
          )}
        </button>
      </div>
    </form>
  );
}
