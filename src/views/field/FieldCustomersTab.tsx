import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Search,
  Wallet,
  X,
} from 'lucide-react';
import { formatBdt, t } from '../../i18n/translations';
import type { ApprovalItem, Customer, ExpiryBucket, Lang } from '../../types/mondolnet';

type FilterBucket = 'all' | ExpiryBucket;

interface FieldCustomersTabProps {
  lang: Lang;
  customers: Customer[];
  approvals: ApprovalItem[];
  onRequestRenewal: (customerId: string) => void;
}

const BUCKET_FILTERS: Array<{
  id: FilterBucket;
  labelEn: string;
  labelBn: string;
}> = [
  { id: 'all', labelEn: 'All', labelBn: 'সব' },
  { id: 'today', labelEn: 'Expiring Today', labelBn: 'আজ মেয়াদ শেষ' },
  { id: 'tomorrow', labelEn: 'Tomorrow', labelBn: 'আগামীকাল' },
  { id: 'day2', labelEn: '2 Days', labelBn: '২ দিন' },
  { id: 'day3', labelEn: '3 Days', labelBn: '৩ দিন' },
  { id: 'day4plus', labelEn: '4+ Days', labelBn: '৪+ দিন' },
];

function getExpiryBadgeStyle(bucket: ExpiryBucket): string {
  switch (bucket) {
    case 'today':
      return 'border-red-300 bg-red-50 text-red-800 dark:border-red-800/70 dark:bg-red-950/60 dark:text-red-200';
    case 'tomorrow':
      return 'border-orange-300 bg-orange-50 text-orange-800 dark:border-orange-800/70 dark:bg-orange-950/60 dark:text-orange-200';
    case 'day2':
      return 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700/70 dark:bg-amber-950/60 dark:text-amber-200';
    case 'day3':
      return 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800/70 dark:bg-blue-950/60 dark:text-blue-200';
    case 'day4plus':
      return 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-200';
  }
}

