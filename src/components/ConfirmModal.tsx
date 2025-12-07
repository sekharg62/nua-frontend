import React from 'react';
import { AlertTriangle, X, Loader2 } from 'lucide-react';

interface ConfirmModalProps {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: 'danger' | 'warning' | 'info';
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isLoading = false,
  onConfirm,
  onCancel,
  variant = 'danger',
}) => {
  const variantStyles = {
    danger: {
      icon: 'bg-red-500/20 text-red-400',
      button: 'btn-danger',
    },
    warning: {
      icon: 'bg-amber-500/20 text-amber-400',
      button: 'bg-amber-500/20 border border-amber-500/30 text-amber-400 hover:bg-amber-500/30',
    },
    info: {
      icon: 'bg-primary-500/20 text-primary-400',
      button: 'btn-primary',
    },
  };

  const styles = variantStyles[variant];

  return (
    <div className="fixed inset-0 bg-dark-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-md animate-scale-in">
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-xl ${styles.icon} flex items-center justify-center flex-shrink-0`}>
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-display font-semibold">{title}</h2>
            <p className="text-dark-400 mt-1">{message}</p>
          </div>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-dark-800 rounded-lg transition-colors -mt-2 -mr-2"
          >
            <X className="w-5 h-5 text-dark-400" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-3 mt-6">
          <button onClick={onCancel} className="btn-secondary" disabled={isLoading}>
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`inline-flex items-center justify-center gap-2 px-6 py-3 font-medium rounded-xl transition-all duration-200 ${styles.button}`}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Processing...
              </>
            ) : (
              confirmText
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;

