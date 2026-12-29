import { Activity, Cpu, Globe, RotateCcw, ShieldCheck, Users } from 'lucide-react';
import { AppShellStub } from './components/shell/AppShellStub';
import { AdminConsoleView } from './views/admin/AdminConsoleView';
import { FieldTechView } from './views/field/FieldTechView';
import { OwnerView } from './views/owner/OwnerView';
import { useAppStore } from './store/AppStore';
import { formatBdt, t } from './i18n/translations';
import type { Role } from './types/mondolnet';

const ROLES: Role[] = ['admin', 'owner', 'field'];

export default function App() {
  const { state, resolvedTheme, setRole, setLang, toggleAiMode, resetDemo } = useAppStore();

  const pendingApprovals = state.approvals.filter((a) => a.status === 'pending').length;
  const highLaserCount = state.onus.filter((o) => o.status === 'laser_high').length;
  const offlineCount = state.onus.filter((o) => o.status === 'offline').length;
  const dueTodayCount = state.customers.filter((c) => c.expiryBucket === 'today').length;
  const approvedBusinessIncome = state.ledger
    .filter((l) => l.status === 'approved' && l.bucket === 'business' && l.type === 'income')
    .reduce((sum, l) => sum + l.amountBdt, 0);

  return (
    <AppShellStub>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--mn-border)] pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--mn-primary)] font-mono-tabular text-sm font-bold text-white">
              MN
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight">
                  {t('app.title', state.lang)}
                </h1>
                <span className="rounded-full border border-[var(--mn-border)] bg-[var(--mn-muted)] px-2.5 py-0.5 text-xs font-medium text-[var(--mn-fg-muted)]">
                  {t('app.syntheticBadge', state.lang)}
                </span>
              </div>
              <p className="text-xs text-[var(--mn-fg-muted)]">
                {t('app.subtitle', state.lang)} · Theme: {resolvedTheme}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(state.lang === 'en' ? 'bn' : 'en')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--mn-border)] bg-[var(--mn-surface)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--mn-muted)]"
            >
              <Globe className="h-3.5 w-3.5" />
              {state.lang === 'en' ? 'বাংলা' : 'EN'}
            </button>

            <button
              type="button"
              onClick={() => toggleAiMode()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--mn-border)] bg-[var(--mn-surface)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--mn-muted)]"
            >
              <Cpu className="h-3.5 w-3.5" />
              {state.aiMode === 'online'
                ? t('mode.online', state.lang)
                : t('mode.zeroToken', state.lang)}
            </button>

            <button
              type="button"
              onClick={resetDemo}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--mn-border)] bg-[var(--mn-surface)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--mn-muted)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t('action.resetDemo', state.lang)}
            </button>
          </div>
        </header>

        <nav aria-label="Role switcher" className="mt-5 flex flex-wrap gap-2">
          {ROLES.map((r) => {
            const active = state.role === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[var(--mn-primary)] text-white'
                    : 'border border-[var(--mn-border)] bg-[var(--mn-surface)] text-[var(--mn-fg)] hover:bg-[var(--mn-muted)]'
                }`}
              >
                {t(`role.${r}`, state.lang)}
              </button>
            );
          })}
        </nav>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[var(--mn-border)] bg-[var(--mn-surface)] p-4">
            <div className="flex items-center justify-between text-xs text-[var(--mn-fg-muted)]">
              <span>Subscribers</span>
              <Users className="h-4 w-4" />
            </div>
            <p className="font-mono-tabular mt-1 text-2xl font-bold">{state.customers.length}</p>
            <p className="font-mono-tabular text-xs text-[var(--mn-fg-muted)]">
              {dueTodayCount} due today
            </p>
          </div>

          <div className="rounded-xl border border-[var(--mn-border)] bg-[var(--mn-surface)] p-4">
            <div className="flex items-center justify-between text-xs text-[var(--mn-fg-muted)]">
              <span>ONUs (Read-Only)</span>
              <Activity className="h-4 w-4" />
            </div>
            <p className="font-mono-tabular mt-1 text-2xl font-bold">{state.onus.length}</p>
            <p className="font-mono-tabular text-xs text-[var(--mn-warning)]">
              {highLaserCount} high laser · {offlineCount} offline
            </p>
          </div>

          <div className="rounded-xl border border-[var(--mn-border)] bg-[var(--mn-surface)] p-4">
            <div className="flex items-center justify-between text-xs text-[var(--mn-fg-muted)]">
              <span>Pending Approvals</span>
              <ShieldCheck className="h-4 w-4" />
            </div>
            <p className="font-mono-tabular mt-1 text-2xl font-bold">{pendingApprovals}</p>
            <p className="text-xs text-[var(--mn-fg-muted)]">Admin gate active</p>
          </div>

          <div className="rounded-xl border border-[var(--mn-border)] bg-[var(--mn-surface)] p-4">
            <div className="flex items-center justify-between text-xs text-[var(--mn-fg-muted)]">
              <span>Approved Biz In</span>
              <span className="font-mono-tabular text-xs">BDT</span>
            </div>
            <p className="font-mono-tabular mt-1 text-2xl font-bold">
              {formatBdt(approvedBusinessIncome, state.lang)}
            </p>
            <p className="font-mono-tabular text-xs text-[var(--mn-fg-muted)]">
              {state.ledger.length} ledger rows
            </p>
          </div>
        </div>

        <main className="mt-6">
          {state.role === 'admin' && <AdminConsoleView />}
          {state.role === 'owner' && <OwnerView />}
          {state.role === 'field' && <FieldTechView />}
        </main>
      </div>
    </AppShellStub>
  );
}
