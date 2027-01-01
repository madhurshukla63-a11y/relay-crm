export interface CompanySummary {
  id: string;
  name: string;
  domain: string | null;
  industry: string | null;
  size: string | null;
  website: string | null;
  phone: string | null;
  address: string | null;
  annualRevenue: number | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: {
    contacts: number;
    deals: number;
    tasks: number;
    activities: number;
  };
  pipelineValue?: number;
  wonValue?: number;
}

export interface ContactSummary {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  jobTitle: string | null;
  location: string | null;
  linkedinUrl: string | null;
  tags: string | null;
  status: string;
  source: string;
  notes: string | null;
  companyId: string | null;
  company?: { id: string; name: string; domain?: string | null } | null;
  createdAt: string;
  updatedAt: string;
  _count?: {
    deals: number;
    tasks: number;
    activities: number;
  };
}

export interface DealSummary {
  id: string;
  title: string;
  value: number;
  currency: string;
  stage: string;
  probability: number;
  expectedCloseDate: string | null;
  closedAt: string | null;
  priority: string;
  owner: string;
  position: number;
  nextStep: string | null;
  lostReason: string | null;
  tags: string | null;
  description: string | null;
  companyId: string | null;
  company?: { id: string; name: string; industry?: string | null } | null;
  contactId: string | null;
  contact?: {
    id: string;
    firstName: string;
    lastName: string;
    email?: string | null;
    jobTitle?: string | null;
  } | null;
  createdAt: string;
  updatedAt: string;
  lastActivityAt?: string;
  daysSinceActivity?: number;
  openTaskCount?: number;
  _count?: {
    tasks: number;
    activities: number;
  };
}

export interface TaskSummary {
  id: string;
  title: string;
  description: string | null;
  type: string;
  priority: string;
  status: string;
  dueDate: string | null;
  completedAt: string | null;
  owner: string;
  companyId: string | null;
  company?: { id: string; name: string } | null;
  contactId: string | null;
  contact?: { id: string; firstName: string; lastName: string } | null;
  dealId: string | null;
  deal?: { id: string; title: string; stage?: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface ActivitySummary {
  id: string;
  type: string;
  title: string;
  body: string | null;
  author: string;
  companyId: string | null;
  company?: { id: string; name: string } | null;
  contactId: string | null;
  contact?: { id: string; firstName: string; lastName: string } | null;
  dealId: string | null;
  deal?: { id: string; title: string } | null;
  createdAt: string;
}

export interface EmailTemplateItem {
  id: string;
  name: string;
  subject: string;
  body: string;
  category: string;
  usageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceSettingsData {
  id: string;
  workspaceName: string;
  companyName: string;
  monthlyQuota: number;
  quarterlyQuota: number;
  defaultOwner: string;
}

export interface DashboardData {
  kpis: {
    openPipelineValue: number;
    weightedForecast: number;
    wonRevenue: number;
    wonCount: number;
    lostCount: number;
    openDealsCount: number;
    winRate: number;
    avgDealSize: number;
    openTasksCount: number;
    overdueTasksCount: number;
    needsFollowUpCount?: number;
    contactsCount: number;
    companiesCount: number;
    quarterlyQuota: number;
    quotaAttainment: number;
  };
  stageBreakdown: Array<{
    stage: string;
    label: string;
    color: string;
    count: number;
    value: number;
    weightedValue: number;
  }>;
  monthlyTrend: Array<{
    month: string;
    won: number;
    forecast: number;
    count: number;
  }>;
  leaderboard: Array<{
    owner: string;
    wonRevenue: number;
    openPipeline: number;
    wonCount: number;
    openCount: number;
    quota: number;
    attainment: number;
  }>;
  closingSoonDeals: DealSummary[];
  needsFollowUpDeals?: DealSummary[];
  upcomingTasks: TaskSummary[];
  recentActivities: ActivitySummary[];
  topDeals: DealSummary[];
}

export interface AnalyticsData {
  summary: {
    totalRevenue: number;
    openPipeline: number;
    weightedForecast: number;
    winRate: number;
    avgDealSize: number;
    avgWonSize: number;
    dealsCount: number;
    wonCount: number;
    lostCount: number;
    activitiesCount: number;
    quarterlyQuota: number;
    monthlyQuota: number;
  };
  monthlyTrend: Array<{
    month: string;
    won: number;
    forecast: number;
    quota: number;
    count: number;
  }>;
  stageFunnel: Array<{
    stage: string;
    label: string;
    color: string;
    count: number;
    value: number;
    avgValue: number;
    share: number;
  }>;
  sourcePerformance: Array<{
    source: string;
    label: string;
    contacts: number;
    customers: number;
    conversionRate: number;
  }>;
  industryBreakdown: Array<{
    industry: string;
    companies: number;
    openPipeline: number;
    wonRevenue: number;
  }>;
  lostReasons: Array<{
    reason: string;
    count: number;
    value: number;
  }>;
  leaderboard: Array<{
    owner: string;
    wonRevenue: number;
    openPipeline: number;
    weightedPipeline: number;
    wonCount: number;
    openCount: number;
    lostCount: number;
    winRate: number;
    quota: number;
    attainment: number;
  }>;
}

export interface StaleDealReminder {
  id: string;
  title: string;
  value: number;
  stage: string;
  owner: string;
  priority: string;
  nextStep: string | null;
  company: { id: string; name: string } | null;
  contact: {
    id: string;
    firstName: string;
    lastName: string;
    email: string | null;
  } | null;
  lastActivityAt: string;
  daysSinceActivity: number;
  hasOpenTask: boolean;
  reason: string;
}

export interface RemindersData {
  counts: {
    overdue: number;
    dueToday: number;
    staleDeals: number;
    total: number;
  };
  overdueTasks: TaskSummary[];
  dueTodayTasks: TaskSummary[];
  staleDeals: StaleDealReminder[];
}
