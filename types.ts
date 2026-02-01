export interface FixedBills {
  maid: number | string;
  electric: number | string;
  wifi: number | string;
  gas: number | string;
  other: number | string;
}

export interface PaymentStatus {
  rent: boolean;
  maid: boolean;
  electric: boolean;
  wifi: boolean;
  gas: boolean;
  other: boolean;
}

export interface Member {
  id: string;
  name: string;
  meals: number | string;
  deposit: number | string;
  assignedRent: number | string;
  paymentStatus: PaymentStatus;
}

export interface BazaarEntry {
  id: string;
  amount: number;
  date: string;
  description: string;
}

export interface CalculationResult {
  totalMeals: number;
  totalBazaar: number;
  totalFixedBills: number; // Shared bills only
  totalRent: number; // Sum of all individual rents
  totalMembers: number;
  mealRate: number;
  fixedCostPerMember: number; // Shared bills / members
  totalDeposit: number;
  currentBalance: number; // Total Deposit - Total Expense
}

export interface MemberSummary {
  id: string;
  name: string;
  meals: number;
  deposit: number;
  mealCost: number;
  fixedCost: number;
  rentCost: number;
  totalCost: number;
  balance: number; // Deposit - Total Cost
  status: 'Due' | 'Surplus' | 'Settled';
}

export interface MonthlyReport {
  id: string;
  reportName: string;
  createdAt: number;
  summary: MemberSummary[];
  stats: CalculationResult;
}

export interface MessState {
  messName: string;
  fixedBills: FixedBills;
  extraDeposit: number | string; // New field for remaining/carry-over money
  members: Member[];
  bazaarEntries: BazaarEntry[];
  lastUpdated: number;
  history: MonthlyReport[];
}