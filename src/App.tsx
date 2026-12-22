import { useEffect, useMemo, useRef, useState, type DragEvent } from 'react';
import {
  Globe,
  Menu,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  BoardRecord,
  Language,
  PriorityFilter,
  TaskDraft,
  TaskRecord,
  TaskStatus,
} from './types/kanban';
import { getTranslations } from './lib/i18n';
import { getDaysUntilDue, smartPrioritizeTasks } from './lib/prioritize';
import {
  buildStarterBoards,
  localizeBoardIfStarter,
  localizeTaskIfStarter,
} from './lib/seedData';
import { clampOrder, generateSafeId, sanitizeBoardInput, SCHEMA_LIMITS } from './lib/validation';
import { signInWithGoogle, signOutUser } from './lib/firebase';
import {
  applyCloudPrioritizeBatch,
  createCloudBoard,
  createCloudTask,
  deleteCloudBoard,
  deleteCloudTask,
  moveCloudTask,
  seedCloudStarterBoard,
  subscribeBoards,
  subscribeTasks,
  updateCloudBoard,
  updateCloudTaskDetails,
} from './lib/kanbanStore';
import { useFirebaseAuth } from './components/FirebaseProvider';
import { Sidebar, type QuickView } from './components/Sidebar';
import { KanbanColumn } from './components/KanbanColumn';
import { TaskModal } from './components/TaskModal';
import { TaskDrawer } from './components/TaskDrawer';
import { BoardModal } from './components/BoardModal';
import { ErrorBoundary } from './components/ErrorBoundary';

const STORAGE_LANG_KEY = 'taskflow_ai_lang_v1';
const STORAGE_BOARDS_KEY = 'taskflow_ai_local_boards_v1';
const STORAGE_TASKS_KEY = 'taskflow_ai_local_tasks_v1';

const COLUMNS: TaskStatus[] = ['todo', 'in_progress', 'completed'];

function readInitialLang(): Language {
  try {
    const saved = window.localStorage.getItem(STORAGE_LANG_KEY);
    return saved === 'ar' ? 'ar' : 'en';
  } catch {
    return 'en';
  }
}

function readLocalWorkspace(lang: Language): { boards: BoardRecord[]; tasks: TaskRecord[] } {
  try {
    const rawBoards = window.localStorage.getItem(STORAGE_BOARDS_KEY);
    const rawTasks = window.localStorage.getItem(STORAGE_TASKS_KEY);
    if (rawBoards && rawTasks) {
      const boards = JSON.parse(rawBoards) as BoardRecord[];
      const tasks = JSON.parse(rawTasks) as TaskRecord[];
      if (Array.isArray(boards) && Array.isArray(tasks) && boards.length > 0) {
        return { boards, tasks };
      }
    }
  } catch {
    // Fall back to fresh starter data if storage is unavailable or corrupted
  }
  return buildStarterBoards('local_user', lang);
}

