import type { Language, TaskPriority, TaskStatus } from '../types/kanban';

export interface Translations {
  appName: string;
  creditExact: string;
  workspaces: string;
  newBoard: string;
  filters: string;
  allTasks: string;
  highPriority: string;
  dueSoon: string;
  searchPlaceholder: string;
  smartPrioritize: string;
  prioritizing: string;
  newTask: string;
  addTask: string;
  progressLabel: string;
  completedOf: (done: number, total: number) => string;
  overdueCount: (count: number) => string;
  columns: Record<TaskStatus, string>;
  priorities: Record<TaskPriority, string>;
  moveTo: string;
  moveLeft: string;
  moveRight: string;
  editTask: string;
  deleteTask: string;
  deleteBoard: string;
  emptyColumn: string;
  emptyColumnFiltered: string;
  noBoardsTitle: string;
  noBoardsDesc: string;
  loadStarterData: string;
  createFirstBoard: string;
  taskTitle: string;
  taskTitlePlaceholder: string;
  taskDesc: string;
  taskDescPlaceholder: string;
  status: string;
  priority: string;
  dueDate: string;
  clearDate: string;
  category: string;
  categoryPlaceholder: string;
  save: string;
  cancel: string;
  create: string;
  close: string;
  boardTitle: string;
  boardTitlePlaceholder: string;
  boardDesc: string;
  boardDescPlaceholder: string;
  signInGoogle: string;
  signOut: string;
  localModeLabel: string;
  cloudSyncLabel: string;
  syncHint: string;
  languageSwitch: string;
  errorTitleRequired: string;
  errorInvalidDate: string;
  errorGeneric: string;
  dueToday: string;
  dueTomorrow: string;
  overdueDays: (days: number) => string;
  overdueSingle: string;
  dueInDays: (days: number) => string;
  noDueDate: string;
  aiSortedBanner: (reordered: number) => string;
  aiAlreadySorted: string;
  aiBadgeLabel: (rank: number) => string;
  aiDismiss: string;
  openMenu: string;
  closeMenu: string;
  filterAll: string;
  errorBoundaryTitle: string;
  errorBoundaryBody: string;
  retry: string;
  taskDetails: string;
  confirmDeleteBoard: (name: string) => string;
  confirm: string;
  urgencySummary: string;
  reasonOverdue: (days: number) => string;
  reasonDueToday: string;
  reasonDueSoon: (days: number) => string;
  reasonDueLater: string;
  reasonNoDate: string;
  taskCount: (count: number) => string;
  boardSummary: (todo: number, progress: number, done: number) => string;
  markComplete: string;
  reopenTask: string;
  quickAddPlaceholder: string;
  moreOptions: string;
  renameBoard: string;
}

