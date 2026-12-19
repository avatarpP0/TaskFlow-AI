import { X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { TaskDraft, TaskPriority, TaskStatus } from '../types/kanban';
import type { Translations } from '../lib/i18n';
import { SCHEMA_LIMITS, sanitizeTaskDraft } from '../lib/validation';

interface TaskModalProps {
  open: boolean;
  defaultStatus: TaskStatus;
  t: Translations;
  onClose: () => void;
  onSubmit: (draft: TaskDraft) => Promise<void> | void;
}

export function TaskModal({ open, defaultStatus, t, onClose, onSubmit }: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setTitle('');
      setDescription('');
      setStatus(defaultStatus);
      setPriority('medium');
      setDueDate('');
      setCategory('');
      setError('');
      setSaving(false);
    }
  }, [open, defaultStatus]);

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
    const result = sanitizeTaskDraft({
      title,
      description,
      status,
      priority,
      dueDate,
      category,
    });
    if (result.errorKey === 'titleRequired') {
      setError(t.errorTitleRequired);
      return;
    }
    if (result.errorKey === 'invalidDate') {
      setError(t.errorInvalidDate);
      return;
    }
    setError('');
    setSaving(true);
    try {
      await onSubmit(result.data);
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
      aria-labelledby="create-task-title"
    >
      <div
        className="w-full max-w-lg bg-white rounded-xl border border-[#E5E5E0] shadow-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#EFEFEB]">
          <h2 id="create-task-title" className="text-[15px] font-semibold text-[#1F1F1E]">
            {t.newTask}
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
            <label htmlFor="task-title-input" className="block text-[12px] font-medium text-[#5C5C57] mb-1.5">
              {t.taskTitle}
            </label>
            <input
              id="task-title-input"
              type="text"
              autoFocus
              maxLength={SCHEMA_LIMITS.TASK_TITLE_MAX}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.taskTitlePlaceholder}
              className="w-full px-3 py-2 text-[14px] text-[#1F1F1E] bg-white border border-[#E5E5E0] rounded-lg placeholder:text-[#9A9A92] focus:border-[#3355D4] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="task-desc-input" className="block text-[12px] font-medium text-[#5C5C57] mb-1.5">
              {t.taskDesc}
            </label>
            <textarea
              id="task-desc-input"
              rows={3}
              maxLength={SCHEMA_LIMITS.TASK_DESC_MAX}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.taskDescPlaceholder}
              className="w-full px-3 py-2 text-[13.5px] text-[#1F1F1E] bg-white border border-[#E5E5E0] rounded-lg placeholder:text-[#9A9A92] resize-none focus:border-[#3355D4] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="task-status-select" className="block text-[12px] font-medium text-[#5C5C57] mb-1.5">
                {t.status}
              </label>
              <select
                id="task-status-select"
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full px-3 py-2 text-[13.5px] text-[#1F1F1E] bg-white border border-[#E5E5E0] rounded-lg focus:border-[#3355D4] focus:outline-none"
              >
                <option value="todo">{t.columns.todo}</option>
                <option value="in_progress">{t.columns.in_progress}</option>
                <option value="completed">{t.columns.completed}</option>
              </select>
            </div>

            <div>
              <label htmlFor="task-priority-select" className="block text-[12px] font-medium text-[#5C5C57] mb-1.5">
                {t.priority}
              </label>
              <select
                id="task-priority-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full px-3 py-2 text-[13.5px] text-[#1F1F1E] bg-white border border-[#E5E5E0] rounded-lg focus:border-[#3355D4] focus:outline-none"
              >
                <option value="high">{t.priorities.high}</option>
                <option value="medium">{t.priorities.medium}</option>
                <option value="low">{t.priorities.low}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="task-date-input" className="text-[12px] font-medium text-[#5C5C57]">
                  {t.dueDate}
                </label>
                {dueDate && (
                  <button
                    type="button"
                    onClick={() => setDueDate('')}
                    className="text-[11px] text-[#5C5C57] hover:text-[#1F1F1E] cursor-pointer"
                  >
                    {t.clearDate}
                  </button>
                )}
              </div>
              <input
                id="task-date-input"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 text-[13px] font-mono tabular-nums text-[#1F1F1E] bg-white border border-[#E5E5E0] rounded-lg focus:border-[#3355D4] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="task-category-input" className="block text-[12px] font-medium text-[#5C5C57] mb-1.5">
                {t.category}
              </label>
              <input
                id="task-category-input"
                type="text"
                maxLength={SCHEMA_LIMITS.TASK_CATEGORY_MAX}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder={t.categoryPlaceholder}
                className="w-full px-3 py-2 text-[13.5px] text-[#1F1F1E] bg-white border border-[#E5E5E0] rounded-lg placeholder:text-[#9A9A92] focus:border-[#3355D4] focus:outline-none"
              />
            </div>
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
              {t.create}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
