import { AppShell } from './components/shell/AppShell';
import { useAppStore } from './store/AppStore';
import { AdminConsoleView } from './views/admin/AdminConsoleView';
import { FieldTechView } from './views/field/FieldTechView';
import { OwnerView } from './views/owner/OwnerView';

export default function App() {
  const { state } = useAppStore();

  return (
    <AppShell>
      {state.role === 'admin' && <AdminConsoleView />}
      {state.role === 'owner' && <OwnerView />}
      {state.role === 'field' && <FieldTechView />}
    </AppShell>
  );
}
