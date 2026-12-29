import { useState } from 'react';
import { useAppStore } from '../../store/AppStore';
import type { IspModuleId } from '../../types/mondolnet';
import { ApprovalInbox } from './ApprovalInbox';
import { HeadAgentTrail } from './HeadAgentTrail';
import { ModuleCommandMap } from './ModuleCommandMap';
import { ModuleInspector } from './ModuleInspector';

export function AdminConsoleView() {
  const { state, setModule } = useAppStore();
  const [drawerOpen, setDrawerOpen] = useState(false);

  function handleSelectModule(mod: IspModuleId) {
    setModule(mod);
    setDrawerOpen(true);
  }

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-6">
      <ModuleCommandMap
        activeModule={drawerOpen ? state.activeModule : null}
        onSelectModule={handleSelectModule}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)]">
        <ApprovalInbox />
        <HeadAgentTrail />
      </div>

      {drawerOpen && (
        <ModuleInspector
          moduleId={state.activeModule}
          onClose={() => setDrawerOpen(false)}
        />
      )}
    </div>
  );
}
