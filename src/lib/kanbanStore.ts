import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
  onSnapshot,
} from 'firebase/firestore';
import type { BoardRecord, Language, TaskDraft, TaskRecord, TaskStatus } from '../types/kanban';
import { db, handleFirestoreError, OperationType } from './firebase';
import { buildStarterBoards } from './seedData';
import {
  clampOrder,
  generateSafeId,
  sanitizeAiReason,
  sanitizeBoardInput,
  sanitizeTaskDraft,
} from './validation';

function mapBoard(id: string, data: Record<string, unknown>): BoardRecord {
  return {
    id,
    ownerId: typeof data.ownerId === 'string' ? data.ownerId : '',
    title: typeof data.title === 'string' ? data.title : 'Untitled Board',
    description: typeof data.description === 'string' ? data.description : '',
  };
}

function mapTask(id: string, data: Record<string, unknown>): TaskRecord {
  const rawStatus = data.status;
  const status: TaskStatus =
    rawStatus === 'in_progress' || rawStatus === 'completed' ? rawStatus : 'todo';
  const rawPriority = data.priority;
  const priority =
    rawPriority === 'high' || rawPriority === 'low' ? rawPriority : 'medium';

  return {
    id,
    boardId: typeof data.boardId === 'string' ? data.boardId : '',
    ownerId: typeof data.ownerId === 'string' ? data.ownerId : '',
    title: typeof data.title === 'string' ? data.title : '',
    description: typeof data.description === 'string' ? data.description : '',
    status,
    priority,
    dueDate: typeof data.dueDate === 'string' ? data.dueDate : '',
    category: typeof data.category === 'string' ? data.category : '',
    order: typeof data.order === 'number' ? data.order : 0,
    aiReason: typeof data.aiReason === 'string' ? data.aiReason : '',
  };
}

export function subscribeBoards(
  uid: string,
  onData: (boards: BoardRecord[]) => void,
): Unsubscribe {
  const path = 'boards';
  const q = query(collection(db, path), where('ownerId', '==', uid), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const rows = snapshot.docs.map((d) => mapBoard(d.id, d.data() as Record<string, unknown>));
      rows.sort((a, b) => a.title.localeCompare(b.title));
      onData(rows);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribeTasks(
  uid: string,
  boardId: string,
  onData: (tasks: TaskRecord[]) => void,
): Unsubscribe {
  const path = `boards/${boardId}/tasks`;
  const q = query(collection(db, path), where('ownerId', '==', uid), limit(200));
  return onSnapshot(
    q,
    (snapshot) => {
      const rows = snapshot.docs.map((d) => mapTask(d.id, d.data() as Record<string, unknown>));
      rows.sort((a, b) => a.order - b.order);
      onData(rows);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export async function createCloudBoard(
  uid: string,
  title: string,
  description: string,
): Promise<BoardRecord> {
  const cleaned = sanitizeBoardInput(title, description);
  const id = generateSafeId('board');
  const path = `boards/${id}`;
  try {
    await setDoc(doc(db, 'boards', id), {
      id,
      ownerId: uid,
      title: cleaned.title,
      description: cleaned.description,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, ownerId: uid, title: cleaned.title, description: cleaned.description };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCloudBoard(
  boardId: string,
  title: string,
  description: string,
): Promise<void> {
  const cleaned = sanitizeBoardInput(title, description);
  const path = `boards/${boardId}`;
  try {
    await updateDoc(doc(db, 'boards', boardId), {
      title: cleaned.title,
      description: cleaned.description,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudBoard(uid: string, boardId: string): Promise<void> {
  const tasksPath = `boards/${boardId}/tasks`;
  try {
    const q = query(collection(db, tasksPath), where('ownerId', '==', uid), limit(200));
    const snap = await getDocs(q);
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, 'boards', boardId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `boards/${boardId}`);
  }
}

export async function createCloudTask(
  uid: string,
  boardId: string,
  draft: TaskDraft,
  order: number,
): Promise<void> {
  const cleaned = sanitizeTaskDraft(draft).data;
  const id = generateSafeId('task');
  const path = `boards/${boardId}/tasks/${id}`;
  try {
    await setDoc(doc(db, 'boards', boardId, 'tasks', id), {
      id,
      boardId,
      ownerId: uid,
      title: cleaned.title,
      description: cleaned.description,
      status: cleaned.status,
      priority: cleaned.priority,
      dueDate: cleaned.dueDate,
      category: cleaned.category,
      order: clampOrder(order),
      aiReason: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCloudTaskDetails(
  boardId: string,
  taskId: string,
  draft: TaskDraft,
  aiReason: string,
): Promise<void> {
  const cleaned = sanitizeTaskDraft(draft).data;
  const path = `boards/${boardId}/tasks/${taskId}`;
  try {
    await updateDoc(doc(db, 'boards', boardId, 'tasks', taskId), {
      title: cleaned.title,
      description: cleaned.description,
      priority: cleaned.priority,
      dueDate: cleaned.dueDate,
      category: cleaned.category,
      status: cleaned.status,
      aiReason: sanitizeAiReason(aiReason),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function moveCloudTask(
  boardId: string,
  taskId: string,
  status: TaskStatus,
  order: number,
): Promise<void> {
  const path = `boards/${boardId}/tasks/${taskId}`;
  try {
    await updateDoc(doc(db, 'boards', boardId, 'tasks', taskId), {
      status,
      order: clampOrder(order),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function applyCloudPrioritizeBatch(
  boardId: string,
  tasks: TaskRecord[],
  changedIds: Set<string>,
): Promise<void> {
  const toUpdate = tasks.filter((t) => changedIds.has(t.id));
  if (toUpdate.length === 0) return;
  const path = `boards/${boardId}/tasks`;
  try {
    const batch = writeBatch(db);
    toUpdate.forEach((task) => {
      batch.update(doc(db, 'boards', boardId, 'tasks', task.id), {
        order: clampOrder(task.order),
        aiReason: sanitizeAiReason(task.aiReason),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCloudTask(boardId: string, taskId: string): Promise<void> {
  const path = `boards/${boardId}/tasks/${taskId}`;
  try {
    await deleteDoc(doc(db, 'boards', boardId, 'tasks', taskId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedCloudStarterBoard(uid: string, lang: Language = 'en'): Promise<string> {
  const { boards, tasks } = buildStarterBoards(uid, lang);
  const firstBoard = boards[0];
  const boardTasks = tasks.filter((t) => t.boardId === firstBoard.id).slice(0, 8);
  const safeBoardId = generateSafeId('board');
  const path = `boards/${safeBoardId}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'boards', safeBoardId), {
      id: safeBoardId,
      ownerId: uid,
      title: firstBoard.title,
      description: firstBoard.description,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    boardTasks.forEach((t, idx) => {
      const taskId = generateSafeId('task');
      batch.set(doc(db, 'boards', safeBoardId, 'tasks', taskId), {
        id: taskId,
        boardId: safeBoardId,
        ownerId: uid,
        title: t.title,
        description: t.description,
        status: t.status,
        priority: t.priority,
        dueDate: t.dueDate,
        category: t.category,
        order: clampOrder(idx * 10),
        aiReason: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
    return safeBoardId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
