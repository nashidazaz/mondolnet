import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  FileDiff,
  Mic,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import { formatBdt, t } from '../../i18n/translations';
import { useAppStore } from '../../store/AppStore';
import type { ApprovalItem, ApprovalKind, Lang } from '../../types/mondolnet';

function kindLabel(kind: ApprovalKind, lang: Lang): string {
  switch (kind) {
    case 'owner_voice_log':
      return lang === 'bn' ? 'মালিকের ভয়েস লগ' : 'Owner Voice Log';
    case 'field_renewal':
      return lang === 'bn' ? 'ফিল্ড নবায়ন' : 'Field Renewal';
    case 'crosscheck_diff':
      return lang === 'bn' ? '৩-ওয়ে ক্রস-চেক' : '3-Way Cross-Check';
    case 'master_sheet_sync':
      return lang === 'bn' ? 'মাস্টার শিট সিঙ্ক' : 'Master Sheet Sync';
    case 'supervised_portal':
      return lang === 'bn' ? 'সুপারভাইজড কিউ' : 'Supervised Queue';
  }
}

function KindIcon({ kind }: { kind: ApprovalKind }) {
  switch (kind) {
    case 'owner_voice_log':
      return <Mic className="h-3.5 w-3.5" />;
    case 'field_renewal':
      return <RefreshCw className="h-3.5 w-3.5" />;
    case 'crosscheck_diff':
      return <FileDiff className="h-3.5 w-3.5" />;
    case 'master_sheet_sync':
      return <Clock className="h-3.5 w-3.5" />;
    case 'supervised_portal':
      return <ShieldAlert className="h-3.5 w-3.5" />;
  }
}

