import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  Home,
  ReceiptText,
} from 'lucide-react';
import { formatBdt, t } from '../../i18n/translations';
import type {
  ApprovalItem,
  DishSummary,
  HotspotPackage,
  Lang,
  LedgerBucket,
  LedgerEntry,
} from '../../types/mondolnet';

type Period = 'daily' | 'weekly' | 'monthly';
type BucketFilter = 'all' | LedgerBucket;

interface OwnerFinanceDashboardProps {
  lang: Lang;
  ledger: LedgerEntry[];
  approvals: ApprovalItem[];
  hotspotPackages: HotspotPackage[];
  dishSummary: DishSummary;
}

function parseEntryDate(timestamp: string): Date | null {
  const datePart = timestamp.slice(0, 10);
  const parsed = new Date(`${datePart}T00:00:00Z`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function OwnerFinanceDashboard({
  lang,
  ledger,
  approvals,
  hotspotPackages,
  dishSummary,
}: OwnerFinanceDashboardProps) {
  const isBn = lang === 'bn';
  const [period, setPeriod] = useState<Period>('monthly');
  const [bucketFilter, setBucketFilter] = useState<BucketFilter>('all');

  const approvedLedger = useMemo(
    () => ledger.filter((entry) => entry.status === 'approved'),
    [ledger]
  );

  // Anchor periods to the latest approved ledger date so Daily/Weekly/Monthly remain deterministic across demo clocks.
  const periodLedger = useMemo(() => {
    if (approvedLedger.length === 0) return [];
    const dates = approvedLedger
      .map((e) => parseEntryDate(e.timestamp))
      .filter((d): d is Date => d !== null);
    if (dates.length === 0) return approvedLedger;

    const latestMs = Math.max(...dates.map((d) => d.getTime()));
    const latestDate = new Date(latestMs);
    const latestDayKey = latestDate.toISOString().slice(0, 10);
    const latestMonthKey = latestDayKey.slice(0, 7);

    return approvedLedger.filter((entry) => {
      const d = parseEntryDate(entry.timestamp);
      if (!d) return true;
      const dayKey = entry.timestamp.slice(0, 10);
      if (period === 'daily') {
        return dayKey === latestDayKey;
      }
      if (period === 'weekly') {
        const diffDays = (latestMs - d.getTime()) / (1000 * 60 * 60 * 24);
        return diffDays >= 0 && diffDays <= 7;
      }
      return dayKey.slice(0, 7) === latestMonthKey || (latestMs - d.getTime()) / (1000 * 60 * 60 * 24) <= 31;
    });
  }, [approvedLedger, period]);

  const totals = useMemo(() => {
    let bizIn = 0;
    let bizOut = 0;
    let personalIn = 0;
    let personalOut = 0;

    for (const entry of periodLedger) {
      if (entry.bucket === 'business') {
        if (entry.type === 'income') bizIn += entry.amountBdt;
        else bizOut += entry.amountBdt;
      } else {
        if (entry.type === 'income') personalIn += entry.amountBdt;
        else personalOut += entry.amountBdt;
      }
    }

    return {
      bizIn,
      bizOut,
      bizNet: bizIn - bizOut,
      personalIn,
      personalOut,
      personalNet: personalIn - personalOut,
    };
  }, [periodLedger]);

  const pendingBizCount = approvals.filter(
    (a) => a.status === 'pending' && a.bucket === 'business'
  ).length;
  const pendingPersonalCount = approvals.filter(
    (a) => a.status === 'pending' && a.bucket === 'personal'
  ).length;

  const crosscheckNotices = approvals.filter(
    (a) => a.status === 'pending' && a.kind === 'crosscheck_diff'
  );

  const visibleLedger = useMemo(() => {
    if (bucketFilter === 'all') return periodLedger;
    return periodLedger.filter((e) => e.bucket === bucketFilter);
  }, [periodLedger, bucketFilter]);

  const hotspotMonthlyTotal = useMemo(
    () => hotspotPackages.reduce((sum, pkg) => sum + pkg.soldThisMonth * pkg.priceBdt, 0),
    [hotspotPackages]
  );

  const periodOptions: Array<{ id: Period; labelEn: string; labelBn: string }> = [
    { id: 'daily', labelEn: 'Daily', labelBn: 'দৈনিক' },
    { id: 'weekly', labelEn: 'Weekly', labelBn: 'সাপ্তাহিক' },
    { id: 'monthly', labelEn: 'Monthly', labelBn: 'মাসিক' },
  ];

  return (
    <div className="space-y-5">
      {/* Period Selector Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold tracking-tight">
            {isBn ? 'অনুমোদিত আর্থিক সারাংশ' : 'Approved Finance Summary'}
          </h2>
          <p className="text-sm text-[var(--mn-fg-muted)]">
            {isBn
              ? 'ব্যবসা (ISP) ও ব্যক্তিগত হিসাব আলাদা রাখা হয়েছে যাতে লাভ-ক্ষতি পরিষ্কার থাকে।'
              : 'Business (ISP) and Personal accounts stay strictly separated for clean wholesale & profit math.'}
          </p>
        </div>

        <div
          role="group"
          aria-label={isBn ? 'সময়কাল নির্বাচন' : 'Period selector'}
          className="inline-flex rounded-xl border border-[var(--mn-border)] bg-[var(--mn-surface)] p-1"
        >
          {periodOptions.map((opt) => {
            const active = period === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setPeriod(opt.id)}
                className={`min-h-10 flex-1 cursor-pointer rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mn-primary)] sm:flex-none ${
                  active
                    ? 'bg-[var(--mn-primary)] text-white'
                    : 'text-[var(--mn-fg-muted)] hover:bg-[var(--mn-muted)] hover:text-[var(--mn-fg)]'
                }`}
              >
                {isBn ? opt.labelBn : opt.labelEn}
              </button>
            );
          })}
        </div>
      </div>

      {/* Calm Cross-Check Mismatch Notice (if any unapproved diff exists) */}
      {crosscheckNotices.length > 0 && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50/90 p-4 text-sm text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-100"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300" />
          <div className="min-w-0 space-y-1">
            <p className="font-semibold">
              {isBn
                ? `হিসাব ক্রস-চেক নোটিশ (${crosscheckNotices.length}টি অমিল অ্যাডমিন রিভিউতে আছে)`
                : `Ledger Cross-Check Notice (${crosscheckNotices.length} unapproved discrepancy under Admin review)`}
            </p>
            <p className="text-xs leading-relaxed text-amber-900/90 dark:text-amber-200/90">
              {isBn ? crosscheckNotices[0].summaryBn : crosscheckNotices[0].summary}
            </p>
            {crosscheckNotices[0].diffDetail && (
              <p className="font-mono-tabular text-xs text-amber-900 dark:text-amber-200">
                {crosscheckNotices[0].diffDetail.before} → {crosscheckNotices[0].diffDetail.after}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Strictly Separated Two-Bucket Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Business (ISP) Bucket */}
        <section
          aria-labelledby="owner-biz-bucket-heading"
          className="rounded-2xl border border-blue-200 bg-[var(--mn-surface)] p-5 shadow-sm dark:border-blue-800/60"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <h3 id="owner-biz-bucket-heading" className="text-base font-bold">
                  {isBn ? 'ব্যবসা (ISP ও নেটওয়ার্ক)' : 'Business (ISP & Network)'}
                </h3>
                <p className="text-xs text-[var(--mn-fg-muted)]">
                  {isBn ? 'অনুমোদিত ব্যবসার নগদ প্রবাহ' : 'Approved ISP cash flow'}
                </p>
              </div>
            </div>
            {pendingBizCount > 0 && (
              <span className="font-mono-tabular rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-200">
                +{pendingBizCount} {isBn ? 'অপেক্ষমাণ' : 'pending'}
              </span>
            )}
          </div>

          <div className="mt-4">
            <p className="text-xs font-medium text-[var(--mn-fg-muted)]">
              {isBn ? 'নিট ব্যবসার ব্যালেন্স' : 'Net Business Balance'}
            </p>
            <p className="font-mono-tabular mt-0.5 text-3xl font-bold tracking-tight text-[var(--mn-fg)]">
              {formatBdt(totals.bizNet, lang)}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--mn-border)] pt-3.5">
            <div>
              <p className="text-xs text-[var(--mn-fg-muted)]">
                {isBn ? 'অনুমোদিত আয়' : 'Approved In'}
              </p>
              <p className="font-mono-tabular mt-0.5 text-base font-bold text-[var(--mn-accent)]">
                +{formatBdt(totals.bizIn, lang)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--mn-fg-muted)]">
                {isBn ? 'অনুমোদিত ব্যয়' : 'Approved Out'}
              </p>
              <p className="font-mono-tabular mt-0.5 text-base font-bold text-[var(--mn-warning)]">
                −{formatBdt(totals.bizOut, lang)}
              </p>
            </div>
          </div>

          {period === 'monthly' && (
            <p className="mt-3 border-t border-[var(--mn-border)] pt-3 text-xs text-[var(--mn-fg-muted)]">
              {isBn
                ? `মাসিক রেফারেন্স: হটস্পট ভাউচার ${formatBdt(hotspotMonthlyTotal, lang)} · অ্যানালগ ডিশ সংগ্রহ ${formatBdt(dishSummary.collectedBdt, lang)}।`
                : `Monthly reference: Hotspot vouchers ${formatBdt(hotspotMonthlyTotal, lang)} · Analog Dish collected ${formatBdt(dishSummary.collectedBdt, lang)}.`}
            </p>
          )}
        </section>

        {/* Personal / Home Bucket */}
        <section
          aria-labelledby="owner-personal-bucket-heading"
          className="rounded-2xl border border-cyan-200 bg-[var(--mn-surface)] p-5 shadow-sm dark:border-cyan-800/60"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-100 text-cyan-800 dark:bg-cyan-950/70 dark:text-cyan-300">
                <Home className="h-5 w-5" />
              </div>
              <div>
                <h3 id="owner-personal-bucket-heading" className="text-base font-bold">
                  {isBn ? 'ব্যক্তিগত / বাসার হিসাব' : 'Personal / Home'}
                </h3>
                <p className="text-xs text-[var(--mn-fg-muted)]">
                  {isBn ? 'ব্যবসার লাভ থেকে আলাদা' : 'Kept separate from ISP profit'}
                </p>
              </div>
            </div>
            {pendingPersonalCount > 0 && (
              <span className="font-mono-tabular rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-200">
                +{pendingPersonalCount} {isBn ? 'অপেক্ষমাণ' : 'pending'}
              </span>
            )}
          </div>

          <div className="mt-4">
            <p className="text-xs font-medium text-[var(--mn-fg-muted)]">
              {isBn ? 'ব্যক্তিগত নিট অবস্থান' : 'Net Personal Position'}
            </p>
            <p className="font-mono-tabular mt-0.5 text-3xl font-bold tracking-tight text-[var(--mn-fg)]">
              {totals.personalNet < 0 ? '−' : ''}
              {formatBdt(Math.abs(totals.personalNet), lang)}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--mn-border)] pt-3.5">
            <div>
              <p className="text-xs text-[var(--mn-fg-muted)]">
                {isBn ? 'ব্যক্তিগত জমা' : 'Personal In'}
              </p>
              <p className="font-mono-tabular mt-0.5 text-base font-bold text-[var(--mn-accent)]">
                +{formatBdt(totals.personalIn, lang)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--mn-fg-muted)]">
                {isBn ? 'বাসার খরচ / উত্তোলন' : 'Personal Out / Draw'}
              </p>
              <p className="font-mono-tabular mt-0.5 text-base font-bold text-[var(--mn-warning)]">
                −{formatBdt(totals.personalOut, lang)}
              </p>
            </div>
          </div>

          <p className="mt-3 border-t border-[var(--mn-border)] pt-3 text-xs text-[var(--mn-fg-muted)]">
            {isBn
              ? 'বাসার বাজার বা ব্যক্তিগত খরচ কখনোই ISP-এর হোলসেল বা লাভের হিসাবে মিশবে না।'
              : 'Household draws never mix with ISP wholesale settlements or operating profit.'}
          </p>
        </section>
      </div>

      {/* Recent Approved Ledger List */}
      <section
        aria-labelledby="owner-ledger-heading"
        className="rounded-2xl border border-[var(--mn-border)] bg-[var(--mn-surface)] p-5 shadow-sm sm:p-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <ReceiptText className="h-5 w-5 text-[var(--mn-primary)]" />
            <h3 id="owner-ledger-heading" className="text-base font-bold">
              {isBn ? 'সাম্প্রতিক অনুমোদিত খাতা' : 'Recent Approved Ledger'}
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', labelEn: 'All', labelBn: 'সব' },
                { id: 'business', labelEn: 'Business', labelBn: 'ব্যবসা' },
                { id: 'personal', labelEn: 'Personal', labelBn: 'ব্যক্তিগত' },
              ] as const
            ).map((opt) => {
              const active = bucketFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setBucketFilter(opt.id)}
                  className={`min-h-10 cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mn-primary)] ${
                    active
                      ? 'border-[var(--mn-primary)] bg-[var(--mn-primary)] text-white'
                      : 'border-[var(--mn-border)] bg-[var(--mn-bg)] text-[var(--mn-fg)] hover:bg-[var(--mn-muted)]'
                  }`}
                >
                  {isBn ? opt.labelBn : opt.labelEn}
                </button>
              );
            })}
          </div>
        </div>

        {visibleLedger.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-[var(--mn-border)] bg-[var(--mn-bg)] px-4 py-4 text-sm text-[var(--mn-fg-muted)]">
            {isBn
              ? 'এই ফিল্টারে কোনো অনুমোদিত লেনদেন পাওয়া যায়নি।'
              : 'No approved entries found for this period and bucket.'}
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-[var(--mn-border)] border-t border-[var(--mn-border)]">
            {visibleLedger.map((entry) => {
              const isBiz = entry.bucket === 'business';
              const isIncome = entry.type === 'income';
              return (
                <li
                  key={entry.id}
                  className="flex flex-col gap-1.5 py-3.5 first:pt-3.5 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold ${
                          isBiz
                            ? 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800/60 dark:bg-blue-950/50 dark:text-blue-200'
                            : 'border-cyan-200 bg-cyan-50 text-cyan-800 dark:border-cyan-800/60 dark:bg-cyan-950/50 dark:text-cyan-200'
                        }`}
                      >
                        {isBiz ? t('ledger.business', lang) : t('ledger.personal', lang)}
                      </span>
                      <span className="text-xs font-medium text-[var(--mn-fg-muted)]">
                        {entry.category}
                      </span>
                      <span className="font-mono-tabular text-xs text-[var(--mn-fg-muted)]">
                        · {entry.timestamp}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-[var(--mn-fg)]">
                      {isBn ? entry.noteBn : entry.note}
                    </p>
                  </div>

                  <div className="shrink-0 sm:text-right">
                    <p
                      className={`font-mono-tabular text-base font-bold ${
                        isIncome ? 'text-[var(--mn-accent)]' : 'text-[var(--mn-warning)]'
                      }`}
                    >
                      {isIncome ? '+' : '−'}
                      {formatBdt(entry.amountBdt, lang)}
                    </p>
                    <p className="text-xs text-[var(--mn-fg-muted)]">
                      {entry.actorName}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
