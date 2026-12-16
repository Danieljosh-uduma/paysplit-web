export class ApiError extends Error {
  status: number;
  data: unknown;
  constructor(message: string, status: number, data: unknown = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export function messageFromError(
  error: unknown,
  fallback = "Something went wrong. Try again.",
): string {
  return error instanceof ApiError ? error.message : fallback;
}

export type Me = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  email_verified: boolean;
  kyc_status: string;
  profile_complete: boolean;
  is_admin: boolean;
  country: string | null;
  phone: string | null;
  expected_salary_day: number | null;
  salary_account_status: string | null;
};

export type DashboardData = {
  currency: "NGN";
  user: { id: number; first_name: string; last_name: string; email_verified: boolean; kyc_status: string };
  salary_balance: number;
  salary_account: { status: string; account_number: string | null; account_number_last4: string | null; bank_name: string | null };
  current_month_income: number;
  current_month_allocated: number;
  current_month_wallet_allocated: number;
  current_month_beneficiary_allocated: number;
  allocated_total: number;
  wallet_total: number;
  wallet_count: number;
  recipient_count: number;
  next_payday: string | null;
  chart: { month: string; received: number; wallet_allocated: number; beneficiary_paid: number }[];
  wallets: { id: number; name: string; category: string; balance: number; target_amount: number | null }[];
  runs: { id: number; run_ref: string; status: string; total_amount: number; allocated_amount: number; remaining_amount: number; created_at: string }[];
  transactions: { id: number; type: string; status: string; amount: number; destination: string; narration: string | null; created_at: string }[];
  notification: { title: string; body: string; created_at: string; read: boolean } | null;
};

export type SalaryAccount = {
  status: string;
  account_name: string | null;
  account_number: string | null;
  bank_name: string | null;
  bank_code: string | null;
  failure_reason: string | null;
  next_step: string | null;
};

export type KycCheck = {
  id_type: string;
  id_last4: string;
  identity_name: string | null;
  status: string;
  liveness_status?: string;
  reason: string | null;
  created_at: string;
};

export type KycStatus = {
  kyc_status: string;
  identity_checked: boolean;
  liveness_verified?: boolean;
  check: KycCheck | null;
  salary_account: SalaryAccount | null;
};

export type KycLivenessResult = {
  ok: boolean;
  liveness_status: string;
  probability: number | null;
  face_detected: boolean;
  reason: string | null;
  status: KycStatus;
};

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
};

