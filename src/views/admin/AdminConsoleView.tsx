import { useAppStore } from '../../store/AppStore';
import { t } from '../../i18n/translations';

/**
 * Step 2 Owner: Builder A (`src/views/admin/**`)
 * Minimal placeholder stub for Step 1 pipeline verification.
 */
export function AdminConsoleView() {
  const { state } = useAppStore();
  const pendingApprovals = state.approvals.filter((a) => a.status === 'pending').length;

  return (
    <section className="rounded-xl border border-[var(--mn-border)] bg-[var(--mn-surface)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold">
          {t('role.admin', state.lang)} — {t('approval.inbox', state.lang)}
        </h2>
        <span className="font-mono-tabular rounded-md bg-[var(--mn-muted)] px-2.5 py-1 text-xs">
          {pendingApprovals} pending
        </span>
      </div>
      <p className="mt-2 text-sm text-[var(--mn-fg-muted)]">
        Step 1 smoke-test stub (Builder A will implement full dark NOC command console in Step 2).
      </p>
    </section>
  );
}
