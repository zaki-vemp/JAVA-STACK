import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { AppSection } from '../types/curriculum';

interface HeaderNavProps {
  activeSection: AppSection;
  onSelectSection: (section: AppSection) => void;
  onOpenMockInterview: () => void;
}

const NAV_ITEMS: { id: AppSection; label: string }[] = [
  { id: AppSection.Architecture, label: 'Study Guide' },
  { id: AppSection.SpringBoot, label: 'Spring Boot' },
  { id: AppSection.InterviewBank, label: 'Questions' },
  { id: AppSection.SyntaxStudio, label: 'Code Practice' },
  { id: AppSection.FullStackMap, label: 'System Map' },
];

export function HeaderNav({
  activeSection,
  onSelectSection,
  onOpenMockInterview,
}: HeaderNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (section: AppSection) => {
    onSelectSection(section);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/95">
      <div className="mx-auto flex h-14 max-w-[1360px] items-center justify-between gap-2 sm:gap-4 lg:gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick(AppSection.Architecture);
          }}
          className="font-display text-base sm:text-lg font-bold tracking-tight text-neutral-950 dark:text-zinc-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700"
        >
          StackAtlas
        </a>

        {/* Zone 2: 5 concise single-line text nav links with drawing underlines */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`group relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700 ${
                  isActive
                    ? 'text-neutral-950 font-semibold dark:text-zinc-50'
                    : 'text-neutral-600 hover:text-neutral-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-[15px] h-0.5 origin-left transition-transform duration-200 ${
                    isActive
                      ? 'scale-x-100 bg-teal-700 dark:bg-teal-400'
                      : 'scale-x-0 bg-neutral-400 group-hover:scale-x-100 dark:bg-zinc-600'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Verb + Object Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenMockInterview}
            className="inline-flex min-h-[40px] sm:min-h-[36px] items-center rounded-md bg-neutral-950 px-3 sm:px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white whitespace-nowrap shrink-0 transition-all duration-150"
          >
            <span>Start Mock</span>
            <span className="hidden min-[360px]:inline">&nbsp;Interview</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-md border border-neutral-200 text-neutral-700 hover:bg-neutral-100 active:scale-[0.98] dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900 transition-all duration-150"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-neutral-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full min-h-[44px] rounded-md px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-neutral-100 text-neutral-950 font-semibold dark:bg-zinc-900 dark:text-zinc-50'
                      : 'text-neutral-600 hover:bg-neutral-100 dark:text-zinc-400 dark:hover:bg-zinc-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
