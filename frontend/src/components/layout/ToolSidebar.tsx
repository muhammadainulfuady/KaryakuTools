import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BROWSER_TOOLS,
  SERVER_TOOLS,
  type ToolCatalogItem,
} from '../../data/toolsCatalog';
import { cn } from '../../utils/cn';

export interface ToolSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface SidebarNavItemProps {
  to: string;
  label: string;
  icon: string;
  active: boolean;
  collapsed: boolean;
  onNavigate?: () => void;
}

function SidebarNavItem({
  to,
  label,
  icon,
  active,
  collapsed,
  onNavigate,
}: SidebarNavItemProps) {
  return (
    <Link
      to={to}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      aria-label={collapsed ? label : undefined}
      title={collapsed ? label : undefined}
      className={cn(
        'relative flex items-center gap-3 min-h-11 rounded-[var(--radius-md)] text-[0.875rem] no-underline transition-colors duration-150',
        collapsed ? 'justify-center px-2' : 'px-3',
        active
          ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)] font-semibold border border-[var(--accent-primary)]/30'
          : 'text-[var(--text-secondary)] font-medium hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] border border-transparent',
      )}
    >
      <i className={cn('bx text-[1.2rem] shrink-0', icon)} aria-hidden="true" />
      {!collapsed && <span className="truncate">{label}</span>}
    </Link>
  );
}

function SidebarContent({
  collapsed,
  onToggleCollapse,
  onNavigate,
  isMobileSheet,
  closeButtonRef,
}: {
  collapsed: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
  isMobileSheet: boolean;
  closeButtonRef?: React.RefObject<HTMLButtonElement | null>;
}) {
  const { pathname } = useLocation();

  const renderGroup = (title: string, items: readonly ToolCatalogItem[]) => (
    <div className="space-y-1">
      {!collapsed && (
        <p className="px-3 pt-3 pb-1 text-[0.75rem] font-semibold text-[var(--text-muted)]">
          {title}
        </p>
      )}
      {collapsed && (
        <div
          aria-hidden="true"
          className="my-2 mx-2 border-t border-[var(--border-default)]"
        />
      )}
      {items.map((item) => (
        <SidebarNavItem
          key={item.id}
          to={item.path}
          label={item.shortName}
          icon={item.icon}
          active={pathname === item.path}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />
      ))}
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      {isMobileSheet && (
        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-default)]">
          <span className="text-[1rem] font-bold text-[var(--text-primary)]">
            Menu Alat
          </span>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onNavigate}
            aria-label="Tutup menu navigasi"
            className="inline-flex items-center gap-1 min-h-11 px-3 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-[0.875rem] font-medium hover:bg-[var(--bg-subtle)]"
          >
            <i className="bx bx-x text-[1.25rem]" aria-hidden="true" />
            <span>Tutup</span>
          </button>
        </div>
      )}

      <nav
        aria-label="Daftar alat KaryakuTools"
        className="flex-1 overflow-y-auto p-3 space-y-1"
      >
        <SidebarNavItem
          to="/"
          label="Katalog UI"
          icon="bx-grid-alt"
          active={pathname === '/'}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />

        {renderGroup('Diproses di Browser', BROWSER_TOOLS)}
        {renderGroup('Server & Utilitas Web', SERVER_TOOLS)}
      </nav>

      {!isMobileSheet && onToggleCollapse && (
        <div className="p-3 border-t border-[var(--border-default)]">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-expanded={!collapsed}
            aria-label={collapsed ? 'Perluas sidebar' : 'Lipat sidebar'}
            className={cn(
              'w-full inline-flex items-center min-h-11 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] text-[0.875rem] font-medium transition-colors duration-150',
              collapsed ? 'justify-center px-2' : 'justify-between px-3',
            )}
          >
            {!collapsed && <span>Lipat sidebar</span>}
            <i
              className={cn(
                'bx text-[1.2rem]',
                collapsed ? 'bx-chevrons-right' : 'bx-chevrons-left',
              )}
              aria-hidden="true"
            />
          </button>
        </div>
      )}
    </div>
  );
}

export function ToolSidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: ToolSidebarProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!mobileOpen) return;

    closeButtonRef.current?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onCloseMobile();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      {/* Desktop persistent collapsible sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col shrink-0 border-r border-[var(--border-default)] bg-[var(--bg-surface)] sticky top-15 h-[calc(100dvh-3.75rem)] transition-[width] duration-150',
          collapsed ? 'w-[72px]' : 'w-[248px]',
        )}
      >
        <SidebarContent
          collapsed={collapsed}
          onToggleCollapse={onToggleCollapse}
          isMobileSheet={false}
        />
      </aside>

      {/* Mobile & Tablet slide-over drawer */}
      {mobileOpen && (
        <div
          id="mobile-tool-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Navigasi alat KaryakuTools"
          className="fixed inset-0 z-50 lg:hidden flex"
        >
          <div
            aria-hidden="true"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-[#111211]/55"
          />
          <div className="relative z-10 w-[280px] max-w-[85vw] h-full bg-[var(--bg-surface)] border-r border-[var(--border-default)] shadow-[var(--shadow-md)]">
            <SidebarContent
              collapsed={false}
              onNavigate={onCloseMobile}
              isMobileSheet={true}
              closeButtonRef={closeButtonRef}
            />
          </div>
        </div>
      )}
    </>
  );
}
