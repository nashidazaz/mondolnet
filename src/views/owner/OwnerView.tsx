import { useAppStore } from '../../store/AppStore';
import { ROLE_PERSONAS } from '../../data/syntheticSeed';
import { OwnerVoiceLogCard } from './OwnerVoiceLogCard';
import { OwnerPendingQueue } from './OwnerPendingQueue';
import { OwnerFinanceDashboard } from './OwnerFinanceDashboard';

export function OwnerView() {
  const { state, submitOwnerEntry } = useAppStore();
  const isBn = state.lang === 'bn';
  const owner = ROLE_PERSONAS.owner;

  return (
    <div
      className="space-y-6"
      style={{ fontFamily: 'var(--font-field)' }}
    >
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
            {isBn
              ? `আসসালামু আলাইকুম, ${owner.nameBn} ভাই`
              : `Welcome back, ${owner.name}`}
          </h2>
          <p className="mt-1 text-sm text-[var(--mn-fg-muted)]">
            {isBn
              ? 'সহজ দৈনিক হিসাবখাতা — ব্যবসা ও বাসার খরচ আলাদা রাখুন, অ্যাডমিন অনুমোদন করলে লাইভ হিসাবে যোগ হবে।'
              : 'Simple daily cashbook — keep ISP business and personal finances separate with Admin approval.'}
          </p>
        </div>
      </header>

      <OwnerVoiceLogCard
        lang={state.lang}
        aiMode={state.aiMode}
        onSubmit={submitOwnerEntry}
      />

      <OwnerPendingQueue lang={state.lang} approvals={state.approvals} />

      <OwnerFinanceDashboard
        lang={state.lang}
        ledger={state.ledger}
        approvals={state.approvals}
        hotspotPackages={state.hotspotPackages}
        dishSummary={state.dishSummary}
      />
    </div>
  );
}
