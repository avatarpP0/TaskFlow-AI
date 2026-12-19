import { Trash2, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { Language, TaskDraft, TaskPriority, TaskRecord, TaskStatus } from '../types/kanban';
import type { Translations } from '../lib/i18n';
import { SCHEMA_LIMITS, sanitizeTaskDraft } from '../lib/validation';

interface TaskDrawerProps {
  task: TaskRecord | null;
  lang: Language;
  t: Translations;
  onClose: () => void;
  onSave: (taskId: string, draft: TaskDraft) => Promise<void> | void;
  onDelete: (taskId: string) => Promise<void> | void;
}

export function TaskDrawer({ task, lang, t, onClose, onSave, onDelete }: TaskDrawerProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setStatus(task.status);
      setPriority(task.priority);
      setDueDate(task.dueDate);
      setCategory(task.category);
      setError('');
      setSaving(false);
    }
  }, [task]);

  useEffect(() => {
    if (!task) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [task, onClose]);

  if (!task) return null;

  const isRtl = lang === 'ar';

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
      await onSave(task.id, result.data);
      onClose();
    } catch {
      setError(t.errorGeneric);
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex bg-black/20 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.taskDetails}
    >
      <div
        className={[
          'w-full max-w-md bg-white h-full border-[#E5E5E0] shadow-xl flex flex-col',
          isRtl ? 'me-auto border-e' : 'ms-auto border-s',
        ].join(' ')}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EFEFEB]">
          <span className="text-[12.5px] font-medium text-[#5C5C57]">{t.taskDetails}</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={async () => {
                await onDelete(task.id);
                onClose();
              }}
              aria-label={t.deleteTask}
              title={t.deleteTask}
              className="inline-flex items-center justify-center w-8 h-8 rounded-md text-[#787872] hover:bg-[#FEF2F2] hover:text-[#DC2626] transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className="inline-flex items-center justify-center w-8 h-8 rounded-md text-[#5C5C57] hover:bg-[#F2F2EE] hover:text-[#1F1F1E] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Drawer Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          <div>
            <input
              type="text"
              maxLength={SCHEMA_LIMITS.TASK_TITLE_MAX}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-label={t.taskTitle}
              placeholder={t.taskTitlePlaceholder}
              className="w-full text-[20px] font-semibold leading-snug text-[#1F1F1E] bg-transparent border-0 p-0 placeholder:text-[#B4B4AC] focus:outline-none focus:ring-0"
            />
          </div>

          {task.aiReason && (
            <div className="text-[12.5px] text-[#3355D4] bg-[#F4F6FC] rounded-lg px-3 py-2">
              <span className="font-semibold">{t.urgencySummary}:</span> {task.aiReason}
            </div>
          )}

          {/* Notion-style property rows */}
          <div className="space-y-3 border-y border-[#EFEFEB] py-4">
            <div className="grid grid-cols-[100px_1fr] items-center gap-3">
              <label htmlFor="drawer-status" className="text-[12.5px] text-[#6A6A64]">
                {t.status}
              </label>
              <select
                id="drawer-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full px-2.5 py-1.5 text-[13px] font-medium text-[#1F1F1E] bg-[#F7F7F5] rounded-md border border-transparent hover:border-[#E5E5E0] focus:bg-white focus:border-[#3355D4] focus:outline-none"
              >
                <option value="todo">{t.columns.todo}</option>
                <option value="in_progress">{t.columns.in_progress}</option>
                <option value="completed">{t.columns.completed}</option>
              </select>
            </div>

            <div className="grid grid-cols-[100px_1fr] items-center gap-3">
              <label htmlFor="drawer-priority" className="text-[12.5px] text-[#6A6A64]">
                {t.priority}
              </label>
              <select
                id="drawer-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full px-2.5 py-1.5 text-[13px] font-medium text-[#1F1F1E] bg-[#F7F7F5] rounded-md border border-transparent hover:border-[#E5E5E0] focus:bg-white focus:border-[#3355D4] focus:outline-none"
              >
                <option value="high">{t.priorities.high}</option>
                <option value="medium">{t.priorities.medium}</option>
                <option value="low">{t.priorities.low}</option>
              </select>
            </div>

            <div className="grid grid-cols-[100px_1fr] items-center gap-3">
              <label htmlFor="drawer-date" className="text-[12.5px] text-[#6A6A64]">
                {t.dueDate}
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="drawer-date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="flex-1 px-2.5 py-1.5 text-[12.5px] font-mono tabular-nums text-[#1F1F1E] bg-[#F7F7F5] rounded-md border border-transparent hover:border-[#E5E5E0] focus:bg-white focus:border-[#3355D4] focus:outline-none"
                />
                {dueDate && (
                  <button
                    type="button"
                    onClick={() => setDueDate('')}
                    className="text-[11.5px] text-[#5C5C57] hover:text-[#1F1F1E] cursor-pointer whitespace-nowrap"
                  >
                    {t.clearDate}
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-[100px_1fr] items-center gap-3">
              <label htmlFor="drawer-category" className="text-[12.5px] text-[#6A6A64]">
                {t.category}
              </label>
              <input
                id="drawer-category"
                type="text"
                maxLength={SCHEMA_LIMITS.TASK_CATEGORY_MAX}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder={t.categoryPlaceholder}
                className="w-full px-2.5 py-1.5 text-[13px] text-[#1F1F1E] bg-[#F7F7F5] rounded-md border border-transparent hover:border-[#E5E5E0] focus:bg-white focus:border-[#3355D4] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="drawer-desc" className="block text-[12.5px] font-medium text-[#6A6A64] mb-2">
              {t.taskDesc}
            </label>
            <textarea
              id="drawer-desc"
              rows={8}
              maxLength={SCHEMA_LIMITS.TASK_DESC_MAX}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.taskDescPlaceholder}
              className="w-full px-3 py-2.5 text-[13.5px] leading-relaxed text-[#1F1F1E] bg-[#FAFAF8] border border-[#E5E5E0] rounded-lg placeholder:text-[#9A9A92] resize-none focus:bg-white focus:border-[#3355D4] focus:outline-none"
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
              {t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