function errorMessageFromData(data: unknown): string {
  if (!data || typeof data !== "object") {
    return "Something went wrong. Try again.";
  }
  const obj = data as Record<string, unknown>;
  const detail = obj.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail[0] && typeof detail[0] === "object") {
    const msg = (detail[0] as Record<string, unknown>).msg;
    if (typeof msg === "string") return msg;
  }
  const error = obj.error;
  if (error && typeof error === "object") {
    const message = (error as Record<string, unknown>).message;
    if (typeof message === "string") return message;
  }
  return "Something went wrong. Try again.";
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method: options.method ?? (options.body === undefined ? "GET" : "POST"),
    headers: options.body === undefined ? undefined : { "Content-Type": "application/json" },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    credentials: "same-origin",
    cache: "no-store",
  });

  if (!response.ok) {
    let data: unknown = null;
    try {
      data = await response.json();
    } catch {
      // fall through to the generic message
    }
    throw new ApiError(errorMessageFromData(data), response.status, data);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export function getMe(): Promise<Me> {
  return apiFetch<Me>("/auth/me");
}

export function getDashboard(): Promise<DashboardData> {
  return apiFetch<DashboardData>("/dashboard");
}

export function registerAccount(input: {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  confirm_password: string;
}): Promise<{ message: string }> {
  return apiFetch<{ message: string }>("/auth/register", { body: input });
}

export function login(input: {
  email: string;
  password: string;
  remember_me?: boolean;
}): Promise<Me> {
  return apiFetch<Me>("/auth/login", { body: input });
}

export function logout(): Promise<{ message: string }> {
  return apiFetch<{ message: string }>("/auth/logout", { method: "POST" });
}

export function verifyEmail(input: {
  token?: string;
  email?: string;
  code?: string;
}): Promise<{ message: string; email_verified: boolean }> {
  return apiFetch<{ message: string; email_verified: boolean }>("/auth/verify-email", {
    body: input,
  });
}

export function resendVerification(email: string): Promise<{ message: string }> {
  return apiFetch<{ message: string }>("/auth/resend-verification", { body: { email } });
}

export function forgotPassword(email: string): Promise<{ message: string }> {
  return apiFetch<{ message: string }>("/auth/forgot-password", { body: { email } });
}

export function updateProfile(input: {
  country: string;
  phone: string;
  expected_salary_day: number | null;
}): Promise<Me> {
  return apiFetch<Me>("/profile", { method: "PATCH", body: input });
}

export function getKycStatus(): Promise<KycStatus> {
  return apiFetch<KycStatus>("/kyc/status");
}

export function getKycBanks(): Promise<Bank[]> {
  return apiFetch<Bank[]>("/kyc/banks");
}

export function startKyc(input: {
  id_type: string;
  id_number: string;
  first_name: string;
  last_name: string;
  dob: string | null;
  bank_code?: string | null;
  account_number?: string | null;
}): Promise<KycStatus> {
  return apiFetch<KycStatus>("/kyc/start", { body: input });
}

export function submitLiveness(image: string): Promise<KycLivenessResult> {
  return apiFetch<KycLivenessResult>("/kyc/liveness", { body: { image } });
}

export function getSalaryAccount(): Promise<SalaryAccount> {
  return apiFetch<SalaryAccount>("/salary/account");
}

export function retrySalaryAccount(): Promise<SalaryAccount> {
  return apiFetch<SalaryAccount>("/salary/account/retry", { method: "POST" });
}

export type RuleSummary = {
  id: number;
  name: string;
  method: string;
  value: number;
  priority: number;
  status: string;
};

export type Wallet = {
  id: number;
  name: string;
  category: string;
  target_amount: number | null;
  description: string | null;
  balance: number;
  created_at: string;
  rule: RuleSummary | null;
};

export type WalletInput = {
  name: string;
  category: string;
  target_amount: number | null;
  description?: string | null;
};

export function getWallets(): Promise<Wallet[]> {
  return apiFetch<Wallet[]>("/wallets");
}

export function getWallet(id: number): Promise<Wallet> {
  return apiFetch<Wallet>(`/wallets/${id}`);
}

export function createWallet(input: WalletInput): Promise<Wallet> {
  return apiFetch<Wallet>("/wallets", { body: input });
}

export function updateWallet(id: number, input: WalletInput): Promise<Wallet> {
  return apiFetch<Wallet>(`/wallets/${id}`, { method: "PATCH", body: input });
}

export function archiveWallet(id: number): Promise<void> {
  return apiFetch<void>(`/wallets/${id}`, { method: "DELETE" });
}

export type Bank = { code: string; name: string };

export function getBanks(): Promise<Bank[]> {
  return apiFetch<Bank[]>("/beneficiaries/banks");
}

export function resolveAccount(input: {
  bank_code: string;
  account_number: string;
}): Promise<ResolveResult> {
  return apiFetch<ResolveResult>("/beneficiaries/resolve", { body: input });
}

export type ResolveResult = {
  account_name: string;
  account_number: string;
  bank_code: string;
};

export type Beneficiary = {
  id: number;
  name: string;
  category: string;
  bank_code: string;
  bank_name: string;
  account_number: string;
  account_name: string;
  narration: string | null;
  created_at: string;
  rule: RuleSummary | null;
};

export type BeneficiaryInput = {
  name: string;
  category: string;
  bank_code: string;
  bank_name: string;
  account_number: string;
  account_name: string;
  narration: string | null;
};

export function getBeneficiaries(): Promise<Beneficiary[]> {
  return apiFetch<Beneficiary[]>("/beneficiaries");
}

export function getBeneficiary(id: number): Promise<Beneficiary> {
  return apiFetch<Beneficiary>(`/beneficiaries/${id}`);
}

export function createBeneficiary(input: BeneficiaryInput): Promise<Beneficiary> {
  return apiFetch<Beneficiary>("/beneficiaries", { body: input });
}

export function updateBeneficiary(
  id: number,
  input: { name: string; category: string; narration: string | null },
): Promise<Beneficiary> {
  return apiFetch<Beneficiary>(`/beneficiaries/${id}`, { method: "PATCH", body: input });
}

export function archiveBeneficiary(id: number): Promise<void> {
  return apiFetch<void>(`/beneficiaries/${id}`, { method: "DELETE" });
}

export type Rule = {
  id: number;
  name: string;
  destination_type: string;
  destination_id: number;
  destination_name: string;
  method: string;
  value: number;
  priority: number;
  status: string;
  created_at: string;
};

export type RuleInput = {
  name: string;
  destination_type: "wallet" | "beneficiary";
  wallet_id: number | null;
  beneficiary_id: number | null;
  method: "fixed" | "percentage";
  value: number;
  priority: number;
};

export type RuleCheck = {
  valid: boolean;
  warnings: string[];
  total_fixed: number;
  total_percent_bps: number;
  sample_salary: number;
  allocated: number;
  remaining: number;
};

export function getRules(status?: string): Promise<Rule[]> {
  return apiFetch<Rule[]>(status ? `/rules?status_filter=${status}` : "/rules");
}

export type SplitAllocation = {
  rule_id: number | null;
  rule_name: string;
  destination_type: string;
  destination_id: number;
  destination_name: string;
  method: string;
  requested_amount: number;
  allocated_amount: number;
  status: string;
  reason: string | null;
};

export type SplitRun = {
  id: number;
  run_ref: string;
  trigger: string;
  status: string;
  total_amount: number;
  allocated_amount: number;
  remaining_amount: number;
  currency: string;
  failure_reason: string | null;
  created_at: string;
};

export type SplitPreview = {
  salary_credit_id: number;
  base_amount: number;
  available_amount: number;
  allocations: SplitAllocation[];
  allocated_amount: number;
  remaining_amount: number;
  currency: string;
};

export type SplitDetail = SplitRun & {
  allocations: SplitAllocation[];
  transactions: Transaction[];
};

export function getSplits(): Promise<SplitRun[]> {
  return apiFetch<SplitRun[]>("/splits");
}

export function getSplit(id: number): Promise<SplitDetail> {
  return apiFetch<SplitDetail>(`/splits/${id}`);
}

export function previewSplit(): Promise<SplitPreview> {
  return apiFetch<SplitPreview>("/splits/preview", { method: "POST" });
}

export function runSplit(): Promise<SplitRun> {
  return apiFetch<SplitRun>("/splits/run", { body: { confirm: true } });
}

export type Transaction = {
  id: number;
  type: string;
  status: string;
  amount: number;
  fee: number;
  currency: string;
  ref: string;
  provider_ref: string | null;
  source: string;
  destination: string;
  narration: string | null;
  split_run_id: number | null;
  created_at: string;
  updated_at: string;
};

export type TransactionDetail = Transaction & {
  ledger_entries: { account_code: string; direction: string; amount: number; currency: string }[];
};

export type TransactionFilters = { from?: string; to?: string; type?: string; status?: string; search?: string };

function queryString(filters: TransactionFilters): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value);
  return params.size ? `?${params.toString()}` : "";
}