export function ApprovalInbox() {
  const { state, resolveApproval, setModule } = useAppStore();
  const { lang, approvals } = state;
  const [tab, setTab] = useState<'pending' | 'resolved'>('pending');

  const pendingItems = approvals.filter((a) => a.status === 'pending');
  const resolvedItems = approvals.filter((a) => a.status !== 'pending');
  const visibleItems = tab === 'pending' ? pendingItems : resolvedItems;

  return (
    <section
      aria-label={t('approval.inbox', lang)}
      className="flex flex-col rounded-xl border border-slate-200 bg-white dark:border-[#27272F] dark:bg-[#14141A]"
    >
      {/* Header + Segmented Tab */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-[#27272F]">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <h2 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {t('approval.inbox', lang)}
          </h2>
          <span className="font-mono-tabular rounded-md border border-amber-500/40 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
            {pendingItems.length} {lang === 'bn' ? 'অপেক্ষমাণ' : 'pending'}
          </span>
        </div>

        <div
          role="tablist"
          aria-label={lang === 'bn' ? 'অনুমোদন তালিকা ফিল্টার' : 'Approval filter'}
          className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-[#27272F] dark:bg-[#0B0B10]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'pending'}
            onClick={() => setTab('pending')}
            className={`font-mono-tabular cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              tab === 'pending'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-[#1E1E23] dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            {lang === 'bn' ? `অপেক্ষমাণ (${pendingItems.length})` : `Pending (${pendingItems.length})`}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'resolved'}
            onClick={() => setTab('resolved')}
            className={`font-mono-tabular cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              tab === 'resolved'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-[#1E1E23] dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            {lang === 'bn' ? `নিস্পত্তি (${resolvedItems.length})` : `Resolved (${resolvedItems.length})`}
          </button>
        </div>
      </div>

      {/* Approval Rows (Flat 1px-divided list — no nested cards) */}
      {visibleItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
          <CheckCircle2 className="h-7 w-7 text-emerald-500/80" />
          <p className="mt-2 text-sm font-medium text-slate-800 dark:text-slate-200">
            {tab === 'pending'
              ? lang === 'bn'
                ? 'সব অপেক্ষমাণ অনুমোদন সম্পন্ন হয়েছে'
                : 'All pending approvals are cleared'
              : lang === 'bn'
                ? 'এখনো কোনো আইটেম নিষ্পত্তি হয়নি'
                : 'No resolved items yet'}
          </p>
          <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
            {tab === 'pending'
              ? lang === 'bn'
                ? 'মালিকের নতুন ভয়েস লগ বা ফিল্ড টেকের নবায়ন অনুরোধ এলে এখানে সাথে সাথে দেখা যাবে।'
                : 'New Owner voice logs or Field Tech renewal collections will queue here before mutating live totals.'
              : lang === 'bn'
                ? 'অপেক্ষমাণ ট্যাব থেকে কোনো আইটেম অনুমোদন বা বাতিল করলে অডিট ট্রেইল এখানে দেখা যাবে।'
                : 'Approve or reject items in the Pending tab to populate the Admin audit trail.'}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-200 dark:divide-[#27272F]">
          {visibleItems.map((item) => (
            <ApprovalRow
              key={item.id}
              item={item}
              lang={lang}
              onApprove={() => resolveApproval(item.id, 'approved')}
              onReject={() => resolveApproval(item.id, 'rejected')}
              onInspectModule={() => setModule(item.module)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

interface ApprovalRowProps {
  item: ApprovalItem;
  lang: Lang;
  onApprove: () => void;
  onReject: () => void;
  onInspectModule: () => void;
}

function ApprovalRow({
  item,
  lang,
  onApprove,
  onReject,
  onInspectModule,
}: ApprovalRowProps) {
  const title = lang === 'bn' ? item.titleBn : item.title;
  const summary = lang === 'bn' ? item.summaryBn : item.summary;

  return (
    <li className="px-4 py-3.5 transition-colors hover:bg-slate-50/80 dark:hover:bg-[#191921]">
      {/* Meta Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-[#2E2E38] dark:bg-[#1E1E23] dark:text-slate-200">
            <KindIcon kind={item.kind} />
            {kindLabel(item.kind, lang)}
          </span>

          <button
            type="button"
            onClick={onInspectModule}
            className="cursor-pointer rounded border border-slate-200 bg-transparent px-1.5 py-0.5 text-[11px] font-medium text-slate-600 hover:border-emerald-500/50 hover:text-emerald-700 dark:border-[#2E2E38] dark:text-slate-400 dark:hover:text-emerald-300"
          >
            {t(`module.${item.module}`, lang)}
          </button>

          {item.warrantyGuard && (
            <span className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-50 px-1.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
              <AlertTriangle className="h-3 w-3" />
              {lang === 'bn' ? 'FD1304E-B1 ওয়ারেন্টি ওয়াল' : 'FD1304E-B1 Warranty Wall'}
            </span>
          )}
        </div>

        <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
          {item.id} · {item.createdAt}
        </span>
      </div>

      {/* Title & Summary */}
      <h3 className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{summary}</p>

      {/* Structured Impact Preview Strip */}
      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-[#27272F] dark:bg-[#1E1E23]">
        <div className="flex items-center gap-1.5">
          <span className="text-slate-500 dark:text-slate-400">
            {lang === 'bn' ? 'প্রেরক:' : 'Source:'}
          </span>
          <span className="font-medium text-slate-900 dark:text-slate-100">
            {item.submittedByName} ({item.submittedByRole})
          </span>
        </div>

        {item.bucket && (
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? 'হিসাব:' : 'Bucket:'}
            </span>
            <span
              className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                item.bucket === 'business'
                  ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                  : 'bg-sky-500/15 text-sky-800 dark:text-sky-300'
              }`}
            >
              {t(`ledger.${item.bucket}`, lang)}
              {item.entryType
                ? ` · ${
                    item.entryType === 'income'
                      ? lang === 'bn'
                        ? 'আয়'
                        : 'Income'
                      : lang === 'bn'
                        ? 'ব্যয়'
                        : 'Expense'
                  }`
                : ''}
            </span>
          </div>
        )}

        {typeof item.amountBdt === 'number' && item.amountBdt > 0 && (
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? 'পরিমাণ:' : 'Impact:'}
            </span>
            <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-50">
              {item.entryType === 'expense' ? '-' : '+'}
              {formatBdt(item.amountBdt, lang)}
            </span>
          </div>
        )}

        {item.customerName && (
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? 'গ্রাহক:' : 'Subscriber:'}
            </span>
            <span className="font-mono-tabular font-medium text-slate-900 dark:text-slate-100">
              {item.customerId} · {item.customerName}
            </span>
          </div>
        )}
      </div>

      {/* Cross-Check Diff Block */}
      {item.diffDetail && (
        <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-[11px] dark:border-[#27272F] dark:bg-[#0F0F15]">
          <span className="font-mono-tabular text-rose-700 line-through decoration-rose-500/60 dark:text-rose-300">
            {item.diffDetail.before}
          </span>
          <ArrowRight className="h-3 w-3 shrink-0 text-slate-400" />
          <span className="font-mono-tabular font-semibold text-emerald-700 dark:text-emerald-300">
            {item.diffDetail.after}
          </span>
        </div>
      )}

      {/* Action Footer */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        {item.status === 'pending' ? (
          <>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {lang === 'bn'
                ? 'অনুমোদন না করা পর্যন্ত লাইভ লেজার ও গ্রাহক স্ট্যাটাস পরিবর্তিত হবে না।'
                : 'Live ledger and subscriber state remain locked until approved.'}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onReject}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors duration-150 hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 dark:border-rose-500/35 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
              >
                <X className="h-3.5 w-3.5" />
                {t('approval.reject', lang)}
              </button>
              <button
                type="button"
                onClick={onApprove}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
              >
                <Check className="h-3.5 w-3.5" />
                {t('approval.approve', lang)}
              </button>
            </div>
          </>
        ) : (
          <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                item.status === 'approved'
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
              }`}
            >
              {item.status === 'approved' ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <XCircle className="h-3.5 w-3.5" />
              )}
              {item.status === 'approved'
                ? lang === 'bn'
                  ? 'অনুমোদিত'
                  : 'Approved'
                : lang === 'bn'
                  ? 'বাতিল'
                  : 'Rejected'}
            </span>
            <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
              {item.resolvedBy} · {item.resolvedAt}
            </span>
          </div>
        )}
      </div>
    </li>
  );
}