const en: Translations = {
  appName: 'TaskFlow AI',
  creditExact: 'صنع بواسطة محمد تامر',
  workspaces: 'Boards',
  newBoard: 'New board',
  filters: 'Quick views',
  allTasks: 'All tasks',
  highPriority: 'High priority',
  dueSoon: 'Due within 3 days',
  searchPlaceholder: 'Search tasks...',
  smartPrioritize: 'AI Smart Prioritize',
  prioritizing: 'Prioritizing...',
  newTask: 'New task',
  addTask: 'Add task',
  progressLabel: 'Project completion',
  completedOf: (done, total) => `${done} of ${total} completed`,
  overdueCount: (count) => `${count} overdue`,
  columns: {
    todo: 'To Do',
    in_progress: 'In Progress',
    completed: 'Completed',
  },
  priorities: {
    high: 'High',
    medium: 'Medium',
    low: 'Low',
  },
  moveTo: 'Move to',
  moveLeft: 'Move to previous column',
  moveRight: 'Move to next column',
  editTask: 'Edit task',
  deleteTask: 'Delete task',
  deleteBoard: 'Delete board',
  emptyColumn: 'No tasks in this column yet.',
  emptyColumnFiltered: 'No tasks match your current filters.',
  noBoardsTitle: 'Start your workspace',
  noBoardsDesc: 'Create a blank project board or load a ready-made sample board to explore TaskFlow AI.',
  loadStarterData: 'Load sample board',
  createFirstBoard: 'Create board',
  taskTitle: 'Task title',
  taskTitlePlaceholder: 'Finalize Q1 launch checklist',
  taskDesc: 'Notes',
  taskDescPlaceholder: 'Add context, links, or acceptance criteria...',
  status: 'Column',
  priority: 'Priority',
  dueDate: 'Due date',
  clearDate: 'Clear',
  category: 'Category',
  categoryPlaceholder: 'Design, Engineering, Launch...',
  save: 'Save changes',
  cancel: 'Cancel',
  create: 'Create task',
  close: 'Close',
  boardTitle: 'Board name',
  boardTitlePlaceholder: 'Product Launch Q1',
  boardDesc: 'Description',
  boardDescPlaceholder: 'Optional short summary for this project',
  signInGoogle: 'Sign in with Google',
  signOut: 'Sign out',
  localModeLabel: 'Local workspace',
  cloudSyncLabel: 'Cloud sync active',
  syncHint: 'Sign in to save boards to the cloud.',
  languageSwitch: 'العربية',
  errorTitleRequired: 'Please enter a title.',
  errorInvalidDate: 'Please choose a valid date.',
  errorGeneric: 'Something went wrong. Please try again.',
  dueToday: 'Due today',
  dueTomorrow: 'Due tomorrow',
  overdueSingle: 'Overdue 1d',
  overdueDays: (days) => `Overdue ${days}d`,
  dueInDays: (days) => `In ${days}d`,
  noDueDate: 'No due date',
  aiSortedBanner: (reordered) =>
    `Smart Prioritize ranked tasks by deadline urgency and priority (${reordered} moved).`,
  aiAlreadySorted: 'Tasks are already ordered by highest urgency.',
  aiBadgeLabel: (rank) => `#${rank}`,
  aiDismiss: 'Dismiss',
  openMenu: 'Open sidebar',
  closeMenu: 'Close sidebar',
  filterAll: 'All',
  errorBoundaryTitle: 'Unable to sync right now',
  errorBoundaryBody: 'An unexpected error interrupted this view. You can reload to continue safely.',
  retry: 'Reload app',
  taskDetails: 'Task details',
  confirmDeleteBoard: (name) => `Delete "${name}" and all its tasks?`,
  confirm: 'Delete',
  urgencySummary: 'Priority insight',
  reasonOverdue: (days) => (days === 1 ? 'Overdue by 1 day' : `Overdue by ${days} days`),
  reasonDueToday: 'Due today',
  reasonDueSoon: (days) => (days === 1 ? 'Due tomorrow' : `Due in ${days} days`),
  reasonDueLater: 'Upcoming deadline',
  reasonNoDate: 'No deadline set',
  taskCount: (count) => `${count}`,
  boardSummary: (todo, progress, done) => `${todo} to do · ${progress} in progress · ${done} completed`,
  markComplete: 'Mark task complete',
  reopenTask: 'Move task back to To Do',
  quickAddPlaceholder: 'Write a task title and press Enter...',
  moreOptions: 'Full options',
  renameBoard: 'Click to rename board',
};