function TaskFlowWorkspace({
  lang,
  onToggleLanguage,
}: {
  lang: Language;
  onToggleLanguage: () => void;
}) {
  const { user, authReady } = useFirebaseAuth();
  const t = useMemo(() => getTranslations(lang), [lang]);

  // Local state (used seamlessly before sign-in)
  const initialLocal = useMemo(() => readLocalWorkspace(lang), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [localBoards, setLocalBoards] = useState<BoardRecord[]>(initialLocal.boards);
  const [localTasks, setLocalTasks] = useState<TaskRecord[]>(initialLocal.tasks);

  // Cloud state (used when authenticated)
  const [cloudBoards, setCloudBoards] = useState<BoardRecord[]>([]);
  const [cloudTasks, setCloudTasks] = useState<TaskRecord[]>([]);
  const [cloudLoading, setCloudLoading] = useState(false);

  const isCloudMode = Boolean(user);
  const rawBoards = isCloudMode ? cloudBoards : localBoards;
  const boards = useMemo(
    () => rawBoards.map((b) => localizeBoardIfStarter(b, lang)),
    [rawBoards, lang],
  );

  const [activeBoardId, setActiveBoardId] = useState<string | null>(
    initialLocal.boards[0]?.id ?? null,
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickView, setQuickView] = useState<QuickView>('all');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Inline board title rename state
  const [editingBoardTitle, setEditingBoardTitle] = useState(false);
  const [boardTitleDraft, setBoardTitleDraft] = useState('');

  // Modals & drawers
  const [createTaskOpen, setCreateTaskOpen] = useState(false);
  const [createTaskStatus, setCreateTaskStatus] = useState<TaskStatus>('todo');
  const [editingTask, setEditingTask] = useState<TaskRecord | null>(null);
  const [createBoardOpen, setCreateBoardOpen] = useState(false);

  // Drag & drop state
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);

  // AI Smart Prioritize feedback state
  const [isPrioritizing, setIsPrioritizing] = useState(false);
  const [aiBanner, setAiBanner] = useState<string | null>(null);
  const [aiRanks, setAiRanks] = useState<Record<string, number>>({});
  const [highlightAiIds, setHighlightAiIds] = useState<Set<string>>(new Set());
  const highlightTimerRef = useRef<number | null>(null);

  // Persist local workspace changes
  useEffect(() => {
    if (isCloudMode) return;
    try {
      window.localStorage.setItem(STORAGE_BOARDS_KEY, JSON.stringify(localBoards));
      window.localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(localTasks));
    } catch {
      // ignore storage errors
    }
  }, [isCloudMode, localBoards, localTasks]);

  // Subscribe to Firestore boards when signed in
  const uid = user?.uid ?? null;
  useEffect(() => {
    if (!authReady || !uid) {
      setCloudBoards([]);
      setCloudTasks([]);
      setCloudLoading(false);
      return;
    }
    setCloudLoading(true);
    const unsub = subscribeBoards(uid, (rows) => {
      setCloudBoards(rows);
      setCloudLoading(false);
    });
    return unsub;
  }, [authReady, uid]);

  // Keep activeBoardId valid whenever board list switches
  useEffect(() => {
    if (boards.length === 0) {
      setActiveBoardId(null);
      return;
    }
    if (!activeBoardId || !boards.some((b) => b.id === activeBoardId)) {
      setActiveBoardId(boards[0].id);
    }
  }, [boards, activeBoardId]);

  // Subscribe to Firestore tasks for active board when signed in
  useEffect(() => {
    if (!authReady || !uid || !activeBoardId) {
      setCloudTasks([]);
      return;
    }
    const unsub = subscribeTasks(uid, activeBoardId, (rows) => {
      setCloudTasks(rows);
    });
    return unsub;
  }, [authReady, uid, activeBoardId]);

  // Clear AI banner & transient ranks when switching boards
  useEffect(() => {
    setAiBanner(null);
    setAiRanks({});
    setHighlightAiIds(new Set());
    setEditingBoardTitle(false);
  }, [activeBoardId, isCloudMode]);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  // Keyboard shortcuts: '/' focuses search, 'n' opens New Task when outside form inputs
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;
      if (createTaskOpen || editingTask || createBoardOpen) return;

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key.toLowerCase() === 'n' && activeBoardId) {
        e.preventDefault();
        setCreateTaskStatus('todo');
        setCreateTaskOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [createTaskOpen, editingTask, createBoardOpen, activeBoardId]);

  const activeBoard = useMemo(
    () => boards.find((b) => b.id === activeBoardId) ?? null,
    [boards, activeBoardId],
  );

  const boardTasks = useMemo(() => {
    if (!activeBoardId) return [];
    const base = isCloudMode
      ? [...cloudTasks]
      : localTasks.filter((task) => task.boardId === activeBoardId);
    return base
      .map((task) => localizeTaskIfStarter(task, lang))
      .sort((a, b) => a.order - b.order);
  }, [isCloudMode, cloudTasks, localTasks, activeBoardId, lang]);

  // Filtered tasks
  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return boardTasks.filter((task) => {
      if (quickView === 'high' && task.priority !== 'high') return false;
      if (quickView === 'due_soon') {
        const diff = getDaysUntilDue(task.dueDate);
        if (task.status === 'completed' || diff === null || diff > 3) return false;
      }
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
      if (q) {
        const hay = `${task.title} ${task.description} ${task.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [boardTasks, quickView, priorityFilter, searchQuery]);

  const isFiltered =
    quickView !== 'all' || priorityFilter !== 'all' || searchQuery.trim().length > 0;

  // Progress metrics computed from ALL tasks in the active board
  const stats = useMemo(() => {
    const total = boardTasks.length;
    const todo = boardTasks.filter((x) => x.status === 'todo').length;
    const inProgress = boardTasks.filter((x) => x.status === 'in_progress').length;
    const completed = boardTasks.filter((x) => x.status === 'completed').length;
    const overdue = boardTasks.filter((x) => {
      if (x.status === 'completed') return false;
      const diff = getDaysUntilDue(x.dueDate);
      return diff !== null && diff < 0;
    }).length;
    const pct = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total, todo, inProgress, completed, overdue, pct };
  }, [boardTasks]);

  // Handlers
  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error('Sign-in cancelled or failed:', error);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
      setActiveBoardId(localBoards[0]?.id ?? null);
    } catch (error) {
      console.error('Sign-out failed:', error);
    }
  };

  const handleCreateBoard = async (title: string, description: string) => {
    if (isCloudMode && uid) {
      const created = await createCloudBoard(uid, title, description);
      setActiveBoardId(created.id);
    } else {
      const id = generateSafeId('board');
      const next: BoardRecord = { id, ownerId: 'local_user', title, description };
      setLocalBoards((prev) => [...prev, next]);
      setActiveBoardId(id);
    }
  };

  const handleCommitBoardRename = async () => {
    setEditingBoardTitle(false);
    if (!activeBoard) return;
    const cleaned = sanitizeBoardInput(boardTitleDraft, activeBoard.description);
    if (cleaned.errorKey || cleaned.title === activeBoard.title) return;

    if (isCloudMode && uid) {
      await updateCloudBoard(activeBoard.id, cleaned.title, activeBoard.description);
    } else {
      setLocalBoards((prev) =>
        prev.map((b) => (b.id === activeBoard.id ? { ...b, title: cleaned.title } : b)),
      );
    }
  };

  const handleDeleteBoard = async (boardId: string) => {
    if (isCloudMode && uid) {
      await deleteCloudBoard(uid, boardId);
    } else {
      setLocalBoards((prev) => prev.filter((b) => b.id !== boardId));
      setLocalTasks((prev) => prev.filter((task) => task.boardId !== boardId));
    }
  };

  const handleSeedStarterBoard = async () => {
    if (isCloudMode && uid) {
      const id = await seedCloudStarterBoard(uid, lang);
      setActiveBoardId(id);
    } else {
      const fresh = buildStarterBoards('local_user', lang);
      setLocalBoards(fresh.boards);
      setLocalTasks(fresh.tasks);
      setActiveBoardId(fresh.boards[0]?.id ?? null);
    }
  };

  const handleOpenQuickAdd = (status: TaskStatus) => {
    setCreateTaskStatus(status);
    setCreateTaskOpen(true);
  };

  const handleCreateTask = async (draft: TaskDraft) => {
    if (!activeBoardId) return;
    const sameCol = boardTasks.filter((x) => x.status === draft.status);
    const maxOrder = sameCol.reduce((m, x) => Math.max(m, x.order), -10);
    const nextOrder = clampOrder(maxOrder + 10);

    if (isCloudMode && uid) {
      await createCloudTask(uid, activeBoardId, draft, nextOrder);
    } else {
      const created: TaskRecord = {
        id: generateSafeId('task'),
        boardId: activeBoardId,
        ownerId: 'local_user',
        title: draft.title,
        description: draft.description,
        status: draft.status,
        priority: draft.priority,
        dueDate: draft.dueDate,
        category: draft.category,
        order: nextOrder,
        aiReason: '',
      };
      setLocalTasks((prev) => [...prev, created]);
    }
  };

  const handleSaveTask = async (taskId: string, draft: TaskDraft) => {
    const existing = boardTasks.find((x) => x.id === taskId);
    if (!existing || !activeBoardId) return;
    if (isCloudMode && uid) {
      await updateCloudTaskDetails(activeBoardId, taskId, draft, existing.aiReason);
    } else {
      setLocalTasks((prev) =>
        prev.map((task) =>
          task.id === taskId
            ? {
                ...task,
                title: draft.title,
                description: draft.description,
                status: draft.status,
                priority: draft.priority,
                dueDate: draft.dueDate,
                category: draft.category,
              }
            : task,
        ),
      );
    }
  };

  const handleMoveTask = async (taskId: string, nextStatus: TaskStatus) => {
    const existing = boardTasks.find((x) => x.id === taskId);
    if (!existing || !activeBoardId || existing.status === nextStatus) return;

    const targetCol = boardTasks.filter((x) => x.status === nextStatus);
    const maxOrder = targetCol.reduce((m, x) => Math.max(m, x.order), -10);
    const nextOrder = clampOrder(maxOrder + 10);

    if (isCloudMode && uid) {
      await moveCloudTask(activeBoardId, taskId, nextStatus, nextOrder);
    } else {
      setLocalTasks((prev) =>
        prev.map((task) =>
          task.id === taskId ? { ...task, status: nextStatus, order: nextOrder } : task,
        ),
      );
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!activeBoardId) return;
    if (isCloudMode && uid) {
      await deleteCloudTask(activeBoardId, taskId);
    } else {
      setLocalTasks((prev) => prev.filter((task) => task.id !== taskId));
    }
  };

  const handleDragStart = (e: DragEvent<HTMLDivElement>, taskId: string) => {
    setDraggingTaskId(taskId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', taskId);
  };

  const handleDragEnd = () => {
    setDraggingTaskId(null);
  };

  const handleDropToColumn = async (status: TaskStatus) => {
    if (!draggingTaskId) return;
    const taskId = draggingTaskId;
    setDraggingTaskId(null);
    await handleMoveTask(taskId, status);
  };

  const handleSmartPrioritize = async () => {
    if (!activeBoardId || boardTasks.length === 0 || isPrioritizing) return;
    setIsPrioritizing(true);

    // Brief tactile delay to simulate smart analysis pass
    await new Promise((resolve) => window.setTimeout(resolve, 420));

    const result = smartPrioritizeTasks(boardTasks, lang);
    setAiRanks(result.rankById);

    if (result.changedIds.size > 0) {
      if (isCloudMode && uid) {
        await applyCloudPrioritizeBatch(activeBoardId, result.updatedTasks, result.changedIds);
      } else {
        const updatedMap = new Map(result.updatedTasks.map((x) => [x.id, x]));
        setLocalTasks((prev) =>
          prev.map((task) => {
            const updated = updatedMap.get(task.id);
            return updated ? { ...task, order: updated.order, aiReason: updated.aiReason } : task;
          }),
        );
      }
    }

    setAiBanner(
      result.reorderedCount > 0
        ? t.aiSortedBanner(result.reorderedCount)
        : t.aiAlreadySorted,
    );

    const activeIds = new Set(Object.keys(result.rankById));
    setHighlightAiIds(activeIds);
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightAiIds(new Set());
    }, 1800);

    setIsPrioritizing(false);
  };

  return (
    <div className="min-h-screen flex bg-white text-[#1F1F1E]">
      <Sidebar
        open={sidebarOpen}
        lang={lang}
        t={t}
        boards={boards}
        activeBoardId={activeBoardId}
        quickView={quickView}
        user={user}
        onCloseMobile={() => setSidebarOpen(false)}
        onSelectBoard={(id) => setActiveBoardId(id)}
        onNewBoard={() => setCreateBoardOpen(true)}
        onDeleteBoard={handleDeleteBoard}
        onSelectQuickView={(v) => setQuickView(v)}
        onToggleLanguage={onToggleLanguage}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Top Bar (Clean Notion-style 1-row contract) */}
        <header className="sticky top-0 z-20 h-14 px-4 sm:px-6 bg-white/95 backdrop-blur-sm border-b border-[#E5E5E0] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label={t.openMenu}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-md text-[#5C5C57] hover:bg-[#F2F2EE] hover:text-[#1F1F1E] transition-colors cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 min-w-0 text-[14px]">
              <span className="font-semibold text-[#1F1F1E] whitespace-nowrap shrink-0 hidden sm:inline">
                {t.appName}
              </span>
              {activeBoard && (
                <>
                  <span aria-hidden="true" className="text-[#CBCBC4] hidden sm:inline">
                    /
                  </span>
                  <span className="font-medium text-[#1F1F1E] truncate max-w-[200px] sm:max-w-[280px]">
                    {activeBoard.title}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleLanguage}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12.5px] font-medium text-[#5C5C57] border border-[#E5E5E0] bg-white hover:bg-[#F7F7F5] hover:text-[#1F1F1E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Globe className="w-3.5 h-3.5 shrink-0" />
              <span>{t.languageSwitch}</span>
            </button>

            <button
              type="button"
              disabled={!activeBoard || boardTasks.length === 0 || isPrioritizing}
              onClick={handleSmartPrioritize}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[12.5px] font-medium text-[#3355D4] bg-[#F2F5FC] border border-[#3355D4]/25 hover:bg-[#E7EEFA] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Sparkles
                className={`w-3.5 h-3.5 shrink-0 ${isPrioritizing ? 'animate-spin' : ''}`}
              />
              <span className="hidden sm:inline">
                {isPrioritizing ? t.prioritizing : t.smartPrioritize}
              </span>
            </button>

            <button
              type="button"
              disabled={!activeBoard}
              onClick={() => handleOpenQuickAdd('todo')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[12.5px] font-medium text-white bg-[#1F1F1E] hover:bg-[#333330] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>{t.newTask}</span>
            </button>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 flex flex-col px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto">
          {cloudLoading ? (
            <div className="space-y-6 animate-pulse">
              <div className="h-8 w-56 bg-[#F0F0EC] rounded-md" />
              <div className="h-3 w-full bg-[#F0F0EC] rounded-full" />
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 pt-2">
                <div className="h-80 bg-[#F6F6F3] rounded-xl" />
                <div className="h-80 bg-[#F6F6F3] rounded-xl" />
                <div className="h-80 bg-[#F6F6F3] rounded-xl" />
              </div>
            </div>
          ) : !activeBoard ? (
            <div className="flex-1 flex items-center justify-center py-16">
              <div className="max-w-md w-full text-center space-y-4">
                <h1 className="text-2xl font-semibold tracking-tight text-[#1F1F1E]">
                  {t.noBoardsTitle}
                </h1>
                <p className="text-[14px] text-[#5C5C57] leading-relaxed">
                  {t.noBoardsDesc}
                </p>
                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setCreateBoardOpen(true)}
                    className="px-4 py-2 text-[13px] font-medium text-white bg-[#1F1F1E] rounded-lg hover:bg-[#333330] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.createFirstBoard}
                  </button>
                  <button
                    type="button"
                    onClick={handleSeedStarterBoard}
                    className="px-4 py-2 text-[13px] font-medium text-[#1F1F1E] bg-white border border-[#E5E5E0] rounded-lg hover:bg-[#F7F7F5] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.loadStarterData}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Board Header & Overall Completion Progress Bar */}
              <section className="pb-5 border-b border-[#EFEFEB]">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    {editingBoardTitle ? (
                      <input
                        type="text"
                        autoFocus
                        maxLength={SCHEMA_LIMITS.BOARD_TITLE_MAX}
                        value={boardTitleDraft}
                        onChange={(e) => setBoardTitleDraft(e.target.value)}
                        onBlur={handleCommitBoardRename}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') void handleCommitBoardRename();
                          if (e.key === 'Escape') setEditingBoardTitle(false);
                        }}
                        className="w-full max-w-xl text-[24px] font-semibold tracking-tight text-[#1F1F1E] bg-[#F7F7F5] border border-[#3355D4] rounded-md px-2 py-0.5 focus:outline-none"
                      />
                    ) : (
                      <h1
                        onClick={() => {
                          setBoardTitleDraft(activeBoard.title);
                          setEditingBoardTitle(true);
                        }}
                        title={t.renameBoard}
                        className="text-[24px] font-semibold tracking-tight text-[#1F1F1E] truncate cursor-text hover:opacity-80 transition-opacity"
                      >
                        {activeBoard.title}
                      </h1>
                    )}
                    {activeBoard.description && (
                      <p className="mt-1 text-[13.5px] text-[#5C5C57] max-w-2xl">
                        {activeBoard.description}
                      </p>
                    )}
                  </div>

                  {/* Completion Summary */}
                  <div className="flex items-center gap-3 text-[12.5px] text-[#5C5C57] shrink-0">
                    <span>{t.completedOf(stats.completed, stats.total)}</span>
                    {stats.overdue > 0 && (
                      <>
                        <span aria-hidden="true" className="text-[#CBCBC4]">
                          ·
                        </span>
                        <span className="text-[#DC2626] font-medium">
                          {t.overdueCount(stats.overdue)}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-4 flex items-center gap-3.5">
                  <div
                    role="progressbar"
                    aria-label={t.progressLabel}
                    aria-valuenow={stats.pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="flex-1 h-2 bg-[#EFEFEB] rounded-full overflow-hidden"
                  >
                    <div
                      className="h-full bg-[#3355D4] rounded-full transition-[width] duration-300 ease-out"
                      style={{ width: `${stats.pct}%` }}
                    />
                  </div>
                  <span className="font-mono tabular-nums text-[13px] font-semibold text-[#1F1F1E] w-11 text-end shrink-0">
                    {stats.pct}%
                  </span>
                </div>

                <p className="mt-2 text-[12px] text-[#787872] font-normal">
                  {t.boardSummary(stats.todo, stats.inProgress, stats.completed)}
                </p>
              </section>

              {/* Workspace Filter & Search Toolbar */}
              <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {/* Interactive Segmented Priority Filter */}
                <div className="inline-flex items-center gap-1 p-1 bg-[#F4F4F0] rounded-lg self-start">
                  {(
                    [
                      { id: 'all', label: t.filterAll },
                      { id: 'high', label: t.priorities.high },
                      { id: 'medium', label: t.priorities.medium },
                      { id: 'low', label: t.priorities.low },
                    ] as const
                  ).map((opt) => {
                    const active = priorityFilter === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPriorityFilter(opt.id)}
                        className={[
                          'px-3 py-1 text-[12px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap',
                          active
                            ? 'bg-white text-[#1F1F1E] shadow-xs'
                            : 'text-[#5C5C57] hover:text-[#1F1F1E]',
                        ].join(' ')}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {/* Live Search Input */}
                <div className="relative w-full sm:w-64">
                  <Search
                    className={`w-3.5 h-3.5 text-[#787872] absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                      lang === 'ar' ? 'right-3' : 'left-3'
                    }`}
                  />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className={`w-full py-1.5 text-[13px] text-[#1F1F1E] bg-[#F7F7F5] border border-[#E5E5E0] rounded-lg placeholder:text-[#8A8A82] focus:bg-white focus:border-[#3355D4] focus:outline-none ${
                      lang === 'ar' ? 'pr-8 pl-3' : 'pl-8 pr-3'
                    }`}
                  />
                </div>
              </div>

              {/* AI Smart Prioritize Notice */}
              {aiBanner && (
                <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-[#F2F5FC] border border-[#3355D4]/20 flex items-center justify-between gap-3 text-[12.5px] text-[#2440A8]">
                  <span className="font-medium">{aiBanner}</span>
                  <button
                    type="button"
                    onClick={() => setAiBanner(null)}
                    aria-label={t.aiDismiss}
                    className="inline-flex items-center justify-center w-6 h-6 rounded hover:bg-[#3355D4]/10 cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* 3-Column Kanban Board */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch flex-1">
                {COLUMNS.map((status) => (
                  <KanbanColumn
                    key={status}
                    status={status}
                    tasks={filteredTasks.filter((task) => task.status === status)}
                    lang={lang}
                    t={t}
                    isFiltered={isFiltered}
                    aiRanks={aiRanks}
                    highlightAiIds={highlightAiIds}
                    draggingTaskId={draggingTaskId}
                    onQuickAdd={handleOpenQuickAdd}
                    onInlineCreate={handleCreateTask}
                    onOpenTask={(task) => setEditingTask(task)}
                    onMoveTask={handleMoveTask}
                    onDeleteTask={handleDeleteTask}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                    onDropToColumn={handleDropToColumn}
                  />
                ))}
              </div>
            </>
          )}
        </main>

        {/* Quiet Footer with requested author credit */}
        <footer className="mt-auto px-4 sm:px-6 lg:px-8 py-4 border-t border-[#EFEFEB] flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] text-[#6A6A64]">
          <span>{t.appName}</span>
          <span className="font-medium text-[#4A4A46]" dir="rtl">
            {t.creditExact}
          </span>
        </footer>
      </div>

      {/* Modals & Slide-Over Drawer */}
      <TaskModal
        open={createTaskOpen}
        defaultStatus={createTaskStatus}
        t={t}
        onClose={() => setCreateTaskOpen(false)}
        onSubmit={handleCreateTask}
      />

      <TaskDrawer
        task={editingTask}
        lang={lang}
        t={t}
        onClose={() => setEditingTask(null)}
        onSave={handleSaveTask}
        onDelete={handleDeleteTask}
      />

      <BoardModal
        open={createBoardOpen}
        t={t}
        onClose={() => setCreateBoardOpen(false)}
        onSubmit={handleCreateBoard}
      />
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState<Language>(readInitialLang);
  const t = useMemo(() => getTranslations(lang), [lang]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      window.localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const handleToggleLanguage = () => {
    setLang((prev) => (prev === 'en' ? 'ar' : 'en'));
  };

  return (
    <ErrorBoundary
      title={t.errorBoundaryTitle}
      body={t.errorBoundaryBody}
      retryLabel={t.retry}
    >
      <TaskFlowWorkspace lang={lang} onToggleLanguage={handleToggleLanguage} />
    </ErrorBoundary>
  );
}
