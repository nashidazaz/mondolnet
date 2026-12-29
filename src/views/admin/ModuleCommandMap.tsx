import {
  Activity,
  BookOpen,
  Receipt,
  Tv,
  Wifi,
} from 'lucide-react';
import { formatBdt } from '../../i18n/translations';
import { useAppStore } from '../../store/AppStore';
import type { AgentSkill, IspModuleId } from '../../types/mondolnet';

interface ModuleTileConfig {
  id: IspModuleId;
  titleEn: string;
  titleBn: string;
  skill: AgentSkill;
  icon: typeof BookOpen;
}

const MODULES: ModuleTileConfig[] = [
  {
    id: 'ledger',
    titleEn: 'Unified Ledger',
    titleBn: 'ইউনিফায়েড লেজার',
    skill: 'Ledger Auditor',
    icon: BookOpen,
  },
  {
    id: 'billing',
    titleEn: 'Billing & Nightly Close',
    titleBn: 'বিলিং ও নাইটলি ক্লোজ',
    skill: 'Billing Clerk',
    icon: Receipt,
  },
  {
    id: 'olt',
    titleEn: 'OLT Laser Ops',
    titleBn: 'ওএলটি লেজার অপস',
    skill: 'OLT Watcher',
    icon: Activity,
  },
  {
    id: 'hotspot',
    titleEn: 'MikroTik & Hotspot',
    titleBn: 'মাইক্রোটিক ও হটস্পট',
    skill: 'Hotspot Manager',
    icon: Wifi,
  },
  {
    id: 'dish',
    titleEn: 'Analog Dish',
    titleBn: 'অ্যানালগ ডিশ',
    skill: 'Dish Scribe',
    icon: Tv,
  },
];

export function ModuleCommandMap() {
  const { state, setModule } = useAppStore();
  const { lang, activeModule, ledger, customers, onus, hotspotPackages, dishSummary, approvals } =
    state;

  const bizIncome = ledger
    .filter((l) => l.status === 'approved' && l.bucket === 'business' && l.type === 'income')
    .reduce((sum, l) => sum + l.amountBdt, 0);
  const bizExpense = ledger
    .filter((l) => l.status === 'approved' && l.bucket === 'business' && l.type === 'expense')
    .reduce((sum, l) => sum + l.amountBdt, 0);
  const netBiz = bizIncome - bizExpense;

  const dueToday = customers.filter((c) => c.expiryBucket === 'today').length;
  const pendingRenewals = customers.filter((c) => c.status === 'pending_renewal').length;

  const highLaser = onus.filter((o) => o.status === 'laser_high').length;
  const offlineOnus = onus.filter((o) => o.status === 'offline').length;

  const activeVouchers = hotspotPackages.reduce((sum, p) => sum + p.activeVouchers, 0);
  const soldVouchers = hotspotPackages.reduce((sum, p) => sum + p.soldThisMonth, 0);

  const dishPct = Math.round((dishSummary.collectedCount / dishSummary.totalHouseholds) * 100);

  const metricFor = (id: IspModuleId): { primary: string; secondary: string; alert?: boolean } => {
    switch (id) {
      case 'ledger':
        return {
          primary: formatBdt(netBiz, lang),
          secondary:
            lang === 'bn'
              ? `${ledger.length}টি অনুমোদিত এন্ট্রি`
              : `${ledger.length} approved entries`,
        };
      case 'billing':
        return {
          primary:
            lang === 'bn' ? `${dueToday} আজ মেয়াদ` : `${dueToday} due today`,
          secondary:
            lang === 'bn'
              ? `${pendingRenewals}টি কিউতে`
              : `${pendingRenewals} queued renewal`,
          alert: dueToday > 0,
        };
      case 'olt':
        return {
          primary:
            lang === 'bn'
              ? `${highLaser} হাই · ${offlineOnus} অফলাইন`
              : `${highLaser} high · ${offlineOnus} off`,
          secondary: 'FD1304E-B1 Read-Only',
          alert: highLaser + offlineOnus > 0,
        };
      case 'hotspot':
        return {
          primary:
            lang === 'bn' ? `${activeVouchers} সক্রিয়` : `${activeVouchers} active`,
          secondary:
            lang === 'bn'
              ? `${soldVouchers} ভাউচার (৩০০ টাকা)`
              : `${soldVouchers} sold (300 BDT)`,
        };
      case 'dish':
        return {
          primary: `${dishSummary.collectedCount}/${dishSummary.totalHouseholds} (${dishPct}%)`,
          secondary: formatBdt(dishSummary.collectedBdt, lang),
        };
    }
  };

  return (
    <section aria-label={lang === 'bn' ? '৫-মডিউল কমান্ড ম্যাপ' : '5-Module Command Map'}>
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {lang === 'bn'
            ? '৫-মডিউল অপারেশনস কমান্ড ম্যাপ'
            : 'Linked 5-Module Operations Command Map'}
        </h2>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {lang === 'bn'
            ? 'বিস্তারিত ইন্সপেক্টর খুলতে যেকোনো মডিউল নির্বাচন করুন'
            : 'Select any module to open its live operational inspector below'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        {MODULES.map((mod) => {
          const Icon = mod.icon;
          const active = activeModule === mod.id;
          const metrics = metricFor(mod.id);
          const pendingForMod = approvals.filter(
            (a) => a.status === 'pending' && a.module === mod.id
          ).length;

          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => setModule(mod.id)}
              aria-pressed={active}
              className={`group flex min-w-0 cursor-pointer flex-col justify-between rounded-xl border p-3.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
                active
                  ? 'border-emerald-500 bg-emerald-50/60 dark:border-emerald-500/70 dark:bg-[#1E1E23]'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-[#27272F] dark:bg-[#14141A] dark:hover:border-[#3A3A46] dark:hover:bg-[#1A1A22]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-500 group-hover:text-slate-800 dark:text-slate-400 dark:group-hover:text-slate-200'
                      }`}
                    />
                    <span className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {lang === 'bn' ? mod.titleBn : mod.titleEn}
                    </span>
                  </div>
                  {pendingForMod > 0 && (
                    <span className="font-mono-tabular shrink-0 rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-300">
                      {pendingForMod}
                    </span>
                  )}
                </div>

                <div className="mt-2 flex items-center gap-1.5">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      metrics.alert
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                  />
                  <span className="font-mono-tabular truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {mod.skill}
                  </span>
                </div>
              </div>

              <div className="mt-3 border-t border-slate-200/80 pt-2.5 dark:border-[#27272F]">
                <p className="font-mono-tabular truncate text-sm font-bold text-slate-900 dark:text-slate-50">
                  {metrics.primary}
                </p>
                <p className="font-mono-tabular mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {metrics.secondary}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
