// components/Modal.tsx
import { CheckCircle, XCircle, X, Copy, Check } from "lucide-react";
import { useEffect, useState } from 'react';


interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'success' | 'error';
  title: string;
  message: string;
  onConfirm?: () => void;
  confirmText?: string;
  error?: string;
  payload?: any; // Added payload prop
}

export default function Modal({
  isOpen,
  onClose,
  type,
  title,
  message,
  onConfirm,
  confirmText = 'OK',
  error,
  payload,
}: ModalProps) {

  const [copied, setCopied] = useState(false);

  
  // Handle ESC key & body scroll lock
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;


  // Handle backdrop click
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  // Confirm button handler
  const handleConfirm = () => {
    if (onConfirm) onConfirm();
    else onClose();
  };

  // Copy function
  const handleCopyPayload = async () => {
  if (!payload) return;

  await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
  setCopied(true);

  // Reset back to default UI
  setTimeout(() => setCopied(false), 1500);
};


  return (
    <div
      className="fixed inset-0 z-[50] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={handleBackdropClick}
      style={{zIndex: 9999}}
    >
      <div className="relative z-[60] w-full max-w-md rounded-2xl theme-bg-card border theme-border theme-shadow-xl animate-modal-in">
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 p-1 rounded-lg theme-text-tertiary hover:theme-text-secondary hover:bg-opacity-10 theme-hover transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Content */}
        <div className="p-6 pt-8">
          {/* Icon */}
          <div className="flex justify-center mb-4">
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center ${
                type === 'success'
                  ? 'bg-emerald-100 dark:bg-emerald-900/30'
                  : 'bg-red-100 dark:bg-red-900/30'
              }`}
            >
              {type === 'success' ? (
                <CheckCircle className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <XCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
              )}
            </div>
          </div>

          {/* Title */}
          <h3 className="text-xl font-semibold text-center theme-text-primary mb-2">
            {title}
          </h3>

          {/* Message */}
          <div className="text-center mb-6">
            <p className="text-sm theme-text-secondary leading-relaxed mb-2">
              message: {message}
            </p>
            {error && (
              <p className="text-sm theme-text-secondary leading-relaxed">
                error: {error}
              </p>
            )}
          </div>

          {/* Payload */}
          <div className="text-center mb-6">
            <pre className="text-xs theme-text-tertiary overflow-x-auto mb-3">
              {payload && JSON.stringify(payload, null, 2)}
            </pre>

           {payload && (
  <button
    onClick={handleCopyPayload}
    className={`
      inline-flex items-center gap-2 theme-text-secondary
      px-4 py-2 rounded-xl text-xs font-medium
      transition-all theme-shadow-sm
      cursor-pointer
      ${copied
        ? "bg-emerald-500 text-white hover:bg-emerald-600"
        : "theme-bg-card theme-border hover:theme-bg-hover"
      }
    `}
  >
    {copied ? (
      <Check className="w-4 h-4" />
    ) : (
      <Copy className="w-4 h-4" />
    )}

    {copied ? "Copied!" : "Copy Payload"}
  </button>
)}


          </div>

          {/* Confirm Button */}
          <button
            onClick={handleConfirm}
            className={`w-full py-3 px-4 rounded-lg font-medium text-sm transition-all theme-shadow-sm hover:theme-shadow-md ${
              type === 'success'
                ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                : 'bg-red-500 hover:bg-red-600 text-white'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