export function getTransactions(filters: TransactionFilters = {}): Promise<Transaction[]> {
  return apiFetch<Transaction[]>(`/transactions${queryString(filters)}`);
}

export function getTransaction(id: number): Promise<TransactionDetail> {
  return apiFetch<TransactionDetail>(`/transactions/${id}`);
}

export async function downloadFile(path: string, filename: string): Promise<void> {
  const response = await fetch(`/api${path}`, { credentials: "same-origin", cache: "no-store" });
  if (!response.ok) {
    let data: unknown = null;
    try {
      data = await response.json();
    } catch {
      // fall through to the generic message
    }
    throw new ApiError(errorMessageFromData(data), response.status, data);
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export type NotificationItem = { id: number; title: string; body: string; read: boolean; created_at: string };

export function getNotifications(): Promise<NotificationItem[]> {
  return apiFetch<NotificationItem[]>("/notifications");
}

export function markNotificationRead(id: number): Promise<{ read: boolean }> {
  return apiFetch<{ read: boolean }>(`/notifications/${id}/read`, { method: "POST" });
}

export function markAllNotificationsRead(): Promise<{ updated: number }> {
  return apiFetch<{ updated: number }>("/notifications/read-all", { method: "POST" });
}

export function changePassword(input: { current_password: string; password: string; confirm_password: string }): Promise<{ message: string }> {
  return apiFetch<{ message: string }>("/auth/change-password", { body: input });
}

export type AdminStats = { users: number; verified: number; unverified: number; total_confirmed_salary: number; salary_credits: number; runs: number };
export type AdminUser = Me & { salary_account_status: string | null };
export type AdminRun = SplitRun & { user_id: number };
export type AdminUserDetail = {
  user: AdminUser;
  kyc: KycCheck | null;
  salary_account: SalaryAccount;
  wallets: Wallet[];
  beneficiaries: Beneficiary[];
  rules: Rule[];
  runs: SplitRun[];
};

export function getAdminStats(): Promise<AdminStats> { return apiFetch<AdminStats>("/admin/stats"); }
export function getAdminUsers(search = ""): Promise<AdminUser[]> { return apiFetch<AdminUser[]>(`/admin/users${search ? `?q=${encodeURIComponent(search)}` : ""}`); }
export function getAdminUser(id: number): Promise<AdminUserDetail> { return apiFetch<AdminUserDetail>(`/admin/users/${id}`); }
export function getAdminRuns(): Promise<AdminRun[]> { return apiFetch<AdminRun[]>("/admin/runs"); }
export function getAdminRun(id: number): Promise<SplitDetail> { return apiFetch<SplitDetail>(`/admin/runs/${id}`); }
export function adminPayIn(user_id: number, amount: number): Promise<{ status: string; credit_id: number; run_id: number | null }> { return apiFetch("/admin/pay-in", { body: { user_id, amount } }); }

export function createRule(input: RuleInput): Promise<Rule> {
  return apiFetch<Rule>("/rules", { body: input });
}

export function validateRule(input: RuleInput): Promise<RuleCheck> {
  return apiFetch<RuleCheck>("/rules/validate", { body: input });
}

export function updateRule(
  id: number,
  input: { name?: string; method?: string; value?: number; priority?: number },
): Promise<Rule> {
  return apiFetch<Rule>(`/rules/${id}`, { method: "PATCH", body: input });
}

export function pauseRule(id: number): Promise<Rule> {
  return apiFetch<Rule>(`/rules/${id}/pause`, { method: "POST" });
}

export function resumeRule(id: number): Promise<Rule> {
  return apiFetch<Rule>(`/rules/${id}/resume`, { method: "POST" });
}

export function deleteRule(id: number): Promise<void> {
  return apiFetch<void>(`/rules/${id}`, { method: "DELETE" });
}
