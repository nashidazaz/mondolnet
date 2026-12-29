import { Briefcase, Clock, Home, ShieldCheck } from 'lucide-react';
import { formatBdt, t } from '../../i18n/translations';
import type { ApprovalItem, Lang } from '../../types/mondolnet';

interface OwnerPendingQueueProps {
  lang: Lang;
  approvals: ApprovalItem[];
}

export function OwnerPendingQueue({ lang, approvals }: OwnerPendingQueueProps) {
  const isBn = lang === 'bn';
  const pendingOwnerItems = approvals.filter(
    (item) => item.submittedByRole === 'owner' && item.status === 'pending'
  );

  return (
    <section
      aria-labelledby="owner-pending-heading"
      className="rounded-2xl border border-amber-300/80 bg-[var(--mn-surface)] p-5 shadow-sm dark:border-amber-700/60 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <h2 id="owner-pending-heading" className="text-base font-bold sm:text-lg">
              {t('approval.pending', lang)}
            </h2>
            <p className="mt-0.5 text-sm text-[var(--mn-fg-muted)]">
              {isBn
                ? 'অ্যাডমিন অনুমোদন না করা পর্যন্ত এগুলো মূল (লাইভ) হিসাবে যোগ হবে না।'
                : 'These entries do not change live approved totals until approved in the Admin view.'}
            </p>
          </div>
        </div>

        <span className="font-mono-tabular inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-200">
          {pendingOwnerItems.length} {isBn ? 'টি অপেক্ষমাণ' : 'pending'}
        </span>
      </div>

      {pendingOwnerItems.length === 0 ? (
        <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-dashed border-[var(--mn-border)] bg-[var(--mn-bg)] px-4 py-3.5 text-sm text-[var(--mn-fg-muted)]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--mn-accent)]" />
          <span>
            {isBn
              ? 'আপনার সব হিসাব অ্যাডমিন যাচাই করে ফেলেছেন। নতুন এন্ট্রি দিলে এখানে দেখাবে।'
              : 'All of your submitted entries have been reviewed. New logs will appear here while awaiting Admin approval.'}
          </span>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-[var(--mn-border)] border-t border-[var(--mn-border)]">
          {pendingOwnerItems.map((item) => {
            const isBiz = (item.bucket ?? 'business') === 'business';
            const isExpense = item.entryType === 'expense';
            return (
              <li
                key={item.id}
                className="flex flex-col gap-2 py-3.5 first:pt-3.5 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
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
                      {isBiz ? (
                        <Briefcase className="h-3 w-3" />
                      ) : (
                        <Home className="h-3 w-3" />
                      )}
                      {isBiz ? t('ledger.business', lang) : t('ledger.personal', lang)}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-200">
                      {isBn ? 'অনুমোদনের অপেক্ষায়' : 'Waiting for Admin'}
                    </span>
                    <span className="font-mono-tabular text-xs text-[var(--mn-fg-muted)]">
                      {item.createdAt}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-[var(--mn-fg)]">
                    {isBn ? item.summaryBn : item.summary}
                  </p>
                </div>

                {typeof item.amountBdt === 'number' && (
                  <div className="shrink-0 sm:text-right">
                    <p
                      className={`font-mono-tabular text-base font-bold ${
                        isExpense
                          ? 'text-[var(--mn-warning)]'
                          : 'text-[var(--mn-accent)]'
                      }`}
                    >
                      {isExpense ? '−' : '+'}
                      {formatBdt(item.amountBdt, lang)}
                    </p>
                    <p className="text-xs text-[var(--mn-fg-muted)]">
                      {isExpense
                        ? isBn
                          ? 'ব্যয় (অপেক্ষমাণ)'
                          : 'Expense (Pending)'
                        : isBn
                          ? 'আয় (অপেক্ষমাণ)'
                          : 'Income (Pending)'}
                    </p>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
