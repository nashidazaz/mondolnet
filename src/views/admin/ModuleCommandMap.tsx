import { Activity, BookOpen, CreditCard, Tv, Wifi } from 'lucide-react';
import { formatBdt } from '../../i18n/translations';
import { useAppStore } from '../../store/AppStore';
import type { IspModuleId } from '../../types/mondolnet';

interface ModuleCommandMapProps {
  activeModule: IspModuleId | null;
  onSelectModule: (moduleId: IspModuleId) => void;
}

export function ModuleCommandMap({ activeModule, onSelectModule }: ModuleCommandMapProps) {
  const { state } = useAppStore();
  const isBn = state.lang === 'bn';

  const approvedBusinessNet = state.ledger
    .filter((e) => e.status === 'approved' && e.bucket === 'business')
    .reduce((sum, e) => sum + (e.type === 'income' ? e.amountBdt : -e.amountBdt), 0);

  const pendingLedger = state.approvals.filter(
    (a) => a.status === 'pending' && a.module === 'ledger'
  ).length;

  const dueToday = state.customers.filter((c) => c.expiryBucket === 'today').length;
  const onlineOnus = state.onus.filter((o) => o.status === 'online').length;
  const alertOnus = state.onus.length - onlineOnus;
  const activeVouchers = state.hotspotPackages.reduce((s, p) => s + p.activeVouchers, 0);

  const modules: Array<{
    id: IspModuleId;
    name: string;
    metric: string;
    status: string;
    dotColor: string;
    icon: typeof BookOpen;
  }> = [
    {
      id: 'ledger',
      name: isBn ? 'লেজার' : 'Ledger',
      metric: formatBdt(approvedBusinessNet, state.lang),
      status:
        pendingLedger > 0
          ? isBn
            ? `${pendingLedger}টি অপেক্ষমাণ`
            : `${pendingLedger} pending`
          : isBn
          ? 'হালনাগাদ'
          : 'Synced',
      dotColor: pendingLedger > 0 ? 'bg-[#f59e0b]' : 'bg-[#27a644]',
      icon: BookOpen,
    },
    {
      id: 'billing',
      name: isBn ? 'বিলিং' : 'Billing',
      metric: isBn ? `${dueToday} জন আজ` : `${dueToday} due today`,
      status: isBn ? `${state.customers.length} গ্রাহক` : `${state.customers.length} total`,
      dotColor: dueToday > 0 ? 'bg-[#f59e0b]' : 'bg-[#27a644]',
      icon: CreditCard,
    },
    {
      id: 'olt',
      name: isBn ? 'OLT অপস' : 'OLT Ops',
      metric: `${onlineOnus}/${state.onus.length} online`,
      status: alertOnus > 0 ? `${alertOnus} optical alerts` : 'Nominal',
      dotColor: alertOnus > 0 ? 'bg-[#ef4444]' : 'bg-[#27a644]',
      icon: Activity,
    },
    {
      id: 'hotspot',
      name: isBn ? 'হটস্পট' : 'Hotspot',
      metric: `${activeVouchers} active`,
      status: '300 BDT · VLAN-20',
      dotColor: 'bg-[#27a644]',
      icon: Wifi,
    },
    {
      id: 'dish',
      name: isBn ? 'অ্যানালগ ডিশ' : 'Analog Dish',
      metric: `${state.dishSummary.collectedCount}/${state.dishSummary.totalHouseholds} paid`,
      status: formatBdt(state.dishSummary.collectedBdt, state.lang),
      dotColor: 'bg-[#5e6ad2]',
      icon: Tv,
    },
  ];

  return (
    <section aria-label="Head Agent Modules" className="space-y-3">
      {/* Slim header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h1 className="text-sm font-semibold text-[#0e0f0c] dark:text-[#f7f8f8]">
            Head Agent · 5 Skills
          </h1>
          <span className="text-xs text-[#5d605c] dark:text-[#8a8f98]">
            {state.aiMode === 'zero_token' ? '0-Token Core' : 'Online'}
          </span>
        </div>
        <span className="hidden text-xs text-[#5d605c] sm:inline dark:text-[#62666d]">
          {isBn ? 'বিস্তারিত দেখতে মডিউলে ক্লিক করুন' : 'Select a module to inspect'}
        </span>
      </div>

      {/* 5 compact horizontal module cards */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {modules.map((m) => {
          const Icon = m.icon;
          const isSelected = activeModule === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelectModule(m.id)}
              aria-expanded={isSelected}
              className={`group flex flex-col justify-between rounded-xl border p-4 text-left transition-colors duration-150 ${
                isSelected
                  ? 'border-[#163300] bg-[#e2f6d5]/60 dark:border-[#5e6ad2] dark:bg-[#141516]'
                  : 'border-[#d5d9d2] bg-[#ffffff] hover:bg-[#f4f6f2] dark:border-[#23252a] dark:bg-[#0f1011] dark:hover:border-[#34343a] dark:hover:bg-[#141516]'
              }`}
            >
              <div className="flex items-center gap-2 text-[#454745] dark:text-[#8a8f98]">
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate text-xs font-medium text-[#0e0f0c] dark:text-[#d0d6e0]">
                  {m.name}
                </span>
              </div>

              <p className="font-mono-tabular mt-3 truncate text-lg font-semibold text-[#0e0f0c] dark:text-[#f7f8f8]">
                {m.metric}
              </p>

              <div className="mt-2 flex items-center gap-1.5 text-xs text-[#5d605c] dark:text-[#8a8f98]">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${m.dotColor}`}
                />
                <span className="truncate">{m.status}</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
