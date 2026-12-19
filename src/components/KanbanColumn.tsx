import { Plus } from 'lucide-react';
import { useState, type DragEvent } from 'react';
import type { Language, TaskRecord, TaskStatus } from '../types/kanban';
import type { Translations } from '../lib/i18n';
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
  onOpenTask: (task: TaskRecord) => void;
  onMoveTask: (taskId: string, nextStatus: TaskStatus) => void;
  onDeleteTask: (taskId: string) => void;
  onDragStart: (e: DragEvent<HTMLDivElement>, taskId: string) => void;
  onDragEnd: () => void;
  onDropToColumn: (status: TaskStatus) => void;
}

const COLUMN_ACCENT_DOT_LESS: Record<TaskStatus, string> = {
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
  onOpenTask,
  onMoveTask,
  onDeleteTask,
  onDragStart,
  onDragEnd,
  onDropToColumn,
}: KanbanColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false);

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

  return (
    <section
      aria-label={t.columns[status]}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={[
        'flex flex-col rounded-xl p-3 min-h-[380px] transition-colors duration-150',
        isDragOver
          ? 'bg-[#EEF1FA] ring-1 ring-[#3355D4]/50'
          : 'bg-[#F6F6F3]',
      ].join(' ')}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between gap-2 px-1 pb-3">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className={`text-[13px] font-semibold truncate ${COLUMN_ACCENT_DOT_LESS[status]}`}>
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

      {/* Inline Add Task button */}
      <button
        type="button"
        onClick={() => onQuickAdd(status)}
        className="mt-3 w-full inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-[#5C5C57] hover:bg-[#EAEAE5] hover:text-[#1F1F1E] transition-colors cursor-pointer whitespace-nowrap"
      >
        <Plus className="w-4 h-4 shrink-0" />
        <span>{t.addTask}</span>
      </button>
    </section>
  );
}
