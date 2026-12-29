import React, { createContext, useContext, useEffect, useReducer } from 'react';
import { createInitialState, ROLE_PERSONAS } from '../data/syntheticSeed';
import { t } from '../i18n/translations';
import type {
  AgentActivityItem,
  AiMode,
  AppState,
  ApprovalItem,
  ChatMessage,
  ChatTarget,
  IspModuleId,
  Lang,
  LedgerBucket,
  LedgerEntry,
  Role,
  ThemeMode,
} from '../types/mondolnet';

const STORAGE_KEY = 'mondolnet_demo_state_v2';

export interface OwnerEntryPayload {
  bucket: LedgerBucket;
  entryType: 'income' | 'expense';
  amountBdt: number;
  category: string;
  note: string;
  noteBn?: string;
}

type Action =
  | { type: 'SET_ROLE'; role: Role }
  | { type: 'SET_LANG'; lang: Lang }
  | { type: 'SET_THEME'; theme: ThemeMode }
  | { type: 'TOGGLE_AI_MODE'; mode?: AiMode }
  | { type: 'SET_MODULE'; module: IspModuleId }
  | { type: 'SUBMIT_OWNER_ENTRY'; payload: OwnerEntryPayload }
  | { type: 'REQUEST_FIELD_RENEWAL'; customerId: string }
  | { type: 'RESOLVE_APPROVAL'; approvalId: string; decision: 'approved' | 'rejected' }
  | { type: 'SEND_CHAT'; target: ChatTarget; text: string }
  | { type: 'RESET_DEMO' };

