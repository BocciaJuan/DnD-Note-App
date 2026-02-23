/**
 * Formulario de edición de Locaciones
 * Usando react-hook-form y zod para validación
 */

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Location } from '../../models/types';
import { LocationEditSchema, LocationEditData } from '../../schemas/validation';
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
  MapPinIcon,
  BoltIcon,
  CpuChipIcon,
  ExclamationTriangleIcon,
  GlobeAltIcon,
  SignalIcon,
} from '@heroicons/react/24/outline';

// Opciones para selects
const GLITCH_STATE_OPTIONS = [
  { value: 'none', label: 'Ninguno' },
  { value: 'minor', label: 'Menor - Anomalías sutiles' },
  { value: 'moderate', label: 'Moderado - Distorsiones visibles' },
  { value: 'severe', label: 'Severo - Bucles temporales' },
  { value: 'critical', label: 'Crítico - Realidad inestable' },
];

const LOCATION_TYPE_OPTIONS = [
  { value: 'ciudad', label: 'Ciudad' },
  { value: 'pueblo', label: 'Pueblo' },
  { value: 'dungeon', label: 'Mazmorra/Ruinas' },
  { value: 'wilderness', label: 'Tierras Salvajes' },
  { value: 'subterranean', label: 'Subterráneo' },
  { value: 'underwater', label: 'Submarino' },
  { value: 'facility', label: 'Instalación' },
  { value: 'sacred', label: 'Lugar Sagrado' },
];

const CAMPAIGN_ACT_OPTIONS = [
  { value: 'act_1', label: 'Acto I' },
  { value: 'act_2', label: 'Acto II' },
  { value: 'act_3', label: 'Acto III' },
];

const FACTION_OPTIONS = [
  { value: 'aether_dyne', label: 'Aether-Dyne Industries' },
  { value: 'corona', label: 'La Corona' },
  { value: 'resistencia', label: 'La Resistencia' },
  { value: 'guardianes', label: 'Guardianes' },
  { value: 'branquiales', label: 'Branquiales' },
  { value: 'miconidos', label: 'Micónidos' },
  { value: 'vane_loyalists', label: 'Leales a Vane' },
  { value: 'alaric_loyalists', label: 'Leales a Alaric' },
  { value: 'independent', label: 'Ninguna' },
];

