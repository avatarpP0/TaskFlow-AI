import type { TaskDraft, TaskPriority, TaskStatus } from '../types/kanban';

// Constants synchronized verbatim with firebase-blueprint.json
export const SCHEMA_LIMITS = {
  ID_MAX: 128,
  ID_PATTERN: /^[a-zA-Z0-9_\-]+$/,
  BOARD_TITLE_MIN: 1,
  BOARD_TITLE_MAX: 80,
  BOARD_DESC_MAX: 240,
  TASK_TITLE_MIN: 1,
  TASK_TITLE_MAX: 140,
  TASK_DESC_MAX: 1000,
  TASK_CATEGORY_MAX: 40,
  TASK_DUE_DATE_MAX: 10,
  TASK_DUE_DATE_PATTERN: /^$|^\d{4}-\d{2}-\d{2}$/,
  TASK_AI_REASON_MAX: 120,
  TASK_ORDER_MIN: 0,
  TASK_ORDER_MAX: 100000,
} as const;

export const ALLOWED_STATUSES: readonly TaskStatus[] = ['todo', 'in_progress', 'completed'];
export const ALLOWED_PRIORITIES: readonly TaskPriority[] = ['high', 'medium', 'low'];

export function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, SCHEMA_LIMITS.ID_MAX);
  return cleaned.length > 0 ? cleaned : `id_${Date.now()}`;
}

export function generateSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return sanitizeId(`${prefix}_${Date.now().toString(36)}_${rand}`);
}

export function clampOrder(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(SCHEMA_LIMITS.TASK_ORDER_MIN, Math.min(SCHEMA_LIMITS.TASK_ORDER_MAX, Math.round(value)));
}

export function sanitizeBoardInput(title: string, description: string): {
  title: string;
  description: string;
  errorKey?: 'titleRequired';
} {
  const trimmedTitle = title.trim().slice(0, SCHEMA_LIMITS.BOARD_TITLE_MAX);
  const trimmedDesc = description.trim().slice(0, SCHEMA_LIMITS.BOARD_DESC_MAX);
  if (trimmedTitle.length < SCHEMA_LIMITS.BOARD_TITLE_MIN) {
    return { title: '', description: trimmedDesc, errorKey: 'titleRequired' };
  }
  return { title: trimmedTitle, description: trimmedDesc };
}

export function sanitizeTaskDraft(draft: TaskDraft): {
  data: TaskDraft;
  errorKey?: 'titleRequired' | 'invalidDate';
} {
  const title = draft.title.trim().slice(0, SCHEMA_LIMITS.TASK_TITLE_MAX);
  const description = draft.description.trim().slice(0, SCHEMA_LIMITS.TASK_DESC_MAX);
  const category = draft.category.trim().slice(0, SCHEMA_LIMITS.TASK_CATEGORY_MAX);
  const dueDate = draft.dueDate.trim().slice(0, SCHEMA_LIMITS.TASK_DUE_DATE_MAX);
  const status: TaskStatus = ALLOWED_STATUSES.includes(draft.status) ? draft.status : 'todo';
  const priority: TaskPriority = ALLOWED_PRIORITIES.includes(draft.priority) ? draft.priority : 'medium';

  if (title.length < SCHEMA_LIMITS.TASK_TITLE_MIN) {
    return {
      data: { title, description, category, dueDate, status, priority },
      errorKey: 'titleRequired',
    };
  }

  if (!SCHEMA_LIMITS.TASK_DUE_DATE_PATTERN.test(dueDate)) {
    return {
      data: { title, description, category, dueDate: '', status, priority },
      errorKey: 'invalidDate',
    };
  }

  return {
    data: { title, description, category, dueDate, status, priority },
  };
}

export function sanitizeAiReason(reason: string): string {
  return reason.trim().slice(0, SCHEMA_LIMITS.TASK_AI_REASON_MAX);
}