function nowStamp(): string {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function nowFullStamp(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')} ${nowStamp()}`;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}`;
}

function buildDeterministicReply(state: AppState, query: string): { en: string; bn: string } {
  const pendingCount = state.approvals.filter((a) => a.status === 'pending').length;
  const dueToday = state.customers.filter((c) => c.expiryBucket === 'today').length;
  const highLaser = state.onus.filter((o) => o.status === 'laser_high').length;
  const offlineOnus = state.onus.filter((o) => o.status === 'offline').length;

  if (state.aiMode === 'zero_token') {
    return {
      en: `${t('chat.zeroTokenFallback', 'en')} Live counts: ${pendingCount} pending approvals, ${dueToday} due today, ${highLaser} high-laser & ${offlineOnus} offline ONUs.`,
      bn: `${t('chat.zeroTokenFallback', 'bn')} বর্তমান অবস্থা: ${pendingCount}টি অপেক্ষমাণ, আজ মেয়াদ শেষ ${dueToday} জন, ${highLaser}টি হাই-লেজার ও ${offlineOnus}টি বন্ধ।`,
    };
  }

  const lower = query.toLowerCase();
  if (lower.includes('olt') || lower.includes('laser') || lower.includes('onu') || lower.includes('লেজার')) {
    return {
      en: `OLT Watcher (Read-Only, FD1304E-B1 Warranty Wall active): ${highLaser} ONUs have high laser loss and ${offlineOnus} are offline. Dispatch Rafiq for physical splice check.`,
      bn: `ওএলটি অবস্থা (শুধু দেখা যাবে): ${highLaser}টি লাইনে লেজার হাই এবং ${offlineOnus}টি বন্ধ। রফিককে তার পরীক্ষা করতে পাঠান।`,
    };
  }

  return {
    en: `Head Agent Summary: ${pendingCount} items awaiting Admin approval, ${dueToday} subscribers expiring today, and ${highLaser + offlineOnus} optical alerts active.`,
    bn: `সারাংশ: ${pendingCount}টি হিসাব নাবিলের দেখার অপেক্ষায়, আজ ${dueToday} জন গ্রাহকের মেয়াদ শেষ এবং ${highLaser + offlineOnus}টি লাইনে সমস্যা আছে।`,
  };
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_ROLE': {
      // Smart Role Auto-Defaults: Owner & Field -> Bengali (+ Light when theme === 'auto'); Admin -> English (+ Dark when theme === 'auto')
      const nextLang: Lang = action.role === 'admin' ? 'en' : 'bn';
      return { ...state, role: action.role, lang: nextLang };
    }

    case 'SET_LANG':
      return { ...state, lang: action.lang };

    case 'SET_THEME':
      return { ...state, theme: action.theme };

    case 'TOGGLE_AI_MODE': {
      const nextMode: AiMode =
        action.mode ?? (state.aiMode === 'online' ? 'zero_token' : 'online');
      return { ...state, aiMode: nextMode };
    }

    case 'SET_MODULE':
      return { ...state, activeModule: action.module };

    case 'SUBMIT_OWNER_ENTRY': {
      const { bucket, entryType, amountBdt, category, note, noteBn } = action.payload;
      if (amountBdt <= 0 || !note.trim()) return state;

      // Admin Approval Gate: Owner entry creates a pending ApprovalItem and does NOT mutate approved totals until Admin approves.
      const approvalId = makeId('APR');
      const cleanNote = note.trim();
      const cleanNoteBn = noteBn?.trim() || cleanNote;
      const newApproval: ApprovalItem = {
        id: approvalId,
        createdAt: nowFullStamp(),
        kind: 'owner_voice_log',
        title: `${cleanNote}`,
        titleBn: `${cleanNoteBn}`,
        summary: `${ROLE_PERSONAS.owner.name} logged ${amountBdt.toLocaleString('en-US')} BDT (${bucket} ${entryType}) — ${cleanNote}`,
        summaryBn: `${ROLE_PERSONAS.owner.nameBn} ${amountBdt.toLocaleString('en-US')} টাকা (${bucket === 'business' ? 'ব্যবসা' : 'বাসা'}) — ${cleanNoteBn}`,
        submittedByRole: 'owner',
        submittedByName: ROLE_PERSONAS.owner.name,
        module: 'ledger',
        status: 'pending',
        amountBdt,
        bucket,
        entryType,
      };

      const activity: AgentActivityItem = {
        id: makeId('ACT'),
        timestamp: nowFullStamp(),
        skill: 'Ledger Auditor',
        module: 'ledger',
        summary: `Queued Owner ${bucket} ${entryType} (${amountBdt.toLocaleString('en-US')} BDT — ${category}) for Admin approval.`,
        summaryBn: `করিমের ${bucket === 'business' ? 'ব্যবসা' : 'বাসা'} হিসাব (${amountBdt} টাকা) নাবিলের কাছে পাঠানো হয়েছে।`,
        mode: state.aiMode,
        status: 'pending_approval',
      };

      return {
        ...state,
        approvals: [newApproval, ...state.approvals],
        agentActivity: [activity, ...state.agentActivity],
      };
    }

    case 'REQUEST_FIELD_RENEWAL': {
      const customer = state.customers.find((c) => c.id === action.customerId);
      if (!customer) return state;

      const alreadyPending = state.approvals.some(
        (a) => a.kind === 'field_renewal' && a.customerId === customer.id && a.status === 'pending'
      );
      if (alreadyPending) return state;

      const approvalId = makeId('APR');
      const amount = customer.balanceBdt > 0 ? customer.balanceBdt : customer.monthlyRateBdt;
      const newApproval: ApprovalItem = {
        id: approvalId,
        createdAt: nowFullStamp(),
        kind: 'field_renewal',
        title: `Renewal — ${customer.name}`,
        titleBn: `বিল আদায় — ${customer.name}`,
        summary: `${ROLE_PERSONAS.field.name} collected ${amount} BDT in ${customer.village} for ${customer.pppoeId} (${customer.plan}).`,
        summaryBn: `${ROLE_PERSONAS.field.nameBn} ${customer.village} থেকে ${amount} টাকা আদায় করেছেন।`,
        submittedByRole: 'field',
        submittedByName: ROLE_PERSONAS.field.name,
        module: 'billing',
        status: 'pending',
        amountBdt: amount,
        bucket: 'business',
        entryType: 'income',
        customerId: customer.id,
        customerName: customer.name,
      };

      const activity: AgentActivityItem = {
        id: makeId('ACT'),
        timestamp: nowFullStamp(),
        skill: 'Billing Clerk',
        module: 'billing',
        summary: `Queued field renewal for ${customer.name} (${amount} BDT) for Admin approval.`,
        summaryBn: `${customer.name}-এর বিল আদায় (${amount} টাকা) নাবিলের অনুমোদনের জন্য পাঠানো হয়েছে।`,
        mode: state.aiMode,
        status: 'pending_approval',
      };

      return {
        ...state,
        customers: state.customers.map((c) =>
          c.id === customer.id ? { ...c, status: 'pending_renewal' } : c
        ),
        approvals: [newApproval, ...state.approvals],
        agentActivity: [activity, ...state.agentActivity],
      };
    }

    case 'RESOLVE_APPROVAL': {
      const item = state.approvals.find((a) => a.id === action.approvalId);
      if (!item || item.status !== 'pending') return state;

      const resolvedAt = nowFullStamp();
      const updatedApprovals = state.approvals.map((a) =>
        a.id === item.id
          ? {
              ...a,
              status: action.decision,
              resolvedAt,
              resolvedBy: ROLE_PERSONAS.admin.name,
            }
          : a
      );

      let updatedLedger = state.ledger;
      let updatedCustomers = state.customers;

      if (action.decision === 'approved') {
        if (item.amountBdt && item.amountBdt > 0) {
          const newEntry: LedgerEntry = {
            id: makeId('LED'),
            timestamp: resolvedAt,
            actorRole: item.submittedByRole,
            actorName: item.submittedByName,
            bucket: item.bucket ?? 'business',
            type: item.entryType ?? 'income',
            category: item.kind === 'field_renewal' ? 'Broadband Renewal' : 'Owner Entry',
            amountBdt: item.amountBdt,
            note: item.title,
            noteBn: item.titleBn,
            status: 'approved',
            source: item.kind === 'field_renewal' ? 'field_collection' : 'voice_log',
            approvalId: item.id,
          };
          updatedLedger = [newEntry, ...state.ledger];
        }

        if (item.customerId && item.kind === 'field_renewal') {
          updatedCustomers = state.customers.map((c) =>
            c.id === item.customerId
              ? {
                  ...c,
                  status: 'active',
                  balanceBdt: 0,
                  expiryBucket: 'day4plus',
                  expiryDate: '2027-01-30',
                }
              : c
          );
        }
      } else if (action.decision === 'rejected' && item.customerId && item.kind === 'field_renewal') {
        updatedCustomers = state.customers.map((c) =>
          c.id === item.customerId ? { ...c, status: 'expiring' } : c
        );
      }

      const skillByModule: Record<IspModuleId, AgentActivityItem['skill']> = {
        ledger: 'Ledger Auditor',
        billing: 'Billing Clerk',
        olt: 'OLT Watcher',
        hotspot: 'Hotspot Manager',
        dish: 'Dish Scribe',
      };

      const activity: AgentActivityItem = {
        id: makeId('ACT'),
        timestamp: resolvedAt,
        skill: skillByModule[item.module],
        module: item.module,
        summary: `Admin ${ROLE_PERSONAS.admin.name} ${action.decision} "${item.title}".`,
        summaryBn: `${ROLE_PERSONAS.admin.nameBn} "${item.titleBn}" ${
          action.decision === 'approved' ? 'অনুমোদন' : 'বাতিল'
        } করেছেন।`,
        mode: state.aiMode,
        status: state.aiMode === 'zero_token' ? 'zero_token_rule' : 'ok',
      };

      return {
        ...state,
        approvals: updatedApprovals,
        ledger: updatedLedger,
        customers: updatedCustomers,
        agentActivity: [activity, ...state.agentActivity],
      };
    }

    case 'SEND_CHAT': {
      const trimmed = action.text.trim();
      if (!trimmed) return state;

      const sender = ROLE_PERSONAS[state.role];
      const userMsg: ChatMessage = {
        id: makeId('MSG'),
        timestamp: nowStamp(),
        from: state.role,
        fromName: state.lang === 'bn' ? sender.nameBn : sender.name,
        target: action.target,
        text: trimmed,
        mode: state.aiMode,
      };

      const nextMessages: ChatMessage[] = [...state.chatMessages, userMsg];

      if (action.target === 'ai') {
        const reply = buildDeterministicReply(state, trimmed);
        nextMessages.push({
          id: makeId('MSG'),
          timestamp: nowStamp(),
          from: 'ai',
          fromName:
            state.aiMode === 'zero_token'
              ? 'Offline Core (0-Token)'
              : 'MondolNet Assistant',
          target: 'ai',
          text: reply.en,
          textBn: reply.bn,
          mode: state.aiMode,
          isFallback: state.aiMode === 'zero_token',
        });
      }

      return {
        ...state,
        chatMessages: nextMessages,
      };
    }

    case 'RESET_DEMO':
      return createInitialState();

    default:
      return state;
  }
}

