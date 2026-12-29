import { Activity, Lock, ShieldCheck, Users } from 'lucide-react';
import { formatBdt } from '../../i18n/translations';
import { useAppStore } from '../../store/AppStore';
import { ApprovalInbox } from './ApprovalInbox';
import { HeadAgentTrail } from './HeadAgentTrail';
import { ModuleCommandMap } from './ModuleCommandMap';
import { ModuleInspector } from './ModuleInspector';

export function AdminConsoleView() {
  const { state } = useAppStore();
  const { lang, approvals, onus, customers, ledger } = state;

  const pendingApprovals = approvals.filter((a) => a.status === 'pending').length;
  const highLaserCount = onus.filter((o) => o.status === 'laser_high').length;
  const offlineCount = onus.filter((o) => o.status === 'offline').length;
  const dueTodayCount = customers.filter((c) => c.expiryBucket === 'today').length;

  const bizIncome = ledger
    .filter((l) => l.status === 'approved' && l.bucket === 'business' && l.type === 'income')
    .reduce((sum, l) => sum + l.amountBdt, 0);
  const bizExpense = ledger
    .filter((l) => l.status === 'approved' && l.bucket === 'business' && l.type === 'expense')
    .reduce((sum, l) => sum + l.amountBdt, 0);
  const netBusinessBdt = bizIncome - bizExpense;

  return (
    <div className="space-y-5">
      {/* Dense NOC Operational Status Strip */}
      <section
        aria-label={lang === 'bn' ? 'এনওসি স্ট্যাটাস ওভারভিউ' : 'NOC Operational Status'}
        className="grid grid-cols-2 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0 dark:divide-[#27272F] dark:border-[#27272F] dark:bg-[#14141A]"
      >
        <div className="p-3.5">
          <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span>{lang === 'bn' ? 'অ্যাডমিন অ্যাপ্রুভাল গেট' : 'Approval Gate'}</span>
            <ShieldCheck className="h-3.5 w-3.5 text-amber-500" />
          </div>
          <p className="font-mono-tabular mt-1 text-xl font-bold text-slate-900 dark:text-slate-50">
            {pendingApprovals}{' '}
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? 'অপেক্ষমাণ' : 'pending'}
            </span>
          </p>
        </div>

        <div className="p-3.5">
          <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span>{lang === 'bn' ? 'নিট ব্যবসার নগদ' : 'Net Business Cash'}</span>
            <span className="font-mono-tabular text-[10px] text-emerald-600 dark:text-emerald-400">
              PURE BIZ
            </span>
          </div>
          <p className="font-mono-tabular mt-1 text-xl font-bold text-emerald-700 dark:text-emerald-400">
            {formatBdt(netBusinessBdt, lang)}
          </p>
        </div>

        <div className="p-3.5">
          <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span>{lang === 'bn' ? 'আজ মেয়াদ শেষ' : 'Due Today'}</span>
            <Users className="h-3.5 w-3.5 text-slate-400" />
          </div>
          <p className="font-mono-tabular mt-1 text-xl font-bold text-slate-900 dark:text-slate-50">
            {dueTodayCount}{' '}
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              / {customers.length}
            </span>
          </p>
        </div>

        <div className="p-3.5">
          <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span>OLT (FD1304E-B1)</span>
            <Lock className="h-3.5 w-3.5 text-amber-500" />
          </div>
          <div className="mt-1 flex items-center gap-2">
            <Activity className="h-4 w-4 shrink-0 text-amber-500" />
            <p className="font-mono-tabular truncate text-sm font-bold text-slate-900 dark:text-slate-50">
              {highLaserCount} {lang === 'bn' ? 'হাই' : 'high'} · {offlineCount}{' '}
              {lang === 'bn' ? 'অফলাইন' : 'off'}
            </p>
          </div>
        </div>
      </section>

      {/* Primary 12-Column NOC Row: Hero Approval Inbox (7) + Head Agent Trail (5) */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <ApprovalInbox />
        </div>
        <div className="min-w-0 lg:col-span-5">
          <HeadAgentTrail />
        </div>
      </div>

      {/* Linked 5-Module Command Map + Active Live Inspector */}
      <div className="space-y-4">
        <ModuleCommandMap />
        <ModuleInspector />
      </div>
    </div>
  );
}
