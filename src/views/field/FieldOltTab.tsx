import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Lock,
  Radio,
  WifiOff,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import { t } from '../../i18n/translations';
import type { Lang, OltOnu, OnuStatus } from '../../types/mondolnet';

type StatusFilter = 'all' | OnuStatus;

interface FieldOltTabProps {
  lang: Lang;
  onus: OltOnu[];
}

function getSignalIndicator(status: OnuStatus, dbm: number): {
  barWidth: string;
  barColor: string;
  textColor: string;
  badgeStyle: string;
} {
  if (status === 'offline' || dbm <= -35) {
    return {
      barWidth: 'w-2',
      barColor: 'bg-[var(--mn-danger)]',
      textColor: 'text-red-700 dark:text-red-300',
      badgeStyle:
        'border-red-300 bg-red-50 text-red-800 dark:border-red-800/70 dark:bg-red-950/60 dark:text-red-200',
    };
  }
  if (status === 'laser_high' || dbm <= -27) {
    return {
      barWidth: 'w-8',
      barColor: 'bg-[var(--mn-warning)]',
      textColor: 'text-orange-700 dark:text-orange-300',
      badgeStyle:
        'border-orange-300 bg-orange-50 text-orange-800 dark:border-orange-800/70 dark:bg-orange-950/60 dark:text-orange-200',
    };
  }
  return {
    barWidth: 'w-14',
    barColor: 'bg-[var(--mn-accent)]',
    textColor: 'text-emerald-700 dark:text-emerald-300',
    badgeStyle:
      'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-200',
  };
}

