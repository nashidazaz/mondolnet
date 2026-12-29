import { useState } from 'react';
import { Check, ChevronDown, ChevronRight, ShieldAlert, X } from 'lucide-react';
import { formatBdt } from '../../i18n/translations';
import { useAppStore } from '../../store/AppStore';

export function ApprovalInbox() {
  const { state, resolveApproval } = useAppStore();
  const [tab, setTab] = useState<'pending' | 'resolved'>('pending');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const isBn = state.lang === 'bn';

  const pendingItems = state.approvals.filter((a) => a.status === 'pending');
  const resolvedItems = state.approvals.filter((a) => a.status !== 'pending');
  const visibleItems = tab === 'pending' ? pendingItems : resolvedItems;

  function roleBadge(role: 'owner' | 'field' | 'admin') {
    if (role === 'owner') {
      return {
        label: isBn ? 'মালিক' : 'Owner',
        cls: 'bg-[#e2f6d5] text-[#054d28] dark:bg-[#13261a] dark:text-[#4ade80]',
      };
    }
    if (role === 'field') {
      return {
        label: isBn ? 'ফিল্ড' : 'Field',
        cls: 'bg-[#e0f2fe] text-[#075985] dark:bg-[#142030] dark:text-[#7dd3fc]',
      };
    }
    return {
      label: 'Agent',
      cls: 'bg-[#ede9fe] text-[#5b21b6] dark:bg-[#1b1e36] dark:text-[#828fff]',
    };
  }

  return (
    <section aria-label="Approvals" className="space-y-3">
      {/* Header + Pending / Resolved toggle */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-[#0e0f0c] dark:text-[#f7f8f8]">
          {isBn ? 'অনুমোদন তালিকা' : 'Approvals'}
        </h2>

        <div className="inline-flex items-center rounded-lg bg-[#dce1d9] p-0.5 dark:bg-[#141516] dark:ring-1 dark:ring-[#23252a]">
          <button
            type="button"
            aria-pressed={tab === 'pending'}
            onClick={() => setTab('pending')}
            className={`min-h-8 rounded-md px-3 text-xs font-medium transition-colors duration-150 ${
              tab === 'pending'
                ? 'bg-[#ffffff] text-[#0e0f0c] shadow-xs dark:bg-[#23252a] dark:text-[#f7f8f8]'
                : 'text-[#454745] hover:text-[#0e0f0c] dark:text-[#8a8f98] dark:hover:text-[#f7f8f8]'
            }`}
          >
            {isBn ? `অপেক্ষমাণ (${pendingItems.length})` : `Pending (${pendingItems.length})`}
          </button>
          <button
            type="button"
            aria-pressed={tab === 'resolved'}
            onClick={() => setTab('resolved')}
            className={`min-h-8 rounded-md px-3 text-xs font-medium transition-colors duration-150 ${
              tab === 'resolved'
                ? 'bg-[#ffffff] text-[#0e0f0c] shadow-xs dark:bg-[#23252a] dark:text-[#f7f8f8]'
                : 'text-[#454745] hover:text-[#0e0f0c] dark:text-[#8a8f98] dark:hover:text-[#f7f8f8]'
            }`}
          >
            {isBn ? `সম্পন্ন (${resolvedItems.length})` : `Resolved (${resolvedItems.length})`}
          </button>
        </div>
      </div>

      {/* 1-Line Approval Queue */}
      <div className="overflow-hidden rounded-xl border border-[#d5d9d2] bg-[#ffffff] divide-y divide-[#ecefe9] dark:border-[#23252a] dark:bg-[#0f1011] dark:divide-[#23252a]">
        {visibleItems.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-[#5d605c] dark:text-[#8a8f98]">
            {tab === 'pending'
              ? isBn
                ? 'সব অনুমোদন সম্পন্ন হয়েছে'
                : 'All clear — no pending approvals.'
              : isBn
              ? 'এখনো কোনো অনুমোদন সম্পন্ন হয়নি'
              : 'No resolved items yet.'}
          </p>
        ) : (
          visibleItems.map((item) => {
            const expanded = expandedId === item.id;
            const badge = roleBadge(item.submittedByRole);
            const title = isBn ? item.titleBn : item.title;
            const summary = isBn ? item.summaryBn : item.summary;

            return (
              <div key={item.id} className="transition-colors duration-150">
                <div className="flex items-center justify-between gap-2 px-4 py-3 hover:bg-[#f4f6f2] dark:hover:bg-[#141516]">
                  {/* Expandable 1-line row trigger */}
                  <button
                    type="button"
                    onClick={() => setExpandedId(expanded ? null : item.id)}
                    aria-expanded={expanded}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    {expanded ? (
                      <ChevronDown
                        className="h-4 w-4 shrink-0 text-[#5d605c] dark:text-[#8a8f98]"
                        aria-hidden="true"
                      />
                    ) : (
                      <ChevronRight
                        className="h-4 w-4 shrink-0 text-[#5d605c] dark:text-[#8a8f98]"
                        aria-hidden="true"
                      />
                    )}

                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold ${badge.cls}`}
                    >
                      {badge.label}
                    </span>

                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-[#0e0f0c] dark:text-[#f7f8f8]">
                      {title}
                    </span>
                  </button>

                  {/* Right: Tabular amount/impact + Approve / Reject */}
                  <div className="flex shrink-0 items-center gap-2">
                    {item.amountBdt ? (
                      <span className="font-mono-tabular text-xs font-semibold text-[#0e0f0c] dark:text-[#d0d6e0]">
                        {formatBdt(item.amountBdt, state.lang)}
                      </span>
                    ) : item.warrantyGuard ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#fef3c7] px-2 py-0.5 text-[11px] font-medium text-[#4a3b1c] dark:bg-[#2a2110] dark:text-[#fde68a]">
                        <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                        <span>Warranty</span>
                      </span>
                    ) : (
                      <span className="font-mono-tabular text-xs text-[#5d605c] dark:text-[#8a8f98]">
                        Diff
                      </span>
                    )}

                    {item.status === 'pending' ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => resolveApproval(item.id, 'approved')}
                          aria-label={`Approve ${item.title}`}
                          title="Approve"
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#9fe870] text-[#0e0f0c] transition-colors duration-150 hover:bg-[#8de05b] dark:bg-[#27a644] dark:text-white dark:hover:bg-[#2ebd4e]"
                        >
                          <Check className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => resolveApproval(item.id, 'rejected')}
                          aria-label={`Reject ${item.title}`}
                          title="Reject"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#d5d9d2] bg-[#ffffff] text-[#454745] transition-colors duration-150 hover:border-[#d03238] hover:text-[#d03238] dark:border-[#23252a] dark:bg-[#141516] dark:text-[#8a8f98] dark:hover:border-[#ef4444] dark:hover:text-[#f87171]"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          item.status === 'approved'
                            ? 'bg-[#e2f6d5] text-[#054d28] dark:bg-[#13261a] dark:text-[#4ade80]'
                            : 'bg-[#fee2e2] text-[#a72027] dark:bg-[#2a1215] dark:text-[#f87171]'
                        }`}
                      >
                        {item.status === 'approved'
                          ? isBn
                            ? 'অনুমোদিত'
                            : 'Approved'
                          : isBn
                          ? 'বাতিল'
                          : 'Rejected'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Inline expandable details on demand */}
                {expanded && (
                  <div className="border-t border-[#ecefe9] bg-[#f4f6f2] px-4 py-3 text-xs text-[#454745] dark:border-[#23252a] dark:bg-[#141516] dark:text-[#d0d6e0]">
                    <p className="leading-relaxed">{summary}</p>
                    {item.diffDetail && (
                      <div className="font-mono-tabular mt-2 grid grid-cols-1 gap-1 rounded-lg border border-[#d5d9d2] bg-[#ffffff] p-2.5 text-[11px] sm:grid-cols-2 dark:border-[#23252a] dark:bg-[#0f1011]">
                        <span className="text-[#a72027] dark:text-[#f87171]">
                          − {item.diffDetail.before}
                        </span>
                        <span className="text-[#054d28] dark:text-[#4ade80]">
                          + {item.diffDetail.after}
                        </span>
                      </div>
                    )}
                    <div className="font-mono-tabular mt-2 flex items-center justify-between text-[11px] text-[#5d605c] dark:text-[#8a8f98]">
                      <span>
                        {item.submittedByName} · {item.createdAt}
                      </span>
                      <span>{item.id}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
