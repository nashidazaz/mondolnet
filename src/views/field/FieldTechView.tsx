import { useState } from 'react';
import { Radio, Users } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { FieldCustomersTab } from './FieldCustomersTab';
import { FieldOltTab } from './FieldOltTab';

type FieldTab = 'customers' | 'olt';

export function FieldTechView() {
  const { state } = useAppStore();
  const [tab, setTab] = useState<FieldTab>('customers');
  const isBn = state.lang === 'bn';

  return (
    <div className="mx-auto w-full max-w-[430px] space-y-4">
      {/* Clean 2-tab segmented switch */}
      <div
        role="tablist"
        aria-label={isBn ? 'ফিল্ড মেনু' : 'Field workspace tabs'}
        className="grid grid-cols-2 gap-1 rounded-full bg-[#dce1d9] p-1 dark:bg-[#141516] dark:ring-1 dark:ring-[#23252a]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'customers'}
          onClick={() => setTab('customers')}
          className={`flex min-h-11 items-center justify-center gap-2 rounded-full text-sm font-semibold transition-colors duration-150 ${
            tab === 'customers'
              ? 'bg-[#ffffff] text-[#0e0f0c] shadow-xs dark:bg-[#23252a] dark:text-[#f7f8f8]'
              : 'text-[#454745] hover:text-[#0e0f0c] dark:text-[#8a8f98] dark:hover:text-[#f7f8f8]'
          }`}
        >
          <Users className="h-4 w-4" aria-hidden="true" />
          <span>{isBn ? 'গ্রাহক' : 'Customers'}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'olt'}
          onClick={() => setTab('olt')}
          className={`flex min-h-11 items-center justify-center gap-2 rounded-full text-sm font-semibold transition-colors duration-150 ${
            tab === 'olt'
              ? 'bg-[#ffffff] text-[#0e0f0c] shadow-xs dark:bg-[#23252a] dark:text-[#f7f8f8]'
              : 'text-[#454745] hover:text-[#0e0f0c] dark:text-[#8a8f98] dark:hover:text-[#f7f8f8]'
          }`}
        >
          <Radio className="h-4 w-4" aria-hidden="true" />
          <span>{isBn ? 'OLT লেজার' : 'OLT Laser'}</span>
        </button>
      </div>

      {tab === 'customers' ? <FieldCustomersTab /> : <FieldOltTab />}
    </div>
  );
}
