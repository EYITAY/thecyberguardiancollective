import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './Button';
import { XIcon } from '../constants/icons';

interface ConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
}

const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
}) => {
  React.useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, [onClose]);
  
  return (
    <AnimatePresence>
      {isOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center"
          aria-labelledby="confirmation-dialog-title"
          role="dialog"
          aria-modal="true"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="relative bg-brand-light-bg border border-brand-border rounded-xl shadow-2xl w-full max-w-md m-4"
          >
            <div className="p-6">
              <div className="text-center">
                <h2 id="confirmation-dialog-title" className="text-xl font-bold text-white">
                  {title}
                </h2>
                <p className="mt-2 text-slate-400">{message}</p>
              </div>
            </div>

            <div className="bg-slate-900/50 px-6 py-4 flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-3 rounded-b-xl">
              <Button variant="secondary" onClick={onClose} className="w-full sm:w-auto mt-2 sm:mt-0">
                {cancelText}
              </Button>
              <Button 
                onClick={onConfirm}
                className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white focus:ring-red-500"
              >
                {confirmText}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmationDialog;