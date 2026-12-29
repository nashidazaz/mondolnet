import { useAppStore } from '../../store/AppStore';

export function HeadAgentTrail() {
  const { state } = useAppStore();
  const isBn = state.lang === 'bn';

  return (
    <section aria-label="Head Agent Activity Feed" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-[#0e0f0c] dark:text-[#f7f8f8]">
          {isBn ? 'হেড এজেন্ট ফিড' : 'Head Agent Feed'}
        </h2>
        <span className="font-mono-tabular text-xs text-[#5d605c] dark:text-[#8a8f98]">
          {state.agentActivity.length}
        </span>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#d5d9d2] bg-[#ffffff] divide-y divide-[#ecefe9] dark:border-[#23252a] dark:bg-[#0f1011] dark:divide-[#23252a]">
        {state.agentActivity.slice(0, 8).map((act) => {
          const timeOnly = act.timestamp.split(' ')[1] ?? act.timestamp;
          const summary = isBn ? act.summaryBn : act.summary;

          return (
            <div key={act.id} className="space-y-1.5 px-4 py-3">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-[#f4f6f2] px-2 py-0.5 text-[11px] font-medium text-[#0e0f0c] dark:bg-[#18191a] dark:text-[#d0d6e0]">
                  {act.skill}
                </span>
                <span className="font-mono-tabular text-[11px] text-[#5d605c] dark:text-[#62666d]">
                  {timeOnly}
                </span>
              </div>
              <p className="line-clamp-2 text-xs leading-relaxed text-[#454745] dark:text-[#8a8f98]">
                {summary}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
