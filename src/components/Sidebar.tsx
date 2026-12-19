import {
  CalendarClock,
  Flag,
  Globe,
  LayoutGrid,
  LogIn,
  LogOut,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { User } from 'firebase/auth';
import type { BoardRecord, Language } from '../types/kanban';
import type { Translations } from '../lib/i18n';

export type QuickView = 'all' | 'high' | 'due_soon';

interface SidebarProps {
  open: boolean;
  lang: Language;
  t: Translations;
  boards: BoardRecord[];
  activeBoardId: string | null;
  quickView: QuickView;
  user: User | null;
  onCloseMobile: () => void;
  onSelectBoard: (boardId: string) => void;
  onNewBoard: () => void;
  onDeleteBoard: (boardId: string) => void;
  onSelectQuickView: (view: QuickView) => void;
  onToggleLanguage: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function Sidebar({
  open,
  lang,
  t,
  boards,
  activeBoardId,
  quickView,
  user,
  onCloseMobile,
  onSelectBoard,
  onNewBoard,
  onDeleteBoard,
  onSelectQuickView,
  onToggleLanguage,
  onSignIn,
  onSignOut,
}: SidebarProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const isRtl = lang === 'ar';

  const content = (
    <aside className="flex flex-col h-full w-[252px] bg-[#F7F7F5] border-[#E5E5E0] select-none">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-4 h-14 border-b border-[#EAEAE5] shrink-0">
        <span className="text-[15px] font-semibold tracking-tight text-[#1F1F1E] whitespace-nowrap">
          {t.appName}
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label={t.closeMenu}
          className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-md text-[#5C5C57] hover:bg-[#EAEAE5] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Quick Views */}
        <div>
          <p className="px-2 pb-1.5 text-[11.5px] font-medium text-[#787872]">
            {t.filters}
          </p>
          <nav className="space-y-0.5">
            {(
              [
                { id: 'all', label: t.allTasks, icon: LayoutGrid },
                { id: 'high', label: t.highPriority, icon: Flag },
                { id: 'due_soon', label: t.dueSoon, icon: CalendarClock },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = quickView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectQuickView(item.id);
                    onCloseMobile();
                  }}
                  className={[
                    'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] transition-colors cursor-pointer whitespace-nowrap',
                    active
                      ? 'bg-[#EAEAE5] text-[#1F1F1E] font-medium'
                      : 'text-[#5C5C57] hover:bg-[#EFEFEA] hover:text-[#1F1F1E]',
                  ].join(' ')}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Boards */}
        <div>
          <div className="flex items-center justify-between px-2 pb-1.5">
            <p className="text-[11.5px] font-medium text-[#787872]">{t.workspaces}</p>
            <button
              type="button"
              onClick={onNewBoard}
              aria-label={t.newBoard}
              title={t.newBoard}
              className="inline-flex items-center justify-center w-6 h-6 rounded text-[#5C5C57] hover:bg-[#EAEAE5] hover:text-[#1F1F1E] transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-0.5">
            {boards.map((board) => {
              const isActive = board.id === activeBoardId;
              const confirming = confirmDeleteId === board.id;

              if (confirming) {
                return (
                  <div
                    key={board.id}
                    className="px-2.5 py-2 rounded-md bg-white border border-[#E5E5E0] space-y-2"
                  >
                    <p className="text-[11.5px] text-[#1F1F1E] leading-snug">
                      {t.confirmDeleteBoard(board.title)}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteBoard(board.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-2.5 py-1 text-[11.5px] font-medium text-white bg-[#DC2626] rounded hover:bg-[#B91C1C] cursor-pointer"
                      >
                        {t.confirm}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1 text-[11.5px] font-medium text-[#5C5C57] hover:text-[#1F1F1E] cursor-pointer"
                      >
                        {t.cancel}
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={board.id}
                  className={[
                    'group flex items-center gap-1 rounded-md transition-colors',
                    isActive
                      ? 'bg-[#EAEAE5] text-[#1F1F1E]'
                      : 'text-[#5C5C57] hover:bg-[#EFEFEA] hover:text-[#1F1F1E]',
                  ].join(' ')}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectBoard(board.id);
                      onCloseMobile();
                    }}
                    className={[
                      'flex-1 min-w-0 text-start px-2.5 py-2 text-[13px] truncate cursor-pointer',
                      isActive ? 'font-medium' : 'font-normal',
                    ].join(' ')}
                  >
                    {board.title}
                  </button>
                  {boards.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(board.id)}
                      aria-label={t.deleteBoard}
                      title={t.deleteBoard}
                      className="me-1 inline-flex items-center justify-center w-6 h-6 rounded text-[#787872] opacity-100 lg:opacity-0 lg:group-hover:opacity-100 hover:bg-[#FEF2F2] hover:text-[#DC2626] transition-opacity cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}

            <button
              type="button"
              onClick={onNewBoard}
              className="w-full flex items-center gap-2 px-2.5 py-2 mt-1 rounded-md text-[12.5px] text-[#6A6A64] hover:bg-[#EFEFEA] hover:text-[#1F1F1E] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>{t.newBoard}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Controls: Language, Account, Author Credit */}
      <div className="px-3 py-3 border-t border-[#EAEAE5] space-y-2 shrink-0">
        <button
          type="button"
          onClick={onToggleLanguage}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] font-medium text-[#1F1F1E] hover:bg-[#EAEAE5] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Globe className="w-4 h-4 text-[#5C5C57] shrink-0" />
          <span>{t.languageSwitch}</span>
        </button>

        {user ? (
          <div className="flex items-center justify-between gap-2 px-2.5 py-1.5">
            <div className="min-w-0">
              <p className="text-[12.5px] font-medium text-[#1F1F1E] truncate">
                {user.displayName || user.email}
              </p>
              <p className="text-[11px] text-[#6A6A64] truncate">{t.cloudSyncLabel}</p>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              aria-label={t.signOut}
              title={t.signOut}
              className="inline-flex items-center justify-center w-8 h-8 rounded-md text-[#5C5C57] hover:bg-[#EAEAE5] hover:text-[#1F1F1E] transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-1.5 px-1 pt-0.5">
            <button
              type="button"
              onClick={onSignIn}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-[12.5px] font-medium text-[#1F1F1E] bg-white border border-[#E5E5E0] hover:bg-[#FAFAF8] transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" />
              <span>{t.signInGoogle}</span>
            </button>
            <p className="px-1 text-[11px] text-[#787872] leading-snug">{t.syncHint}</p>
          </div>
        )}

        <div className="pt-2 mt-1 border-t border-[#EAEAE5] px-2">
          <p className="text-[11.5px] text-[#6A6A64] font-medium text-center" dir="rtl">
            {t.creditExact}
          </p>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <div className={['hidden lg:block shrink-0 h-screen sticky top-0', isRtl ? 'border-l border-[#E5E5E0]' : 'border-r border-[#E5E5E0]'].join(' ')}>
        {content}
      </div>

      {/* Mobile slide-over drawer */}
      {open && (
        <div
          className="lg:hidden fixed inset-0 z-40 flex bg-black/25 backdrop-blur-[1px]"
          onClick={onCloseMobile}
        >
          <div
            className={['h-full', isRtl ? 'border-l border-[#E5E5E0]' : 'border-r border-[#E5E5E0]'].join(' ')}
            onClick={(e) => e.stopPropagation()}
          >
            {content}
          </div>
        </div>
      )}
    </>
  );
}
