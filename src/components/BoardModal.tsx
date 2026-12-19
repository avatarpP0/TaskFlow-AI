import { X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { Translations } from '../lib/i18n';
import { SCHEMA_LIMITS, sanitizeBoardInput } from '../lib/validation';

interface BoardModalProps {
  open: boolean;
  t: Translations;
  onClose: () => void;
  onSubmit: (title: string, description: string) => Promise<void> | void;
}

export function BoardModal({ open, t, onClose, onSubmit }: BoardModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setTitle('');
      setDescription('');
      setError('');
      setSaving(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeBoardInput(title, description);
    if (cleaned.errorKey === 'titleRequired') {
      setError(t.errorTitleRequired);
      return;
    }
    setError('');
    setSaving(true);
    try {
      await onSubmit(cleaned.title, cleaned.description);
      onClose();
    } catch {
      setError(t.errorGeneric);
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 backdrop-blur-[1px] p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-board-title"
    >
      <div
        className="w-full max-w-md bg-white rounded-xl border border-[#E5E5E0] shadow-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#EFEFEB]">
          <h2 id="create-board-title" className="text-[15px] font-semibold text-[#1F1F1E]">
            {t.newBoard}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="inline-flex items-center justify-center w-8 h-8 rounded-md text-[#5C5C57] hover:bg-[#F2F2EE] hover:text-[#1F1F1E] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label htmlFor="board-title-input" className="block text-[12px] font-medium text-[#5C5C57] mb-1.5">
              {t.boardTitle}
            </label>
            <input
              id="board-title-input"
              type="text"
              autoFocus
              maxLength={SCHEMA_LIMITS.BOARD_TITLE_MAX}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.boardTitlePlaceholder}
              className="w-full px-3 py-2 text-[14px] text-[#1F1F1E] bg-white border border-[#E5E5E0] rounded-lg placeholder:text-[#9A9A92] focus:border-[#3355D4] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="board-desc-input" className="block text-[12px] font-medium text-[#5C5C57] mb-1.5">
              {t.boardDesc}
            </label>
            <textarea
              id="board-desc-input"
              rows={2}
              maxLength={SCHEMA_LIMITS.BOARD_DESC_MAX}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.boardDescPlaceholder}
              className="w-full px-3 py-2 text-[13.5px] text-[#1F1F1E] bg-white border border-[#E5E5E0] rounded-lg placeholder:text-[#9A9A92] resize-none focus:border-[#3355D4] focus:outline-none"
            />
          </div>

          {error && <p className="text-[12.5px] text-[#DC2626] font-medium">{error}</p>}

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-[13px] font-medium text-[#5C5C57] bg-white border border-[#E5E5E0] rounded-lg hover:bg-[#F7F7F5] hover:text-[#1F1F1E] transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-[13px] font-medium text-white bg-[#1F1F1E] rounded-lg hover:bg-[#333330] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.createFirstBoard}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
