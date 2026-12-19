export type TaskStatus = 'todo' | 'in_progress' | 'completed';
export type TaskPriority = 'high' | 'medium' | 'low';
export type Language = 'en' | 'ar';
export type PriorityFilter = 'all' | TaskPriority;

export interface BoardRecord {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TaskRecord {
  id: string;
  boardId: string;
  ownerId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string; // '' or 'YYYY-MM-DD'
  category: string;
  order: number;
  aiReason: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TaskDraft {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  category: string;
}