export function FieldOltTab({ lang, onus }: FieldOltTabProps) {
  const isBn = lang === 'bn';
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [villageFilter, setVillageFilter] = useState<string>('all');

  const villages = useMemo(() => {
    const set = new Set<string>();
    for (const o of onus) set.add(o.village);
    return Array.from(set);
  }, [onus]);

  const stats = useMemo(() => {
    let online = 0;
    let laserHigh = 0;
    let offline = 0;
    for (const o of onus) {
      if (o.status === 'online') online += 1;
      else if (o.status === 'laser_high') laserHigh += 1;
      else offline += 1;
    }
    return { total: onus.length, online, laserHigh, offline };
  }, [onus]);

  const filteredOnus = useMemo(() => {
    return onus.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (villageFilter !== 'all' && o.village !== villageFilter) return false;
      return true;
    });
  }, [onus, statusFilter, villageFilter]);

  const statusLabel = (status: OnuStatus): string => {
    if (status === 'online') return isBn ? 'অনলাইন' : 'Online';
    if (status === 'laser_high') return isBn ? 'লেজার হাই' : 'Laser High';
    return isBn ? 'অফলাইন' : 'Offline';
  };

  return (
    <div className="space-y-4">
      {/* Strictly Read-Only Hardware Boundary Banner */}
      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50/90 p-4 text-sm text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-100"
      >
        <Lock className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300" />
        <div className="min-w-0">
          <p className="font-bold">
            {isBn
              ? 'রিড-অনলি টেলিমেট্রি · হার্ডওয়্যার রাইট লক করা'
              : 'Read-Only Telemetry · Hardware Write Locked'}
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-amber-900/90 dark:text-amber-200/90">
            {t('field.readOnlyBanner', lang)}
          </p>
        </div>
      </div>

      {/* Optical Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-[var(--mn-border)] bg-[var(--mn-surface)] p-3.5">
          <p className="text-xs font-medium text-[var(--mn-fg-muted)]">
            {isBn ? 'মোট ONU' : 'Total ONUs'}
          </p>
          <p className="font-mono-tabular mt-1 text-2xl font-bold text-[var(--mn-fg)]">
            {stats.total}
          </p>
          <p className="font-mono-tabular text-xs text-[var(--mn-fg-muted)]">FD1304E-B1</p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-[var(--mn-surface)] p-3.5 dark:border-emerald-800/60">
          <div className="flex items-center justify-between text-xs font-medium text-emerald-800 dark:text-emerald-300">
            <span>{isBn ? 'অনলাইন' : 'Online'}</span>
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <p className="font-mono-tabular mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-300">
            {stats.online}
          </p>
          <p className="text-xs text-[var(--mn-fg-muted)]">
            {isBn ? 'স্বাভাবিক সিগন্যাল' : 'Healthy Rx'}
          </p>
        </div>

        <div className="rounded-xl border border-orange-300 bg-[var(--mn-surface)] p-3.5 dark:border-orange-700/60">
          <div className="flex items-center justify-between text-xs font-medium text-orange-800 dark:text-orange-300">
            <span>{isBn ? 'লেজার হাই' : 'Laser High'}</span>
            <AlertTriangle className="h-4 w-4" />
          </div>
          <p className="font-mono-tabular mt-1 text-2xl font-bold text-[var(--mn-warning)]">
            {stats.laserHigh}
          </p>
          <p className="text-xs text-[var(--mn-fg-muted)]">
            {isBn ? 'স্প্লাইস চেক করুন' : 'Check fiber splice'}
          </p>
        </div>

        <div className="rounded-xl border border-red-200 bg-[var(--mn-surface)] p-3.5 dark:border-red-800/60">
          <div className="flex items-center justify-between text-xs font-medium text-red-800 dark:text-red-300">
            <span>{isBn ? 'অফলাইন' : 'Offline'}</span>
            <WifiOff className="h-4 w-4" />
          </div>
          <p className="font-mono-tabular mt-1 text-2xl font-bold text-[var(--mn-danger)]">
            {stats.offline}
          </p>
          <p className="text-xs text-[var(--mn-fg-muted)]">
            {isBn ? 'সিগন্যাল বিচ্ছিন্ন (LOS)' : 'Loss of signal'}
          </p>
        </div>
      </div>

      {/* Status & Village Filter Chips */}
      <div className="space-y-2.5">
        <div
          role="group"
          aria-label={isBn ? 'স্ট্যাটাস ফিল্টার' : 'Filter by optical status'}
          className="flex flex-wrap gap-2"
        >
          {(
            [
              { id: 'all', labelEn: 'All Status', labelBn: 'সব স্ট্যাটাস', count: stats.total },
              { id: 'laser_high', labelEn: 'Laser High', labelBn: 'লেজার হাই', count: stats.laserHigh },
              { id: 'offline', labelEn: 'Offline', labelBn: 'অফলাইন', count: stats.offline },
              { id: 'online', labelEn: 'Online', labelBn: 'অনলাইন', count: stats.online },
            ] as const
          ).map((chip) => {
            const active = statusFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(chip.id)}
                className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mn-primary)] ${
                  active
                    ? 'border-[var(--mn-primary)] bg-[var(--mn-primary)] text-white'
                    : 'border-[var(--mn-border)] bg-[var(--mn-surface)] text-[var(--mn-fg)] hover:bg-[var(--mn-muted)]'
                }`}
              >
                <span>{isBn ? chip.labelBn : chip.labelEn}</span>
                <span
                  className={`font-mono-tabular rounded-full px-2 py-0.5 text-xs font-bold ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-[var(--mn-muted)] text-[var(--mn-fg-muted)]'
                  }`}
                >
                  {chip.count}
                </span>
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label={isBn ? 'গ্রাম অনুযায়ী ফিল্টার' : 'Filter by village'}
          className="flex gap-2 overflow-x-auto pb-1"
        >
          <button
            type="button"
            aria-pressed={villageFilter === 'all'}
            onClick={() => setVillageFilter('all')}
            className={`min-h-10 shrink-0 cursor-pointer whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              villageFilter === 'all'
                ? 'border-[var(--mn-secondary)] bg-[var(--mn-secondary)] text-white'
                : 'border-[var(--mn-border)] bg-[var(--mn-surface)] text-[var(--mn-fg)] hover:bg-[var(--mn-muted)]'
            }`}
          >
            {isBn ? 'সব এলাকা' : 'All Villages'}
          </button>
          {villages.map((village) => {
            const active = villageFilter === village;
            return (
              <button
                key={village}
                type="button"
                aria-pressed={active}
                onClick={() => setVillageFilter(village)}
                className={`min-h-10 shrink-0 cursor-pointer whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[var(--mn-secondary)] bg-[var(--mn-secondary)] text-white'
                    : 'border-[var(--mn-border)] bg-[var(--mn-surface)] text-[var(--mn-fg)] hover:bg-[var(--mn-muted)]'
                }`}
              >
                {village}
              </button>
            );
          })}
        </div>
      </div>

      {/* C-Data CMS-Inspired Read-Only ONU List (Strictly Zero Write Controls) */}
      <section
        aria-label={isBn ? 'ওএলটি অপটিক্যাল তালিকা' : 'OLT Optical Telemetry List'}
        className="overflow-hidden rounded-2xl border border-[var(--mn-border)] bg-[var(--mn-surface)] shadow-sm"
      >
        {/* Desktop Column Header */}
        <div className="hidden grid-cols-12 gap-3 border-b border-[var(--mn-border)] bg-[var(--mn-bg)] px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--mn-fg-muted)] md:grid">
          <div className="col-span-2">{isBn ? 'পোর্ট / ONU' : 'PON / ONU'}</div>
          <div className="col-span-4">{isBn ? 'গ্রাহক ও এলাকা' : 'Subscriber & Village'}</div>
          <div className="col-span-3">{isBn ? 'অপটিক্যাল Rx (dBm)' : 'Optical Rx (dBm)'}</div>
          <div className="col-span-3 text-right">{isBn ? 'অবস্থা (রিড-অনলি)' : 'Status (Read-Only)'}</div>
        </div>

        {filteredOnus.length === 0 ? (
          <div className="p-6 text-center text-sm text-[var(--mn-fg-muted)]">
            {isBn
              ? 'এই ফিল্টারে কোনো ONU পাওয়া যায়নি।'
              : 'No ONUs match the selected optical or village filter.'}
          </div>
        ) : (
          <ul className="divide-y divide-[var(--mn-border)]">
            {filteredOnus.map((onu) => {
              const signal = getSignalIndicator(onu.status, onu.opticalRxDbm);
              return (
                <li
                  key={onu.id}
                  className="grid grid-cols-1 gap-2.5 px-4 py-3.5 md:grid-cols-12 md:items-center md:gap-3 md:px-5"
                >
                  {/* PON Port & ONU ID */}
                  <div className="flex items-center justify-between md:col-span-2 md:block">
                    <div className="flex items-center gap-2 md:block">
                      <span className="font-mono-tabular inline-flex items-center gap-1 text-sm font-bold text-[var(--mn-fg)]">
                        <Radio className="h-3.5 w-3.5 text-[var(--mn-primary)] md:hidden" />
                        {onu.ponPort}
                      </span>
                      <span className="font-mono-tabular text-xs text-[var(--mn-fg-muted)] md:block">
                        {onu.onuId}
                      </span>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold md:hidden ${signal.badgeStyle}`}
                    >
                      {statusLabel(onu.status)}
                    </span>
                  </div>

                  {/* Customer & Village */}
                  <div className="min-w-0 md:col-span-4">
                    <p className="truncate text-sm font-semibold text-[var(--mn-fg)]">
                      {onu.customerName}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[var(--mn-fg-muted)]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {onu.village}
                      </span>
                      <span className="font-mono-tabular">· {onu.serial}</span>
                    </p>
                  </div>

                  {/* Optical Rx Power + Signal Indicator */}
                  <div className="flex items-center justify-between gap-3 md:col-span-3 md:justify-start">
                    <div className="flex items-center gap-2.5">
                      <span className={`font-mono-tabular text-base font-bold ${signal.textColor}`}>
                        {onu.opticalRxDbm.toFixed(1)} dBm
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-2 w-16 overflow-hidden rounded-full bg-[var(--mn-muted)]"
                      >
                        <span className={`block h-full rounded-full ${signal.barWidth} ${signal.barColor}`} />
                      </span>
                    </div>
                    <span className="font-mono-tabular text-xs text-[var(--mn-fg-muted)] md:hidden">
                      {onu.lastSeen.slice(11)}
                    </span>
                  </div>

                  {/* Status Pill & Last Seen (Desktop) */}
                  <div className="hidden text-right md:col-span-3 md:block">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${signal.badgeStyle}`}
                    >
                      {statusLabel(onu.status)}
                    </span>
                    <p className="font-mono-tabular mt-1 text-xs text-[var(--mn-fg-muted)]">
                      {onu.lastSeen}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
