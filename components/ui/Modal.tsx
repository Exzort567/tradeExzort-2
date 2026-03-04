// ============================================
// MODAL COMPONENT
// ============================================

'use client';

import { useEffect, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
}: ModalProps) {
  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'auto';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-[360px]',
    md: 'max-w-[440px]',
    lg: 'max-w-[520px]',
    xl: 'max-w-[640px]',
    full: 'max-w-[1100px]',
  };

  const modalContent = (
    <div 
      className="fixed inset-0 z-[9999] overflow-y-auto"
      aria-labelledby="modal-title"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      
      {/* Modal positioning wrapper */}
      <div className="fixed inset-0 flex items-center justify-center p-4">
        {/* Modal Container */}
        <div
          className={`${sizeClasses[size]} w-full bg-slate-900 border border-slate-700 rounded-xl shadow-2xl flex flex-col max-h-[85vh] relative`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header - fixed at top */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700 shrink-0">
            <h2 id="modal-title" className="text-base font-semibold text-white pr-8">{title}</h2>
            <button
              onClick={onClose}
              className="absolute top-2 right-2 p-2 rounded-lg hover:bg-slate-700 transition-colors"
              aria-label="Close modal"
            >
              <X size={18} className="text-slate-300" />
            </button>
          </div>

          {/* Content - scrollable */}
          <div className="p-4 overflow-y-auto flex-1 overscroll-contain">
            {children}
          </div>
        </div>
      </div>
    </div>
  );

  // Use portal to render modal at document body level
  if (typeof window !== 'undefined') {
    return createPortal(modalContent, document.body);
  }

  return modalContent;
}
