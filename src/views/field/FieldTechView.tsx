import { useAppStore } from '../../store/AppStore';
import { t } from '../../i18n/translations';

/**
 * Step 2 Owner: Builder B (`src/views/field/**`)
 * Minimal placeholder stub for Step 1 pipeline verification.
 */
export function FieldTechView() {
  const { state } = useAppStore();

  return (
    <section className="rounded-xl border border-[var(--mn-border)] bg-[var(--mn-surface)] p-5">
      <h2 className="text-base font-semibold">
        {t('role.field', state.lang)} — {t('field.collectRenewal', state.lang)}
      </h2>
      <p className="mt-2 text-xs font-medium text-[var(--mn-warning)]">
        {t('field.readOnlyBanner', state.lang)}
      </p>
      <p className="mt-2 text-sm text-[var(--mn-fg-muted)]">
        Step 1 smoke-test stub (Builder B will implement daylight Field Tech mobile view in Step 2).
      </p>
    </section>
  );
}
