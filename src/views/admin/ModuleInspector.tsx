import { useEffect, useState } from 'react';
import { Check, Lock, ShieldAlert, X } from 'lucide-react';
import { formatBdt, formatPonOnu } from '../../i18n/translations';
import { useAppStore } from '../../store/AppStore';
import type { IspModuleId } from '../../types/mondolnet';

interface ModuleInspectorProps {
  moduleId: IspModuleId;
  onClose: () => void;
}

const TITLES: Record<IspModuleId, string> = {
  ledger: 'Ledger & Cash',
  billing: 'Billing & Upstream',
  olt: 'OLT Operations',
  hotspot: 'Hotspot (300 BDT · VLAN-20)',
  dish: 'Analog Dish Sheet',
};

export function ModuleInspector({ moduleId, onClose }: ModuleInspectorProps) {
  const { state } = useAppStore();
  const [portalConfirmed, setPortalConfirmed] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const approvedBusinessIncome = state.ledger
    .filter((e) => e.status === 'approved' && e.bucket === 'business' && e.type === 'income')
    .reduce((s, e) => s + e.amountBdt, 0);

  const approvedBusinessExpense = state.ledger
    .filter((e) => e.status === 'approved' && e.bucket === 'business' && e.type === 'expense')
    .reduce((s, e) => s + e.amountBdt, 0);

  const approvedPersonal = state.ledger
    .filter((e) => e.status === 'approved' && e.bucket === 'personal')
    .reduce((s, e) => s + e.amountBdt, 0);

  const upstreamACount = state.customers.filter((c) => c.upstream === 'Upstream-A').length;
  const upstreamBCount = state.customers.filter((c) => c.upstream === 'Upstream-B').length;

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-black/55"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={TITLES[moduleId]}
        onClick={(e) => e.stopPropagation()}
        className="overscroll-contain flex h-full w-full max-w-[460px] flex-col border-l border-[#d5d9d2] bg-[#ffffff] shadow-2xl dark:border-[#23252a] dark:bg-[#0f1011]"
      >
        {/* Drawer Header */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#ecefe9] px-6 dark:border-[#23252a]">
          <h2 className="text-base font-semibold text-[#0e0f0c] dark:text-[#f7f8f8]">
            {TITLES[moduleId]}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inspector"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#454745] transition-colors duration-150 hover:bg-[#e8ebe6] dark:text-[#8a8f98] dark:hover:bg-[#18191a] dark:hover:text-[#f7f8f8]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {moduleId === 'ledger' && (
            <>
              <div className="grid grid-cols-2 gap-4 border-b border-[#ecefe9] pb-6 dark:border-[#23252a]">
                <div>
                  <p className="text-xs text-[#5d605c] dark:text-[#8a8f98]">Business Net</p>
                  <p className="font-mono-tabular mt-1 text-2xl font-semibold text-[#0e0f0c] dark:text-[#f7f8f8]">
                    {formatBdt(approvedBusinessIncome - approvedBusinessExpense, state.lang)}
                  </p>
                  <p className="font-mono-tabular mt-1 text-xs text-[#5d605c] dark:text-[#8a8f98]">
                    +{formatBdt(approvedBusinessIncome, state.lang)} / −
                    {formatBdt(approvedBusinessExpense, state.lang)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5d605c] dark:text-[#8a8f98]">Personal (Separate)</p>
                  <p className="font-mono-tabular mt-1 text-2xl font-semibold text-[#0e0f0c] dark:text-[#f7f8f8]">
                    {formatBdt(approvedPersonal, state.lang)}
                  </p>
                  <p className="mt-1 text-xs text-[#5d605c] dark:text-[#8a8f98]">
                    Isolated from ISP P&amp;L
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-medium text-[#5d605c] dark:text-[#8a8f98]">
                  Approved Entries ({state.ledger.length})
                </h3>
                <div className="divide-y divide-[#ecefe9] border-t border-[#ecefe9] dark:divide-[#23252a] dark:border-[#23252a]">
                  {state.ledger.map((e) => (
                    <div key={e.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-[#0e0f0c] dark:text-[#f7f8f8]">
                          {e.note}
                        </p>
                        <p className="text-xs text-[#5d605c] dark:text-[#8a8f98]">
                          {e.bucket} · {e.actorName}
                        </p>
                      </div>
                      <span className="font-mono-tabular shrink-0 text-xs font-semibold text-[#0e0f0c] dark:text-[#d0d6e0]">
                        {e.type === 'income' ? '+' : '−'}
                        {formatBdt(e.amountBdt, state.lang)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {moduleId === 'billing' && (
            <>
              <div className="grid grid-cols-2 gap-4 border-b border-[#ecefe9] pb-6 dark:border-[#23252a]">
                <div>
                  <p className="text-xs text-[#5d605c] dark:text-[#8a8f98]">Upstream-A</p>
                  <p className="font-mono-tabular mt-1 text-xl font-semibold text-[#0e0f0c] dark:text-[#f7f8f8]">
                    {upstreamACount} users
                  </p>
                  <p className="font-mono-tabular mt-1 text-xs text-[#054d28] dark:text-[#4ade80]">
                    Balance OK (+৳4,200)
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5d605c] dark:text-[#8a8f98]">Upstream-B</p>
                  <p className="font-mono-tabular mt-1 text-xl font-semibold text-[#0e0f0c] dark:text-[#f7f8f8]">
                    {upstreamBCount} users
                  </p>
                  <p className="font-mono-tabular mt-1 text-xs text-[#b86700] dark:text-[#f59e0b]">
                    Shortfall −৳1,500
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-medium text-[#5d605c] dark:text-[#8a8f98]">
                  Supervised Portal Recharge
                </h3>
                <p className="text-xs leading-relaxed text-[#454745] dark:text-[#8a8f98]">
                  Upstream-B needs ৳1,500 top-up to clear today’s renewal batch. Confirm below to log
                  supervised portal dispatch (no autonomous credential write).
                </p>
                <button
                  type="button"
                  onClick={() => setPortalConfirmed(true)}
                  disabled={portalConfirmed}
                  className="flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#163300] px-4 text-sm font-medium text-[#9fe870] transition-colors duration-150 hover:opacity-90 disabled:opacity-60 dark:bg-[#5e6ad2] dark:text-white dark:hover:bg-[#828fff]"
                >
                  {portalConfirmed ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Supervised Portal Action Confirmed</span>
                    </>
                  ) : (
                    <span>Confirm Supervised Portal Top-Up</span>
                  )}
                </button>
              </div>
            </>
          )}

          {moduleId === 'olt' && (
            <>
              <div className="flex items-start gap-2.5 rounded-lg border border-[#d5d9d2] bg-[#f4f6f2] p-3.5 text-xs dark:border-[#23252a] dark:bg-[#141516]">
                <ShieldAlert
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#b86700] dark:text-[#f59e0b]"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="font-semibold text-[#0e0f0c] dark:text-[#f7f8f8]">
                    Main OLT Warranty Wall (<span translate="no">FD1304E-B1</span>)
                  </p>
                  <p className="text-[#454745] dark:text-[#8a8f98]">
                    Automated OLT writes are blocked. Telemetry and optical triage are strictly
                    read-only/supervised.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#5d605c] dark:text-[#8a8f98]">
                  <span>Optical Triage ({state.onus.length} ONUs)</span>
                  <span className="inline-flex items-center gap-1">
                    <Lock className="h-3 w-3" aria-hidden="true" /> Read-Only
                  </span>
                </div>
                <div className="divide-y divide-[#ecefe9] border-t border-[#ecefe9] dark:divide-[#23252a] dark:border-[#23252a]">
                  {state.onus.map((o) => (
                    <div key={o.id} className="flex items-center justify-between gap-2 py-2 text-xs">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="font-mono-tabular font-semibold text-[#0e0f0c] dark:text-[#d0d6e0]">
                          {formatPonOnu(o.ponPort, o.onuId)}
                        </span>
                        <span className="truncate text-[#454745] dark:text-[#8a8f98]">
                          {o.customerName} · {o.village}
                        </span>
                      </div>
                      <span
                        className={`font-mono-tabular shrink-0 font-semibold ${
                          o.status === 'offline'
                            ? 'text-[#a72027] dark:text-[#f87171]'
                            : o.status === 'laser_high'
                            ? 'text-[#b86700] dark:text-[#f59e0b]'
                            : 'text-[#054d28] dark:text-[#4ade80]'
                        }`}
                      >
                        {o.status === 'offline' ? 'LOS' : `${o.opticalRxDbm.toFixed(1)} dBm`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {moduleId === 'hotspot' && (
            <>
              <div className="border-b border-[#ecefe9] pb-4 text-xs text-[#454745] dark:border-[#23252a] dark:text-[#8a8f98]">
                Isolated on <span className="font-mono-tabular font-semibold text-[#0e0f0c] dark:text-[#f7f8f8]">VLAN-20</span> · Flat{' '}
                <span className="font-mono-tabular font-semibold text-[#0e0f0c] dark:text-[#f7f8f8]">300 BDT</span> monthly zone passes across 3 synthetic bazaar zones.
              </div>

              <div className="divide-y divide-[#ecefe9] dark:divide-[#23252a]">
                {state.hotspotPackages.map((pkg) => (
                  <div key={pkg.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                    <div className="min-w-0">
                      <p className="font-medium text-[#0e0f0c] dark:text-[#f7f8f8]">{pkg.zone}</p>
                      <p className="text-xs text-[#5d605c] dark:text-[#8a8f98]">
                        {pkg.label} · {pkg.validityDays}d
                      </p>
                    </div>
                    <div className="font-mono-tabular text-right text-xs">
                      <p className="font-semibold text-[#0e0f0c] dark:text-[#f7f8f8]">
                        {pkg.activeVouchers} active
                      </p>
                      <p className="text-[#5d605c] dark:text-[#8a8f98]">
                        {pkg.soldThisMonth} sold
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {moduleId === 'dish' && (
            <>
              <div className="grid grid-cols-2 gap-4 border-b border-[#ecefe9] pb-6 dark:border-[#23252a]">
                <div>
                  <p className="text-xs text-[#5d605c] dark:text-[#8a8f98]">Collected</p>
                  <p className="font-mono-tabular mt-1 text-2xl font-semibold text-[#0e0f0c] dark:text-[#f7f8f8]">
                    {formatBdt(state.dishSummary.collectedBdt, state.lang)}
                  </p>
                  <p className="font-mono-tabular mt-1 text-xs text-[#5d605c] dark:text-[#8a8f98]">
                    {state.dishSummary.collectedCount}/{state.dishSummary.totalHouseholds} homes
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5d605c] dark:text-[#8a8f98]">Pending</p>
                  <p className="font-mono-tabular mt-1 text-2xl font-semibold text-[#b86700] dark:text-[#f59e0b]">
                    {formatBdt(state.dishSummary.pendingBdt, state.lang)}
                  </p>
                  <p className="font-mono-tabular mt-1 text-xs text-[#5d605c] dark:text-[#8a8f98]">
                    {state.dishSummary.pendingCount} remaining
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#5d605c] dark:text-[#8a8f98]">
                  <span>3-Page Printable Excel Preview</span>
                  <span className="font-mono-tabular">{state.dishSummary.billingMonth}</span>
                </div>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#ecefe9] text-[#5d605c] dark:border-[#23252a] dark:text-[#8a8f98]">
                      <th className="py-2 font-medium">Village</th>
                      <th className="py-2 text-right font-medium">Homes</th>
                      <th className="py-2 text-right font-medium">Paid</th>
                      <th className="py-2 text-right font-medium">BDT</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono-tabular divide-y divide-[#ecefe9] dark:divide-[#23252a]">
                    {state.dishSummary.villages.map((v) => (
                      <tr key={v.village}>
                        <td className="py-2 font-sans text-[#0e0f0c] dark:text-[#f7f8f8]">
                          {v.village}
                        </td>
                        <td className="py-2 text-right text-[#454745] dark:text-[#8a8f98]">
                          {v.households}
                        </td>
                        <td className="py-2 text-right text-[#054d28] dark:text-[#4ade80]">
                          {v.collected}
                        </td>
                        <td className="py-2 text-right text-[#0e0f0c] dark:text-[#d0d6e0]">
                          {formatBdt(v.collected * state.dishSummary.rateBdt, state.lang)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
