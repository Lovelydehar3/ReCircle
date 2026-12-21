import { useEffect, useRef, useState } from 'react';
import { ImagePlus, LoaderCircle, Trash2 } from 'lucide-react';
import { uploadImage } from '../../lib/simpleFeaturesApi';

function canvasDataUrl(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const scale = Math.min(1, 1000 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext('2d');
      if (!context) {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Could not process this image.'));
        return;
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(objectUrl);
      resolve(canvas.toDataURL('image/jpeg', 0.7));
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read this image.'));
    };
    image.src = objectUrl;
  });
}

export default function ImageUploadField({
  id,
  value = '',
  onChange,
  onBusyChange,
  disabled = false,
  label = 'Image (optional)',
}) {
  const inputRef = useRef(null);
  const previewRef = useRef('');
  const [localPreview, setLocalPreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const preview = localPreview || value;

  useEffect(() => () => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
  }, []);

  const selectImage = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setError('');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Choose a JPEG, PNG or WebP image.');
      return;
    }

    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = URL.createObjectURL(file);
    setLocalPreview(previewRef.current);
    setUploading(true);
    onBusyChange?.(true);
    try {
      const image = await canvasDataUrl(file);
      const uploadedUrl = await uploadImage(image);
      setLocalPreview('');
      onChange(uploadedUrl);
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
      previewRef.current = '';
    } catch (uploadError) {
      setLocalPreview('');
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
      previewRef.current = '';
      setError(uploadError?.message || 'Image upload failed. Try another image.');
    } finally {
      setUploading(false);
      onBusyChange?.(false);
    }
  };

  const removeImage = () => {
    setError('');
    setLocalPreview('');
    onChange('');
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = '';
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div>
      <label htmlFor={id} className="block text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-700">
        {label}
      </label>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={selectImage}
        disabled={disabled || uploading}
        aria-describedby={error ? `${id}-error` : `${id}-helper`}
        className="sr-only"
      />
      {preview ? (
        <div className="mt-2 flex flex-wrap items-start gap-3">
          <img src={preview} alt="Selected image preview" className="h-28 w-36 rounded-xl border border-neutral-200 bg-neutral-50 object-cover" />
          <div className="flex flex-col gap-2">
            {uploading ? (
              <span role="status" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-neutral-600">
                <LoaderCircle size={16} aria-hidden="true" className="animate-spin text-[#7c3aed]" /> Uploading…
              </span>
            ) : (
              <label htmlFor={id} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-neutral-300 bg-white px-4 text-sm font-semibold text-neutral-700 hover:bg-neutral-50">
                <ImagePlus size={16} aria-hidden="true" /> Change image
              </label>
            )}
            <button type="button" onClick={removeImage} disabled={disabled || uploading} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-neutral-300 bg-white px-4 text-sm font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-50">
              <Trash2 size={16} aria-hidden="true" /> Remove image
            </button>
          </div>
        </div>
      ) : (
        <label htmlFor={id} className={`mt-2 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-neutral-300 bg-white px-4 text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-50 ${disabled ? 'pointer-events-none opacity-50' : ''}`}>
          <ImagePlus size={16} aria-hidden="true" /> Choose image
        </label>
      )}
      <p id={`${id}-helper`} className="mt-1.5 text-xs leading-relaxed text-neutral-500">
        Upload a JPEG, PNG or WebP photo, or paste an image link below.
      </p>
      <input
        type="url"
        value={value}
        onChange={(event) => { setError(''); onChange(event.target.value); }}
        disabled={disabled || uploading}
        maxLength={500}
        placeholder="https://example.com/photo.jpg"
        aria-label="Image link"
        className="mt-2 h-11 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-950 focus:border-neutral-400 focus:outline-none"
      />
      {error ? <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium text-red-600">{error}</p> : null}
    </div>
  );
}
