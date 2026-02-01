import { BazaarEntry, FixedBills, Member, CalculationResult, MemberSummary } from '../types';

export class CalculationService {
  static calculateTotals(
    fixedBills: FixedBills,
    members: Member[],
    bazaarEntries: BazaarEntry[],
    extraDeposit: number = 0
  ): CalculationResult {
    const totalMeals = (members || []).reduce((sum, m) => sum + Number(m.meals || 0), 0);
    const totalBazaar = (bazaarEntries || []).reduce((sum, b) => sum + b.amount, 0);
    const membersDeposit = (members || []).reduce((sum, m) => sum + Number(m.deposit || 0), 0);
    const totalDeposit = membersDeposit + extraDeposit;
    const totalRent = (members || []).reduce((sum, m) => sum + Number(m.assignedRent || 0), 0);
    
    const totalFixedBills = 
      (Number(fixedBills.maid) || 0) +
      (Number(fixedBills.electric) || 0) +
      (Number(fixedBills.wifi) || 0) +
      (Number(fixedBills.gas) || 0) +
      (Number(fixedBills.other) || 0);

    const totalMembers = (members || []).length;
    
    // Avoid division by zero
    const mealRate = totalMeals > 0 ? totalBazaar / totalMeals : 0;
    const fixedCostPerMember = totalMembers > 0 ? totalFixedBills / totalMembers : 0;
    
    const totalExpense = totalBazaar + totalFixedBills + totalRent;
    const currentBalance = totalDeposit - totalExpense;

    return {
      totalMeals,
      totalBazaar,
      totalFixedBills,
      totalRent,
      totalMembers,
      mealRate,
      fixedCostPerMember,
      totalDeposit,
      currentBalance
    };
  }

  static calculateMemberSummaries(
    members: Member[],
    result: CalculationResult
  ): MemberSummary[] {
    return (members || []).map(member => {
      const meals = Number(member.meals || 0);
      const deposit = Number(member.deposit || 0);
      const assignedRent = Number(member.assignedRent || 0);

      const mealCost = meals * result.mealRate;
      const fixedCost = result.fixedCostPerMember;
      const rentCost = assignedRent;
      
      const totalCost = mealCost + fixedCost + rentCost;
      const balance = deposit - totalCost;
      
      let status: 'Due' | 'Surplus' | 'Settled' = 'Settled';
      if (balance > 1) status = 'Surplus'; // Tolerance of 1 BDT
      if (balance < -1) status = 'Due';

      return {
        id: member.id,
        name: member.name,
        meals,
        deposit,
        mealCost,
        fixedCost,
        rentCost,
        totalCost,
        balance,
        status
      };
    });
  }

  static formatCurrency(amount: number): string {
    return `৳${amount.toFixed(2)}`;
  }
}