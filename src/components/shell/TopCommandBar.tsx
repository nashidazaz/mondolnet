import { useEffect, useRef, useState } from 'react';
import { MoreHorizontal, RotateCcw } from 'lucide-react';
import { toBnDigits, t } from '../../i18n/translations';
import { useAppStore } from '../../store/AppStore';
import type { Role, ThemeMode } from '../../types/mondolnet';

const ROLES: Role[] = ['owner', 'field', 'admin'];
const THEMES: ThemeMode[] = ['auto', 'light', 'dark'];

export function TopCommandBar() {
  const { state, setRole, setLang, setTheme, toggleAiMode, resetDemo } = useAppStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const pendingCount = state.approvals.filter((a) => a.status === 'pending').length;
  const isBn = state.lang === 'bn';

  useEffect(() => {
    if (!menuOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setMenuOpen(false);
    }
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-30 h-14 w-full border-b border-[#d5d9d2] bg-[#ffffff]/95 backdrop-blur-sm dark:border-[#23252a] dark:bg-[#010102]/95">
      <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-2 px-3 sm:px-6">
        {/* Left: Crisp MN monogram + MondolNet */}
        <div className="flex shrink-0 items-center gap-2">
          <span
            translate="no"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#163300] text-xs font-bold text-[#9fe870] dark:bg-[#5e6ad2] dark:text-white"
            aria-hidden="true"
          >
            MN
          </span>
          <span
            translate="no"
            className="hidden text-[15px] font-semibold tracking-tight text-[#0e0f0c] sm:inline dark:text-[#f7f8f8]"
          >
            MondolNet
          </span>
        </div>

        {/* Center: Clean segmented 3-role switch */}
        <nav
          aria-label={isBn ? 'ভূমিকা পরিবর্তন' : 'Switch role'}
          className="flex items-center rounded-full bg-[#e8ebe6] p-1 dark:bg-[#141516] dark:ring-1 dark:ring-[#23252a]"
        >
          {ROLES.map((role) => {
            const active = state.role === role;
            const label =
              role === 'owner'
                ? isBn
                  ? 'মালিক'
                  : 'Owner'
                : role === 'field'
                ? isBn
                  ? 'ফিল্ড'
                  : 'Field'
                : isBn ? 'অ্যাডমিন' : 'Admin';
            return (
              <button
                key={role}
                type="button"
                aria-pressed={active}
                onClick={() => setRole(role)}
                className={`relative flex min-h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors duration-150 sm:px-3.5 sm:text-[13px] ${
                  active
                    ? 'bg-[#ffffff] text-[#0e0f0c] shadow-xs dark:bg-[#23252a] dark:text-[#f7f8f8]'
                    : 'text-[#2c2e2c] hover:text-[#0e0f0c] dark:text-[#8a8f98] dark:hover:text-[#f7f8f8]'
                }`}
              >
                <span>{label}</span>
                {role === 'admin' && pendingCount > 0 && (
                  <span
                    className={`font-mono-tabular inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[11px] font-semibold ${
                      active
                        ? 'bg-[#163300] text-[#9fe870] dark:bg-[#5e6ad2] dark:text-white'
                        : 'bg-[#d03238] text-white dark:bg-[#5e6ad2] dark:text-white'
                    }`}
                    aria-label={`${pendingCount} pending approvals`}
                  >
                    {isBn ? toBnDigits(pendingCount) : pendingCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Quiet AI Off pill (when zero_token) + Lang toggle + Overflow menu */}
        <div className="flex shrink-0 items-center gap-2">
          {state.aiMode === 'zero_token' && (
            <span className="hidden items-center rounded-full bg-[#fef3c7] px-2.5 py-1 text-xs font-medium text-[#4a3b1c] sm:inline-flex dark:bg-[#1b1e36] dark:text-[#d0d6e0]">
              {t('mode.aiOffPill', state.lang)}
            </span>
          )}

          <button
            type="button"
            onClick={() => setLang(isBn ? 'en' : 'bn')}
            aria-label={isBn ? 'Switch to English' : 'বাংলায় দেখুন'}
            className="flex min-h-8 items-center rounded-full border border-[#d5d9d2] bg-[#ffffff] px-2.5 text-xs font-semibold text-[#0e0f0c] transition-colors duration-150 hover:bg-[#f4f6f2] dark:border-[#23252a] dark:bg-[#0f1011] dark:text-[#d0d6e0] dark:hover:bg-[#18191a]"
          >
            {isBn ? 'EN' : 'বাংলা'}
          </button>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={isBn ? 'অন্যান্য অপশন' : 'More controls'}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#d5d9d2] bg-[#ffffff] text-[#0e0f0c] transition-colors duration-150 hover:bg-[#f4f6f2] dark:border-[#23252a] dark:bg-[#0f1011] dark:text-[#d0d6e0] dark:hover:bg-[#18191a]"
            >
              <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="overscroll-contain absolute right-0 mt-2 w-72 rounded-2xl border border-[#d5d9d2] bg-[#ffffff] p-4 shadow-lg dark:border-[#23252a] dark:bg-[#0f1011]"
              >
                <div className="space-y-4">
                  {/* Theme selector */}
                  <div className="space-y-2">
                    <span className="block text-xs font-medium text-[#454745] dark:text-[#8a8f98]">
                      {isBn ? 'থিম' : 'Theme'}
                    </span>
                    <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#e8ebe6] p-1 dark:bg-[#141516]">
                      {THEMES.map((mode) => {
                        const active = state.theme === mode;
                        return (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setTheme(mode)}
                            className={`min-h-8 rounded-lg text-xs font-semibold transition-colors duration-150 ${
                              active
                                ? 'bg-[#ffffff] text-[#0e0f0c] shadow-xs dark:bg-[#23252a] dark:text-[#f7f8f8]'
                                : 'text-[#2c2e2c] hover:text-[#0e0f0c] dark:text-[#8a8f98] dark:hover:text-[#f7f8f8]'
                            }`}
                          >
                            {t(`theme.${mode}`, state.lang)}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* AI Quota = 0 (90/10 Core) switch */}
                  <div className="flex items-center justify-between gap-3 border-t border-[#ecefe9] pt-4 dark:border-[#23252a]">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#0e0f0c] dark:text-[#f7f8f8]">
                        AI Quota = 0 (90/10 Core)
                      </p>
                      <p className="text-xs text-[#5d605c] dark:text-[#8a8f98]">
                        {isBn
                          ? 'AI ছাড়াই সব হিসাব ও অনুমোদন চলবে'
                          : 'Zero-token deterministic fallback'}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={state.aiMode === 'zero_token'}
                      onClick={() => toggleAiMode()}
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-150 ${
                        state.aiMode === 'zero_token'
                          ? 'bg-[#163300] dark:bg-[#5e6ad2]'
                          : 'bg-[#cfd4cc] dark:bg-[#23252a]'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 rounded-full bg-white transition-transform duration-150 ${
                          state.aiMode === 'zero_token' ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Reset Demo */}
                  <div className="border-t border-[#ecefe9] pt-4 dark:border-[#23252a]">
                    <button
                      type="button"
                      onClick={() => {
                        resetDemo();
                        setMenuOpen(false);
                      }}
                      className="flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#d5d9d2] bg-[#f4f6f2] px-3 text-xs font-semibold text-[#0e0f0c] transition-colors duration-150 hover:bg-[#e8ebe6] dark:border-[#23252a] dark:bg-[#141516] dark:text-[#d0d6e0] dark:hover:bg-[#18191a]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t('action.resetDemo', state.lang)}</span>
                    </button>
                  </div>

                  {/* Quiet synthetic data note */}
                  <p className="text-center text-[11px] text-[#5d605c] dark:text-[#8a8f98]">
                    {t('app.syntheticNote', state.lang)}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
