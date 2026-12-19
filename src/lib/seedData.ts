import type { BoardRecord, TaskRecord } from '../types/kanban';

function offsetDate(daysFromToday: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function buildStarterBoards(ownerId: string): {
  boards: BoardRecord[];
  tasks: TaskRecord[];
} {
  const launchBoardId = 'board_product_launch';
  const websiteBoardId = 'board_site_refresh';

  const boards: BoardRecord[] = [
    {
      id: launchBoardId,
      ownerId,
      title: 'Product Launch Q1',
      description: 'Core engineering, design QA, and go-to-market tasks for release day.',
    },
    {
      id: websiteBoardId,
      ownerId,
      title: 'Marketing Site Refresh',
      description: 'Updated positioning copy, pricing layout, and performance tuning.',
    },
  ];

  const tasks: TaskRecord[] = [
    {
      id: 'task_pricing_copy',
      boardId: launchBoardId,
      ownerId,
      title: 'Review pricing page copy with stakeholders',
      description: 'Confirm annual discount math and FAQ clarity before handing off to frontend.',
      status: 'todo',
      priority: 'low',
      dueDate: offsetDate(6),
      category: 'Marketing',
      order: 0,
      aiReason: '',
    },
    {
      id: 'task_security_audit',
      boardId: launchBoardId,
      ownerId,
      title: 'Close final authentication edge-case review',
      description: 'Verify session expiry redirects and error recovery states across browsers.',
      status: 'todo',
      priority: 'high',
      dueDate: offsetDate(-1),
      category: 'Engineering',
      order: 10,
      aiReason: '',
    },
    {
      id: 'task_onboarding_flow',
      boardId: launchBoardId,
      ownerId,
      title: 'Polish first-time workspace empty state',
      description: 'Ensure clear CTA hierarchy and keyboard navigation inside the creation modal.',
      status: 'todo',
      priority: 'medium',
      dueDate: offsetDate(1),
      category: 'Design',
      order: 20,
      aiReason: '',
    },
    {
      id: 'task_docs_guide',
      boardId: launchBoardId,
      ownerId,
      title: 'Draft quick-start guide for new teams',
      description: 'Keep onboarding steps concise with realistic workflow examples.',
      status: 'todo',
      priority: 'medium',
      dueDate: offsetDate(4),
      category: 'Docs',
      order: 30,
      aiReason: '',
    },
    {
      id: 'task_release_notes',
      boardId: launchBoardId,
      ownerId,
      title: 'Prepare launch announcement email',
      description: 'Coordinate final send time with customer success and support teams.',
      status: 'in_progress',
      priority: 'high',
      dueDate: offsetDate(0),
      category: 'Launch',
      order: 0,
      aiReason: '',
    },
    {
      id: 'task_qa_mobile',
      boardId: launchBoardId,
      ownerId,
      title: 'Run responsive layout QA on mobile viewports',
      description: 'Test board scrolling, drawer focus trapping, and RTL Arabic alignment.',
      status: 'in_progress',
      priority: 'medium',
      dueDate: offsetDate(2),
      category: 'QA',
      order: 10,
      aiReason: '',
    },
    {
      id: 'task_analytics_events',
      boardId: launchBoardId,
      ownerId,
      title: 'Verify key funnel events in staging',
      description: 'Confirm board creation, task moves, and completion metrics fire accurately.',
      status: 'completed',
      priority: 'high',
      dueDate: offsetDate(-2),
      category: 'Engineering',
      order: 0,
      aiReason: '',
    },
    {
      id: 'task_brand_assets',
      boardId: launchBoardId,
      ownerId,
      title: 'Export social preview cards and favicons',
      description: 'Delivered OpenGraph 1200x630 assets and crisp SVG app marks.',
      status: 'completed',
      priority: 'low',
      dueDate: offsetDate(-4),
      category: 'Design',
      order: 10,
      aiReason: '',
    },
    {
      id: 'task_web_perf',
      boardId: websiteBoardId,
      ownerId,
      title: 'Optimize hero image compression and fonts',
      description: 'Target sub-1.5s largest contentful paint on mobile connections.',
      status: 'todo',
      priority: 'high',
      dueDate: offsetDate(1),
      category: 'Engineering',
      order: 0,
      aiReason: '',
    },
    {
      id: 'task_web_copy',
      boardId: websiteBoardId,
      ownerId,
      title: 'Tighten landing page headline hierarchy',
      description: 'Keep value proposition direct and remove redundant marketing jargon.',
      status: 'in_progress',
      priority: 'medium',
      dueDate: offsetDate(3),
      category: 'Copy',
      order: 0,
      aiReason: '',
    },
    {
      id: 'task_web_nav',
      boardId: websiteBoardId,
      ownerId,
      title: 'Simplify top navigation links',
      description: 'Consolidated secondary pages into a structured footer directory.',
      status: 'completed',
      priority: 'low',
      dueDate: offsetDate(-3),
      category: 'Design',
      order: 0,
      aiReason: '',
    },
  ];

  return { boards, tasks };
}
