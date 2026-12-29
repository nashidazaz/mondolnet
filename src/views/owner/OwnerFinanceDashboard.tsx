import { formatBdt } from '../../i18n/translations';
import { useAppStore } from '../../store/AppStore';

export type Timeframe = 'today' | 'week' | 'month';

interface OwnerFinanceDashboardProps {
  timeframe: Timeframe;
  onTimeframeChange: (tf: Timeframe) => void;
}

const TIMEFRAMES: Array<{ id: Timeframe; bn: string; en: string }> = [
  { id: 'today', bn: 'আজ', en: 'Today' },
  { id: 'week', bn: 'সপ্তাহ', en: 'Week' },
  { id: 'month', bn: 'মাস', en: 'Month' },
];

const OFFSET_BUSINESS: Record<Timeframe, number> = {
  today: 0,
  week: 18400,
  month: 64200,
};

const OFFSET_PERSONAL: Record<Timeframe, number> = {
  today: 0,
  week: 4500,
  month: 12000,
};

export function OwnerFinanceDashboard({
  timeframe,
  onTimeframeChange,
}: OwnerFinanceDashboardProps) {
  const { state } = useAppStore();
  const isBn = state.lang === 'bn';

  // Only APPROVED entries affect the two top totals (Admin Approval Gate)
  const approvedBusinessNet = state.ledger
    .filter((e) => e.status === 'approved' && e.bucket === 'business')
    .reduce((sum, e) => sum + (e.type === 'income' ? e.amountBdt : -e.amountBdt), 0);

  const approvedPersonalTotal = state.ledger
    .filter((e) => e.status === 'approved' && e.bucket === 'personal')
    .reduce((sum, e) => sum + e.amountBdt, 0);

  const businessDisplay = approvedBusinessNet + OFFSET_BUSINESS[timeframe];
  const personalDisplay = approvedPersonalTotal + OFFSET_PERSONAL[timeframe];

  return (
    <section
      aria-label={isBn ? 'ব্যবসা ও বাসার হিসাব' : 'Business and personal totals'}
      className="rounded-[24px] border border-[#d5d9d2] bg-[#ffffff] p-6 dark:border-[#23252a] dark:bg-[#0f1011]"
    >
      {/* Top row: Warm greeting + compact Today · Week · Month pill toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-base font-semibold text-[#0e0f0c] dark:text-[#f7f8f8]">
          {isBn ? 'আসসালামু আলাইকুম, করিম' : 'Good evening, Karim'}
        </h1>

        <div
          role="group"
          aria-label={isBn ? 'সময়সীমা' : 'Timeframe'}
          className="inline-flex items-center rounded-full bg-[#e8ebe6] p-0.5 dark:bg-[#141516]"
        >
          {TIMEFRAMES.map((tf) => {
            const active = timeframe === tf.id;
            return (
              <button
                key={tf.id}
                type="button"
                aria-pressed={active}
                onClick={() => onTimeframeChange(tf.id)}
                className={`min-h-7 rounded-full px-2.5 text-xs font-semibold transition-colors duration-150 ${
                  active
                    ? 'bg-[#ffffff] text-[#0e0f0c] shadow-xs dark:bg-[#23252a] dark:text-[#f7f8f8]'
                    : 'text-[#454745] hover:text-[#0e0f0c] dark:text-[#8a8f98] dark:hover:text-[#f7f8f8]'
                }`}
              >
                {isBn ? tf.bn : tf.en}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main focus: ONLY 2 big, calm side-by-side totals */}
      <div className="mt-6 grid grid-cols-2 gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#454745] dark:text-[#8a8f98]">
            {isBn ? 'ব্যবসা' : 'Business'}
          </p>
          <p className="font-mono-tabular mt-1 text-[28px] leading-tight font-bold tracking-tight text-[#0e0f0c] dark:text-[#f7f8f8]">
            {formatBdt(businessDisplay, state.lang)}
          </p>
        </div>

        <div className="min-w-0 border-l border-[#ecefe9] pl-4 dark:border-[#23252a]">
          <p className="text-sm font-medium text-[#454745] dark:text-[#8a8f98]">
            {isBn ? 'বাসা' : 'Personal'}
          </p>
          <p className="font-mono-tabular mt-1 text-[28px] leading-tight font-bold tracking-tight text-[#0e0f0c] dark:text-[#f7f8f8]">
            {formatBdt(personalDisplay, state.lang)}
          </p>
        </div>
      </div>
    </section>
  );
}
