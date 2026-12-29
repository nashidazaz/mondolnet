import { useMemo, useState } from 'react';
import { Lock } from 'lucide-react';
import { SYNTHETIC_VILLAGES } from '../../data/syntheticSeed';
import { formatPonOnu, formatVillage, toBnDigits } from '../../i18n/translations';
import { useAppStore } from '../../store/AppStore';
import type { OnuStatus } from '../../types/mondolnet';

type StatusFilter = 'all' | OnuStatus;

export function FieldOltTab() {
  const { state } = useAppStore();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [village, setVillage] = useState<string>('all');

  const isBn = state.lang === 'bn';

  const counts = useMemo(() => {
    let online = 0;
    let high = 0;
    let offline = 0;
    for (const o of state.onus) {
      if (o.status === 'online') online += 1;
      else if (o.status === 'laser_high') high += 1;
      else offline += 1;
    }
    return { all: state.onus.length, online, laser_high: high, offline };
  }, [state.onus]);

  const filteredOnus = useMemo(() => {
    return state.onus.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (village !== 'all' && o.village !== village) return false;
      return true;
    });
  }, [state.onus, statusFilter, village]);

  const pills: Array<{ id: StatusFilter; labelBn: string; labelEn: string; count: number }> = [
    { id: 'all', labelBn: 'সব', labelEn: 'All', count: counts.all },
    { id: 'online', labelBn: 'চালু', labelEn: 'On', count: counts.online },
    { id: 'laser_high', labelBn: 'হাই', labelEn: 'High', count: counts.laser_high },
    { id: 'offline', labelBn: 'বন্ধ', labelEn: 'Off', count: counts.offline },
  ];

  return (
    <section aria-label={isBn ? 'OLT লেজার তালিকা' : 'OLT optical list'} className="space-y-3">
      {/* ONE single slim top strip: interactive count pills + compact village selector + quiet lock badge */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          {pills.map((p) => {
            const active = statusFilter === p.id;
            const num = isBn ? toBnDigits(p.count) : String(p.count);
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(p.id)}
                className={`min-h-8 rounded-full px-2.5 text-xs font-semibold transition-colors duration-150 ${
                  active
                    ? 'bg-[#163300] text-[#9fe870] dark:bg-[#5e6ad2] dark:text-white'
                    : 'border border-[#d5d9d2] bg-[#ffffff] text-[#454745] hover:text-[#0e0f0c] dark:border-[#23252a] dark:bg-[#0f1011] dark:text-[#8a8f98] dark:hover:text-[#f7f8f8]'
                }`}
              >
                {isBn ? `${p.labelBn} ${num}` : `${p.labelEn} ${num}`}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <select
            aria-label={isBn ? 'এলাকা বাছাই' : 'Filter by area'}
            value={village}
            onChange={(e) => setVillage(e.target.value)}
            className="min-h-8 rounded-full border border-[#d5d9d2] bg-[#ffffff] px-2.5 text-xs font-medium text-[#0e0f0c] dark:border-[#23252a] dark:bg-[#0f1011] dark:text-[#f7f8f8]"
          >
            <option value="all" className="bg-[#ffffff] text-[#0e0f0c] dark:bg-[#0f1011] dark:text-[#f7f8f8]">
              {isBn ? 'সব এলাকা' : 'All areas'}
            </option>
            {SYNTHETIC_VILLAGES.map((v) => (
              <option
                key={v}
                value={v}
                className="bg-[#ffffff] text-[#0e0f0c] dark:bg-[#0f1011] dark:text-[#f7f8f8]"
              >
                {formatVillage(v, state.lang)}
              </option>
            ))}
          </select>

          <span className="inline-flex min-h-8 items-center gap-1 rounded-full bg-[#f4f6f2] px-2.5 text-[11px] font-medium text-[#454745] dark:bg-[#141516] dark:text-[#8a8f98]">
            <Lock className="h-3 w-3" aria-hidden="true" />
            <span>{isBn ? 'শুধু দেখা যাবে' : 'Read-only'}</span>
          </span>
        </div>
      </div>

      {/* Dense 1-row ONU list immediately above the fold */}
      <div className="overflow-hidden rounded-[20px] border border-[#d5d9d2] bg-[#ffffff] divide-y divide-[#ecefe9] dark:border-[#23252a] dark:bg-[#0f1011] dark:divide-[#23252a]">
        {filteredOnus.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-[#5d605c] dark:text-[#8a8f98]">
            {isBn ? 'কোনো ONU পাওয়া যায়নি' : 'No matching ONUs'}
          </p>
        ) : (
          filteredOnus.map((onu) => {
            const isOffline = onu.status === 'offline';
            const isHigh = onu.status === 'laser_high';
            const rxPillClass = isOffline
              ? 'bg-[#fee2e2] text-[#a72027] dark:bg-[#2a1215] dark:text-[#f87171]'
              : isHigh
              ? 'bg-[#fef3c7] text-[#4a3b1c] dark:bg-[#2a2110] dark:text-[#fde68a]'
              : 'bg-[#e2f6d5] text-[#054d28] dark:bg-[#13261a] dark:text-[#4ade80]';

            return (
              <div
                key={onu.id}
                className="flex items-center justify-between gap-2.5 px-3.5 py-2.5"
              >
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <span
                    translate="no"
                    className="font-mono-tabular shrink-0 rounded-lg bg-[#f4f6f2] px-2 py-1 text-xs font-semibold text-[#0e0f0c] dark:bg-[#18191a] dark:text-[#d0d6e0]"
                  >
                    {formatPonOnu(onu.ponPort, onu.onuId)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#0e0f0c] dark:text-[#f7f8f8]">
                      {onu.customerName}
                    </p>
                    <p className="truncate text-xs text-[#5d605c] dark:text-[#8a8f98]">
                      {formatVillage(onu.village, state.lang)}
                    </p>
                  </div>
                </div>

                <span
                  translate="no"
                  className={`font-mono-tabular shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${rxPillClass}`}
                >
                  {isOffline ? 'LOS' : `${onu.opticalRxDbm.toFixed(1)} dBm`}
                </span>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
