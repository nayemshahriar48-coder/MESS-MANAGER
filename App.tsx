import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  ShoppingBag, 
  Zap, 
  TrendingUp, 
  Plus, 
  Minus,
  Trash2, 
  RotateCcw, 
  Edit2, 
  Save, 
  DollarSign, 
  Home, 
  UserPlus,
  X,
  Wallet,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Archive,
  ChevronDown,
  ChevronUp,
  Calendar,
  PiggyBank,
  CheckSquare,
  Square,
  Moon,
  Sun
} from 'lucide-react';
import { 
  FixedBills, 
  Member, 
  BazaarEntry, 
  MessState, 
  MemberSummary,
  MonthlyReport,
  PaymentStatus
} from './types';
import { CalculationService } from './services/calculationService';
import { Card } from './components/Card';
import { SummaryChart } from './components/SummaryChart';
import { MemberCostChart } from './components/MemberCostChart';
import { ConfirmModal } from './components/ConfirmModal';
import { DepositModal } from './components/DepositModal';

// Initial State Constants
const INITIAL_FIXED_BILLS: FixedBills = {
  maid: 0,
  electric: 0,
  wifi: 0,
  gas: 0,
  other: 0,
};

const DEFAULT_PAYMENT_STATUS: PaymentStatus = {
  rent: false,
  maid: false,
  electric: false,
  wifi: false,
  gas: false,
  other: false,
};

const INITIAL_STATE: MessState = {
  messName: "MessMate BDT",
  fixedBills: INITIAL_FIXED_BILLS,
  extraDeposit: 0,
  members: [],
  bazaarEntries: [],
  lastUpdated: Date.now(),
  history: [],
};

