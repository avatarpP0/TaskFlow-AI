import type { BoardRecord, Language, TaskRecord } from '../types/kanban';

function offsetDate(daysFromToday: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

interface LocalizedBoardCopy {
  en: { title: string; description: string };
  ar: { title: string; description: string };
}

interface LocalizedTaskCopy {
  en: { title: string; description: string; category: string };
  ar: { title: string; description: string; category: string };
}

const BOARD_COPY: Record<string, LocalizedBoardCopy> = {
  board_product_launch: {
    en: {
      title: 'Product Launch Q1',
      description: 'Core engineering, design QA, and go-to-market tasks for release day.',
    },
    ar: {
      title: 'إطلاق المنتج — الربع الأول',
      description: 'المهام الأساسية للبرمجة ومراجعة التصميم وخطة الإطلاق.',
    },
  },
  board_site_refresh: {
    en: {
      title: 'Marketing Site Refresh',
      description: 'Updated positioning copy, pricing layout, and performance tuning.',
    },
    ar: {
      title: 'تطوير الموقع التعريفي',
      description: 'تحديث المحتوى وتصميم صفحة الأسعار وتحسين سرعة الأداء.',
    },
  },
};

const TASK_COPY: Record<string, LocalizedTaskCopy> = {
  task_pricing_copy: {
    en: {
      title: 'Review pricing page copy with stakeholders',
      description: 'Confirm annual discount math and FAQ clarity before handing off to frontend.',
      category: 'Marketing',
    },
    ar: {
      title: 'مراجعة نصوص صفحة الأسعار مع الفريق',
      description: 'التأكد من دقة حساب الخصم السنوي ووضوح الأسئلة الشائعة قبل التنفيذ.',
      category: 'تسويق',
    },
  },
  task_security_audit: {
    en: {
      title: 'Close final authentication edge-case review',
      description: 'Verify session expiry redirects and error recovery states across browsers.',
      category: 'Engineering',
    },
    ar: {
      title: 'إنهاء مراجعة حالات تسجيل الدخول والأمان',
      description: 'التحقق من انتهاء الجلسات والتعامل مع الأخطاء عبر مختلف المتصفحات.',
      category: 'برمجة',
    },
  },
  task_onboarding_flow: {
    en: {
      title: 'Polish first-time workspace empty state',
      description: 'Ensure clear CTA hierarchy and keyboard navigation inside the creation modal.',
      category: 'Design',
    },
    ar: {
      title: 'تحسين شاشة البداية للمستخدم الجديد',
      description: 'ضمان وضوح الأزرار الأساسية ودعم التنقل بلوحة المفاتيح داخل النوافذ.',
      category: 'تصميم',
    },
  },
  task_docs_guide: {
    en: {
      title: 'Draft quick-start guide for new teams',
      description: 'Keep onboarding steps concise with realistic workflow examples.',
      category: 'Docs',
    },
    ar: {
      title: 'كتابة دليل البدء السريع للفرق الجديدة',
      description: 'تلخيص خطوات الإعداد بأسلوب مبسط مع أمثلة عملية واضحة.',
      category: 'توثيق',
    },
  },
  task_release_notes: {
    en: {
      title: 'Prepare launch announcement email',
      description: 'Coordinate final send time with customer success and support teams.',
      category: 'Launch',
    },
    ar: {
      title: 'تجهيز رسالة الإعلان عن الإطلاق',
      description: 'تنسيق موعد الإرسال النهائي مع فريق الدعم ونجاح العملاء.',
      category: 'إطلاق',
    },
  },
  task_qa_mobile: {
    en: {
      title: 'Run responsive layout QA on mobile viewports',
      description: 'Test board scrolling, drawer focus trapping, and RTL Arabic alignment.',
      category: 'QA',
    },
    ar: {
      title: 'اختبار تجاوب الواجهة على شاشات الهواتف',
      description: 'فحص التمرير السلس ومحاذاة العربية RTL وفتح القوائم الجانبية.',
      category: 'جودة',
    },
  },
  task_analytics_events: {
    en: {
      title: 'Verify key funnel events in staging',
      description: 'Confirm board creation, task moves, and completion metrics fire accurately.',
      category: 'Engineering',
    },
    ar: {
      title: 'التحقق من أحداث التتبع في بيئة التجربة',
      description: 'التأكد من دقة قياس إنشاء اللوحات ونقل المهام وإنجازها.',
      category: 'برمجة',
    },
  },
  task_brand_assets: {
    en: {
      title: 'Export social preview cards and favicons',
      description: 'Delivered OpenGraph 1200x630 assets and crisp SVG app marks.',
      category: 'Design',
    },
    ar: {
      title: 'تصدير صور المشاركة وأيقونات الموقع',
      description: 'تجهيز صور المعاينة للمنصات الاجتماعية وأيقونة التطبيق بصيغة SVG.',
      category: 'تصميم',
    },
  },
  task_web_perf: {
    en: {
      title: 'Optimize hero image compression and fonts',
      description: 'Target sub-1.5s largest contentful paint on mobile connections.',
      category: 'Engineering',
    },
    ar: {
      title: 'ضغط الصور وتحسين تحميل الخطوط',
      description: 'استهداف سرعة عرض أولية أقل من ١.٥ ثانية على شبكات الهاتف.',
      category: 'برمجة',
    },
  },
  task_web_copy: {
    en: {
      title: 'Tighten landing page headline hierarchy',
      description: 'Keep value proposition direct and remove redundant marketing jargon.',
      category: 'Copy',
    },
    ar: {
      title: 'صياغة العناوين الرئيسية بوضوح أكبر',
      description: 'إبراز القيمة الأساسية مباشرة وإزالة العبارات الإنشائية الزائدة.',
      category: 'محتوى',
    },
  },
  task_web_nav: {
    en: {
      title: 'Simplify top navigation links',
      description: 'Consolidated secondary pages into a structured footer directory.',
      category: 'Design',
    },
    ar: {
      title: 'تبسيط روابط شريط التنقل العلوي',
      description: 'تنظيم الصفحات الثانوية بشكل مرتب في تذييل الموقع.',
      category: 'تصميم',
    },
  },
};

export function localizeBoardIfStarter(board: BoardRecord, lang: Language): BoardRecord {
  const copy = BOARD_COPY[board.id];
  if (!copy) return board;
  const isUntouched =
    board.title === copy.en.title || board.title === copy.ar.title;
  const isDescUntouched =
    board.description === copy.en.description || board.description === copy.ar.description;
  return {
    ...board,
    title: isUntouched ? copy[lang].title : board.title,
    description: isDescUntouched ? copy[lang].description : board.description,
  };
}

export function localizeTaskIfStarter(task: TaskRecord, lang: Language): TaskRecord {
  const copy = TASK_COPY[task.id];
  if (!copy) return task;
  const isTitleUntouched = task.title === copy.en.title || task.title === copy.ar.title;
  const isDescUntouched =
    task.description === copy.en.description || task.description === copy.ar.description;
  const isCatUntouched = task.category === copy.en.category || task.category === copy.ar.category;
  return {
    ...task,
    title: isTitleUntouched ? copy[lang].title : task.title,
    description: isDescUntouched ? copy[lang].description : task.description,
    category: isCatUntouched ? copy[lang].category : task.category,
  };
}

export function buildStarterBoards(ownerId: string, lang: Language = 'en'): {
  boards: BoardRecord[];
  tasks: TaskRecord[];
} {
  const launchBoardId = 'board_product_launch';
  const websiteBoardId = 'board_site_refresh';

  const boards: BoardRecord[] = [
    {
      id: launchBoardId,
      ownerId,
      title: BOARD_COPY[launchBoardId][lang].title,
      description: BOARD_COPY[launchBoardId][lang].description,
    },
    {
      id: websiteBoardId,
      ownerId,
      title: BOARD_COPY[websiteBoardId][lang].title,
      description: BOARD_COPY[websiteBoardId][lang].description,
    },
  ];

  const baseTasks: Array<{
    id: string;
    boardId: string;
    status: TaskRecord['status'];
    priority: TaskRecord['priority'];
    dueOffset: number;
    order: number;
  }> = [
    { id: 'task_pricing_copy', boardId: launchBoardId, status: 'todo', priority: 'low', dueOffset: 6, order: 0 },
    { id: 'task_security_audit', boardId: launchBoardId, status: 'todo', priority: 'high', dueOffset: -1, order: 10 },
    { id: 'task_onboarding_flow', boardId: launchBoardId, status: 'todo', priority: 'medium', dueOffset: 1, order: 20 },
    { id: 'task_docs_guide', boardId: launchBoardId, status: 'todo', priority: 'medium', dueOffset: 4, order: 30 },
    { id: 'task_release_notes', boardId: launchBoardId, status: 'in_progress', priority: 'high', dueOffset: 0, order: 0 },
    { id: 'task_qa_mobile', boardId: launchBoardId, status: 'in_progress', priority: 'medium', dueOffset: 2, order: 10 },
    { id: 'task_analytics_events', boardId: launchBoardId, status: 'completed', priority: 'high', dueOffset: -2, order: 0 },
    { id: 'task_brand_assets', boardId: launchBoardId, status: 'completed', priority: 'low', dueOffset: -4, order: 10 },
    { id: 'task_web_perf', boardId: websiteBoardId, status: 'todo', priority: 'high', dueOffset: 1, order: 0 },
    { id: 'task_web_copy', boardId: websiteBoardId, status: 'in_progress', priority: 'medium', dueOffset: 3, order: 0 },
    { id: 'task_web_nav', boardId: websiteBoardId, status: 'completed', priority: 'low', dueOffset: -3, order: 0 },
  ];

  const tasks: TaskRecord[] = baseTasks.map((item) => ({
    id: item.id,
    boardId: item.boardId,
    ownerId,
    title: TASK_COPY[item.id][lang].title,
    description: TASK_COPY[item.id][lang].description,
    status: item.status,
    priority: item.priority,
    dueDate: offsetDate(item.dueOffset),
    category: TASK_COPY[item.id][lang].category,
    order: item.order,
    aiReason: '',
  }));

  return { boards, tasks };
}
