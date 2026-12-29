import { useAppStore } from '../../store/AppStore';
import { t } from '../../i18n/translations';

/**
 * Step 2 Owner: Builder B (`src/views/owner/**`)
 * Minimal placeholder stub for Step 1 pipeline verification.
 */
export function OwnerView() {
  const { state } = useAppStore();

  return (
    <section className="rounded-xl border border-[var(--mn-border)] bg-[var(--mn-surface)] p-5">
      <h2 className="text-base font-semibold">
        {t('role.owner', state.lang)} — {t('owner.logVoiceEntry', state.lang)}
      </h2>
      <p className="mt-2 text-sm text-[var(--mn-fg-muted)]">
        Step 1 smoke-test stub (Builder B will implement voice-first Owner mobile view in Step 2).
      </p>
    </section>
  );
}
