import {
  Cpu,
  Globe,
  Monitor,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  User,
  Wrench,
  WifiOff,
} from 'lucide-react';
import { t } from '../../i18n/translations';
import { useAppStore } from '../../store/AppStore';
import type { Role, ThemeMode } from '../../types/mondolnet';

const ROLES: Array<{ id: Role; icon: typeof ShieldCheck }> = [
  { id: 'owner', icon: User },
  { id: 'field', icon: Wrench },
  { id: 'admin', icon: ShieldCheck },
];

const THEME_CYCLE: ThemeMode[] = ['auto', 'light', 'dark'];

export function TopCommandBar() {
  const { state, resolvedTheme, setRole, setLang, setTheme, toggleAiMode, resetDemo } =
    useAppStore();
  const { lang, role, theme, aiMode } = state;

  const pendingApprovals = state.approvals.filter((a) => a.status === 'pending').length;

  const cycleTheme = () => {
    const idx = THEME_CYCLE.indexOf(theme);
    setTheme(THEME_CYCLE[(idx + 1) % THEME_CYCLE.length]);
  };

  const ThemeIcon = theme === 'auto' ? Monitor : theme === 'light' ? Sun : Moon;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm transition-colors duration-150 dark:border-[#27272F] dark:bg-[#0B0B10]/95">
      <div className="mx-auto max-w-[1440px] px-3 sm:px-6">
        {/* Primary Row: Brand + Role Switcher + Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 py-2.5">
          {/* Brand Monogram & Synthetic Pill */}
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              className="font-mono-tabular flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-500/40 bg-slate-900 text-xs font-bold tracking-tight text-emerald-400 dark:border-emerald-500/30 dark:bg-[#1E1E23]"
              aria-hidden="true"
            >
              MN
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate text-sm font-bold tracking-tight text-slate-900 sm:text-base dark:text-slate-100">
                  {t('app.title', lang)}
                </span>
                <span className="hidden items-center gap-1 rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 md:inline-flex dark:border-[#2E2E38] dark:bg-[#1E1E23] dark:text-slate-300">
                  {lang === 'bn'
                    ? 'ইন্টারঅ্যাক্টিভ ডেমো · ১০০% সিন্থেটিক ডেটা'
                    : 'Interactive Demo · 100% Synthetic Data'}
                </span>
                <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 md:hidden dark:border-[#2E2E38] dark:bg-[#1E1E23] dark:text-slate-300">
                  {lang === 'bn' ? 'সিন্থেটিক ডেমো' : 'Synthetic Demo'}
                </span>
              </div>
              <p className="hidden truncate text-[11px] text-slate-500 sm:block dark:text-slate-400">
                {t('app.subtitle', lang)}
              </p>
            </div>
          </div>

          {/* 3-Role Switcher (Desktop inline, Mobile full-width below) */}
          <nav
            aria-label={lang === 'bn' ? 'রোল পরিবর্তন করুন' : 'Role Switcher'}
            className="order-3 flex w-full items-center gap-1 rounded-lg border border-slate-200 bg-slate-100/80 p-1 lg:order-2 lg:w-auto dark:border-[#27272F] dark:bg-[#14141A]"
          >
            {ROLES.map(({ id, icon: Icon }) => {
              const active = role === id;
              const label =
                id === 'owner'
                  ? lang === 'bn'
                    ? 'মালিক (করিম)'
                    : 'Owner · Karim'
                  : id === 'field'
                    ? lang === 'bn'
                      ? 'ফিল্ড (রফিক)'
                      : 'Field · Rafiq'
                    : lang === 'bn'
                      ? 'অ্যাডমিন (নাবিল)'
                      : 'Admin · Nabil';

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setRole(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-1 rounded-md px-1.5 py-1.5 text-[11px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 sm:gap-1.5 sm:px-2.5 sm:text-xs lg:flex-initial ${
                    active
                      ? 'bg-slate-900 text-white shadow-xs dark:bg-[#262630] dark:text-slate-50 dark:ring-1 dark:ring-emerald-500/40'
                      : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-[#1E1E23] dark:hover:text-slate-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{label}</span>
                  {id === 'admin' && pendingApprovals > 0 && (
                    <span
                      className={`font-mono-tabular ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                        active
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-amber-500/20 text-amber-700 dark:bg-amber-500/25 dark:text-amber-300'
                      }`}
                      aria-label={`${pendingApprovals} pending approvals`}
                    >
                      {pendingApprovals}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Utility Controls */}
          <div className="order-2 flex items-center gap-1.5 lg:order-3">
            {/* AI Online / AI Quota = 0 Switch */}
            <button
              type="button"
              onClick={() => toggleAiMode()}
              aria-pressed={aiMode === 'zero_token'}
              title={
                aiMode === 'online'
                  ? lang === 'bn'
                    ? '০-টোকেন অফলাইন কোর পরীক্ষা করতে ক্লিক করুন'
                    : 'Click to simulate AI Quota = 0 (90/10 Offline Core)'
                  : lang === 'bn'
                    ? 'এআই অনলাইন মোডে ফিরুন'
                    : 'Return to AI Online mode'
              }
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
                aiMode === 'zero_token'
                  ? 'border-amber-500/60 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200 dark:hover:bg-amber-500/20'
                  : 'border-emerald-500/40 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/15'
              }`}
            >
              {aiMode === 'zero_token' ? (
                <WifiOff className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <Cpu className="h-3.5 w-3.5 shrink-0" />
              )}
              <span className="hidden sm:inline">
                {aiMode === 'zero_token'
                  ? lang === 'bn'
                    ? 'AI কোটা = ০ (৯০/১০ কোর)'
                    : 'AI Quota = 0 (90/10 Core)'
                  : lang === 'bn'
                    ? 'AI অনলাইন'
                    : 'AI Online'}
              </span>
              <span className="font-mono-tabular sm:hidden">
                {aiMode === 'zero_token' ? '0-Tok' : 'AI'}
              </span>
            </button>

            {/* Language Toggle */}
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
              aria-label={lang === 'en' ? 'Switch to Bengali' : 'Switch to English'}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 dark:border-[#2E2E38] dark:bg-[#1E1E23] dark:text-slate-200 dark:hover:bg-[#27272F]"
            >
              <Globe className="h-3.5 w-3.5 shrink-0" />
              <span>{lang === 'en' ? 'বাংলা' : 'EN'}</span>
            </button>

            {/* Theme Cycle Toggle */}
            <button
              type="button"
              onClick={cycleTheme}
              title={`${lang === 'bn' ? 'থিম' : 'Theme'}: ${t(`theme.${theme}`, lang)} (${resolvedTheme})`}
              aria-label={`${lang === 'bn' ? 'থিম পরিবর্তন' : 'Cycle theme'}: ${t(`theme.${theme}`, lang)}`}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 dark:border-[#2E2E38] dark:bg-[#1E1E23] dark:text-slate-200 dark:hover:bg-[#27272F]"
            >
              <ThemeIcon className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden xl:inline">{t(`theme.${theme}`, lang)}</span>
            </button>

            {/* Reset Demo */}
            <button
              type="button"
              onClick={resetDemo}
              title={t('action.resetDemo', lang)}
              aria-label={t('action.resetDemo', lang)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 dark:border-[#2E2E38] dark:bg-[#1E1E23] dark:text-slate-200 dark:hover:bg-[#27272F]"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden xl:inline">{t('action.resetDemo', lang)}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Non-blocking 90/10 Zero-Token Resilience Strip */}
      {aiMode === 'zero_token' && (
        <div
          role="status"
          className="border-t border-amber-500/30 bg-amber-50/90 px-3 py-1.5 text-xs text-amber-950 dark:border-amber-500/25 dark:bg-amber-950/35 dark:text-amber-200"
        >
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 sm:px-3">
            <div className="flex items-center gap-2">
              <span className="font-mono-tabular inline-flex items-center rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-900 dark:bg-amber-500/25 dark:text-amber-200">
                $0 Token Core
              </span>
              <span className="font-medium">
                {lang === 'bn'
                  ? '৯০/১০ ডিটারমিনিস্টিক কোর সক্রিয় — ড্যাশবোর্ড, ফিল্টার, সরাসরি টিম মেসেজিং ও অ্যাডমিন অ্যাপ্রুভাল ১০০% চালু রয়েছে।'
                  : '90/10 Deterministic Core active — dashboards, filters, direct messaging, and Admin approvals remain 100% live at $0 AI token cost.'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => toggleAiMode('online')}
              className="cursor-pointer text-xs font-semibold underline decoration-amber-600/50 underline-offset-2 hover:text-amber-700 dark:hover:text-amber-100"
            >
              {lang === 'bn' ? 'AI অনলাইন করুন' : 'Restore AI Online'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
