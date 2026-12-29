import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Lock,
  Printer,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import { formatBdt, t } from '../../i18n/translations';
import { useAppStore } from '../../store/AppStore';
import type { ExpiryBucket, LedgerBucket, OnuStatus } from '../../types/mondolnet';

const SYNTHETIC_UPSTREAM_PREPAID = {
  'Upstream-A': 3800,
  'Upstream-B': 1400,
} as const;

const EXPIRY_BUCKETS: ExpiryBucket[] = ['today', 'tomorrow', 'day2', 'day3', 'day4plus'];

export function ModuleInspector() {
  const { state } = useAppStore();
  const { activeModule } = state;

  return (
    <section
      aria-label="Live Module Inspector"
      className="rounded-xl border border-slate-200 bg-white dark:border-[#27272F] dark:bg-[#14141A]"
    >
      {activeModule === 'ledger' && <LedgerInspector />}
      {activeModule === 'billing' && <BillingInspector />}
      {activeModule === 'olt' && <OltInspector />}
      {activeModule === 'hotspot' && <HotspotInspector />}
      {activeModule === 'dish' && <DishInspector />}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 1. UNIFIED LEDGER INSPECTOR                                                */
/* -------------------------------------------------------------------------- */
function LedgerInspector() {
  const { state } = useAppStore();
  const { lang, ledger, approvals } = state;
  const [bucketFilter, setBucketFilter] = useState<'all' | LedgerBucket>('all');

  const approved = ledger.filter((l) => l.status === 'approved');
  const bizIncome = approved
    .filter((l) => l.bucket === 'business' && l.type === 'income')
    .reduce((s, l) => s + l.amountBdt, 0);
  const bizExpense = approved
    .filter((l) => l.bucket === 'business' && l.type === 'expense')
    .reduce((s, l) => s + l.amountBdt, 0);
  const bizNet = bizIncome - bizExpense;

  const personalTotal = approved
    .filter((l) => l.bucket === 'personal')
    .reduce((s, l) => s + l.amountBdt, 0);

  const actors: Array<{ role: 'owner' | 'field' | 'admin'; labelEn: string; labelBn: string }> = [
    { role: 'owner', labelEn: 'Owner (Karim)', labelBn: 'মালিক (করিম)' },
    { role: 'field', labelEn: 'Field Tech (Rafiq)', labelBn: 'ফিল্ড টেক (রফিক)' },
    { role: 'admin', labelEn: 'Admin (Nabil)', labelBn: 'অ্যাডমিন (নাবিল)' },
  ];

  const rows =
    bucketFilter === 'all' ? approved : approved.filter((l) => l.bucket === bucketFilter);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-[#27272F]">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'bn'
              ? 'ইউনিফায়েড লেজার — ব্যবসা বনাম ব্যক্তিগত হিসাব ও ৩-ওয়ে রিকনসিলিয়েশন'
              : 'Unified Ledger — Business vs. Personal Accounting & 3-Way Reconciliation'}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn'
              ? 'মালিকের ব্যক্তিগত খরচ ব্যবসার নগদ হিসাব থেকে সম্পূর্ণ আলাদা রাখা হয়।'
              : 'Owner personal draws stay strictly segregated from pure ISP Business cashflow.'}
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-[#27272F] dark:bg-[#0B0B10]">
          {(['all', 'business', 'personal'] as const).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBucketFilter(b)}
              className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                bucketFilter === b
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-[#1E1E23] dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {b === 'all'
                ? lang === 'bn'
                  ? 'সব'
                  : 'All'
                : t(`ledger.${b}`, lang)}
            </button>
          ))}
        </div>
      </div>

      {/* Pure Business vs Personal Totals Strip */}
      <div className="grid grid-cols-1 divide-y divide-slate-200 border-b border-slate-200 sm:grid-cols-4 sm:divide-x sm:divide-y-0 dark:divide-[#27272F] dark:border-[#27272F]">
        <div className="p-3.5">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {lang === 'bn' ? 'ব্যবসায়িক আয় (অনুমোদিত)' : 'Business Income (Approved)'}
          </span>
          <p className="font-mono-tabular mt-1 text-lg font-bold text-emerald-700 dark:text-emerald-400">
            +{formatBdt(bizIncome, lang)}
          </p>
        </div>
        <div className="p-3.5">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {lang === 'bn' ? 'ব্যবসায়িক ব্যয় (অনুমোদিত)' : 'Business Expense (Approved)'}
          </span>
          <p className="font-mono-tabular mt-1 text-lg font-bold text-rose-700 dark:text-rose-400">
            -{formatBdt(bizExpense, lang)}
          </p>
        </div>
        <div className="p-3.5">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {lang === 'bn' ? 'নিট ব্যবসার নগদ' : 'Pure Business Net'}
          </span>
          <p className="font-mono-tabular mt-1 text-lg font-bold text-slate-900 dark:text-slate-50">
            {formatBdt(bizNet, lang)}
          </p>
        </div>
        <div className="bg-sky-50/40 p-3.5 dark:bg-sky-950/15">
          <span className="text-[11px] font-medium text-sky-800 dark:text-sky-300">
            {lang === 'bn' ? 'ব্যক্তিগত হিসাব (পৃথক)' : 'Personal Bucket (Segregated)'}
          </span>
          <p className="font-mono-tabular mt-1 text-lg font-bold text-sky-900 dark:text-sky-200">
            {formatBdt(personalTotal, lang)}
          </p>
        </div>
      </div>

      {/* 3-Way Reconciliation Strip */}
      <div className="grid grid-cols-1 gap-2.5 border-b border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-3 dark:border-[#27272F] dark:bg-[#101016]">
        {actors.map((actor) => {
          const approvedCount = approved.filter((l) => l.actorRole === actor.role).length;
          const pendingCount = approvals.filter(
            (a) => a.status === 'pending' && a.submittedByRole === actor.role
          ).length;

          return (
            <div
              key={actor.role}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2.5 dark:border-[#27272F] dark:bg-[#1E1E23]"
            >
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {lang === 'bn' ? actor.labelBn : actor.labelEn}
                </p>
                <p className="font-mono-tabular mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {approvedCount} {lang === 'bn' ? 'অনুমোদিত' : 'reconciled'}
                </p>
              </div>
              <span
                className={`font-mono-tabular rounded px-2 py-0.5 text-[11px] font-semibold ${
                  pendingCount > 0
                    ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                    : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                }`}
              >
                {pendingCount > 0
                  ? `${pendingCount} ${lang === 'bn' ? 'বাকি' : 'pending'}`
                  : lang === 'bn'
                    ? 'মিল আছে'
                    : 'Synced'}
              </span>
            </div>
          );
        })}
      </div>

      {/* Approved Ledger Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500 dark:border-[#27272F] dark:bg-[#18181F] dark:text-slate-400">
              <th className="px-4 py-2.5">{lang === 'bn' ? 'সময়' : 'Timestamp'}</th>
              <th className="px-4 py-2.5">{lang === 'bn' ? 'প্রেরক' : 'Actor'}</th>
              <th className="px-4 py-2.5">{lang === 'bn' ? 'বাকেট' : 'Bucket'}</th>
              <th className="px-4 py-2.5">{lang === 'bn' ? 'বিবরণ' : 'Category & Note'}</th>
              <th className="px-4 py-2.5 text-right">{lang === 'bn' ? 'পরিমাণ' : 'Amount'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-[#27272F]">
            {rows.map((entry) => (
              <tr
                key={entry.id}
                className="transition-colors hover:bg-slate-50 dark:hover:bg-[#191921]"
              >
                <td className="font-mono-tabular whitespace-nowrap px-4 py-2.5 text-slate-500 dark:text-slate-400">
                  {entry.timestamp}
                </td>
                <td className="whitespace-nowrap px-4 py-2.5 font-medium text-slate-800 dark:text-slate-200">
                  {entry.actorName}
                </td>
                <td className="whitespace-nowrap px-4 py-2.5">
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                      entry.bucket === 'business'
                        ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                        : 'bg-sky-500/15 text-sky-800 dark:text-sky-300'
                    }`}
                  >
                    {t(`ledger.${entry.bucket}`, lang)}
                  </span>
                </td>
                <td className="min-w-[220px] px-4 py-2.5 text-slate-700 dark:text-slate-300">
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {entry.category}
                  </span>{' '}
                  — {lang === 'bn' ? entry.noteBn : entry.note}
                </td>
                <td
                  className={`font-mono-tabular whitespace-nowrap px-4 py-2.5 text-right font-semibold ${
                    entry.type === 'income'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {entry.type === 'income' ? '+' : '-'}
                  {formatBdt(entry.amountBdt, lang)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. BILLING & NIGHTLY CLOSE INSPECTOR                                       */
/* -------------------------------------------------------------------------- */
function BillingInspector() {
  const { state } = useAppStore();
  const { lang, customers } = state;
  const [confirmedIds, setConfirmedIds] = useState<string[]>([]);

  const upstreams = (['Upstream-A', 'Upstream-B'] as const).map((provider) => {
    const dueSoon = customers.filter(
      (c) =>
        c.upstream === provider &&
        (c.expiryBucket === 'today' || c.expiryBucket === 'tomorrow') &&
        c.status !== 'active'
    );
    const requiredBdt = dueSoon.reduce((s, c) => s + c.monthlyRateBdt, 0);
    const prepaidBdt = SYNTHETIC_UPSTREAM_PREPAID[provider];
    const delta = prepaidBdt - requiredBdt;
    return { provider, dueCount: dueSoon.length, requiredBdt, prepaidBdt, delta };
  });

  const portalQueue = customers.filter(
    (c) => c.status === 'pending_renewal' || c.expiryBucket === 'today'
  );

  const toggleConfirm = (id: string) => {
    setConfirmedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-[#27272F]">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'bn'
              ? 'বিলিং ও নাইটলি ক্লোজ — আপস্ট্রিম প্রিপেইড বনাম ঘাটতি ও সুপারভাইজড পোর্টাল কিউ'
              : 'Billing & Nightly Close — Upstream Prepaid Math & Supervised Portal Queue'}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn'
              ? 'পোর্টাল নবায়ন অটো-সাবমিট হয় না — প্রি-ফিল্ড অবস্থায় অ্যাডমিনের নিশ্চিতকরণের অপেক্ষায় থাকে।'
              : 'Portal renewals never auto-submit — pre-filled rows wait for explicit Admin confirmation.'}
          </p>
        </div>
        <span className="font-mono-tabular rounded-md border border-slate-200 bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700 dark:border-[#2E2E38] dark:bg-[#1E1E23] dark:text-slate-300">
          {confirmedIds.length}/{portalQueue.length}{' '}
          {lang === 'bn' ? 'নিশ্চিতকৃত' : 'confirmed'}
        </span>
      </div>

      {/* Upstream Prepaid vs Shortfall Cards */}
      <div className="grid grid-cols-1 gap-3 border-b border-slate-200 p-4 md:grid-cols-2 dark:border-[#27272F]">
        {upstreams.map((u) => {
          const isShortfall = u.delta < 0;
          return (
            <div
              key={u.provider}
              className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-[#27272F] dark:bg-[#1E1E23]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tabular text-xs font-bold text-slate-900 dark:text-slate-100">
                  {u.provider}
                </span>
                <span
                  className={`font-mono-tabular rounded px-2 py-0.5 text-[11px] font-semibold ${
                    isShortfall
                      ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  {isShortfall
                    ? `${lang === 'bn' ? 'ঘাটতি' : 'Shortfall'} ${formatBdt(Math.abs(u.delta), lang)}`
                    : `${lang === 'bn' ? 'উদ্বৃত্ত' : 'Surplus'} +${formatBdt(u.delta, lang)}`}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {lang === 'bn' ? 'প্রিপেইড ব্যালেন্স' : 'Prepaid Bal.'}
                  </span>
                  <p className="font-mono-tabular mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                    {formatBdt(u.prepaidBdt, lang)}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {lang === 'bn' ? '৪৮ ঘণ্টা লোড' : '48h Renewal'}
                  </span>
                  <p className="font-mono-tabular mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                    {formatBdt(u.requiredBdt, lang)}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {lang === 'bn' ? 'মেয়াদ গ্রাহক' : 'Expiring'}
                  </span>
                  <p className="font-mono-tabular mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                    {u.dueCount} {lang === 'bn' ? 'জন' : 'accts'}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 5 Expiry Buckets Strip */}
      <div className="grid grid-cols-2 gap-2 border-b border-slate-200 bg-slate-50/70 px-4 py-3 sm:grid-cols-5 dark:border-[#27272F] dark:bg-[#101016]">
        {EXPIRY_BUCKETS.map((bucket) => {
          const count = customers.filter((c) => c.expiryBucket === bucket).length;
          return (
            <div
              key={bucket}
              className="flex items-center justify-between rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-[#27272F] dark:bg-[#18181F]"
            >
              <span className="truncate text-slate-600 dark:text-slate-300">
                {t(`bucket.${bucket}`, lang)}
              </span>
              <span className="font-mono-tabular font-bold text-slate-900 dark:text-slate-100">
                {count}
              </span>
            </div>
          );
        })}
      </div>

      {/* Supervised Portal Queue */}
      <div className="p-4">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'bn'
              ? 'সুপারভাইজড পোর্টাল কিউ — প্রি-ফিল্ড (অ্যাডমিন কনফার্ম অপেক্ষমাণ)'
              : 'Supervised Portal Queue — Pre-filled (Awaiting Admin Confirm)'}
          </span>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-[#27272F]">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500 dark:border-[#27272F] dark:bg-[#18181F] dark:text-slate-400">
                <th className="px-3 py-2">PPPoE ID</th>
                <th className="px-3 py-2">{lang === 'bn' ? 'গ্রাহক ও গ্রাম' : 'Subscriber & Village'}</th>
                <th className="px-3 py-2">{lang === 'bn' ? 'আপস্ট্রিম' : 'Upstream'}</th>
                <th className="px-3 py-2 text-right">{lang === 'bn' ? 'বিল' : 'Rate'}</th>
                <th className="px-3 py-2 text-right">{lang === 'bn' ? 'অবস্থা' : 'Portal Action'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#27272F]">
              {portalQueue.map((c) => {
                const confirmed = confirmedIds.includes(c.id);
                return (
                  <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-[#191921]">
                    <td className="font-mono-tabular whitespace-nowrap px-3 py-2 text-slate-700 dark:text-slate-200">
                      {c.pppoeId}
                    </td>
                    <td className="px-3 py-2">
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {c.name}
                      </span>{' '}
                      <span className="text-slate-500 dark:text-slate-400">· {c.village}</span>
                    </td>
                    <td className="font-mono-tabular whitespace-nowrap px-3 py-2 text-slate-600 dark:text-slate-300">
                      {c.upstream}
                    </td>
                    <td className="font-mono-tabular whitespace-nowrap px-3 py-2 text-right font-semibold text-slate-900 dark:text-slate-100">
                      {formatBdt(c.monthlyRateBdt, lang)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => toggleConfirm(c.id)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          confirmed
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'border border-amber-500/40 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25'
                        }`}
                      >
                        {confirmed ? (
                          <>
                            <CheckCircle2 className="h-3 w-3" />
                            {lang === 'bn' ? 'অ্যাডমিন নিশ্চিতকৃত' : 'Admin Confirmed'}
                          </>
                        ) : (
                          <>
                            <Clock className="h-3 w-3" />
                            {lang === 'bn' ? 'প্রি-ফিল্ড · কনফার্ম করুন' : 'Pre-filled · Confirm'}
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. OLT LASER OPS INSPECTOR                                                 */
/* -------------------------------------------------------------------------- */
function OltInspector() {
  const { state } = useAppStore();
  const { lang, onus } = state;
  const [filter, setFilter] = useState<'all' | 'alerts' | OnuStatus>('all');

  const onlineCount = onus.filter((o) => o.status === 'online').length;
  const highLaserOnus = onus.filter((o) => o.status === 'laser_high');
  const offlineOnus = onus.filter((o) => o.status === 'offline');

  const visibleOnus = onus.filter((o) => {
    if (filter === 'all') return true;
    if (filter === 'alerts') return o.status !== 'online';
    return o.status === filter;
  });

  return (
    <div>
      {/* Main OLT Warranty Wall Shield */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-500/30 bg-amber-50 px-4 py-3 dark:border-amber-500/25 dark:bg-amber-950/30">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-300">
            <Lock className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-bold text-amber-950 dark:text-amber-200">
              {lang === 'bn'
                ? 'মেইন ওএলটি ওয়ারেন্টি ওয়াল (FD1304E-B1 — জিরো অটোমেটেড রাইটস)'
                : 'Main OLT Warranty Wall (FD1304E-B1 — Zero Automated Writes)'}
            </p>
            <p className="text-[11px] text-amber-900/80 dark:text-amber-300/80">
              {lang === 'bn'
                ? 'অপটিক্যাল টেলিমেট্রি ও ট্রায়াজ সম্পূর্ণ রিড-অনলি। কোনো অটো-রিবুট বা কনফিগ রাইট সক্রিয় নেই।'
                : 'Optical telemetry and triage are strictly read-only. Automated CLI/SNMP writes and reboots are permanently disabled.'}
            </p>
          </div>
        </div>
        <span className="font-mono-tabular rounded border border-amber-500/40 bg-white/70 px-2 py-0.5 text-[11px] font-semibold text-amber-900 dark:bg-[#1E1E23] dark:text-amber-300">
          READ-ONLY SHIELD
        </span>
      </div>

      {/* Optical Health Summary + Fiber-Cut vs Power-Off Triage */}
      <div className="grid grid-cols-1 gap-3 border-b border-slate-200 p-4 lg:grid-cols-12 dark:border-[#27272F]">
        <div className="grid grid-cols-3 gap-2.5 lg:col-span-5">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#27272F] dark:bg-[#1E1E23]">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? 'অনলাইন' : 'Online'}
            </span>
            <p className="font-mono-tabular mt-1 text-xl font-bold text-emerald-600 dark:text-emerald-400">
              {onlineCount}
            </p>
            <span className="font-mono-tabular text-[10px] text-slate-500 dark:text-slate-400">
              -18 to -24 dBm
            </span>
          </div>
          <div className="rounded-lg border border-amber-500/35 bg-amber-50/50 p-3 dark:border-amber-500/30 dark:bg-amber-950/20">
            <span className="text-[11px] text-amber-800 dark:text-amber-300">
              {lang === 'bn' ? 'লেজার হাই' : 'Laser High'}
            </span>
            <p className="font-mono-tabular mt-1 text-xl font-bold text-amber-700 dark:text-amber-300">
              {highLaserOnus.length}
            </p>
            <span className="font-mono-tabular text-[10px] text-amber-700/80 dark:text-amber-300/80">
              &lt; -27.0 dBm
            </span>
          </div>
          <div className="rounded-lg border border-rose-500/35 bg-rose-50/50 p-3 dark:border-rose-500/30 dark:bg-rose-950/20">
            <span className="text-[11px] text-rose-800 dark:text-rose-300">
              {lang === 'bn' ? 'অফলাইন' : 'Offline'}
            </span>
            <p className="font-mono-tabular mt-1 text-xl font-bold text-rose-700 dark:text-rose-300">
              {offlineOnus.length}
            </p>
            <span className="font-mono-tabular text-[10px] text-rose-700/80 dark:text-rose-300/80">
              -40.0 dBm LOS
            </span>
          </div>
        </div>

        {/* Fiber-Cut vs Power-Off Triage Readout */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-7">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#27272F] dark:bg-[#1E1E23]">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
              <AlertTriangle className="h-3.5 w-3.5" />
              {lang === 'bn'
                ? 'ফাইবার বেন্ড / স্প্লাইস লস ট্রায়াজ'
                : 'Fiber Attenuation / Splice Triage'}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {lang === 'bn'
                ? `${highLaserOnus.map((o) => `${o.onuId} (${o.opticalRxDbm} dBm)`).join(', ')} — টিজে বক্স বা পোল স্প্লাইস পরিষ্কার করতে রফিককে পাঠান।`
                : `${highLaserOnus.map((o) => `${o.onuId} (${o.opticalRxDbm} dBm)`).join(', ')} — localized attenuation indicates dirty connector or bent drop cable.`}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#27272F] dark:bg-[#1E1E23]">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
              <Activity className="h-3.5 w-3.5" />
              {lang === 'bn'
                ? 'ফাইবার-কাট বনাম পাওয়ার-অফ যাচাই'
                : 'Fiber-Cut vs. Power-Off Triage'}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {lang === 'bn'
                ? `${offlineOnus.map((o) => `${o.onuId} (${o.village})`).join(', ')} — একই PON পোর্টের অন্য ONU সচল থাকায় ব্যাকবোন ফাইবার-কাট নয়, ব্যক্তিগত পাওয়ার-অফ বা ড্রপ বিচ্ছিন্ন।`
                : `${offlineOnus.map((o) => `${o.onuId} (${o.village})`).join(', ')} — sibling ONUs on same PON ports remain online; rules out trunk fiber cut (likely local power-off).`}
            </p>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-2.5 dark:border-[#27272F]">
        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          {lang === 'bn'
            ? `রিড-অনলি ONU টেলিমেট্রি (${visibleOnus.length}/${onus.length})`
            : `Read-Only ONU Telemetry (${visibleOnus.length}/${onus.length})`}
        </span>
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-[#27272F] dark:bg-[#0B0B10]">
          {(
            [
              { id: 'all', en: 'All', bn: 'সব' },
              { id: 'alerts', en: 'Alerts Only', bn: 'অ্যালার্ট' },
              { id: 'online', en: 'Online', bn: 'অনলাইন' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                filter === f.id
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-[#1E1E23] dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {lang === 'bn' ? f.bn : f.en}
            </button>
          ))}
        </div>
      </div>

      {/* Telemetry Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500 dark:border-[#27272F] dark:bg-[#18181F] dark:text-slate-400">
              <th className="px-4 py-2">PON / ONU</th>
              <th className="px-4 py-2">{lang === 'bn' ? 'গ্রাহক ও গ্রাম' : 'Subscriber & Village'}</th>
              <th className="px-4 py-2">Mgmt IP (RFC-5737)</th>
              <th className="px-4 py-2 text-right">Rx Power</th>
              <th className="px-4 py-2">{lang === 'bn' ? 'স্ট্যাটাস' : 'Status'}</th>
              <th className="px-4 py-2 text-right">{lang === 'bn' ? 'সর্বশেষ দেখা' : 'Last Seen'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-[#27272F]">
            {visibleOnus.map((o) => (
              <tr key={o.id} className="hover:bg-slate-50 dark:hover:bg-[#191921]">
                <td className="font-mono-tabular whitespace-nowrap px-4 py-2 text-slate-800 dark:text-slate-200">
                  {o.ponPort} · <span className="font-semibold">{o.onuId}</span>
                </td>
                <td className="whitespace-nowrap px-4 py-2">
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {o.customerName}
                  </span>{' '}
                  <span className="text-slate-500 dark:text-slate-400">· {o.village}</span>
                </td>
                <td className="font-mono-tabular whitespace-nowrap px-4 py-2 text-slate-500 dark:text-slate-400">
                  {o.mgmtIp}
                </td>
                <td
                  className={`font-mono-tabular whitespace-nowrap px-4 py-2 text-right font-semibold ${
                    o.status === 'online'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : o.status === 'laser_high'
                        ? 'text-amber-700 dark:text-amber-300'
                        : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {o.opticalRxDbm.toFixed(1)} dBm
                </td>
                <td className="whitespace-nowrap px-4 py-2">
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                      o.status === 'online'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : o.status === 'laser_high'
                          ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {o.status.replace('_', ' ')}
                  </span>
                </td>
                <td className="font-mono-tabular whitespace-nowrap px-4 py-2 text-right text-slate-500 dark:text-slate-400">
                  {o.lastSeen}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. MIKROTIK & HOTSPOT INSPECTOR                                            */
/* -------------------------------------------------------------------------- */
function HotspotInspector() {
  const { state } = useAppStore();
  const { lang, hotspotPackages } = state;

  const totalRevenue = hotspotPackages.reduce((s, p) => s + p.soldThisMonth * p.priceBdt, 0);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-[#27272F]">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'bn'
              ? 'মাইক্রোটিক ও ৩০০ টাকা হটস্পট জোন + অটো-টাইমড VLAN-20 PPPoE ব্রিজ'
              : 'MikroTik & 300 BDT Hotspot Zones + Auto-Timed VLAN-20 PPPoE Bridge'}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn'
              ? 'মাসিক ৩০০ টাকার হটস্পট ভাউচার ও অস্থায়ী গ্রেস ব্রিজের লাইভ স্ট্যাটাস।'
              : 'Monthly 300 BDT bazaar hotspot vouchers and auto-expiring temporary grace bridge telemetry.'}
          </p>
        </div>
        <span className="font-mono-tabular rounded-md border border-emerald-500/35 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
          {formatBdt(totalRevenue, lang)} {lang === 'bn' ? 'মাসিক' : '/ mo'}
        </span>
      </div>

      {/* Synthetic 300 BDT Hotspot Zone Cards */}
      <div className="grid grid-cols-1 gap-3 border-b border-slate-200 p-4 md:grid-cols-3 dark:border-[#27272F]">
        {hotspotPackages.map((pkg) => (
          <div
            key={pkg.id}
            className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-[#27272F] dark:bg-[#1E1E23]"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Wifi className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  {pkg.zone}
                </span>
              </div>
              <span className="font-mono-tabular rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                {formatBdt(pkg.priceBdt, lang)} / {pkg.validityDays}d
              </span>
            </div>

            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? pkg.labelBn : pkg.label}
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-200 pt-2.5 text-xs dark:border-[#2E2E38]">
              <div>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">
                  {lang === 'bn' ? 'সক্রিয় ভাউচার' : 'Active Now'}
                </span>
                <p className="font-mono-tabular font-bold text-slate-900 dark:text-slate-100">
                  {pkg.activeVouchers}
                </p>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">
                  {lang === 'bn' ? 'এই মাসে বিক্রি' : 'Sold This Mo.'}
                </span>
                <p className="font-mono-tabular font-bold text-slate-900 dark:text-slate-100">
                  {pkg.soldThisMonth} ({formatBdt(pkg.soldThisMonth * pkg.priceBdt, lang)})
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Auto-Timed Temporary VLAN-20 PPPoE Bridge Status */}
      <div className="p-4">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-[#27272F] dark:bg-[#1E1E23]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                {lang === 'bn'
                  ? 'অটো-টাইমড অস্থায়ী VLAN-20 PPPoE ব্রিজ'
                  : 'Auto-Timed Temporary VLAN-20 PPPoE Bridge'}
              </span>
            </div>
            <span className="font-mono-tabular rounded bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              {lang === 'bn' ? 'সক্রিয় · অটো-রোলব্যাক চালু' : 'ACTIVE · AUTO-EXPIRE ARMED'}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
            <div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">VLAN Interface</span>
              <p className="font-mono-tabular mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                vlan20-pppoe-grace
              </p>
            </div>
            <div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {lang === 'bn' ? 'ব্রিজ আইপি (সিন্থেটিক)' : 'Bridge GW (RFC-5737)'}
              </span>
              <p className="font-mono-tabular mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                198.51.100.1/24
              </p>
            </div>
            <div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {lang === 'bn' ? 'অবশিষ্ট টাইমার' : 'Auto-Drop Timer'}
              </span>
              <p className="font-mono-tabular mt-0.5 font-semibold text-amber-700 dark:text-amber-300">
                01h 42m remaining
              </p>
            </div>
            <div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {lang === 'bn' ? 'গ্রেস সেশন' : 'Grace Sessions'}
              </span>
              <p className="font-mono-tabular mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                3 / 10 max
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. ANALOG DISH INSPECTOR + PRINTABLE EXCEL SHEET PREVIEW                   */
/* -------------------------------------------------------------------------- */
const DISH_SHEET_PAGES: Array<{
  page: number;
  titleEn: string;
  titleBn: string;
  rows: Array<{ id: string; household: string; village: string; status: 'paid' | 'pending' }>;
}> = [
  {
    page: 1,
    titleEn: 'Page 1 of 3 — Shapla Para & Banyan Bazar',
    titleBn: 'পৃষ্ঠা ১/৩ — শাপলা পাড়া ও বটতলা বাজার',
    rows: [
      { id: 'DSH-001', household: 'House #12 (North Lane)', village: 'Shapla Para', status: 'paid' },
      { id: 'DSH-002', household: 'House #14 (North Lane)', village: 'Shapla Para', status: 'paid' },
      { id: 'DSH-003', household: 'House #19 (Pond Side)', village: 'Shapla Para', status: 'pending' },
      { id: 'DSH-043', household: 'Bazar Stall #04', village: 'Banyan Bazar', status: 'paid' },
      { id: 'DSH-044', household: 'Bazar Stall #08', village: 'Banyan Bazar', status: 'pending' },
    ],
  },
  {
    page: 2,
    titleEn: 'Page 2 of 3 — East Bridge',
    titleBn: 'পৃষ্ঠা ২/৩ — ইস্ট ব্রিজ',
    rows: [
      { id: 'DSH-081', household: 'East Gate #03', village: 'East Bridge', status: 'paid' },
      { id: 'DSH-082', household: 'East Gate #07', village: 'East Bridge', status: 'paid' },
      { id: 'DSH-083', household: 'School Road #11', village: 'East Bridge', status: 'pending' },
      { id: 'DSH-084', household: 'School Road #15', village: 'East Bridge', status: 'paid' },
      { id: 'DSH-085', household: 'Bridge Corner #22', village: 'East Bridge', status: 'paid' },
    ],
  },
  {
    page: 3,
    titleEn: 'Page 3 of 3 — Canal Road & Summary',
    titleBn: 'পৃষ্ঠা ৩/৩ — ক্যানাল রোড ও সারাংশ',
    rows: [
      { id: 'DSH-116', household: 'Canal Bank #02', village: 'Canal Road', status: 'paid' },
      { id: 'DSH-117', household: 'Canal Bank #05', village: 'Canal Road', status: 'pending' },
      { id: 'DSH-118', household: 'Mill Corner #09', village: 'Canal Road', status: 'paid' },
      { id: 'DSH-119', household: 'Mill Corner #14', village: 'Canal Road', status: 'pending' },
      { id: 'DSH-120', household: 'West Culvert #18', village: 'Canal Road', status: 'paid' },
    ],
  },
];

function DishInspector() {
  const { state } = useAppStore();
  const { lang, dishSummary } = state;
  const [showSheetPreview, setShowSheetPreview] = useState(false);
  const [sheetPage, setSheetPage] = useState(0);

  const pct = Math.round((dishSummary.collectedCount / dishSummary.totalHouseholds) * 100);
  const currentSheet = DISH_SHEET_PAGES[sheetPage];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-[#27272F]">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'bn'
              ? `অ্যানালগ ডিশ — ${dishSummary.billingMonthBn} মাস-শেষ কালেকশন`
              : `Analog Dish — ${dishSummary.billingMonth} Month-End Readout`}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn'
              ? 'মাস-শেষ গ্রামভিত্তিক বিল সংগ্রহ ও ২–৩ পৃষ্ঠার প্রিন্ট-রেডি এক্সেল শিট প্রিভিউ।'
              : 'Month-end village collection progress with synthetic 3-page printable Excel sheet preview.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowSheetPreview((prev) => !prev)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25"
        >
          <FileSpreadsheet className="h-3.5 w-3.5" />
          {showSheetPreview
            ? lang === 'bn'
              ? 'এক্সেল প্রিভিউ লুকান'
              : 'Hide Excel Preview'
            : lang === 'bn'
              ? 'প্রিন্টেবল এক্সেল প্রিভিউ (৩ পৃষ্ঠা)'
              : 'Printable Excel Preview (3 Pages)'}
        </button>
      </div>

      {/* Overall Summary + Village Progress */}
      <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-12">
        <div className="grid grid-cols-2 gap-2.5 lg:col-span-5">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#27272F] dark:bg-[#1E1E23]">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? 'সংগৃহীত বাড়ি' : 'Collected'}
            </span>
            <p className="font-mono-tabular mt-1 text-lg font-bold text-emerald-700 dark:text-emerald-400">
              {dishSummary.collectedCount}/{dishSummary.totalHouseholds}
            </p>
            <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
              {pct}% · {formatBdt(dishSummary.collectedBdt, lang)}
            </span>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#27272F] dark:bg-[#1E1E23]">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? 'বাকি আছে' : 'Remaining'}
            </span>
            <p className="font-mono-tabular mt-1 text-lg font-bold text-amber-700 dark:text-amber-300">
              {dishSummary.pendingCount} {lang === 'bn' ? 'বাড়ি' : 'homes'}
            </p>
            <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
              {formatBdt(dishSummary.pendingBdt, lang)} (@ {formatBdt(dishSummary.rateBdt, lang)})
            </span>
          </div>
        </div>

        <div className="space-y-2.5 lg:col-span-7">
          {dishSummary.villages.map((v) => {
            const vPct = Math.round((v.collected / v.households) * 100);
            return (
              <div key={v.village} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {v.village}
                  </span>
                  <span className="font-mono-tabular text-slate-600 dark:text-slate-400">
                    {v.collected}/{v.households} ({vPct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#27272F]">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${vPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Synthetic 3-Page Printable Excel Sheet Preview Panel */}
      {showSheetPreview && (
        <div className="border-t border-slate-200 bg-slate-50/80 p-4 dark:border-[#27272F] dark:bg-[#101016]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Printer className="h-4 w-4 text-slate-600 dark:text-slate-300" />
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                {lang === 'bn' ? currentSheet.titleBn : currentSheet.titleEn}
              </span>
              <span className="font-mono-tabular rounded bg-slate-200 px-1.5 py-0.5 text-[10px] text-slate-700 dark:bg-[#1E1E23] dark:text-slate-300">
                A4 Landscape · 100% Synthetic
              </span>
            </div>

            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 dark:border-[#27272F] dark:bg-[#14141A]">
              {DISH_SHEET_PAGES.map((p, idx) => (
                <button
                  key={p.page}
                  type="button"
                  onClick={() => setSheetPage(idx)}
                  className={`font-mono-tabular cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    sheetPage === idx
                      ? 'bg-slate-900 text-white dark:bg-emerald-500 dark:text-slate-950'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {lang === 'bn' ? `পৃষ্ঠা ${p.page}` : `Page ${p.page}`}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-[#27272F] dark:bg-[#14141A]">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-100 text-[11px] font-semibold text-slate-600 dark:border-[#27272F] dark:bg-[#1E1E23] dark:text-slate-300">
                  <th className="px-3 py-2">Sheet ID</th>
                  <th className="px-3 py-2">{lang === 'bn' ? 'বাড়ি (সিন্থেটিক)' : 'Household (Synthetic)'}</th>
                  <th className="px-3 py-2">{lang === 'bn' ? 'গ্রাম' : 'Village'}</th>
                  <th className="px-3 py-2 text-right">{lang === 'bn' ? 'মাসিক ফি' : 'Monthly Fee'}</th>
                  <th className="px-3 py-2 text-right">{lang === 'bn' ? 'অবস্থা' : 'Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-[#27272F]">
                {currentSheet.rows.map((r) => (
                  <tr key={r.id}>
                    <td className="font-mono-tabular px-3 py-2 text-slate-600 dark:text-slate-400">
                      {r.id}
                    </td>
                    <td className="px-3 py-2 font-medium text-slate-900 dark:text-slate-100">
                      {r.household}
                    </td>
                    <td className="px-3 py-2 text-slate-600 dark:text-slate-300">{r.village}</td>
                    <td className="font-mono-tabular px-3 py-2 text-right text-slate-900 dark:text-slate-100">
                      {formatBdt(dishSummary.rateBdt, lang)}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                          r.status === 'paid'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {r.status === 'paid'
                          ? lang === 'bn'
                            ? 'পরিশোধিত'
                            : 'Paid'
                          : lang === 'bn'
                            ? 'বাকি'
                            : 'Pending'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
