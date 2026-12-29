import { useState } from 'react';
import { OwnerFinanceDashboard, type Timeframe } from './OwnerFinanceDashboard';
import { OwnerPendingQueue } from './OwnerPendingQueue';
import { OwnerVoiceLogCard } from './OwnerVoiceLogCard';

export function OwnerView() {
  const [timeframe, setTimeframe] = useState<Timeframe>('today');

  return (
    <div className="mx-auto w-full max-w-[430px] space-y-6">
      <OwnerFinanceDashboard timeframe={timeframe} onTimeframeChange={setTimeframe} />
      <OwnerVoiceLogCard />
      <OwnerPendingQueue />
    </div>
  );
}
