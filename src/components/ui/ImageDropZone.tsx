import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PhotoIcon, ArrowUpTrayIcon } from '@heroicons/react/24/outline';
import AdaptiveImage from './AdaptiveImage';

interface ImageDropZoneProps {
  /** Fuente de imagen actual — URL o data URI base64 */
  imageSrc?: string;
  /** Texto alt para la imagen */
  alt: string;
  /** Si el componente padre está en modo edición */
  isEditing: boolean;
  /** Callback cuando se suelta/selecciona un archivo — recibe data URI base64 */
  onImageDrop: (base64DataUri: string) => void;
  /** Callback para abrir el picker modal existente de URL/galería */
  onOpenPicker?: () => void;
  /** Tamaño máximo de archivo en bytes (default: 5MB) */
  maxFileSize?: number;
  /** Tipos MIME aceptados */
  acceptedTypes?: string[];
  /** Clase de max-height para AdaptiveImage */
  maxHeight?: string;
  /** Icono fallback opcional cuando no hay imagen */
  fallbackIcon?: React.ReactNode;
}

const DEFAULT_MAX_SIZE = 5 * 1024 * 1024; // 5MB
const DEFAULT_ACCEPTED = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

export default function ImageDropZone({
  imageSrc,
  alt,
  isEditing,
  onImageDrop,
  onOpenPicker,
  maxFileSize = DEFAULT_MAX_SIZE,
  acceptedTypes = DEFAULT_ACCEPTED,
  maxHeight = 'max-h-[400px]',
  fallbackIcon,
}: ImageDropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback((file: File) => {
    setError(null);

    if (!acceptedTypes.includes(file.type)) {
      setError('Formato no soportado. Usa PNG, JPG, WebP o GIF.');
      return;
    }

    if (file.size > maxFileSize) {
      const maxMB = Math.round(maxFileSize / (1024 * 1024));
      setError(`El archivo excede ${maxMB}MB.`);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (result) {
        onImageDrop(result);
      }
    };
    reader.onerror = () => {
      setError('Error al leer el archivo.');
    };
    reader.readAsDataURL(file);
  }, [acceptedTypes, maxFileSize, onImageDrop]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isEditing) {
      setIsDragOver(true);
    }
  }, [isEditing]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    if (!isEditing) return;

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processFile(files[0]);
    }
  }, [isEditing, processFile]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
    // Reset para poder re-seleccionar el mismo archivo
    e.target.value = '';
  }, [processFile]);

  const handleClickImage = useCallback(() => {
    if (!isEditing) return;
    // Si hay imagen y hay picker, abrir modal; si no, browse file
    if (imageSrc && onOpenPicker) {
      onOpenPicker();
    } else if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  }, [isEditing, imageSrc, onOpenPicker]);

  return (
    <div
      className="relative"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Input de archivo oculto */}
      <input
        ref={fileInputRef}
        type="file"
        accept={acceptedTypes.join(',')}
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Área de imagen */}
      <div
        className={`relative bg-slate-800 rounded-lg overflow-hidden transition-all ${
          isEditing ? 'cursor-pointer' : ''
        } ${isDragOver ? 'ring-2 ring-eter-400 bg-eter-500/10' : ''}`}
        onClick={handleClickImage}
      >
        {imageSrc ? (
          <AdaptiveImage
            src={imageSrc}
            alt={alt}
            maxHeight={maxHeight}
            rounded="rounded-lg"
            fallbackIcon={fallbackIcon}
          />
        ) : (
          <div className="aspect-[4/3] flex flex-col items-center justify-center text-slate-600">
            {fallbackIcon || <PhotoIcon className="w-20 h-20" />}
            <span className="text-sm mt-2">Sin imagen</span>
            {isEditing && !isDragOver && (
              <span className="text-xs text-slate-500 mt-1">Arrastra una imagen o haz clic</span>
            )}
          </div>
        )}

        {/* Overlay hover en modo edición (solo si hay imagen) */}
        {isEditing && !isDragOver && imageSrc && (
          <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center
                         opacity-0 hover:opacity-100 transition-opacity gap-3">
            <span className="btn btn-primary flex items-center gap-2">
              <PhotoIcon className="w-5 h-5" />
              Cambiar Imagen
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              className="text-sm text-slate-300 hover:text-white underline transition-colors"
            >
              O subir archivo
            </button>
          </div>
        )}

        {/* Overlay de drag */}
        <AnimatePresence>
          {isDragOver && isEditing && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-eter-500/20 border-2 border-dashed border-eter-400
                        rounded-lg flex flex-col items-center justify-center z-10"
            >
              <ArrowUpTrayIcon className="w-12 h-12 text-eter-400 mb-2" />
              <p className="font-display text-eter-400 text-lg">Arrastra una imagen aquí</p>
              <p className="text-slate-400 text-sm mt-1">PNG, JPG, WebP o GIF (máx 5MB)</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Botones de acción cuando no hay imagen (modo edición) */}
      {isEditing && !imageSrc && !isDragOver && (
        <div className="mt-2 flex gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
            className="btn btn-secondary text-sm flex items-center gap-1.5"
          >
            <ArrowUpTrayIcon className="w-4 h-4" />
            Subir archivo
          </button>
          {onOpenPicker && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpenPicker();
              }}
              className="btn btn-secondary text-sm flex items-center gap-1.5"
            >
              <PhotoIcon className="w-4 h-4" />
              Elegir de galería
            </button>
          )}
        </div>
      )}

      {/* Mensaje de error */}
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-red-400 text-sm mt-2"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
