import { useMemo, useState } from 'react';
import { Check, Search } from 'lucide-react';
import { formatBdt, formatVillage, t } from '../../i18n/translations';
import { useAppStore } from '../../store/AppStore';
import type { ExpiryBucket } from '../../types/mondolnet';

type BucketFilter = 'all' | ExpiryBucket;

const FILTERS: Array<{ id: BucketFilter; bn: string; en: string }> = [
  { id: 'all', bn: 'সব', en: 'All' },
  { id: 'today', bn: 'আজ', en: 'Today' },
  { id: 'tomorrow', bn: 'কাল', en: 'Tomorrow' },
  { id: 'day2', bn: '২ দিন', en: '2d' },
  { id: 'day3', bn: '৩ দিন', en: '3d' },
  { id: 'day4plus', bn: '৪+ দিন', en: '4+d' },
];

export function FieldCustomersTab() {
  const { state, requestFieldRenewal } = useAppStore();
  const [query, setQuery] = useState('');
  const [bucket, setBucket] = useState<BucketFilter>('all');

  const isBn = state.lang === 'bn';

  const pendingCustomerIds = useMemo(() => {
    const ids = new Set<string>();
    for (const a of state.approvals) {
      if (a.kind === 'field_renewal' && a.status === 'pending' && a.customerId) {
        ids.add(a.customerId);
      }
    }
    return ids;
  }, [state.approvals]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.customers.filter((c) => {
      if (bucket !== 'all' && c.expiryBucket !== bucket) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.village.toLowerCase().includes(q) ||
        formatVillage(c.village, 'bn').includes(q) ||
        c.phone.includes(q)
      );
    });
  }, [state.customers, bucket, query]);

  return (
    <section aria-label={isBn ? 'গ্রাহক তালিকা' : 'Customer list'} className="space-y-3">
      {/* Search input */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5d605c] dark:text-[#8a8f98]"
          aria-hidden="true"
        />
        <input
          type="search"
          name="customer-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={isBn ? 'নাম বা এলাকা খুঁজুন…' : 'Search name or area…'}
          aria-label={isBn ? 'গ্রাহক খুঁজুন' : 'Search customers'}
          className="min-h-11 w-full rounded-2xl border border-[#d5d9d2] bg-[#ffffff] pr-4 pl-10 text-base text-[#0e0f0c] placeholder-[#5d605c] sm:text-sm dark:border-[#23252a] dark:bg-[#0f1011] dark:text-[#f7f8f8] dark:placeholder-[#8a8f98]"
        />
      </div>

      {/* Single horizontal filter pill row */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {FILTERS.map((f) => {
          const active = bucket === f.id;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={active}
              onClick={() => setBucket(f.id)}
              className={`min-h-8 shrink-0 rounded-full px-3 text-xs font-semibold transition-colors duration-150 ${
                active
                  ? 'bg-[#163300] text-[#9fe870] dark:bg-[#5e6ad2] dark:text-white'
                  : 'border border-[#d5d9d2] bg-[#ffffff] text-[#454745] hover:text-[#0e0f0c] dark:border-[#23252a] dark:bg-[#0f1011] dark:text-[#8a8f98] dark:hover:text-[#f7f8f8]'
              }`}
            >
              {isBn ? f.bn : f.en}
            </button>
          );
        })}
      </div>

      {/* Dense 1-row-per-customer list */}
      <div className="overflow-hidden rounded-[20px] border border-[#d5d9d2] bg-[#ffffff] divide-y divide-[#ecefe9] dark:border-[#23252a] dark:bg-[#0f1011] dark:divide-[#23252a]">
        {filtered.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-[#5d605c] dark:text-[#8a8f98]">
            {isBn ? 'কোনো গ্রাহক পাওয়া যায়নি' : 'No matching customers'}
          </p>
        ) : (
          filtered.map((c) => {
            const isSent = c.status === 'pending_renewal' || pendingCustomerIds.has(c.id);
            const dueAmount = c.balanceBdt > 0 ? c.balanceBdt : c.monthlyRateBdt;
            const urgencyStyle =
              c.expiryBucket === 'today'
                ? 'bg-[#fee2e2] text-[#a72027] dark:bg-[#2a1215] dark:text-[#f87171]'
                : c.expiryBucket === 'tomorrow'
                ? 'bg-[#fef3c7] text-[#4a3b1c] dark:bg-[#2a2110] dark:text-[#fde68a]'
                : 'bg-[#f4f6f2] text-[#454745] dark:bg-[#18191a] dark:text-[#8a8f98]';

            return (
              <div
                key={c.id}
                className="flex items-center justify-between gap-2 px-3.5 py-2.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#0e0f0c] dark:text-[#f7f8f8]">
                    {c.name}
                  </p>
                  <p className="truncate text-xs text-[#5d605c] dark:text-[#8a8f98]">
                    {formatVillage(c.village, state.lang)} ·{' '}
                    <span className="font-mono-tabular font-medium text-[#454745] dark:text-[#d0d6e0]">
                      {formatBdt(dueAmount, state.lang)}
                    </span>
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${urgencyStyle}`}>
                    {t(`bucket.${c.expiryBucket}`, state.lang)}
                  </span>

                  {isSent ? (
                    <span className="inline-flex min-h-[38px] items-center gap-1 rounded-full bg-[#e2f6d5] px-3 text-xs font-semibold text-[#054d28] dark:bg-[#13261a] dark:text-[#4ade80]">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isBn ? 'পাঠানো হয়েছে' : 'Sent'}</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => requestFieldRenewal(c.id)}
                      className="min-h-[38px] rounded-full bg-[#9fe870] px-3.5 text-xs font-semibold text-[#0e0f0c] transition-colors duration-150 hover:bg-[#8de05b] active:bg-[#cdffad] dark:bg-[#5e6ad2] dark:text-white dark:hover:bg-[#828fff]"
                    >
                      {isBn ? 'আদায়' : 'Collect'}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