export default function App() {
  // Theme Management
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('messmate_theme');
      return saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('messmate_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('messmate_theme', 'light');
    }
  }, [darkMode]);

  const toggleTheme = () => setDarkMode(!darkMode);

  // State Management
  const [state, setState] = useState<MessState>(() => {
    const saved = localStorage.getItem('messmate_state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        
        // Explicitly load arrays to prevent overwriting with defaults if key exists but merge fails
        const loadedMembers = Array.isArray(parsed.members) ? parsed.members : [];
        const loadedBazaar = Array.isArray(parsed.bazaarEntries) ? parsed.bazaarEntries : [];
        const loadedHistory = Array.isArray(parsed.history) ? parsed.history : [];
        const loadedFixedBills = parsed.fixedBills || INITIAL_FIXED_BILLS;
        const loadedExtraDeposit = parsed.extraDeposit !== undefined ? parsed.extraDeposit : 0;
        const loadedMessName = parsed.messName || "MessMate BDT";
        const loadedLastUpdated = parsed.lastUpdated || Date.now();
        
        // Migration: Ensure all members have paymentStatus
        const migratedMembers = loadedMembers.map((m: any) => ({
          ...m,
          paymentStatus: m.paymentStatus || { ...DEFAULT_PAYMENT_STATUS }
        }));

        return {
          messName: loadedMessName,
          fixedBills: loadedFixedBills,
          extraDeposit: loadedExtraDeposit,
          members: migratedMembers,
          bazaarEntries: loadedBazaar,
          lastUpdated: loadedLastUpdated,
          history: loadedHistory
        };
      } catch (e) {
        console.error("Failed to load state", e);
        return INITIAL_STATE;
      }
    }
    return INITIAL_STATE;
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'members' | 'bazaar' | 'bills' | 'reports'>('dashboard');
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(state.messName);

  // Add Member Form State
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [newMemberName, setNewMemberName] = useState("");

  // Bazaar Form State
  const [isBazaarFormOpen, setIsBazaarFormOpen] = useState(false);
  const [bazaarForm, setBazaarForm] = useState({
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  // Archive Form State
  const [isArchiving, setIsArchiving] = useState(false);
  const [archiveName, setArchiveName] = useState("");

  // Reports View State
  const [expandedReportId, setExpandedReportId] = useState<string | null>(null);

  // Modal State
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: React.ReactNode;
    onConfirm: () => void;
    isDangerous: boolean;
    confirmText?: string;
  }>({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
    isDangerous: false,
  });

  // Deposit Modal State
  const [depositModal, setDepositModal] = useState<{
    isOpen: boolean;
    memberId: string | null;
  }>({
    isOpen: false,
    memberId: null,
  });

  // Persistence
  useEffect(() => {
    localStorage.setItem('messmate_state', JSON.stringify(state));
  }, [state]);

  // Calculations
  const calculations = useMemo(() => 
    CalculationService.calculateTotals(
      state.fixedBills, 
      state.members, 
      state.bazaarEntries, 
      Number(state.extraDeposit || 0)
    ),
    [state.fixedBills, state.members, state.bazaarEntries, state.extraDeposit]
  );

  const memberSummaries = useMemo(() => 
    CalculationService.calculateMemberSummaries(state.members, calculations),
    [state.members, calculations]
  );

  // Modal Helper
  const openConfirm = (title: string, message: React.ReactNode, onConfirm: () => void, isDangerous = false, confirmText = "Confirm") => {
    setModalConfig({
      isOpen: true,
      title,
      message,
      onConfirm,
      isDangerous,
      confirmText
    });
  };

  // Handlers
  const handleArchiveReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!archiveName.trim()) return;

    const newReport: MonthlyReport = {
      id: Date.now().toString(),
      reportName: archiveName.trim(),
      createdAt: Date.now(),
      summary: memberSummaries,
      stats: calculations,
    };

    setState(prev => ({
      ...prev,
      history: [newReport, ...prev.history]
    }));

    setArchiveName("");
    setIsArchiving(false);
  };

  const deleteReport = (reportId: string) => {
    openConfirm(
      "Delete Report?",
      "Are you sure you want to permanently delete this archived report?",
      () => {
        setState(prev => ({
          ...prev,
          history: prev.history.filter(h => h.id !== reportId)
        }));
      },
      true,
      "Delete"
    );
  };

  const handleReset = () => {
    openConfirm(
      "Start New Month?",
      "This action will:\n• Clear all Meal counts\n• Clear all Deposits\n• Clear Bazaar History\n• Reset Shared Bills to 0\n• Reset Extra Deposit to 0\n• Reset Payment Ticks\n\nMembers, Rents, and SAVED REPORTS will be kept.",
      () => {
        setState(prev => ({
          ...prev,
          fixedBills: { ...INITIAL_FIXED_BILLS }, // Create copy
          extraDeposit: 0,
          bazaarEntries: [],
          members: prev.members.map(m => ({
            ...m,
            meals: 0,
            deposit: 0,
            paymentStatus: { ...DEFAULT_PAYMENT_STATUS }
            // Preserves assignedRent and name
          })),
          lastUpdated: Date.now()
        }));
      },
      false, // Not dangerous, just a monthly reset
      "Start New Month"
    );
  };

  const handleFullReset = () => {
    openConfirm(
      "Factory Reset App",
      "⚠️ WARNING: This will permanently delete ALL data, including members, bills, settings, AND ARCHIVED REPORTS.\n\nThe app will return to its initial state.",
      () => {
        // Deep clone initial state to avoid reference issues
        setState(JSON.parse(JSON.stringify(INITIAL_STATE)));
        setTempName(INITIAL_STATE.messName);
      },
      true,
      "Factory Reset"
    );
  };

  const updateMessName = () => {
    setState(prev => ({ ...prev, messName: tempName }));
    setIsEditingName(false);
  };

  const updateFixedBill = (key: keyof FixedBills, value: string) => {
    setState(prev => ({
      ...prev,
      fixedBills: { ...prev.fixedBills, [key]: value }
    }));
  };

  const togglePaymentStatus = (memberId: string, key: keyof PaymentStatus) => {
    setState(prev => {
      const member = prev.members.find(m => m.id === memberId);
      if (!member) return prev;

      const currentStatus = member.paymentStatus[key];
      const newStatus = !currentStatus;

      // Calculate amount to adjust
      let adjustmentAmount = 0;
      
      if (key === 'rent') {
        adjustmentAmount = Number(member.assignedRent || 0);
      } else {
        // Shared bill logic
        const totalMembers = prev.members.length;
        if (totalMembers > 0) {
          // We need to match key (paymentStatus) to fixedBills key
          // PaymentStatus keys: rent, maid, electric, wifi, gas, other
          // FixedBills keys: maid, electric, wifi, gas, other
          const billKey = key as keyof FixedBills;
          const totalBillAmount = Number(prev.fixedBills[billKey] || 0);
          adjustmentAmount = totalBillAmount / totalMembers;
        }
      }

      // If checking (false -> true), ADD to deposit
      // If unchecking (true -> false), SUBTRACT from deposit
      const finalDeposit = Math.max(0, Number(member.deposit || 0) + (newStatus ? adjustmentAmount : -adjustmentAmount));

      return {
        ...prev,
        members: prev.members.map(m => {
          if (m.id === memberId) {
            return {
              ...m,
              deposit: finalDeposit,
              paymentStatus: {
                ...m.paymentStatus,
                [key]: newStatus
              }
            };
          }
          return m;
        })
      };
    });
  };

  const saveNewMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMemberName.trim()) {
      const newMember: Member = {
        id: Date.now().toString(),
        name: newMemberName.trim(),
        meals: 0,
        deposit: 0,
        assignedRent: 0,
        paymentStatus: { ...DEFAULT_PAYMENT_STATUS }
      };
      setState(prev => ({
        ...prev,
        members: [...prev.members, newMember]
      }));
      setNewMemberName("");
      setIsAddingMember(false);
    }
  };

  const updateMember = (id: string, field: keyof Member, value: string) => {
    setState(prev => ({
      ...prev,
      members: prev.members.map(m => m.id === id ? { 
        ...m, 
        [field]: value 
      } : m)
    }));
  };

  const addMemberDeposit = (amount: number) => {
    if (!depositModal.memberId) return;
    const id = depositModal.memberId;
    
    setState(prev => ({
      ...prev,
      members: prev.members.map(m => {
        if (m.id === id) {
          const current = Number(m.deposit || 0);
          return { ...m, deposit: current + amount };
        }
        return m;
      })
    }));
  };

  const removeMember = (id: string) => {
    openConfirm(
      "Remove Member?",
      "Are you sure you want to remove this member? This cannot be undone.",
      () => {
        setState(prev => ({
          ...prev,
          members: prev.members.filter(m => m.id !== id)
        }));
      },
      true,
      "Remove"
    );
  };

  const handleBazaarSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bazaarForm.amount) return;
    const amount = parseFloat(bazaarForm.amount);
    if (isNaN(amount) || amount <= 0) return;

    const newEntry: BazaarEntry = {
      id: Date.now().toString(),
      amount,
      date: bazaarForm.date,
      description: bazaarForm.description || "Daily Bazaar"
    };

    setState(prev => ({
      ...prev,
      bazaarEntries: [newEntry, ...prev.bazaarEntries]
    }));

    setBazaarForm({
      amount: '',
      description: '',
      date: new Date().toISOString().split('T')[0]
    });
    setIsBazaarFormOpen(false);
  };

  const removeBazaarEntry = (id: string) => {
    setState(prev => ({
      ...prev,
      bazaarEntries: prev.bazaarEntries.filter(b => b.id !== id)
    }));
  };

  // Render Helpers
  const formatMoney = (amount: number) => CalculationService.formatCurrency(amount);
  const formatDate = (timestamp: number) => new Date(timestamp).toLocaleDateString('en-US', { 
    year: 'numeric', month: 'short', day: 'numeric' 
  });

  const getMemberForDeposit = () => {
    return state.members.find(m => m.id === depositModal.memberId);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pb-20 md:pb-8 text-gray-800 dark:text-gray-100 font-sans transition-colors duration-500 ease-in-out">
      <ConfirmModal 
        isOpen={modalConfig.isOpen}
        onClose={() => setModalConfig(prev => ({ ...prev, isOpen: false }))}
        onConfirm={modalConfig.onConfirm}
        title={modalConfig.title}
        message={modalConfig.message}
        isDangerous={modalConfig.isDangerous}
        confirmText={modalConfig.confirmText}
      />

      <DepositModal 
        isOpen={depositModal.isOpen}
        onClose={() => setDepositModal({ isOpen: false, memberId: null })}
        onConfirm={addMemberDeposit}
        memberName={getMemberForDeposit()?.name || ''}
        currentDeposit={Number(getMemberForDeposit()?.deposit || 0)}
      />

      {/* Top Navigation Bar */}
      <header className="bg-white dark:bg-gray-900 shadow-sm border-b border-gray-100 dark:border-gray-800 sticky top-0 z-10 transition-colors duration-500 ease-in-out">
        <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            {isEditingName ? (
              <div className="flex items-center gap-2 animate-fade-in">
                <input
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  className="border border-primary rounded px-2 py-1 text-lg font-bold text-primary dark:bg-gray-800 outline-none focus:ring-2 focus:ring-primary/50"
                  autoFocus
                  onKeyDown={(e) => e.key === 'Enter' && updateMessName()}
                />
                <button onClick={updateMessName} className="text-green-600 hover:text-green-700">
                  <Save size={20} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 group cursor-pointer" onClick={() => setIsEditingName(true)}>
                <h1 className="text-2xl font-display font-bold text-primary tracking-tight">
                  {state.messName}
                </h1>
                <Edit2 size={16} className="text-gray-400 group-hover:text-primary transition-colors" />
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button 
              onClick={handleReset}
              className="flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 px-3 py-2 rounded-lg transition-colors font-medium text-sm border border-gray-200 dark:border-gray-700 hover:border-red-100 shadow-sm"
              title="Start New Month"
            >
              <RotateCcw size={16} />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        
        {/* Navigation Tabs (Mobile Bottom, Desktop Top) */}
        <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 p-2 md:relative md:bg-transparent md:border-none md:p-0 z-20 transition-colors duration-500 ease-in-out">
          <div className="flex justify-around md:justify-start md:gap-4 max-w-5xl mx-auto overflow-x-auto no-scrollbar">
            {[
              { id: 'dashboard', label: 'Overview', icon: TrendingUp },
              { id: 'members', label: 'Members', icon: Users },
              { id: 'bazaar', label: 'Bazaar', icon: ShoppingBag },
              { id: 'bills', label: 'Bills', icon: Zap },
              { id: 'reports', label: 'Reports', icon: FileText },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex flex-col md:flex-row items-center gap-1 md:gap-2 px-4 py-2 rounded-lg transition-all duration-200 whitespace-nowrap ${
                  activeTab === tab.id 
                    ? 'text-primary bg-primary/10 dark:bg-primary/20 font-semibold' 
                    : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                <tab.icon size={20} />
                <span className="text-xs md:text-sm">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* --- DASHBOARD VIEW --- */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-fade-in">
            {/* Key Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-primary to-secondary text-white p-5 rounded-2xl shadow-lg">
                <p className="text-teal-100 text-sm font-medium">Meal Rate</p>
                <p className="text-3xl font-bold mt-1">{formatMoney(calculations.mealRate)}</p>
                <div className="mt-2 text-xs text-teal-200 flex items-center gap-1">
                  <Users size={12} /> {state.members.length} Active Members
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm transition-colors duration-300">
                <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Shared Bills</p>
                <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">{formatMoney(calculations.totalFixedBills)}</p>
                <p className="text-xs text-gray-400 mt-1">Split equally</p>
              </div>

              <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm transition-colors duration-300">
                <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Total Rent</p>
                <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">{formatMoney(calculations.totalRent)}</p>
                <p className="text-xs text-gray-400 mt-1">Individual Rents</p>
              </div>

              <div className={`p-5 rounded-2xl border shadow-sm transition-colors duration-300 ${
                calculations.currentBalance >= 0 
                  ? 'bg-green-50 dark:bg-green-900/20 border-green-100 dark:border-green-800/30' 
                  : 'bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-800/30'
              }`}>
                <p className={`${calculations.currentBalance >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'} text-sm font-medium`}>Mess Balance</p>
                <p className={`text-2xl font-bold mt-1 ${calculations.currentBalance >= 0 ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
                  {formatMoney(Math.abs(calculations.currentBalance))}
                </p>
                <p className="text-xs opacity-70 mt-1 dark:text-gray-300">Total {formatMoney(calculations.totalDeposit)} collected</p>
              </div>
            </div>

            {/* Charts & Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-6">
                 {/* Member Cost Breakdown Chart (Stacked Bar) */}
                 <Card title="Individual Member Costs">
                   <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Breakdown of Rent, Fixed Bills, and Meal Costs per member.</p>
                   <MemberCostChart data={memberSummaries} />
                 </Card>

                 <Card title="Monthly Evaluation" className="h-full">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="text-xs text-gray-500 dark:text-gray-400 uppercase bg-gray-50 dark:bg-gray-700/50">
                          <tr>
                            <th className="px-4 py-3">Member</th>
                            <th className="px-4 py-3 text-center">Meals</th>
                            <th className="px-4 py-3 text-right">Total Cost</th>
                            <th className="px-4 py-3 text-right">Deposit</th>
                            <th className="px-4 py-3 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                          {memberSummaries.map((m) => (
                            <tr key={m.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30">
                              <td className="px-4 py-3">
                                <span className="font-medium text-gray-900 dark:text-gray-100 block">{m.name}</span>
                                <span className="text-xs text-gray-400">Rent: {formatMoney(m.rentCost)}</span>
                              </td>
                              <td className="px-4 py-3 text-center text-gray-600 dark:text-gray-300 font-medium">
                                {m.meals}
                              </td>
                              <td className="px-4 py-3 text-right text-gray-600 dark:text-gray-300">{formatMoney(m.totalCost)}</td>
                              <td className="px-4 py-3 text-right text-gray-600 dark:text-gray-300">
                                {formatMoney(Number(state.members.find(x => x.id === m.id)?.deposit || 0))}
                              </td>
                              <td className={`px-4 py-3 text-right font-bold ${
                                m.status === 'Due' ? 'text-red-600 dark:text-red-400' : 
                                m.status === 'Surplus' ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'
                              }`}>
                                {m.status === 'Settled' ? 'Settled' : `${m.status} ${formatMoney(Math.abs(m.balance))}`}
                              </td>
                            </tr>
                          ))}
                          {memberSummaries.length === 0 && (
                            <tr>
                              <td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                                No members added yet.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                 </Card>
              </div>
              
              <div className="md:col-span-1 space-y-6">
                <Card title="Total Expense Breakdown">
                  <SummaryChart data={calculations} />
                  <div className="mt-4 space-y-2 text-sm text-gray-600 dark:text-gray-300">
                    <div className="flex justify-between">
                      <span>Meal Rate</span>
                      <span className="font-semibold text-gray-800 dark:text-gray-100">{formatMoney(calculations.mealRate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Shared Bill/Member</span>
                      <span className="font-semibold text-gray-800 dark:text-gray-100">{formatMoney(calculations.fixedCostPerMember)}</span>
                    </div>
                    <div className="pt-2 border-t border-gray-100 dark:border-gray-700 flex justify-between font-bold text-gray-800 dark:text-white">
                      <span>Grand Total</span>
                      <span>{formatMoney(calculations.totalBazaar + calculations.totalFixedBills + calculations.totalRent)}</span>
                    </div>
                  </div>
                </Card>

                {/* Mess Fund / Extra Deposit */}
                <Card title="Mess Fund / Extra" className="border-blue-100 dark:border-blue-900/50">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="bg-blue-100 dark:bg-blue-900/50 p-2 rounded-full text-blue-600 dark:text-blue-400">
                       <PiggyBank size={20} />
                    </div>
                    <div className="flex-1">
                      <label className="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase block">Extra Deposit / Carryover</label>
                      <div className="relative mt-1">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">৳</span>
                        <input
                           type="number"
                           min="0"
                           step="any"
                           value={state.extraDeposit}
                           onChange={(e) => setState(prev => ({...prev, extraDeposit: e.target.value}))}
                           placeholder="0"
                           className="w-full pl-7 pr-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm font-semibold text-blue-800 dark:text-blue-300 bg-white dark:bg-gray-700"
                        />
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 leading-tight">
                    Add any extra money collected or previous month's balance here. This increases the Total Deposit.
                  </p>
                </Card>

                {/* Data Management Section */}
                <Card title="Data Management" className="border-red-100 dark:border-red-900/30">
                   <div className="space-y-3">
                      {/* Archive Report Button */}
                      {!isArchiving ? (
                        <button 
                          onClick={() => {
                            setIsArchiving(true);
                            // Default name suggestion
                            const date = new Date();
                            setArchiveName(`${date.toLocaleString('default', { month: 'long' })} ${date.getFullYear()}`);
                          }}
                          className="w-full flex items-center justify-center gap-2 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800/50 text-indigo-700 dark:text-indigo-300 px-4 py-3 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors font-medium shadow-sm"
                        >
                          <Archive size={18} />
                          <span className="flex-1 text-left">Archive Report</span>
                        </button>
                      ) : (
                        <form onSubmit={handleArchiveReport} className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800/50 rounded-lg p-3 animate-fade-in">
                          <label className="text-xs font-semibold text-indigo-700 dark:text-indigo-300 mb-1 block">Report Name</label>
                          <input 
                            type="text"
                            value={archiveName}
                            onChange={(e) => setArchiveName(e.target.value)}
                            placeholder="e.g. June 2024"
                            autoFocus
                            className="w-full px-3 py-2 rounded border border-indigo-200 dark:border-indigo-700 focus:ring-2 focus:ring-indigo-400 outline-none text-sm mb-2 bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                          />
                          <div className="flex gap-2">
                            <button type="submit" className="flex-1 bg-indigo-600 text-white py-1.5 rounded text-xs font-bold hover:bg-indigo-700">Save</button>
                            <button type="button" onClick={() => setIsArchiving(false)} className="flex-1 bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-300 py-1.5 rounded text-xs font-bold border border-indigo-200 dark:border-indigo-700 hover:bg-gray-50 dark:hover:bg-gray-600">Cancel</button>
                          </div>
                        </form>
                      )}

                      <button 
                        onClick={handleReset}
                        className="w-full flex items-center justify-center gap-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 px-4 py-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 hover:text-primary transition-colors font-medium shadow-sm"
                      >
                        <RotateCcw size={18} /> 
                        <span className="flex-1 text-left">Start New Month</span>
                      </button>
                      
                      <button 
                        onClick={handleFullReset}
                        className="w-full flex items-center justify-center gap-2 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800/30 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors font-medium shadow-sm"
                      >
                        <AlertTriangle size={18} />
                         <span className="flex-1 text-left">Factory Reset App</span>
                      </button>
                   </div>
                </Card>
              </div>
            </div>
          </div>
        )}

        {/* --- BILLS VIEW --- */}
        {activeTab === 'bills' && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-xl font-display font-semibold text-gray-800 dark:text-white">Fixed Shared Bills</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card title="Shared Utility Costs" className="h-full">
                <div className="space-y-4">
                  {[
                    { key: 'maid', label: 'Maid Bill', icon: Users },
                    { key: 'electric', label: 'Electricity', icon: Zap },
                    { key: 'wifi', label: 'Wifi/Internet', icon: Zap },
                    { key: 'gas', label: 'Gas Bill', icon: Zap },
                    { key: 'other', label: 'Other Shared Expenses', icon: DollarSign },
                  ].map((item) => {
                    const billAmount = Number(state.fixedBills[item.key as keyof FixedBills] || 0);
                    const memberCount = state.members.length;
                    const share = memberCount > 0 ? billAmount / memberCount : 0;
                    
                    return (
                      <div key={item.key} className="flex items-start gap-4">
                        <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded-lg text-gray-600 dark:text-gray-300 mt-1">
                          <item.icon size={20} />
                        </div>
                        <div className="flex-1">
                          <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{item.label}</label>
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">৳</span>
                            <input
                              type="number"
                              min="0"
                              value={state.fixedBills[item.key as keyof FixedBills]}
                              onChange={(e) => updateFixedBill(item.key as keyof FixedBills, e.target.value)}
                              className="w-full pl-8 pr-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                              placeholder="0"
                            />
                          </div>
                          <div className="text-xs text-gray-400 mt-1 text-right">
                            {memberCount > 0 
                              ? <span className="text-gray-500 dark:text-gray-400">Split: <span className="font-medium text-gray-700 dark:text-gray-200">{formatMoney(share)}</span> / person</span>
                              : <span className="italic opacity-70">Add members to calculate split</span>}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>

              <div className="flex flex-col gap-4">
                <Card className="bg-primary text-white border-none">
                  <div className="text-center py-6">
                    <p className="text-teal-100 text-sm font-medium mb-2">Total Shared Cost</p>
                    <p className="text-4xl font-bold">{formatMoney(calculations.totalFixedBills)}</p>
                    <div className="mt-4 pt-4 border-t border-white/20">
                      <p className="text-teal-50 text-sm">Cost Per Member</p>
                      <p className="text-2xl font-bold mt-1">{formatMoney(calculations.fixedCostPerMember)}</p>
                    </div>
                  </div>
                </Card>
                
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/30 rounded-xl p-6 text-sm text-blue-800 dark:text-blue-300">
                  <div className="flex items-start gap-3">
                    <div className="mt-1"><Zap size={16} /></div>
                    <p>
                      <strong>Shared Bill Policy:</strong><br/>
                      These bills (Maid, Electric, Wifi, Gas) are split <strong>equally</strong> among all {state.members.length > 0 ? state.members.length : 'active'} members.<br/><br/>
                      <strong>Note:</strong> House Rent is <strong>NOT</strong> included here. Set individual rent in the "Members" tab.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Tracker Section */}
            <Card title="Payment Tracker (Tick Board)">
               <div className="overflow-x-auto">
                 <table className="w-full text-sm text-left">
                   <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 uppercase text-xs">
                     <tr>
                       <th className="px-4 py-3 min-w-[120px]">Member</th>
                       <th className="px-4 py-3 text-center border-l border-gray-100 dark:border-gray-700 bg-indigo-50/50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300">Rent</th>
                       <th className="px-4 py-3 text-center border-l border-gray-100 dark:border-gray-700">Maid</th>
                       <th className="px-4 py-3 text-center">Elec</th>
                       <th className="px-4 py-3 text-center">Wifi</th>
                       <th className="px-4 py-3 text-center">Gas</th>
                       <th className="px-4 py-3 text-center">Other</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                     {state.members.map((member) => (
                       <tr key={member.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors">
                         <td className="px-4 py-3 font-medium text-gray-800 dark:text-gray-200">
                           {member.name}
                         </td>
                         <td className="px-4 py-3 text-center border-l border-gray-100 dark:border-gray-700 bg-indigo-50/20 dark:bg-indigo-900/10">
                           <button 
                             onClick={() => togglePaymentStatus(member.id, 'rent')}
                             className={`p-1.5 rounded-md transition-all ${
                               member.paymentStatus.rent 
                                 ? 'bg-indigo-600 text-white shadow-sm scale-100' 
                                 : 'bg-gray-100 dark:bg-gray-700 text-gray-300 dark:text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600'
                             }`}
                           >
                             <CheckSquare size={18} />
                           </button>
                         </td>
                         <td className="px-4 py-3 text-center border-l border-gray-100 dark:border-gray-700">
                           <button 
                             onClick={() => togglePaymentStatus(member.id, 'maid')}
                             className={`p-1.5 rounded-md transition-all ${
                               member.paymentStatus.maid 
                                 ? 'bg-primary text-white shadow-sm' 
                                 : 'bg-gray-100 dark:bg-gray-700 text-gray-300 dark:text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600'
                             }`}
                           >
                             <CheckSquare size={18} />
                           </button>
                         </td>
                         <td className="px-4 py-3 text-center">
                           <button 
                             onClick={() => togglePaymentStatus(member.id, 'electric')}
                             className={`p-1.5 rounded-md transition-all ${
                               member.paymentStatus.electric 
                                 ? 'bg-primary text-white shadow-sm' 
                                 : 'bg-gray-100 dark:bg-gray-700 text-gray-300 dark:text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600'
                             }`}
                           >
                             <CheckSquare size={18} />
                           </button>
                         </td>
                         <td className="px-4 py-3 text-center">
                           <button 
                             onClick={() => togglePaymentStatus(member.id, 'wifi')}
                             className={`p-1.5 rounded-md transition-all ${
                               member.paymentStatus.wifi 
                                 ? 'bg-primary text-white shadow-sm' 
                                 : 'bg-gray-100 dark:bg-gray-700 text-gray-300 dark:text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600'
                             }`}
                           >
                             <CheckSquare size={18} />
                           </button>
                         </td>
                         <td className="px-4 py-3 text-center">
                           <button 
                             onClick={() => togglePaymentStatus(member.id, 'gas')}
                             className={`p-1.5 rounded-md transition-all ${
                               member.paymentStatus.gas 
                                 ? 'bg-primary text-white shadow-sm' 
                                 : 'bg-gray-100 dark:bg-gray-700 text-gray-300 dark:text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600'
                             }`}
                           >
                             <CheckSquare size={18} />
                           </button>
                         </td>
                         <td className="px-4 py-3 text-center">
                           <button 
                             onClick={() => togglePaymentStatus(member.id, 'other')}
                             className={`p-1.5 rounded-md transition-all ${
                               member.paymentStatus.other 
                                 ? 'bg-primary text-white shadow-sm' 
                                 : 'bg-gray-100 dark:bg-gray-700 text-gray-300 dark:text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600'
                             }`}
                           >
                             <CheckSquare size={18} />
                           </button>
                         </td>
                       </tr>
                     ))}
                     {state.members.length === 0 && (
                        <tr>
                          <td colSpan={7} className="text-center py-6 text-gray-400">
                            No members added yet. Go to Members tab to add someone.
                          </td>
                        </tr>
                     )}
                   </tbody>
                 </table>
               </div>
               <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg text-xs text-yellow-800 dark:text-yellow-300 border border-yellow-100 dark:border-yellow-800/30 flex gap-2 items-start">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <p>
                    <strong>Automatic Deposit Update:</strong> Ticking a box will <strong>add</strong> the calculated share of that bill to the member's deposit. Unticking it will <strong>subtract</strong> the amount.
                  </p>
               </div>
            </Card>
          </div>
        )}

        {/* --- MEMBERS VIEW --- */}
        {activeTab === 'members' && (
          <div className="space-y-6 animate-fade-in">
             <div className="flex justify-between items-center">
              <h2 className="text-xl font-display font-semibold text-gray-800 dark:text-white">Mess Members</h2>
              {!isAddingMember && (
                <button 
                  onClick={() => setIsAddingMember(true)}
                  className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-secondary transition-colors shadow-sm"
                >
                  <UserPlus size={18} /> Add Member
                </button>
              )}
             </div>

             {/* Add Member Inline Form */}
             {isAddingMember && (
               <Card className="border-primary/20 animate-fade-in">
                 <form onSubmit={saveNewMember} className="flex flex-col md:flex-row gap-4 items-end">
                    <div className="flex-1 w-full">
                      <label className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase block mb-1">New Member Name</label>
                      <input 
                        type="text" 
                        autoFocus
                        value={newMemberName}
                        onChange={(e) => setNewMemberName(e.target.value)}
                        placeholder="Enter Name (e.g. Rahim)"
                        className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary outline-none bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                      />
                    </div>
                    <div className="flex gap-2 w-full md:w-auto">
                      <button 
                        type="submit"
                        disabled={!newMemberName.trim()}
                        className="flex-1 md:flex-none bg-primary text-white px-6 py-2 rounded-lg font-medium hover:bg-secondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Save
                      </button>
                      <button 
                        type="button"
                        onClick={() => {
                          setIsAddingMember(false);
                          setNewMemberName("");
                        }}
                        className="flex-1 md:flex-none bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-4 py-2 rounded-lg font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                 </form>
               </Card>
             )}

             <div className="grid grid-cols-1 gap-4">
              {state.members.map((member) => {
                const summary = memberSummaries.find(s => s.id === member.id);
                const balance = summary?.balance || 0;
                const totalCost = summary?.totalCost || 0;
                const isDue = balance < -1;
                const isSurplus = balance > 1;

                return (
                  <Card key={member.id} className="hover:shadow-md transition-shadow">
                    <div className="flex flex-col gap-4">
                      {/* Header */}
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/10 to-primary/20 flex items-center justify-center text-primary font-bold text-xl shadow-sm border border-primary/10">
                            {member.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h3 className="font-bold text-lg text-gray-800 dark:text-white leading-tight">{member.name}</h3>
                            <div className="flex items-center gap-2 mt-1">
                               <span className={`px-2 py-0.5 rounded text-xs font-semibold border ${
                                  isDue ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-100 dark:border-red-800/30' :
                                  isSurplus ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-green-100 dark:border-green-800/30' :
                                  'bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-600'
                               }`}>
                                  {summary?.status === 'Settled' ? 'Settled' : summary?.status}
                               </span>
                            </div>
                          </div>
                        </div>
                        <button 
                          onClick={() => removeMember(member.id)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
                          title="Remove Member"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>

                      {/* Detailed Breakdown Summary */}
                      <div className="bg-gray-50/80 dark:bg-gray-700/30 rounded-xl border border-gray-200 dark:border-gray-600 p-4 space-y-3">
                        {/* Itemized Costs */}
                        <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                          <div className="flex justify-between items-center">
                            <span className="flex items-center gap-2">
                              <ShoppingBag size={14} className="text-orange-500" />
                              <span>Meal Cost <span className="text-xs text-gray-400">({Number(member.meals || 0)} × {formatMoney(calculations.mealRate)})</span></span>
                            </span>
                            <span className="font-medium">{formatMoney(summary?.mealCost || 0)}</span>
                          </div>
                          
                          <div className="flex justify-between items-center">
                            <span className="flex items-center gap-2">
                              <Zap size={14} className="text-blue-500" />
                              <span>Fixed Bills Share</span>
                            </span>
                            <span className="font-medium">{formatMoney(summary?.fixedCost || 0)}</span>
                          </div>

                          <div className="flex justify-between items-center">
                            <span className="flex items-center gap-2">
                              <Home size={14} className="text-purple-500" />
                              <span>Assigned Rent</span>
                            </span>
                            <span className="font-medium">{formatMoney(summary?.rentCost || 0)}</span>
                          </div>
                        </div>

                        {/* Divider */}
                        <div className="h-px bg-gray-200 dark:bg-gray-600 w-full"></div>

                        {/* Totals */}
                        <div className="space-y-2">
                          <div className="flex justify-between items-center text-gray-800 dark:text-white font-bold">
                            <span>Total Calculated Cost</span>
                            <span>{formatMoney(totalCost)}</span>
                          </div>
                          <div className="flex justify-between items-center text-blue-600 dark:text-blue-400 font-medium">
                            <span>Total Deposit</span>
                            <span>{formatMoney(Number(member.deposit || 0))}</span>
                          </div>
                          <div className={`flex justify-between items-center font-bold text-lg pt-1 ${isDue ? 'text-red-600 dark:text-red-400' : isSurplus ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}`}>
                            <span>Net Balance</span>
                            <span>{isDue ? 'Due' : isSurplus ? 'Surplus' : 'Settled'} {formatMoney(Math.abs(balance))}</span>
                          </div>
                        </div>
                      </div>

                      {/* Inputs */}
                      <div className="grid grid-cols-3 gap-4 mt-1">
                        <div className="col-span-1">
                          <label className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase block mb-1">Rent</label>
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">৳</span>
                            <input
                              type="number"
                              min="0"
                              step="any"
                              placeholder="0"
                              value={member.assignedRent}
                              onChange={(e) => updateMember(member.id, 'assignedRent', e.target.value)}
                              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg pl-6 pr-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary outline-none bg-white dark:bg-gray-700 dark:text-white transition-all text-sm"
                            />
                          </div>
                        </div>
                        <div className="col-span-1">
                          <label className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase block mb-1">Meals</label>
                          <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 overflow-hidden transition-all focus-within:ring-2 focus-within:ring-primary focus-within:border-primary">
                             <button 
                                onClick={() => {
                                  const val = Number(member.meals || 0);
                                  const newVal = Math.max(0, val - 0.5);
                                  updateMember(member.id, 'meals', newVal.toString());
                                }}
                                className="px-2 py-2 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 border-r border-gray-100 dark:border-gray-600 transition-colors"
                                type="button"
                             >
                                <Minus size={14} />
                             </button>
                             <input
                              type="number"
                              min="0"
                              step="any"
                              placeholder="0"
                              value={member.meals}
                              onChange={(e) => updateMember(member.id, 'meals', e.target.value)}
                              className="w-full text-center px-1 py-2 outline-none bg-transparent text-sm font-semibold text-gray-700 dark:text-gray-200"
                            />
                             <button 
                                onClick={() => {
                                  const val = Number(member.meals || 0);
                                  const newVal = val + 0.5;
                                  updateMember(member.id, 'meals', newVal.toString());
                                }}
                                className="px-2 py-2 text-gray-500 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 border-l border-gray-100 dark:border-gray-600 transition-colors"
                                type="button"
                             >
                                <Plus size={14} />
                             </button>
                          </div>
                        </div>
                        <div className="col-span-1">
                          <label className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase block mb-1">Total Deposit</label>
                          <div className="flex gap-1">
                             <div className="relative flex-1">
                                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">৳</span>
                                <input
                                  type="number"
                                  min="0"
                                  step="any"
                                  placeholder="0"
                                  value={member.deposit}
                                  onChange={(e) => updateMember(member.id, 'deposit', e.target.value)}
                                  className="w-full border border-gray-300 dark:border-gray-600 rounded-lg pl-5 pr-1 py-2 focus:ring-2 focus:ring-primary focus:border-primary outline-none bg-white dark:bg-gray-700 dark:text-white transition-all text-sm font-semibold text-blue-600 dark:text-blue-400"
                                />
                             </div>
                             <button
                               onClick={() => setDepositModal({ isOpen: true, memberId: member.id })}
                               className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                               title="Add Money"
                             >
                                <Plus size={16} />
                             </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
              {state.members.length === 0 && (
                <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 text-gray-400">
                  <Users size={48} className="mx-auto mb-3 opacity-20" />
                  <p>No members yet. Add some members to get started!</p>
                </div>
              )}
             </div>
          </div>
        )}

        {/* --- BAZAAR VIEW --- */}
        {activeTab === 'bazaar' && (
          <div className="space-y-6 animate-fade-in">
             <div className="flex justify-between items-center">
              <h2 className="text-xl font-display font-semibold text-gray-800 dark:text-white">Bazaar List</h2>
              <button 
                onClick={() => setIsBazaarFormOpen(!isBazaarFormOpen)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors shadow-sm ${
                  isBazaarFormOpen 
                    ? 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600' 
                    : 'bg-accent text-white hover:bg-amber-600'
                }`}
              >
                {isBazaarFormOpen ? <X size={18} /> : <Plus size={18} />} 
                {isBazaarFormOpen ? 'Cancel' : 'Add Entry'}
              </button>
             </div>

             {/* Bazaar Entry Form */}
             {isBazaarFormOpen && (
                <Card className="border-accent/20 animate-fade-in">
                  <form onSubmit={handleBazaarSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase block mb-1">Amount</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">৳</span>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={bazaarForm.amount}
                            onChange={(e) => setBazaarForm({...bazaarForm, amount: e.target.value})}
                            className="w-full pl-8 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-accent focus:border-accent outline-none bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                            placeholder="0.00"
                            autoFocus
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase block mb-1">Description</label>
                        <input
                          type="text"
                          value={bazaarForm.description}
                          onChange={(e) => setBazaarForm({...bazaarForm, description: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-accent focus:border-accent outline-none bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                          placeholder="e.g. Vegetables, Chicken..."
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase block mb-1">Date</label>
                        <input
                          type="date"
                          value={bazaarForm.date}
                          onChange={(e) => setBazaarForm({...bazaarForm, date: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-accent focus:border-accent outline-none bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button 
                        type="submit" 
                        className="bg-accent text-white px-6 py-2 rounded-lg font-medium hover:bg-amber-600 transition-colors"
                      >
                        Save Entry
                      </button>
                    </div>
                  </form>
                </Card>
             )}

             <Card>
                <div className="space-y-4">
                  {state.bazaarEntries.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                      No bazaar entries yet.
                    </div>
                  ) : (
                    state.bazaarEntries.map((entry) => (
                      <div key={entry.id} className="flex justify-between items-center p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg border-b border-gray-100 dark:border-gray-700 last:border-0 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="bg-orange-100 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 p-2 rounded-lg">
                            <ShoppingBag size={20} />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800 dark:text-gray-200">{entry.description}</p>
                            <p className="text-xs text-gray-500">{entry.date}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-bold text-gray-700 dark:text-gray-300">{formatMoney(entry.amount)}</span>
                          <button 
                            onClick={() => removeBazaarEntry(entry.id)}
                            className="text-gray-300 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                {state.bazaarEntries.length > 0 && (
                  <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center">
                    <span className="font-medium text-gray-500 dark:text-gray-400">Total Bazaar Cost</span>
                    <span className="font-bold text-xl text-primary">{formatMoney(calculations.totalBazaar)}</span>
                  </div>
                )}
             </Card>
          </div>
        )}

        {/* --- REPORTS VIEW --- */}
        {activeTab === 'reports' && (
          <div className="space-y-6 animate-fade-in">
             <div className="flex justify-between items-center">
              <h2 className="text-xl font-display font-semibold text-gray-800 dark:text-white">Archived Reports</h2>
              <div className="text-sm text-gray-500">
                {state.history.length} report(s) found
              </div>
             </div>

             {state.history.length === 0 ? (
               <div className="flex flex-col items-center justify-center py-16 bg-white dark:bg-gray-800 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 text-gray-400">
                 <FileText size={48} className="mb-4 opacity-20" />
                 <p className="font-medium">No archived reports yet.</p>
                 <p className="text-sm mt-1">Go to Dashboard to archive current month's data.</p>
               </div>
             ) : (
               <div className="space-y-4">
                 {state.history.map((report) => (
                   <Card key={report.id} className="transition-all duration-300">
                     <div className="flex flex-col">
                       {/* Report Header */}
                       <div 
                         className="flex justify-between items-center cursor-pointer"
                         onClick={() => setExpandedReportId(expandedReportId === report.id ? null : report.id)}
                       >
                         <div className="flex items-center gap-4">
                           <div className="bg-indigo-100 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 p-3 rounded-lg">
                             <FileText size={24} />
                           </div>
                           <div>
                             <h3 className="font-bold text-gray-800 dark:text-white text-lg">{report.reportName}</h3>
                             <p className="text-xs text-gray-500 flex items-center gap-1">
                               <Calendar size={12} />
                               Created: {formatDate(report.createdAt)}
                             </p>
                           </div>
                         </div>
                         <div className="flex items-center gap-3">
                           <div className="text-right hidden sm:block mr-2">
                             <p className="text-xs text-gray-400 uppercase font-semibold">Total Expense</p>
                             <p className="font-bold text-gray-800 dark:text-gray-200">
                               {formatMoney(
                                 report.stats.totalBazaar + 
                                 report.stats.totalFixedBills + 
                                 report.stats.totalRent
                               )}
                             </p>
                           </div>
                           <button 
                             onClick={(e) => {
                               e.stopPropagation();
                               deleteReport(report.id);
                             }}
                             className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
                             title="Delete Report"
                           >
                             <Trash2 size={18} />
                           </button>
                           {expandedReportId === report.id ? <ChevronUp size={20} className="text-gray-400" /> : <ChevronDown size={20} className="text-gray-400" />}
                         </div>
                       </div>

                       {/* Expanded Details */}
                       {expandedReportId === report.id && (
                         <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-700 animate-fade-in">
                           <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                             <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg border border-gray-100 dark:border-gray-700">
                               <p className="text-xs text-gray-500 dark:text-gray-400">Meal Rate</p>
                               <p className="font-bold text-gray-800 dark:text-white">{formatMoney(report.stats.mealRate)}</p>
                             </div>
                             <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg border border-gray-100 dark:border-gray-700">
                               <p className="text-xs text-gray-500 dark:text-gray-400">Total Meals</p>
                               <p className="font-bold text-gray-800 dark:text-white">{report.stats.totalMeals}</p>
                             </div>
                             <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg border border-gray-100 dark:border-gray-700">
                               <p className="text-xs text-gray-500 dark:text-gray-400">Total Bazaar</p>
                               <p className="font-bold text-gray-800 dark:text-white">{formatMoney(report.stats.totalBazaar)}</p>
                             </div>
                             <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg border border-gray-100 dark:border-gray-700">
                               <p className="text-xs text-gray-500 dark:text-gray-400">Shared Bills</p>
                               <p className="font-bold text-gray-800 dark:text-white">{formatMoney(report.stats.totalFixedBills)}</p>
                             </div>
                           </div>

                           <h4 className="font-semibold text-sm text-gray-700 dark:text-gray-300 mb-3">Member Summary</h4>
                           <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg">
                             <table className="w-full text-sm text-left">
                               <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 uppercase text-xs">
                                 <tr>
                                   <th className="px-4 py-2">Member</th>
                                   <th className="px-4 py-2 text-center">Meals</th>
                                   <th className="px-4 py-2 text-right">Cost</th>
                                   <th className="px-4 py-2 text-right">Deposit</th>
                                   <th className="px-4 py-2 text-right">Balance</th>
                                 </tr>
                               </thead>
                               <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                 {report.summary.map((m) => (
                                   <tr key={m.id}>
                                     <td className="px-4 py-2 font-medium text-gray-800 dark:text-white">{m.name}</td>
                                     <td className="px-4 py-2 text-center text-gray-600 dark:text-gray-300">{m.meals}</td>
                                     <td className="px-4 py-2 text-right text-gray-600 dark:text-gray-300">{formatMoney(m.totalCost)}</td>
                                     <td className="px-4 py-2 text-right text-gray-600 dark:text-gray-300">{formatMoney(m.deposit)}</td>
                                     <td className={`px-4 py-2 text-right font-bold ${
                                        m.balance < 0 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'
                                     }`}>
                                       {formatMoney(m.balance)}
                                     </td>
                                   </tr>
                                 ))}
                               </tbody>
                             </table>
                           </div>
                         </div>
                       )}
                     </div>
                   </Card>
                 ))}
               </div>
             )}
          </div>
        )}

      </main>
    </div>
  );
}