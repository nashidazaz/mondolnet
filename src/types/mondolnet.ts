export type Role = 'owner' | 'field' | 'admin';
export type Lang = 'bn' | 'en';
export type ThemeMode = 'auto' | 'light' | 'dark';
export type AiMode = 'online' | 'zero_token';
export type LedgerBucket = 'business' | 'personal';

export type ExpiryBucket = 'today' | 'tomorrow' | 'day2' | 'day3' | 'day4plus';
export type UpstreamProvider = 'Upstream-A' | 'Upstream-B';

export type IspModuleId = 'ledger' | 'billing' | 'olt' | 'hotspot' | 'dish';

export type AgentSkill =
  | 'Ledger Auditor'
  | 'Billing Clerk'
  | 'OLT Watcher'
  | 'Hotspot Manager'
  | 'Dish Scribe';

export type ChatTarget = 'ai' | 'admin' | 'owner' | 'field';

export interface RolePersona {
  role: Role;
  name: string;
  nameBn: string;
  title: string;
  titleBn: string;
  phone: string;
}

export interface LedgerEntry {
  id: string;
  timestamp: string;
  actorRole: Role;
  actorName: string;
  bucket: LedgerBucket;
  type: 'income' | 'expense';
  category: string;
  amountBdt: number;
  note: string;
  noteBn: string;
  status: 'approved' | 'pending' | 'rejected';
  source: 'voice_log' | 'manual' | 'field_collection' | 'hotspot' | 'dish' | 'system';
  approvalId?: string;
}

export type ApprovalKind =
  | 'owner_voice_log'
  | 'field_renewal'
  | 'crosscheck_diff'
  | 'master_sheet_sync'
  | 'supervised_portal';

export interface ApprovalItem {
  id: string;
  createdAt: string;
  kind: ApprovalKind;
  title: string;
  titleBn: string;
  summary: string;
  summaryBn: string;
  submittedByRole: Role;
  submittedByName: string;
  module: IspModuleId;
  status: 'pending' | 'approved' | 'rejected';
  amountBdt?: number;
  bucket?: LedgerBucket;
  entryType?: 'income' | 'expense';
  customerId?: string;
  customerName?: string;
  diffDetail?: {
    before: string;
    after: string;
  };
  warrantyGuard?: boolean;
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface Customer {
  id: string;
  pppoeId: string;
  name: string;
  phone: string;
  village: string;
  plan: string;
  monthlyRateBdt: number;
  balanceBdt: number;
  expiryBucket: ExpiryBucket;
  expiryDate: string;
  upstream: UpstreamProvider;
  status: 'active' | 'expiring' | 'pending_renewal' | 'suspended';
  onuId?: string;
}

export type OnuStatus = 'online' | 'laser_high' | 'offline';

export interface OltOnu {
  id: string;
  ponPort: string;
  onuId: string;
  serial: string;
  customerId?: string;
  customerName: string;
  opticalRxDbm: number;
  status: OnuStatus;
  village: string;
  mgmtIp: string;
  oltClass: 'FD1304E-B1';
  /** Main OLT warranty wall & field read-only boundary enforced at type level */
  readOnly: true;
  lastSeen: string;
}

export interface HotspotPackage {
  id: string;
  label: string;
  labelBn: string;
  priceBdt: number;
  validityDays: number;
  activeVouchers: number;
  soldThisMonth: number;
  zone: string;
}

export interface DishSummary {
  billingMonth: string;
  billingMonthBn: string;
  totalHouseholds: number;
  collectedCount: number;
  pendingCount: number;
  rateBdt: number;
  collectedBdt: number;
  pendingBdt: number;
  villages: Array<{
    village: string;
    households: number;
    collected: number;
  }>;
}

export interface AgentActivityItem {
  id: string;
  timestamp: string;
  skill: AgentSkill;
  module: IspModuleId;
  summary: string;
  summaryBn: string;
  mode: AiMode;
  status: 'ok' | 'pending_approval' | 'blocked_warranty' | 'zero_token_rule';
}

export interface ChatMessage {
  id: string;
  timestamp: string;
  from: Role | 'ai';
  fromName: string;
  target: ChatTarget;
  text: string;
  textBn?: string;
  mode: AiMode;
  isFallback?: boolean;
}

export interface AppState {
  role: Role;
  lang: Lang;
  theme: ThemeMode;
  aiMode: AiMode;
  activeModule: IspModuleId;
  customers: Customer[];
  onus: OltOnu[];
  ledger: LedgerEntry[];
  approvals: ApprovalItem[];
  hotspotPackages: HotspotPackage[];
  dishSummary: DishSummary;
  agentActivity: AgentActivityItem[];
  chatMessages: ChatMessage[];
}
