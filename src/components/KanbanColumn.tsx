import { Plus, SlidersHorizontal, X } from 'lucide-react';
import { useState, type DragEvent, type FormEvent } from 'react';
import type { Language, TaskDraft, TaskRecord, TaskStatus } from '../types/kanban';
import type { Translations } from '../lib/i18n';
import { SCHEMA_LIMITS, sanitizeTaskDraft } from '../lib/validation';
import { TaskCard } from './TaskCard';

interface KanbanColumnProps {
  status: TaskStatus;
  tasks: TaskRecord[];
  lang: Language;
  t: Translations;
  isFiltered: boolean;
  aiRanks: Record<string, number>;
  highlightAiIds: Set<string>;
  draggingTaskId: string | null;
  onQuickAdd: (status: TaskStatus) => void;
  onInlineCreate: (draft: TaskDraft) => Promise<void> | void;
  onOpenTask: (task: TaskRecord) => void;
  onMoveTask: (taskId: string, nextStatus: TaskStatus) => void;
  onDeleteTask: (taskId: string) => void;
  onDragStart: (e: DragEvent<HTMLDivElement>, taskId: string) => void;
  onDragEnd: () => void;
  onDropToColumn: (status: TaskStatus) => void;
}

const COLUMN_HEADER_COLOR: Record<TaskStatus, string> = {
  todo: 'text-[#5C5C57]',
  in_progress: 'text-[#3355D4]',
  completed: 'text-[#15803D]',
};

export function KanbanColumn({
  status,
  tasks,
  lang,
  t,
  isFiltered,
  aiRanks,
  highlightAiIds,
  draggingTaskId,
  onQuickAdd,
  onInlineCreate,
  onOpenTask,
  onMoveTask,
  onDeleteTask,
  onDragStart,
  onDragEnd,
  onDropToColumn,
}: KanbanColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [addingInline, setAddingInline] = useState(false);
  const [inlineTitle, setInlineTitle] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleDragOver = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setIsDragOver(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    onDropToColumn(status);
  };

  const handleInlineSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeTaskDraft({
      title: inlineTitle,
      description: '',
      status,
      priority: 'medium',
      dueDate: '',
      category: '',
    });
    if (cleaned.errorKey) return;
    setSubmitting(true);
    try {
      await onInlineCreate(cleaned.data);
      setInlineTitle('');
      setAddingInline(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label={t.columns[status]}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={[
        'flex flex-col rounded-xl p-3 min-h-[380px] transition-colors duration-150',
        isDragOver ? 'bg-[#EEF1FA] ring-1 ring-[#3355D4]/50' : 'bg-[#F6F6F3]',
      ].join(' ')}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between gap-2 px-1 pb-3">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className={`text-[13px] font-semibold truncate ${COLUMN_HEADER_COLOR[status]}`}>
            {t.columns[status]}
          </h2>
          <span className="font-mono tabular-nums text-[12px] text-[#787872] shrink-0">
            {t.taskCount(tasks.length)}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onQuickAdd(status)}
          aria-label={`${t.addTask} — ${t.columns[status]}`}
          title={`${t.addTask} — ${t.columns[status]}`}
          className="inline-flex items-center justify-center w-7 h-7 rounded-md text-[#5C5C57] hover:bg-[#EAEAE5] hover:text-[#1F1F1E] transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Cards Stack */}
      <div className="flex flex-col gap-2.5 flex-1">
        {tasks.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4">
            <p className="text-[12.5px] text-[#787872]">
              {isFiltered ? t.emptyColumnFiltered : t.emptyColumn}
            </p>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              lang={lang}
              t={t}
              aiRank={aiRanks[task.id]}
              highlightAi={highlightAiIds.has(task.id)}
              isDragging={draggingTaskId === task.id}
              onOpen={onOpenTask}
              onMove={onMoveTask}
              onDelete={onDeleteTask}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
            />
          ))
        )}
      </div>

      {/* Inline Notion-style Quick Add */}
      {addingInline ? (
        <form
          onSubmit={handleInlineSubmit}
          className="mt-3 bg-white border border-[#3355D4]/50 rounded-lg p-2.5 space-y-2"
        >
          <input
            type="text"
            autoFocus
            maxLength={SCHEMA_LIMITS.TASK_TITLE_MAX}
            value={inlineTitle}
            onChange={(e) => setInlineTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setAddingInline(false);
                setInlineTitle('');
              }
            }}
            placeholder={t.quickAddPlaceholder}
            className="w-full text-[13.5px] text-[#1F1F1E] bg-transparent placeholder:text-[#9A9A92] focus:outline-none"
          />
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setAddingInline(false);
                setInlineTitle('');
                onQuickAdd(status);
              }}
              title={t.moreOptions}
              className="inline-flex items-center gap-1 text-[11.5px] text-[#5C5C57] hover:text-[#1F1F1E] cursor-pointer whitespace-nowrap"
            >
              <SlidersHorizontal className="w-3 h-3" />
              <span>{t.moreOptions}</span>
            </button>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setAddingInline(false);
                  setInlineTitle('');
                }}
                aria-label={t.cancel}
                className="inline-flex items-center justify-center w-7 h-7 rounded text-[#5C5C57] hover:bg-[#F2F2EE] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
              <button
                type="submit"
                disabled={submitting || !inlineTitle.trim()}
                className="px-2.5 py-1 rounded text-[12px] font-medium text-white bg-[#1F1F1E] hover:bg-[#333330] disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.addTask}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setAddingInline(true)}
          className="mt-3 w-full inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-[#5C5C57] hover:bg-[#EAEAE5] hover:text-[#1F1F1E] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>{t.addTask}</span>
        </button>
      )}
    </section>
  );
}
