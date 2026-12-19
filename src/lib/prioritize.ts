import type { Language, TaskPriority, TaskRecord, TaskStatus } from '../types/kanban';
import { getTranslations } from './i18n';
import { sanitizeAiReason } from './validation';

const PRIORITY_SCORE: Record<TaskPriority, number> = {
  high: 60,
  medium: 34,
  low: 12,
};

function startOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function getDaysUntilDue(dueDate: string): number | null {
  if (!dueDate || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) return null;
  const [y, m, d] = dueDate.split('-').map(Number);
  const due = new Date(y, m - 1, d);
  const today = startOfToday();
  return Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatDueDateLabel(dueDate: string, lang: Language): {
  text: string;
  isOverdue: boolean;
  isSoon: boolean;
} {
  const t = getTranslations(lang);
  const diff = getDaysUntilDue(dueDate);
  if (diff === null) {
    return { text: t.noDueDate, isOverdue: false, isSoon: false };
  }
  if (diff < 0) {
    const abs = Math.abs(diff);
    return {
      text: abs === 1 ? t.overdueSingle : t.overdueDays(abs),
      isOverdue: true,
      isSoon: true,
    };
  }
  if (diff === 0) {
    return { text: t.dueToday, isOverdue: false, isSoon: true };
  }
  if (diff === 1) {
    return { text: t.dueTomorrow, isOverdue: false, isSoon: true };
  }
  if (diff <= 3) {
    return { text: t.dueInDays(diff), isOverdue: false, isSoon: true };
  }
  const [y, m, d] = dueDate.split('-').map(Number);
  const formatted = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-US', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(y, m - 1, d));
  return { text: formatted, isOverdue: false, isSoon: false };
}

export function computeUrgency(task: TaskRecord, lang: Language): {
  score: number;
  reason: string;
} {
  const t = getTranslations(lang);
  const base = PRIORITY_SCORE[task.priority] ?? 20;
  const diff = getDaysUntilDue(task.dueDate);

  let dateScore = 0;
  let dateReason = t.reasonNoDate;

  if (diff !== null) {
    if (diff < 0) {
      dateScore = 52 + Math.min(20, Math.abs(diff) * 2);
      dateReason = t.reasonOverdue(Math.abs(diff));
    } else if (diff === 0) {
      dateScore = 44;
      dateReason = t.reasonDueToday;
    } else if (diff <= 3) {
      dateScore = 32 - diff * 3;
      dateReason = t.reasonDueSoon(diff);
    } else if (diff <= 7) {
      dateScore = 18;
      dateReason = t.reasonDueSoon(diff);
    } else {
      dateScore = 6;
      dateReason = t.reasonDueLater;
    }
  }

  const priorityLabel = t.priorities[task.priority];
  const score = task.status === 'completed' ? Math.max(1, Math.round((base + dateScore) * 0.2)) : base + dateScore;
  const reason = sanitizeAiReason(`${dateReason} · ${priorityLabel}`);
  return { score, reason };
}

export interface PrioritizedResult {
  updatedTasks: TaskRecord[];
  changedIds: Set<string>;
  rankById: Record<string, number>;
  reorderedCount: number;
}

export function smartPrioritizeTasks(tasks: TaskRecord[], lang: Language): PrioritizedResult {
  const statuses: TaskStatus[] = ['todo', 'in_progress', 'completed'];
  const changedIds = new Set<string>();
  const rankById: Record<string, number> = {};
  const resultMap = new Map<string, TaskRecord>();
  let reorderedCount = 0;

  // Assign global urgency ranks for active tasks first
  const activeRanked = tasks
    .filter((task) => task.status !== 'completed')
    .map((task) => ({ task, ...computeUrgency(task, lang) }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const aDiff = getDaysUntilDue(a.task.dueDate) ?? 9999;
      const bDiff = getDaysUntilDue(b.task.dueDate) ?? 9999;
      if (aDiff !== bDiff) return aDiff - bDiff;
      return a.task.order - b.task.order;
    });

  activeRanked.forEach((item, idx) => {
    rankById[item.task.id] = idx + 1;
  });

  // Sort inside each column independently so tasks stay in their chosen column
  for (const status of statuses) {
    const colTasks = tasks
      .filter((t) => t.status === status)
      .sort((a, b) => a.order - b.order);

    const scored = colTasks
      .map((task) => ({ task, ...computeUrgency(task, lang) }))
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        const aDiff = getDaysUntilDue(a.task.dueDate) ?? 9999;
        const bDiff = getDaysUntilDue(b.task.dueDate) ?? 9999;
        if (aDiff !== bDiff) return aDiff - bDiff;
        return a.task.order - b.task.order;
      });

    scored.forEach((entry, newIdx) => {
      const prevIdx = colTasks.findIndex((t) => t.id === entry.task.id);
      const newOrder = newIdx * 10;
      if (prevIdx !== newIdx) {
        reorderedCount += 1;
      }
      if (entry.task.order !== newOrder || entry.task.aiReason !== entry.reason) {
        changedIds.add(entry.task.id);
      }
      resultMap.set(entry.task.id, {
        ...entry.task,
        order: newOrder,
        aiReason: entry.reason,
      });
    });
  }

  return {
    updatedTasks: tasks.map((t) => resultMap.get(t.id) ?? t),
    changedIds,
    rankById,
    reorderedCount,
  };
}
