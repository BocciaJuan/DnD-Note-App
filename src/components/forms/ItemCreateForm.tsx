/**
 * Formulario simplificado para CREAR items nuevos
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
import { SparklesIcon } from '@heroicons/react/24/outline';

const ItemCreateSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido').max(100),
  description: z.string().min(1, 'La descripción es requerida'),
  itemType: z.enum([
    'weapon', 'armor', 'potion', 'scroll', 'wand', 'ring',
    'wondrous', 'hextech', 'memory', 'component', 'key', 'quest'
  ]).default('wondrous'),
  rarity: z.enum([
    'common', 'uncommon', 'rare', 'very_rare', 'legendary', 'artifact'
  ]).default('common'),
  isHextech: z.boolean().default(false),
  requiresAttunement: z.boolean().default(false),
  damage: z.string().optional(),
  properties: z.string().optional(),
  origin: z.string().optional(),
  notes: z.string().optional(),
});

export type ItemCreateData = z.infer<typeof ItemCreateSchema>;

const ITEM_TYPE_OPTIONS = [
  { value: 'weapon', label: 'Arma' },
  { value: 'armor', label: 'Armadura' },
  { value: 'potion', label: 'Poción' },
  { value: 'scroll', label: 'Pergamino' },
  { value: 'wand', label: 'Varita' },
  { value: 'ring', label: 'Anillo' },
  { value: 'wondrous', label: 'Objeto Maravilloso' },
  { value: 'hextech', label: 'Hextech' },
  { value: 'memory', label: 'Fragmento de Memoria' },
  { value: 'component', label: 'Componente' },
  { value: 'key', label: 'Llave' },
  { value: 'quest', label: 'Item de Quest' },
];

const RARITY_OPTIONS = [
  { value: 'common', label: 'Común' },
  { value: 'uncommon', label: 'Poco Común' },
  { value: 'rare', label: 'Raro' },
  { value: 'very_rare', label: 'Muy Raro' },
  { value: 'legendary', label: 'Legendario' },
  { value: 'artifact', label: 'Artefacto' },
];

interface ItemCreateFormProps {
  onSubmit: (data: ItemCreateData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
  prefilledData?: Partial<ItemCreateData>;
}

export default function ItemCreateForm({
  onSubmit,
  onCancel,
  isLoading = false,
  prefilledData,
}: ItemCreateFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ItemCreateData>({
    resolver: zodResolver(ItemCreateSchema),
    defaultValues: {
      name: prefilledData?.name || '',
      description: prefilledData?.description || '',
      itemType: prefilledData?.itemType || 'wondrous',
      rarity: prefilledData?.rarity || 'common',
      isHextech: prefilledData?.isHextech || false,
      requiresAttunement: prefilledData?.requiresAttunement || false,
      damage: prefilledData?.damage || '',
      properties: prefilledData?.properties || '',
      origin: prefilledData?.origin || '',
      notes: prefilledData?.notes || '',
    },
  });

  const watchItemType = watch('itemType');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <FormSection
        title="Información del Item"
        icon={<SparklesIcon className="w-5 h-5" />}
        description="Datos básicos del objeto"
      >
        <InputField
          label="Nombre"
          name="name"
          register={register}
          error={errors.name}
          required
          placeholder="Ej: Espada del Destino, Poción de Curación"
        />

        <TextareaField
          label="Descripción"
          name="description"
          register={register}
          error={errors.description}
          required
          rows={3}
          placeholder="Describe el item, su apariencia y propiedades"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SelectField
            label="Tipo de Item"
            name="itemType"
            register={register}
            options={ITEM_TYPE_OPTIONS}
          />
          <SelectField
            label="Rareza"
            name="rarity"
            register={register}
            options={RARITY_OPTIONS}
          />
        </div>

        {(watchItemType === 'weapon' || watchItemType === 'hextech') && (
          <InputField
            label="Daño"
            name="damage"
            register={register}
            placeholder="Ej: 1d8+2, 2d6 fuego"
          />
        )}

        <InputField
          label="Propiedades"
          name="properties"
          register={register}
          placeholder="Ej: Versátil, Finesse, Recarga"
        />
      </FormSection>

      <FormSection title="Características Especiales">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CheckboxField
            label="Tecnología Hextech"
            name="isHextech"
            register={register}
            description="Alimentado por Núcleos Hex"
          />
          <CheckboxField
            label="Requiere Sintonía"
            name="requiresAttunement"
            register={register}
            description="Necesita vincularse al usuario"
          />
        </div>
      </FormSection>

      <FormSection title="Historia y Notas">
        <InputField
          label="Origen"
          name="origin"
          register={register}
          placeholder="Ej: Forjado por Aether-Dyne, Reliquia druídica"
        />
        <TextareaField
          label="Notas del DM"
          name="notes"
          register={register}
          rows={3}
          placeholder="Secretos, historia oculta, efectos secundarios..."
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
            'Crear Item'
          )}
        </button>
      </div>
    </form>
  );
}
