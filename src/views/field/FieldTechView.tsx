import { useState } from 'react';
import { Radio, Users } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { ROLE_PERSONAS } from '../../data/syntheticSeed';
import { FieldCustomersTab } from './FieldCustomersTab';
import { FieldOltTab } from './FieldOltTab';

type FieldTab = 'customers' | 'olt';

export function FieldTechView() {
  const { state, requestFieldRenewal } = useAppStore();
  const [activeTab, setActiveTab] = useState<FieldTab>('customers');
  const isBn = state.lang === 'bn';
  const fieldTech = ROLE_PERSONAS.field;

  const dueTodayCount = state.customers.filter((c) => c.expiryBucket === 'today').length;
  const opticalAlertCount = state.onus.filter(
    (o) => o.status === 'laser_high' || o.status === 'offline'
  ).length;

  return (
    <div
      className="space-y-5"
      style={{ fontFamily: 'var(--font-field)' }}
    >
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
            {isBn
              ? `ফিল্ড অপারেশনস — ${fieldTech.nameBn}`
              : `Field Operations — ${fieldTech.name}`}
          </h2>
          <p className="mt-1 text-sm text-[var(--mn-fg-muted)]">
            {isBn
              ? 'দরজায় বিল সংগ্রহ ও মেয়াদ যাচাই, এবং রিড-অনলি ওএলটি লেজার পর্যবেক্ষণ।'
              : 'Doorstep expiry collections and strictly read-only OLT laser diagnostics.'}
          </p>
        </div>
      </header>

      {/* Mobile-First 2-Tab Switcher */}
      <div
        role="tablist"
        aria-label={isBn ? 'ফিল্ড টেক ট্যাব' : 'Field Tech sections'}
        className="grid grid-cols-2 gap-2 rounded-2xl border border-[var(--mn-border)] bg-[var(--mn-surface)] p-1.5 shadow-sm"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'customers'}
          onClick={() => setActiveTab('customers')}
          className={`inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mn-primary)] sm:text-base ${
            activeTab === 'customers'
              ? 'bg-[var(--mn-primary)] text-white'
              : 'text-[var(--mn-fg)] hover:bg-[var(--mn-muted)]'
          }`}
        >
          <Users className="h-4 w-4 shrink-0" />
          <span className="truncate">
            {isBn ? 'গ্রাহক ও মেয়াদ' : 'Customers & Expiry'}
          </span>
          <span
            className={`font-mono-tabular rounded-full px-2 py-0.5 text-xs font-bold ${
              activeTab === 'customers'
                ? 'bg-white/20 text-white'
                : 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-200'
            }`}
          >
            {dueTodayCount}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'olt'}
          onClick={() => setActiveTab('olt')}
          className={`inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mn-primary)] sm:text-base ${
            activeTab === 'olt'
              ? 'bg-[var(--mn-primary)] text-white'
              : 'text-[var(--mn-fg)] hover:bg-[var(--mn-muted)]'
          }`}
        >
          <Radio className="h-4 w-4 shrink-0" />
          <span className="truncate">
            {isBn ? 'ওএলটি লেজার' : 'OLT Laser'}
          </span>
          <span
            className={`font-mono-tabular rounded-full px-2 py-0.5 text-xs font-bold ${
              activeTab === 'olt'
                ? 'bg-white/20 text-white'
                : 'bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-200'
            }`}
          >
            {opticalAlertCount}
          </span>
        </button>
      </div>

      {activeTab === 'customers' ? (
        <FieldCustomersTab
          lang={state.lang}
          customers={state.customers}
          approvals={state.approvals}
          onRequestRenewal={requestFieldRenewal}
        />
      ) : (
        <FieldOltTab lang={state.lang} onus={state.onus} />
      )}
    </div>
  );
}
