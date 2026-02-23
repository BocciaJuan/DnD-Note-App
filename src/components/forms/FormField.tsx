/**
 * Componentes de formulario reutilizables con react-hook-form
 * Adaptados al estilo Tecno-Fantasía Gótica de "Crónicas del Éter y la Raíz"
 */

import { ReactNode, InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { UseFormRegister, FieldError, Path, FieldValues } from 'react-hook-form';

// ============================================================================
// INPUT TEXT
// ============================================================================

interface InputFieldProps<T extends FieldValues> extends Omit<InputHTMLAttributes<HTMLInputElement>, 'name'> {
  label: string;
  name: Path<T>;
  register: UseFormRegister<T>;
  error?: FieldError;
  hint?: string;
}

export function InputField<T extends FieldValues>({
  label,
  name,
  register,
  error,
  hint,
  type = 'text',
  className = '',
  ...props
}: InputFieldProps<T>) {
  return (
    <div className="form-group">
      <label htmlFor={name} className="input-label">
        {label}
        {props.required && <span className="text-red-400 ml-1">*</span>}
      </label>
      <input
        id={name}
        type={type}
        className={`input ${error ? 'border-red-500' : ''} ${className}`}
        {...register(name, { valueAsNumber: type === 'number' })}
        {...props}
      />
      {hint && !error && (
        <p className="text-xs text-slate-500 mt-1">{hint}</p>
      )}
      {error && (
        <p className="text-xs text-red-400 mt-1">{error.message}</p>
      )}
    </div>
  );
}

// ============================================================================
// SELECT
// ============================================================================

interface SelectOption {
  value: string;
  label: string;
}

interface SelectFieldProps<T extends FieldValues> extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'name'> {
  label: string;
  name: Path<T>;
  register: UseFormRegister<T>;
  options: SelectOption[];
  error?: FieldError;
  hint?: string;
  placeholder?: string;
}

export function SelectField<T extends FieldValues>({
  label,
  name,
  register,
  options,
  error,
  hint,
  placeholder,
  className = '',
  ...props
}: SelectFieldProps<T>) {
  return (
    <div className="form-group">
      <label htmlFor={name} className="input-label">
        {label}
        {props.required && <span className="text-red-400 ml-1">*</span>}
      </label>
      <select
        id={name}
        className={`input ${error ? 'border-red-500' : ''} ${className}`}
        {...register(name)}
        {...props}
      >
        {placeholder && (
          <option value="">{placeholder}</option>
        )}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {hint && !error && (
        <p className="text-xs text-slate-500 mt-1">{hint}</p>
      )}
      {error && (
        <p className="text-xs text-red-400 mt-1">{error.message}</p>
      )}
    </div>
  );
}

// ============================================================================
// TEXTAREA
// ============================================================================

interface TextareaFieldProps<T extends FieldValues> extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'name'> {
  label: string;
  name: Path<T>;
  register: UseFormRegister<T>;
  error?: FieldError;
  hint?: string;
}

export function TextareaField<T extends FieldValues>({
  label,
  name,
  register,
  error,
  hint,
  rows = 4,
  className = '',
  ...props
}: TextareaFieldProps<T>) {
  return (
    <div className="form-group">
      <label htmlFor={name} className="input-label">
        {label}
        {props.required && <span className="text-red-400 ml-1">*</span>}
      </label>
      <textarea
        id={name}
        rows={rows}
        className={`input resize-y ${error ? 'border-red-500' : ''} ${className}`}
        {...register(name)}
        {...props}
      />
      {hint && !error && (
        <p className="text-xs text-slate-500 mt-1">{hint}</p>
      )}
      {error && (
        <p className="text-xs text-red-400 mt-1">{error.message}</p>
      )}
    </div>
  );
}

// ============================================================================
// CHECKBOX
// ============================================================================

interface CheckboxFieldProps<T extends FieldValues> extends Omit<InputHTMLAttributes<HTMLInputElement>, 'name' | 'type'> {
  label: string;
  name: Path<T>;
  register: UseFormRegister<T>;
  description?: string;
}

export function CheckboxField<T extends FieldValues>({
  label,
  name,
  register,
  description,
  className = '',
  ...props
}: CheckboxFieldProps<T>) {
  return (
    <div className="flex items-start gap-3">
      <input
        id={name}
        type="checkbox"
        className={`mt-1 h-4 w-4 rounded border-slate-600 bg-slate-800 text-eter-500 focus:ring-eter-500 ${className}`}
        {...register(name)}
        {...props}
      />
      <div>
        <label htmlFor={name} className="text-slate-200 cursor-pointer">
          {label}
        </label>
        {description && (
          <p className="text-xs text-slate-500">{description}</p>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// NUMBER RANGE (para sliders como Nivel de Glitch)
// ============================================================================

interface RangeFieldProps<T extends FieldValues> extends Omit<InputHTMLAttributes<HTMLInputElement>, 'name' | 'type'> {
  label: string;
  name: Path<T>;
  register: UseFormRegister<T>;
  min?: number;
  max?: number;
  step?: number;
  error?: FieldError;
  showValue?: boolean;
  valueLabel?: string;
  colorClass?: string;
  hint?: string;
}

export function RangeField<T extends FieldValues>({
  label,
  name,
  register,
  min = 0,
  max = 100,
  step = 1,
  error,
  showValue = true,
  valueLabel = '%',
  colorClass = 'text-eter-400',
  hint,
  className = '',
  ...props
}: RangeFieldProps<T>) {
  return (
    <div className="form-group">
      <div className="flex justify-between items-center mb-2">
        <label htmlFor={name} className="input-label mb-0">
          {label}
        </label>
        {showValue && (
          <span className={`text-sm font-medium ${colorClass}`}>
            <input
              type="number"
              {...register(name, { valueAsNumber: true })}
              className="w-16 bg-transparent text-right focus:outline-none"
              min={min}
              max={max}
            />
            {valueLabel}
          </span>
        )}
      </div>
      <input
        id={`${name}-range`}
        type="range"
        min={min}
        max={max}
        step={step}
        className={`w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-eter-500 ${className}`}
        {...register(name, { valueAsNumber: true })}
        {...props}
      />
      {hint && !error && (
        <p className="text-xs text-slate-500 mt-1">{hint}</p>
      )}
      {error && (
        <p className="text-xs text-red-400 mt-1">{error.message}</p>
      )}
    </div>
  );
}

// ============================================================================
// FORM SECTION (para agrupar campos relacionados)
// ============================================================================

interface FormSectionProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  children: ReactNode;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  className?: string;
}

export function FormSection({
  title,
  description,
  icon,
  children,
  className = '',
}: FormSectionProps) {
  return (
    <div className={`border border-slate-700 rounded-lg p-4 ${className}`}>
      <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-700">
        {icon && <span className="text-eter-400">{icon}</span>}
        <div>
          <h3 className="font-display text-lg text-slate-200">{title}</h3>
          {description && (
            <p className="text-xs text-slate-500">{description}</p>
          )}
        </div>
      </div>
      <div className="space-y-4">
        {children}
      </div>
    </div>
  );
}

// ============================================================================
// TAG INPUT (para arrays de strings como tags, habilidades, etc.)
// ============================================================================

interface TagInputProps {
  label: string;
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  hint?: string;
}

export function TagInput({
  label,
  value,
  onChange,
  placeholder = 'Añadir...',
  hint,
}: TagInputProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const input = e.currentTarget;
      const newTag = input.value.trim();
      if (newTag && !value.includes(newTag)) {
        onChange([...value, newTag]);
        input.value = '';
      }
    }
  };

  const removeTag = (tagToRemove: string) => {
    onChange(value.filter((tag) => tag !== tagToRemove));
  };

  return (
    <div className="form-group">
      <label className="input-label">{label}</label>
      <div className="flex flex-wrap gap-2 mb-2">
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 px-2 py-1 bg-slate-700 rounded text-sm text-slate-300"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="text-slate-400 hover:text-red-400"
            >
              ×
            </button>
          </span>
        ))}
      </div>
      <input
        type="text"
        className="input"
        placeholder={placeholder}
        onKeyDown={handleKeyDown}
      />
      {hint && <p className="text-xs text-slate-500 mt-1">{hint}</p>}
    </div>
  );
}