interface LocationEditFormProps {
  location?: Location;
  onSubmit: (data: Partial<Location>) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function LocationEditForm({
  location,
  onSubmit,
  onCancel,
  isLoading = false,
}: LocationEditFormProps) {
  const defaultValues: Partial<LocationEditData> = {
    name: location?.name || '',
    description: location?.description || '',
    notes: location?.notes || '',
    imageUrl: location?.imageUrl || '',
    tags: location?.tags || [],
    isSecret: location?.isSecret || false,
    locationType: location?.locationType || 'pueblo',
    parentLocationId: location?.parentLocationId || '',
    childLocationIds: location?.childLocationIds || [],
    recommendedLevel: location?.recommendedLevel || { min: 1, max: 5 },
    associatedAct: location?.associatedAct || 'act_1',
    climate: location?.climate || '',
    terrain: location?.terrain || '',
    population: location?.population,
    glitchIntensity: location?.glitchIntensity || 'none',
    isGlitchZone: location?.isGlitchZone || false,
    glitchEffects: location?.glitchEffects || [],
    nucleosHexPresence: location?.nucleosHexPresence || {
      hasNucleos: false,
      extractionActive: false,
      corruptionLevel: 0,
    },
    leyLineConnection: location?.leyLineConnection || {
      isConnected: false,
      signalStrength: 0,
      canBeHacked: false,
    },
    pressureZone: location?.pressureZone,
    sporeZone: location?.sporeZone,
    controllingFaction: location?.controllingFaction,
    presentFactions: location?.presentFactions || [],
    pointsOfInterest: location?.pointsOfInterest || [],
    residentNPCIds: location?.residentNPCIds || [],
    visitingNPCIds: location?.visitingNPCIds || [],
    availableQuestIds: location?.availableQuestIds || [],
    hazards: location?.hazards || [],
    enemyTypes: location?.enemyTypes || [],
    hiddenAreas: location?.hiddenAreas || [],
  };

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isDirty },
  } = useForm<LocationEditData>({
    resolver: zodResolver(LocationEditSchema),
    defaultValues,
  });

  const watchGlitchIntensity = watch('glitchIntensity');
  const watchLocationType = watch('locationType');
  const watchIsGlitchZone = watch('isGlitchZone');

  const handleFormSubmit = async (data: LocationEditData) => {
    await onSubmit(data as Partial<Location>);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Información Básica */}
      <FormSection
        title="Información Básica"
        icon={<MapPinIcon className="w-5 h-5" />}
        description="Datos generales de la locación"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            label="Nombre"
            name="name"
            register={register}
            error={errors.name}
            required
            placeholder="Ej: Hollowsrest, Neothalassa"
          />
          <SelectField
            label="Tipo de Locación"
            name="locationType"
            register={register}
            options={LOCATION_TYPE_OPTIONS}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SelectField
            label="Acto Asociado"
            name="associatedAct"
            register={register}
            options={CAMPAIGN_ACT_OPTIONS}
          />
          <InputField
            label="Nivel Mínimo"
            name="recommendedLevel.min"
            type="number"
            register={register}
            min={1}
            max={20}
          />
          <InputField
            label="Nivel Máximo"
            name="recommendedLevel.max"
            type="number"
            register={register}
            min={1}
            max={20}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField
            label="Clima"
            name="climate"
            register={register}
            placeholder="Ej: Húmedo, Árido"
          />
          <InputField
            label="Terreno"
            name="terrain"
            register={register}
            placeholder="Ej: Ciénagas, Montañas"
          />
          <InputField
            label="Población"
            name="population"
            type="number"
            register={register}
            min={0}
            placeholder="Habitantes"
          />
        </div>

        <TextareaField
          label="Descripción"
          name="description"
          register={register}
          rows={4}
          placeholder="Descripción de la locación, ambiente, características notables..."
        />

        <CheckboxField
          label="Locación Secreta"
          name="isSecret"
          register={register}
          description="Ocultar esta locación a los jugadores"
        />
      </FormSection>

      {/* Control de Facciones */}
      <FormSection
        title="Control y Presencia"
        icon={<GlobeAltIcon className="w-5 h-5" />}
        description="Facciones presentes en la zona"
      >
        <SelectField
          label="Facción Controladora"
          name="controllingFaction"
          register={register}
          options={FACTION_OPTIONS}
          placeholder="Seleccionar facción..."
        />

        <Controller
          name="presentFactions"
          control={control}
          render={({ field }) => (
            <div className="form-group">
              <label className="input-label">Facciones Presentes</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {FACTION_OPTIONS.filter(f => f.value !== 'independent').map((opt) => (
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

      {/* Estado de Glitch */}
      <FormSection
        title="Nivel de Glitch"
        icon={<BoltIcon className="w-5 h-5" />}
        description="Intensidad de la Disonancia Aetérica"
        className={watchGlitchIntensity !== 'none' ? `glitch-${watchGlitchIntensity}` : ''}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SelectField
            label="Intensidad de Glitch"
            name="glitchIntensity"
            register={register}
            options={GLITCH_STATE_OPTIONS}
            hint="Nivel de anomalías temporales en la zona"
          />
          <CheckboxField
            label="Zona de Glitch Activo"
            name="isGlitchZone"
            register={register}
            description="Las anomalías afectan constantemente"
          />
        </div>

        {watchIsGlitchZone && (
          <div className="p-3 bg-glitch-cyan/10 border border-glitch-cyan/30 rounded-lg">
            <p className="text-sm text-glitch-cyan">
              ⚠ Zona de Glitch Activo: Los personajes pueden sufrir efectos de distorsión temporal.
            </p>
          </div>
        )}
      </FormSection>

      {/* Recursos Hextech */}
      <FormSection
        title="Recursos Hextech"
        icon={<CpuChipIcon className="w-5 h-5" />}
        description="Presencia de Núcleos Hex y Red Ley"
      >
        <div className="p-4 bg-slate-800/50 rounded-lg border-l-4 border-hextech-gold space-y-4">
          <h4 className="font-medium text-hextech-gold">Núcleos Hex</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <CheckboxField
              label="Hay Núcleos Hex"
              name="nucleosHexPresence.hasNucleos"
              register={register}
              description="Presencia de cristales de Icor"
            />
            <CheckboxField
              label="Extracción Activa"
              name="nucleosHexPresence.extractionActive"
              register={register}
              description="Aether-Dyne está extrayendo"
            />
          </div>
          <RangeField
            label="Nivel de Corrupción"
            name="nucleosHexPresence.corruptionLevel"
            register={register}
            min={0}
            max={100}
            colorClass="text-hextech-gold"
            hint="Degradación ambiental por extracción"
          />
        </div>

        <div className="p-4 bg-slate-800/50 rounded-lg border-l-4 border-eter-500 space-y-4">
          <h4 className="font-medium text-eter-400">Red Ley</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <CheckboxField
              label="Conectada a Red Ley"
              name="leyLineConnection.isConnected"
              register={register}
              description="Acceso a la red de comunicaciones"
            />
            <CheckboxField
              label="Puede ser Hackeada"
              name="leyLineConnection.canBeHacked"
              register={register}
              description="Tinker puede infiltrar el sistema"
            />
          </div>
          <RangeField
            label="Fuerza de Señal"
            name="leyLineConnection.signalStrength"
            register={register}
            min={0}
            max={100}
            colorClass="text-eter-400"
            hint="Calidad de la conexión a la Red Ley"
          />
        </div>
      </FormSection>

      {/* Zonas especiales según tipo */}
      {watchLocationType === 'underwater' && (
        <FormSection
          title="Zona de Presión"
          icon={<ExclamationTriangleIcon className="w-5 h-5" />}
          description="Para zonas submarinas (Neothalassa)"
        >
          <CheckboxField
            label="Requiere Traje de Presión"
            name="pressureZone.requiresSuit"
            register={register}
            description="Sin traje, los PJs sufren daño"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InputField
              label="Nivel de Presión"
              name="pressureZone.pressureLevel"
              type="number"
              register={register}
              min={0}
            />
            <InputField
              label="Daño por Minuto"
              name="pressureZone.damagePerMinute"
              type="number"
              register={register}
              min={0}
            />
          </div>
        </FormSection>
      )}

      {watchLocationType === 'subterranean' && (
        <FormSection
          title="Zona de Esporas"
          icon={<SignalIcon className="w-5 h-5" />}
          description="Para zonas fúngicas (Colonia Mycelia)"
        >
          <RangeField
            label="Nivel de Toxicidad"
            name="sporeZone.toxicityLevel"
            register={register}
            min={0}
            max={100}
            colorClass="text-mycelia-glow"
          />
          <CheckboxField
            label="Red Micelial Presente"
            name="sporeZone.mycelialNetworkPresent"
            register={register}
            description="Conexión con la conciencia colectiva"
          />
          <Controller
            name="sporeZone.sporeTypes"
            control={control}
            render={({ field }) => (
              <TagInput
                label="Tipos de Esporas"
                value={field.value || []}
                onChange={field.onChange}
                placeholder="Ej: Necróticas, Bioluminiscentes"
              />
            )}
          />
        </FormSection>
      )}

      {/* Peligros */}
      <FormSection
        title="Peligros"
        icon={<ExclamationTriangleIcon className="w-5 h-5" />}
        description="Amenazas en la zona"
      >
        <Controller
          name="enemyTypes"
          control={control}
          render={({ field }) => (
            <TagInput
              label="Tipos de Enemigos"
              value={field.value || []}
              onChange={field.onChange}
              placeholder="Ej: Autómatas, Criaturas del Glitch"
            />
          )}
        />
      </FormSection>

      {/* Etiquetas */}
      <FormSection title="Clasificación">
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
          placeholder="Secretos de la locación, encuentros planeados..."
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