const ar: Translations = {
  appName: 'TaskFlow AI',
  creditExact: 'صنع بواسطة محمد تامر',
  workspaces: 'اللوحات',
  newBoard: 'لوحة جديدة',
  filters: 'عرض سريع',
  allTasks: 'جميع المهام',
  highPriority: 'أولوية عالية',
  dueSoon: 'تستحق خلال ٣ أيام',
  searchPlaceholder: 'ابحث عن مهمة...',
  smartPrioritize: 'ترتيب ذكي بالذكاء الاصطناعي',
  prioritizing: 'جاري الترتيب...',
  newTask: 'مهمة جديدة',
  addTask: 'إضافة مهمة',
  progressLabel: 'نسبة إنجاز المشروع',
  completedOf: (done, total) => `${done} من ${total} مكتملة`,
  overdueCount: (count) => `${count} متأخرة`,
  columns: {
    todo: 'قيد الانتظار',
    in_progress: 'قيد التنفيذ',
    completed: 'مكتمل',
  },
  priorities: {
    high: 'عالية',
    medium: 'متوسطة',
    low: 'منخفضة',
  },
  moveTo: 'نقل إلى',
  moveLeft: 'نقل للعمود التالي',
  moveRight: 'نقل للعمود السابق',
  editTask: 'تعديل المهمة',
  deleteTask: 'حذف المهمة',
  deleteBoard: 'حذف اللوحة',
  emptyColumn: 'لا توجد مهام في هذا العمود بعد.',
  emptyColumnFiltered: 'لا توجد مهام تطابق الفلتر الحالي.',
  noBoardsTitle: 'ابدأ مساحة عملك',
  noBoardsDesc: 'أنشئ لوحة مشروع جديدة أو حمّل لوحة تجريبية لاستكشاف TaskFlow AI.',
  loadStarterData: 'تحميل لوحة تجريبية',
  createFirstBoard: 'إنشاء لوحة',
  taskTitle: 'عنوان المهمة',
  taskTitlePlaceholder: 'إنهاء قائمة التحقق لإطلاق المشروع',
  taskDesc: 'ملاحظات',
  taskDescPlaceholder: 'أضف تفاصيل أو روابط أو معايير القبول...',
  status: 'العمود',
  priority: 'الأولوية',
  dueDate: 'تاريخ الاستحقاق',
  clearDate: 'مسح',
  category: 'التصنيف',
  categoryPlaceholder: 'تصميم، برمجة، إطلاق...',
  save: 'حفظ التغييرات',
  cancel: 'إلغاء',
  create: 'إنشاء المهمة',
  close: 'إغلاق',
  boardTitle: 'اسم اللوحة',
  boardTitlePlaceholder: 'إطلاق المنتج الربع الأول',
  boardDesc: 'الوصف',
  boardDescPlaceholder: 'وصف مختصر اختياري للمشروع',
  signInGoogle: 'تسجيل الدخول عبر Google',
  signOut: 'تسجيل الخروج',
  localModeLabel: 'مساحة محلية',
  cloudSyncLabel: 'المزامنة السحابية مفعلة',
  syncHint: 'سجّل الدخول لحفظ لوحاتك سحابيًا.',
  languageSwitch: 'English',
  errorTitleRequired: 'يرجى إدخال العنوان.',
  errorInvalidDate: 'يرجى اختيار تاريخ صحيح.',
  errorGeneric: 'حدث خطأ ما. يرجى المحاولة مرة أخرى.',
  dueToday: 'يستحق اليوم',
  dueTomorrow: 'يستحق غدًا',
  overdueSingle: 'متأخر يوم',
  overdueDays: (days) => `متأخر ${days} يوم`,
  dueInDays: (days) => `خلال ${days} يوم`,
  noDueDate: 'بدون تاريخ',
  aiSortedBanner: (reordered) =>
    `تم ترتيب المهام تلقائيًا حسب الاستعجال والأولوية (تم نقل ${reordered} مهام).`,
  aiAlreadySorted: 'المهام مرتبة بالفعل حسب أعلى أولوية واستعجال.',
  aiBadgeLabel: (rank) => `#${rank}`,
  aiDismiss: 'إخفاء',
  openMenu: 'فتح القائمة',
  closeMenu: 'إغلاق القائمة',
  filterAll: 'الكل',
  errorBoundaryTitle: 'تعذر المزامنة حاليًا',
  errorBoundaryBody: 'حدث خطأ غير متوقع في هذه الواجهة. يمكنك إعادة التحميل للمتابعة بأمان.',
  retry: 'إعادة التحميل',
  taskDetails: 'تفاصيل المهمة',
  confirmDeleteBoard: (name) => `هل تريد حذف "${name}" وجميع مهامها؟`,
  confirm: 'حذف',
  urgencySummary: 'سبب الترتيب',
  reasonOverdue: (days) => (days === 1 ? 'متأخرة ليوم واحد' : `متأخرة بـ ${days} أيام`),
  reasonDueToday: 'مستحقة اليوم',
  reasonDueSoon: (days) => (days === 1 ? 'مستحقة غدًا' : `مستحقة خلال ${days} أيام`),
  reasonDueLater: 'موعد قادم',
  reasonNoDate: 'بدون موعد محدد',
  taskCount: (count) => `${count}`,
  boardSummary: (todo, progress, done) => `${todo} قيد الانتظار · ${progress} قيد التنفيذ · ${done} مكتملة`,
  markComplete: 'تحديد المهمة كمكتملة',
  reopenTask: 'إعادة المهمة إلى قيد الانتظار',
  quickAddPlaceholder: 'اكتب عنوان المهمة واضغط Enter...',
  moreOptions: 'خيارات كاملة',
  renameBoard: 'اضغط لتعديل اسم اللوحة',
};

export function getTranslations(lang: Language): Translations {
  return lang === 'ar' ? ar : en;
}
