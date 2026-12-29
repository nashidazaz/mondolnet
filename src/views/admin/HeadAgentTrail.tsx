import { Activity, CheckCircle2, Clock, ShieldAlert, Zap } from 'lucide-react';
import { t } from '../../i18n/translations';
import { useAppStore } from '../../store/AppStore';
import type { AgentActivityItem, AgentSkill, IspModuleId } from '../../types/mondolnet';

const SKILL_BY_MODULE: Record<IspModuleId, AgentSkill> = {
  ledger: 'Ledger Auditor',
  billing: 'Billing Clerk',
  olt: 'OLT Watcher',
  hotspot: 'Hotspot Manager',
  dish: 'Dish Scribe',
};

function StatusBadge({ status, lang }: { status: AgentActivityItem['status']; lang: 'en' | 'bn' }) {
  switch (status) {
    case 'ok':
      return (
        <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-3 w-3" />
          {lang === 'bn' ? 'সফল' : 'OK'}
        </span>
      );
    case 'pending_approval':
      return (
        <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-300">
          <Clock className="h-3 w-3" />
          {lang === 'bn' ? 'অপেক্ষমাণ' : 'Queued'}
        </span>
      );
    case 'blocked_warranty':
      return (
        <span className="inline-flex items-center gap-1 rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700 dark:text-rose-300">
          <ShieldAlert className="h-3 w-3" />
          {lang === 'bn' ? 'ওয়ারেন্টি ব্লক' : 'Warranty Wall'}
        </span>
      );
    case 'zero_token_rule':
      return (
        <span className="inline-flex items-center gap-1 rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-sky-800 dark:text-sky-300">
          <Zap className="h-3 w-3" />
          {lang === 'bn' ? '০-টোকেন রুল' : '0-Token Rule'}
        </span>
      );
  }
}

export function HeadAgentTrail() {
  const { state, setModule } = useAppStore();
  const { lang, agentActivity, activeModule, aiMode } = state;
  const activeSkill = SKILL_BY_MODULE[activeModule];

  return (
    <section
      aria-label={lang === 'bn' ? 'সিঙ্গেল মর্ফিং হেড এজেন্ট ট্রেইল' : 'Single Morphing Head Agent Trail'}
      className="flex flex-col rounded-xl border border-slate-200 bg-white dark:border-[#27272F] dark:bg-[#14141A]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-[#27272F]">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <h2 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {lang === 'bn' ? 'হেড এজেন্ট লাইভ ট্রেইল' : 'Head Agent Live Trail'}
          </h2>
        </div>

        <span className="font-mono-tabular inline-flex items-center gap-1.5 rounded-md border border-emerald-500/35 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          {activeSkill}
        </span>
      </div>

      {/* Mode Summary Strip */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2 text-[11px] text-slate-600 dark:border-[#27272F] dark:bg-[#1A1A22] dark:text-slate-400">
        <span>
          {lang === 'bn'
            ? 'একক হেড এজেন্ট ৫টি বিশেষজ্ঞ স্কিলে কাজ করে'
            : '1 Morphing Head Agent across 5 specialist skills'}
        </span>
        <span className="font-mono-tabular font-medium text-slate-800 dark:text-slate-200">
          {aiMode === 'zero_token' ? '0-Token Core' : '90/10 Hybrid'}
        </span>
      </div>

      {/* Live Feed */}
      <ul className="max-h-[420px] divide-y divide-slate-200 overflow-y-auto dark:divide-[#27272F]">
        {agentActivity.slice(0, 12).map((act) => (
          <li
            key={act.id}
            className="px-4 py-3 transition-colors hover:bg-slate-50/80 dark:hover:bg-[#191921]"
          >
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5">
                <span className="font-mono-tabular text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {act.skill}
                </span>
                <button
                  type="button"
                  onClick={() => setModule(act.module)}
                  className="cursor-pointer rounded border border-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 hover:border-emerald-500/50 hover:text-emerald-700 dark:border-[#2E2E38] dark:text-slate-400 dark:hover:text-emerald-300"
                >
                  {t(`module.${act.module}`, lang)}
                </button>
              </div>
              <StatusBadge status={act.status} lang={lang} />
            </div>

            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {lang === 'bn' ? act.summaryBn : act.summary}
            </p>

            <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
              <span className="font-mono-tabular">{act.timestamp}</span>
              <span className="font-mono-tabular">
                {act.mode === 'zero_token' ? '$0 deterministic' : 'AI assist'}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
