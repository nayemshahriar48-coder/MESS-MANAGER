import React, { useState, useEffect } from 'react';
import { X, Plus, DollarSign } from 'lucide-react';

interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (amount: number) => void;
  memberName: string;
  currentDeposit: number;
}

export const DepositModal: React.FC<DepositModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  memberName,
  currentDeposit,
}) => {
  const [amount, setAmount] = useState('');

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) setAmount('');
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(amount);
    if (!isNaN(val) && val > 0) {
      onConfirm(val);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-sm w-full overflow-hidden animate-scale-in border border-gray-100 dark:border-gray-700">
        <div className="px-6 py-4 bg-primary/5 dark:bg-primary/10 border-b border-primary/10 dark:border-primary/20 flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">Add Deposit</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4">
            <div className="text-sm text-gray-600 dark:text-gray-300">
              Adding money for <span className="font-bold text-gray-800 dark:text-white">{memberName}</span>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/30 p-3 rounded-lg flex justify-between items-center text-sm text-blue-800 dark:text-blue-300 border border-blue-100 dark:border-blue-800/50">
              <span>Current Total:</span>
              <span className="font-bold">৳{currentDeposit.toFixed(2)}</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1">
                Amount to Add
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <Plus size={16} />
                </span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  autoFocus
                  required
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full pl-9 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none text-lg font-semibold text-gray-800 dark:text-white bg-white dark:bg-gray-700 placeholder-gray-400"
                />
              </div>
            </div>
          </div>

          <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/30 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-gray-600 dark:text-gray-400 font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!amount || parseFloat(amount) <= 0}
              className="px-6 py-2 rounded-lg bg-primary text-white font-bold shadow-md hover:bg-secondary transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add Money
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};