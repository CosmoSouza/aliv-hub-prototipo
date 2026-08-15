import { useRef, useState } from 'react';
import { ImageUp, Store, X } from 'lucide-react';

const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
const MAX_SIZE_BYTES = 2 * 1024 * 1024; // 2MB

/**
 * Upload de logo com drag-and-drop, preview e validação de formato/tamanho.
 * Sem arquivo, mostra um placeholder padrão (ícone de loja).
 *
 * @param {{ file: File | null, onChange: (file: File | null) => void, error?: string }} props
 */
export default function LogoUpload({ file, onChange, error }) {
  const [dragOver, setDragOver] = useState(false);
  const [localError, setLocalError] = useState('');
  const inputRef = useRef(null);

  const previewUrl = file ? URL.createObjectURL(file) : null;

  function validateAndSet(candidate) {
    if (!candidate) return;
    if (!ACCEPTED_TYPES.includes(candidate.type)) {
      setLocalError('Formato inválido. Use PNG, JPG, WEBP ou SVG.');
      return;
    }
    if (candidate.size > MAX_SIZE_BYTES) {
      setLocalError('Arquivo muito grande. O limite é 2MB.');
      return;
    }
    setLocalError('');
    onChange(candidate);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);
    validateAndSet(e.dataTransfer.files?.[0]);
  }

  return (
    <div>
      <label className="block text-sm font-medium text-slate-200 mb-2">Logo do estabelecimento</label>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`flex items-center gap-4 p-4 rounded-xl border-2 border-dashed cursor-pointer transition-colors ${
          dragOver ? 'border-brand-500 bg-brand-500/10' : 'border-slate-700 bg-slate-800/50 hover:border-slate-500'
        }`}
      >
        <div className="w-16 h-16 rounded-lg bg-slate-900 flex items-center justify-center overflow-hidden shrink-0">
          {previewUrl ? (
            <img src={previewUrl} alt="Preview da logo" className="w-full h-full object-cover" />
          ) : (
            <Store className="text-slate-500" size={28} />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 text-sm text-slate-300">
            <ImageUp size={16} />
            {file ? file.name : 'Arraste uma imagem ou clique para escolher'}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">PNG, JPG, WEBP ou SVG · até 2MB</div>
        </div>
        {file && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onChange(null); setLocalError(''); }}
            className="p-1.5 rounded-full hover:bg-slate-700 text-slate-400"
            title="Remover"
          >
            <X size={16} />
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        className="hidden"
        onChange={(e) => validateAndSet(e.target.files?.[0])}
      />
      {(localError || error) && <p className="mt-1.5 text-sm text-red-400">{localError || error}</p>}
    </div>
  );
}