export function FieldCustomersTab({
  lang,
  customers,
  approvals,
  onRequestRenewal,
}: FieldCustomersTabProps) {
  const isBn = lang === 'bn';
  const [query, setQuery] = useState('');
  const [activeBucket, setActiveBucket] = useState<FilterBucket>('all');

  const pendingCustomerIds = useMemo(() => {
    const ids = new Set<string>();
    for (const item of approvals) {
      if (item.kind === 'field_renewal' && item.status === 'pending' && item.customerId) {
        ids.add(item.customerId);
      }
    }
    return ids;
  }, [approvals]);

  const bucketCounts = useMemo(() => {
    const counts: Record<FilterBucket, number> = {
      all: customers.length,
      today: 0,
      tomorrow: 0,
      day2: 0,
      day3: 0,
      day4plus: 0,
    };
    for (const c of customers) {
      counts[c.expiryBucket] += 1;
    }
    return counts;
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers.filter((c) => {
      if (activeBucket !== 'all' && c.expiryBucket !== activeBucket) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.pppoeId.toLowerCase().includes(q) ||
        c.village.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
      );
    });
  }, [customers, activeBucket, query]);

  return (
    <div className="space-y-4">
      {/* Instant Search Bar */}
      <div className="relative">
        <label htmlFor="field-customer-search" className="sr-only">
          {isBn
            ? 'গ্রাহকের নাম, আইডি, গ্রাম বা ফোন দিয়ে খুঁজুন'
            : 'Search by customer name, ID, village, or phone'}
        </label>
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--mn-fg-muted)]" />
        <input
          id="field-customer-search"
          type="search"
          inputMode="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            isBn
              ? 'নাম, আইডি, গ্রাম বা ফোন (01700…) দিয়ে খুঁজুন…'
              : 'Search name, ID, village, or masked phone…'
          }
          className="min-h-12 w-full rounded-xl border border-[var(--mn-border)] bg-[var(--mn-surface)] py-3 pl-11 pr-11 text-base text-[var(--mn-fg)] placeholder:text-[var(--mn-fg-muted)] shadow-sm focus:border-[var(--mn-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--mn-primary)]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label={isBn ? 'খোঁজা মুছুন' : 'Clear search'}
            className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[var(--mn-fg-muted)] hover:bg-[var(--mn-muted)] hover:text-[var(--mn-fg)]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Expiry Filter Pills with Live Counts */}
      <div
        role="group"
        aria-label={isBn ? 'মেয়াদ অনুযায়ী ফিল্টার' : 'Filter by expiry window'}
        className="flex gap-2 overflow-x-auto pb-1"
      >
        {BUCKET_FILTERS.map((pill) => {
          const active = activeBucket === pill.id;
          const count = bucketCounts[pill.id];
          return (
            <button
              key={pill.id}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveBucket(pill.id)}
              className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mn-primary)] ${
                active
                  ? 'border-[var(--mn-primary)] bg-[var(--mn-primary)] text-white'
                  : 'border-[var(--mn-border)] bg-[var(--mn-surface)] text-[var(--mn-fg)] hover:bg-[var(--mn-muted)]'
              }`}
            >
              <span>{isBn ? pill.labelBn : pill.labelEn}</span>
              <span
                className={`font-mono-tabular rounded-full px-2 py-0.5 text-xs font-bold ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-[var(--mn-muted)] text-[var(--mn-fg-muted)]'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Result Count Bar */}
      <div className="flex items-center justify-between text-xs text-[var(--mn-fg-muted)]">
        <p className="font-mono-tabular">
          {isBn
            ? `${filteredCustomers.length} জন গ্রাহক দেখাচ্ছে (মোট ${customers.length})`
            : `Showing ${filteredCustomers.length} of ${customers.length} subscribers`}
        </p>
        {(query || activeBucket !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setActiveBucket('all');
            }}
            className="cursor-pointer font-semibold text-[var(--mn-primary)] hover:underline"
          >
            {isBn ? 'ফিল্টার রিসেট করুন' : 'Reset filters'}
          </button>
        )}
      </div>

      {/* Scannable Customer Cards */}
      {filteredCustomers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--mn-border)] bg-[var(--mn-surface)] p-8 text-center">
          <p className="text-base font-semibold text-[var(--mn-fg)]">
            {isBn ? 'কোনো গ্রাহক পাওয়া যায়নি' : 'No matching subscribers'}
          </p>
          <p className="mt-1 text-sm text-[var(--mn-fg-muted)]">
            {isBn
              ? 'অন্য নাম বা গ্রাম দিয়ে খুঁজুন অথবা সব ফিল্টার রিসেট করুন।'
              : 'Try another name or village, or clear your active filters.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setActiveBucket('all');
            }}
            className="mt-4 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-[var(--mn-primary)] px-4 py-2 text-sm font-semibold text-white hover:opacity-95"
          >
            {isBn ? 'সব গ্রাহক দেখুন' : 'Show all subscribers'}
          </button>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {filteredCustomers.map((customer) => {
            const isPending =
              customer.status === 'pending_renewal' || pendingCustomerIds.has(customer.id);
            const payableAmount =
              customer.balanceBdt > 0 ? customer.balanceBdt : customer.monthlyRateBdt;
            const hasDue = customer.balanceBdt > 0;

            return (
              <li
                key={customer.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--mn-border)] bg-[var(--mn-surface)] p-4 shadow-sm sm:p-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-base font-bold text-[var(--mn-fg)]">
                          {customer.name}
                        </h3>
                        <span className="font-mono-tabular text-xs text-[var(--mn-fg-muted)]">
                          {customer.id}
                        </span>
                      </div>
                      <p className="font-mono-tabular mt-0.5 text-xs text-[var(--mn-fg-muted)]">
                        {customer.pppoeId}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${getExpiryBadgeStyle(
                        customer.expiryBucket
                      )}`}
                    >
                      {t(`bucket.${customer.expiryBucket}`, lang)}
                    </span>
                  </div>

                  {/* Metadata Row: Village, Phone, Package, Upstream */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[var(--mn-fg-muted)]">
                    <span className="inline-flex items-center gap-1 font-medium text-[var(--mn-fg)]">
                      <MapPin className="h-3.5 w-3.5 text-[var(--mn-primary)]" />
                      {customer.village}
                    </span>
                    <span className="font-mono-tabular inline-flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5" />
                      {customer.phone}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md border border-[var(--mn-border)] bg-[var(--mn-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--mn-fg)]">
                      {customer.plan}
                    </span>
                    <span
                      className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${
                        customer.upstream === 'Upstream-A'
                          ? 'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-800/60 dark:bg-indigo-950/50 dark:text-indigo-200'
                          : 'border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-800/60 dark:bg-teal-950/50 dark:text-teal-200'
                      }`}
                    >
                      {customer.upstream}
                    </span>
                    <span className="font-mono-tabular text-xs text-[var(--mn-fg-muted)]">
                      {isBn ? 'মেয়াদ:' : 'Exp:'} {customer.expiryDate}
                    </span>
                  </div>
                </div>

                {/* Bottom Action Strip */}
                <div className="flex flex-col gap-3 border-t border-[var(--mn-border)] pt-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs text-[var(--mn-fg-muted)]">
                      {hasDue
                        ? isBn
                          ? 'বকেয়া বিল'
                          : 'Amount Due'
                        : isBn
                          ? 'মাসিক প্যাকেজ (পরিশোধিত)'
                          : 'Monthly Rate (Paid)'}
                    </p>
                    <p className="font-mono-tabular text-lg font-bold text-[var(--mn-fg)]">
                      {formatBdt(payableAmount, lang)}
                    </p>
                  </div>

                  {isPending ? (
                    <span
                      role="status"
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-200"
                    >
                      <Clock className="h-4 w-4 shrink-0" />
                      <span>
                        {isBn ? 'অ্যাডমিনের অনুমোদনে পাঠানো হয়েছে' : 'Sent for Admin Approval'}
                      </span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onRequestRenewal(customer.id)}
                      className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--mn-accent)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mn-accent)] sm:w-auto"
                    >
                      {hasDue ? (
                        <Wallet className="h-4 w-4 shrink-0" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                      )}
                      <span>{t('field.collectRenewal', lang)}</span>
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
