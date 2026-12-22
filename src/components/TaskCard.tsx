import { ArrowLeft, ArrowRight, Check, Trash2 } from 'lucide-react';
import type { DragEvent } from 'react';
import type { Language, TaskPriority, TaskRecord, TaskStatus } from '../types/kanban';
import type { Translations } from '../lib/i18n';
import { computeUrgency, formatDueDateLabel } from '../lib/prioritize';

interface TaskCardProps {
  task: TaskRecord;
  lang: Language;
  t: Translations;
  aiRank?: number;
  highlightAi: boolean;
  isDragging: boolean;
  onOpen: (task: TaskRecord) => void;
  onMove: (taskId: string, nextStatus: TaskStatus) => void;
  onDelete: (taskId: string) => void;
  onDragStart: (e: DragEvent<HTMLDivElement>, taskId: string) => void;
  onDragEnd: () => void;
}

const PRIORITY_TEXT_CLASS: Record<TaskPriority, string> = {
  high: 'text-[#DC2626] font-medium',
  medium: 'text-[#B45309] font-medium',
  low: 'text-[#5C5C57] font-medium',
};

const COLUMN_ORDER: TaskStatus[] = ['todo', 'in_progress', 'completed'];

export function TaskCard({
  task,
  lang,
  t,
  aiRank,
  highlightAi,
  isDragging,
  onOpen,
  onMove,
  onDelete,
  onDragStart,
  onDragEnd,
}: TaskCardProps) {
  const colIndex = COLUMN_ORDER.indexOf(task.status);
  const prevStatus = colIndex > 0 ? COLUMN_ORDER[colIndex - 1] : null;
  const nextStatus = colIndex < COLUMN_ORDER.length - 1 ? COLUMN_ORDER[colIndex + 1] : null;
  const dueMeta = formatDueDateLabel(task.dueDate, lang);
  const isCompleted = task.status === 'completed';
  const isRtl = lang === 'ar';

  const liveReason =
    !isCompleted && (aiRank !== undefined || task.aiReason)
      ? computeUrgency(task, lang).reason
      : '';

  const handleToggleComplete = () => {
    onMove(task.id, isCompleted ? 'todo' : 'completed');
  };

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      onDragEnd={onDragEnd}
      role="article"
      tabIndex={0}
      onClick={() => onOpen(task)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(task);
        }
      }}
      className={[
        'group relative bg-white rounded-lg border p-3.5 cursor-pointer select-none',
        'transition-[border-color,opacity,transform,box-shadow] duration-150 ease-out',
        highlightAi ? 'border-[#3355D4]/60' : 'border-[#E5E5E0] hover:border-[#CBCBC4]',
        isDragging ? 'opacity-40 scale-[0.98]' : 'opacity-100',
      ].join(' ')}
    >
      {/* Quiet urgency line after AI Smart Prioritize (live-localized to active language) */}
      {(aiRank !== undefined || liveReason) && !isCompleted && (
        <div className="flex items-center gap-1.5 text-[11px] leading-snug text-[#3355D4] mb-1.5 font-medium truncate">
          {aiRank !== undefined && (
            <span className="font-mono tabular-nums shrink-0">{t.aiBadgeLabel(aiRank)}</span>
          )}
          {aiRank !== undefined && liveReason && (
            <span aria-hidden="true" className="text-[#9AA8E3]">
              ·
            </span>
          )}
          {liveReason && <span className="truncate">{liveReason}</span>}
        </div>
      )}

      {/* Title row with crisp 1-click completion checkbox */}
      <div className="flex items-start gap-2.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleToggleComplete();
          }}
          aria-label={isCompleted ? t.reopenTask : t.markComplete}
          title={isCompleted ? t.reopenTask : t.markComplete}
          className={[
            'mt-0.5 inline-flex items-center justify-center w-[18px] h-[18px] rounded-full border shrink-0 transition-colors cursor-pointer',
            isCompleted
              ? 'bg-[#15803D] border-[#15803D] text-white'
              : 'border-[#C9C9C1] text-transparent hover:border-[#3355D4] hover:text-[#3355D4]/50',
          ].join(' ')}
        >
          <Check className="w-3 h-3 stroke-[2.75]" />
        </button>

        <div className="min-w-0 flex-1">
          <h3
            className={[
              'text-[14px] font-medium leading-[1.4] break-words',
              isCompleted ? 'text-[#787872] line-through decoration-[#B8B8B0]' : 'text-[#1F1F1E]',
            ].join(' ')}
          >
            {task.title}
          </h3>

          {task.description && (
            <p className="mt-1 text-[12.5px] leading-[1.45] text-[#5C5C57] line-clamp-2 break-words">
              {task.description}
            </p>
          )}
        </div>
      </div>

      {/* Unboxed inline metadata row (zero-pill discipline) */}
      <div className="mt-3 ps-[28px] flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[12px] text-[#5C5C57]">
        <span className={PRIORITY_TEXT_CLASS[task.priority]}>{t.priorities[task.priority]}</span>
        <span aria-hidden="true" className="text-[#C5C5BD]">
          ·
        </span>
        <span
          className={[
            'font-mono tabular-nums text-[11.5px]',
            !isCompleted && dueMeta.isOverdue
              ? 'text-[#DC2626] font-medium'
              : !isCompleted && dueMeta.isSoon
                ? 'text-[#B45309] font-medium'
                : 'text-[#6A6A64]',
          ].join(' ')}
        >
          {dueMeta.text}
        </span>
        {task.category && (
          <>
            <span aria-hidden="true" className="text-[#C5C5BD]">
              ·
            </span>
            <span className="text-[#6A6A64] truncate max-w-[120px]">{task.category}</span>
          </>
        )}
      </div>

      {/* Accessible quick move & delete controls */}
      <div
        className="mt-2.5 pt-2 border-t border-[#F0F0EC] flex items-center justify-between gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 transition-opacity duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-1">
          {prevStatus && (
            <button
              type="button"
              onClick={() => onMove(task.id, prevStatus)}
              aria-label={`${t.moveTo} ${t.columns[prevStatus]}`}
              title={`${t.moveTo} ${t.columns[prevStatus]}`}
              className="inline-flex items-center justify-center w-7 h-7 rounded text-[#5C5C57] hover:bg-[#F2F2EE] hover:text-[#1F1F1E] transition-colors cursor-pointer"
            >
              {isRtl ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
            </button>
          )}
          {nextStatus && (
            <button
              type="button"
              onClick={() => onMove(task.id, nextStatus)}
              aria-label={`${t.moveTo} ${t.columns[nextStatus]}`}
              title={`${t.moveTo} ${t.columns[nextStatus]}`}
              className="inline-flex items-center justify-center w-7 h-7 rounded text-[#5C5C57] hover:bg-[#F2F2EE] hover:text-[#1F1F1E] transition-colors cursor-pointer"
            >
              {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => onDelete(task.id)}
          aria-label={t.deleteTask}
          title={t.deleteTask}
          className="inline-flex items-center justify-center w-7 h-7 rounded text-[#787872] hover:bg-[#FEF2F2] hover:text-[#DC2626] transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
