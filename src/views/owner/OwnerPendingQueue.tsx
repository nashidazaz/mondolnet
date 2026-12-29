import { ArrowDownLeft, ArrowUpRight, Clock } from 'lucide-react';
import { formatSignedBdt } from '../../i18n/translations';
import { useAppStore } from '../../store/AppStore';

interface ActivityRow {
  id: string;
  title: string;
  tag: string;
  isPending: boolean;
  type: 'income' | 'expense';
  amountBdt: number;
}

function cleanOwnerTitle(rawTitle: string, category: string, isBn: boolean): string {
  if (!isBn) return rawTitle;
  const map: Record<string, string> = {
    'Broadband Renewal': 'ইন্টারনেট বিল আদায়',
    'Fiber Patch & Splice': 'তার ও সংযোগের খরচ',
    'Hotspot Vouchers': 'বাজারের ওয়াই-ফাই কার্ড',
    'Household Draw': 'বাসার খরচ',
  };
  if (map[category]) return map[category];
  // Strip any dev-style prefixes from seed items
  if (rawTitle.includes('পোল ক্ল্যাম্প')) return 'পোল ক্ল্যাম্প কেনা';
  return rawTitle;
}

export function OwnerPendingQueue() {
  const { state } = useAppStore();
  const isBn = state.lang === 'bn';

  const pendingOwnerRows: ActivityRow[] = state.approvals
    .filter((a) => a.status === 'pending' && a.submittedByRole === 'owner' && a.amountBdt)
    .map((a) => ({
      id: a.id,
      title: isBn
        ? a.titleBn.includes('ভয়েস লগ')
          ? 'পোল ক্ল্যাম্প কেনা'
          : a.titleBn
        : a.title.replace(/^Owner Voice Log — /i, ''),
      tag: isBn ? 'নাবিল দেখছে' : 'Pending',
      isPending: true,
      type: a.entryType ?? 'expense',
      amountBdt: a.amountBdt ?? 0,
    }));

  const approvedRows: ActivityRow[] = state.ledger
    .filter((e) => e.status === 'approved')
    .map((e) => ({
      id: e.id,
      title: cleanOwnerTitle(isBn ? e.noteBn : e.note, e.category, isBn),
      tag:
        e.bucket === 'business'
          ? isBn
            ? 'ব্যবসা'
            : 'Business'
          : isBn
          ? 'বাসা'
          : 'Personal',
      isPending: false,
      type: e.type,
      amountBdt: e.amountBdt,
    }));

  const rows = [...pendingOwnerRows, ...approvedRows];

  return (
    <section aria-label={isBn ? 'সাম্প্রতিক হিসাব' : 'Recent activity'} className="space-y-2">
      <h2 className="px-1 text-sm font-semibold text-[#454745] dark:text-[#8a8f98]">
        {isBn ? 'সাম্প্রতিক হিসাব' : 'Recent activity'}
      </h2>

      <div className="overflow-hidden rounded-[24px] border border-[#d5d9d2] bg-[#ffffff] divide-y divide-[#ecefe9] dark:border-[#23252a] dark:bg-[#0f1011] dark:divide-[#23252a]">
        {rows.map((row) => (
          <div key={row.id} className="flex items-center justify-between gap-3 px-4 py-3.5">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <span
                aria-hidden="true"
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                  row.isPending
                    ? 'bg-[#fef3c7] text-[#b86700] dark:bg-[#2a2110] dark:text-[#f59e0b]'
                    : row.type === 'income'
                    ? 'bg-[#e2f6d5] text-[#054d28] dark:bg-[#13261a] dark:text-[#4ade80]'
                    : 'bg-[#e8ebe6] text-[#454745] dark:bg-[#18191a] dark:text-[#8a8f98]'
                }`}
              >
                {row.isPending ? (
                  <Clock className="h-4 w-4" />
                ) : row.type === 'income' ? (
                  <ArrowDownLeft className="h-4 w-4" />
                ) : (
                  <ArrowUpRight className="h-4 w-4" />
                )}
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#0e0f0c] dark:text-[#f7f8f8]">
                  {row.title}
                </p>
                <span
                  className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    row.isPending
                      ? 'bg-[#fef3c7] text-[#4a3b1c] dark:bg-[#2a2110] dark:text-[#fde68a]'
                      : 'bg-[#f4f6f2] text-[#454745] dark:bg-[#18191a] dark:text-[#8a8f98]'
                  }`}
                >
                  {row.tag}
                </span>
              </div>
            </div>

            <span
              className={`font-mono-tabular shrink-0 text-sm font-bold ${
                row.isPending
                  ? 'text-[#b86700] dark:text-[#f59e0b]'
                  : row.type === 'income'
                  ? 'text-[#054d28] dark:text-[#4ade80]'
                  : 'text-[#0e0f0c] dark:text-[#f7f8f8]'
              }`}
            >
              {formatSignedBdt(row.amountBdt, row.type, state.lang)}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