function loadInitialState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || !Array.isArray(parsed.customers) || !Array.isArray(parsed.approvals)) {
      return createInitialState();
    }
    return { ...createInitialState(), ...parsed };
  } catch {
    return createInitialState();
  }
}

export interface AppStoreValue {
  state: AppState;
  resolvedTheme: 'light' | 'dark';
  setRole: (role: Role) => void;
  setLang: (lang: Lang) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleAiMode: (mode?: AiMode) => void;
  setModule: (module: IspModuleId) => void;
  submitOwnerEntry: (payload: OwnerEntryPayload) => void;
  requestFieldRenewal: (customerId: string) => void;
  resolveApproval: (approvalId: string, decision: 'approved' | 'rejected') => void;
  sendChat: (target: ChatTarget, text: string) => void;
  resetDemo: () => void;
}

const AppStoreContext = createContext<AppStoreValue | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitialState);

  // Auto theme maps Admin NOC -> Linear dark, Owner & Field Tech -> Wise daylight light
  const resolvedTheme: 'light' | 'dark' =
    state.theme === 'auto' ? (state.role === 'admin' ? 'dark' : 'light') : state.theme;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', resolvedTheme === 'dark');
    root.style.colorScheme = resolvedTheme;
    root.lang = state.lang;

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', resolvedTheme === 'dark' ? '#010102' : '#e8ebe6');
    }
  }, [resolvedTheme, state.lang]);

  const value: AppStoreValue = {
    state,
    resolvedTheme,
    setRole: (role) => dispatch({ type: 'SET_ROLE', role }),
    setLang: (lang) => dispatch({ type: 'SET_LANG', lang }),
    setTheme: (theme) => dispatch({ type: 'SET_THEME', theme }),
    toggleAiMode: (mode) => dispatch({ type: 'TOGGLE_AI_MODE', mode }),
    setModule: (module) => dispatch({ type: 'SET_MODULE', module }),
    submitOwnerEntry: (payload) => dispatch({ type: 'SUBMIT_OWNER_ENTRY', payload }),
    requestFieldRenewal: (customerId) => dispatch({ type: 'REQUEST_FIELD_RENEWAL', customerId }),
    resolveApproval: (approvalId, decision) =>
      dispatch({ type: 'RESOLVE_APPROVAL', approvalId, decision }),
    sendChat: (target, text) => dispatch({ type: 'SEND_CHAT', target, text }),
    resetDemo: () => {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
      dispatch({ type: 'RESET_DEMO' });
    },
  };

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore(): AppStoreValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error('useAppStore must be used inside AppStoreProvider');
  }
  return ctx;
}
