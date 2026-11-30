import {
  BookOpen, Braces, CircleHelp, GitBranch, LayoutDashboard, Menu, Moon, Play, Plus, Sun, Workflow, X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AppSection } from '../types/curriculum';

interface HeaderNavProps {
  activeSection: AppSection;
  dark: boolean;
  onSelectSection: (section: AppSection) => void;
  onOpenMockInterview: () => void;
  onImport: () => void;
  onToggleTheme: () => void;
}

const NAV_ITEMS = [
  { id: AppSection.Overview, label: 'Overview', icon: LayoutDashboard },
  { id: AppSection.Architecture, label: 'Study guide', icon: BookOpen },
  { id: AppSection.SpringBoot, label: 'Spring Boot', icon: Workflow },
  { id: AppSection.InterviewBank, label: 'Question bank', icon: CircleHelp },
  { id: AppSection.SyntaxStudio, label: 'Code practice', icon: Braces },
  { id: AppSection.FullStackMap, label: 'System map', icon: GitBranch },
];

export function HeaderNav({
  activeSection, dark, onSelectSection, onOpenMockInterview, onImport, onToggleTheme,
}: HeaderNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const firstNavItem = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (menuOpen) firstNavItem.current?.focus();
  }, [menuOpen]);

  function closeMenu() {
    setMenuOpen(false);
    if (menuOpen) menuToggle.current?.focus();
  }

  const label = NAV_ITEMS.find(({ id }) => id === activeSection)?.label;

  function select(section: AppSection) {
    onSelectSection(section);
    closeMenu();
  }

  function startMock() {
    closeMenu();
    onOpenMockInterview();
  }

  return (
    <>
      <aside
        className="workspace-rail"
        data-open={menuOpen}
        id="workspace-navigation"
        onKeyDown={(event) => {
          if (event.key === 'Escape' && menuOpen) closeMenu();
        }}
      >
        <button className="workspace-brand" type="button" onClick={() => select(AppSection.Overview)}>
          <span className="brand-mark" aria-hidden="true"><Braces size={19} strokeWidth={2.3} /></span>
          StackAtlas
        </button>
        <nav aria-label="Study workspace" className="rail-nav">
          <p className="rail-label">Workspace</p>
          {NAV_ITEMS.map(({ id, label: itemLabel, icon: Icon }) => (
            <button
              className="rail-link"
              key={id}
              ref={id === AppSection.Overview ? firstNavItem : undefined}
              type="button"
              aria-current={id === activeSection ? 'page' : undefined}
              onClick={() => select(id)}
            >
              <Icon size={17} aria-hidden="true" />
              {itemLabel}
            </button>
          ))}
        </nav>
        <div className="rail-end">
          <button className="rail-link" type="button" onClick={startMock}>
            <Play size={17} aria-hidden="true" /> Start mock interview
          </button>
          <button className="rail-link" type="button" onClick={onToggleTheme}>
            {dark ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
            {dark ? 'Use light theme' : 'Use dark theme'}
          </button>
        </div>
      </aside>
      <header className="workspace-top">
        <div className="workspace-top-inner">
          <div className="workspace-location">
            <button
              className="workspace-button mobile-menu"
              ref={menuToggle}
              type="button"
              aria-controls="workspace-navigation"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
            <span className="desktop-location">Workspace <span aria-hidden="true">/</span></span>
            <span>{label}</span>
          </div>
          <button
            className="workspace-button"
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onImport();
            }}
          >
            <Plus size={17} aria-hidden="true" /> Import questions
          </button>
        </div>
      </header>
    </>
  );
}
