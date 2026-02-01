import React from 'react';
import { AlertTriangle, AlertCircle, X } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: React.ReactNode;
  confirmText?: string;
  isDangerous?: boolean;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  isDangerous = false,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full overflow-hidden animate-scale-in border border-gray-100 dark:border-gray-700">
        <div className={`px-6 py-4 flex items-center gap-3 border-b ${
          isDangerous 
            ? 'bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-800/30' 
            : 'bg-gray-50 dark:bg-gray-700/30 border-gray-100 dark:border-gray-700'
        }`}>
          {isDangerous ? (
            <AlertTriangle className="text-red-600 dark:text-red-400" size={24} />
          ) : (
            <AlertCircle className="text-primary dark:text-primary" size={24} />
          )}
          <h3 className={`text-lg font-bold ${isDangerous ? 'text-red-700 dark:text-red-400' : 'text-gray-800 dark:text-gray-100'}`}>
            {title}
          </h3>
          <button onClick={onClose} className="ml-auto text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            <X size={20} />
          </button>
        </div>
        
        <div className="p-6">
          <div className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed whitespace-pre-line">
            {message}
          </div>
        </div>

        <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/30 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`px-4 py-2 rounded-lg text-white font-bold shadow-sm transition-transform active:scale-95 ${
              isDangerous 
                ? 'bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700' 
                : 'bg-primary hover:bg-secondary'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};