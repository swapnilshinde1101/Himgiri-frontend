import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Mail } from 'lucide-react';
import { usePlatformBranding } from '../../hooks/usePlatformBranding';
import PlatformLogo from '../shared/PlatformLogo';
import Button from '../shared/Button';

interface AboutSystemModalProps {
  isOpen: boolean;
  onClose: () => void;
  scopeLabel: string;
}

export default function AboutSystemModal({ isOpen, onClose, scopeLabel }: AboutSystemModalProps) {
  const { appName, branding, poweredByText } = usePlatformBranding();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="About System">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-white rounded-3xl shadow-2xl border border-gray-100 w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-black text-gray-900">About System</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700"
            aria-label="Close about dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 text-center space-y-4">
          <div className="flex justify-center">
            <PlatformLogo
              name={appName}
              logoUrl={branding.logoUrl}
              imageClassName="h-14 w-14 rounded-2xl object-contain bg-gray-50 border border-gray-100 p-1.5"
              fallbackClassName="h-14 w-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-100 text-xl font-bold italic"
            />
          </div>

          <div>
            <h3 className="text-xl font-black text-gray-900">{appName}</h3>
            {branding.tagline && (
              <p className="text-xs font-medium text-gray-500 mt-0.5">{branding.tagline}</p>
            )}
          </div>

          <div className="bg-gray-50 rounded-2xl border border-gray-100 p-4 space-y-2 text-xs text-left">
            <div className="flex items-center justify-between">
              <span className="text-gray-500 font-medium">Version</span>
              <span className="font-mono font-bold text-gray-900">v1.0.0</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-gray-500 font-medium">Current Scope</span>
              <span className="font-bold text-gray-800 truncate">{scopeLabel}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500 font-medium">Powered By</span>
              <span className="font-bold text-blue-600">{poweredByText}</span>
            </div>
            {branding.supportEmail && (
              <div className="flex items-center justify-between gap-3 pt-2 border-t border-gray-200/70">
                <span className="text-gray-500 font-medium inline-flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5" /> Support
                </span>
                <a
                  href={`mailto:${branding.supportEmail}`}
                  className="font-mono font-bold text-indigo-600 hover:underline truncate"
                >
                  {branding.supportEmail}
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="bg-gray-50/80 px-6 py-4 flex justify-end border-t border-gray-100">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
