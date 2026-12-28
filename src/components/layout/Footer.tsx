import React from 'react';
import { useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { usePlatformBranding } from '../../hooks/usePlatformBranding';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { pathname } = useLocation();
  const orgName = useAuthStore((s) => s.user?.activeOrganizationName);
  const { appName, poweredByText } = usePlatformBranding();
  const copyrightOwner = pathname.startsWith('/platform') ? appName : (orgName || appName);

  return (
    <footer className="mt-8 w-full max-w-7xl mx-auto rounded-2xl border border-gray-200/80 bg-white px-6 py-4 shadow-sm">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
        <p className="text-xs sm:text-sm text-gray-500 font-medium">
          © {currentYear} {copyrightOwner}. All rights reserved.
        </p>

        <div className="flex items-center gap-4">
          <span className="text-[11px] text-gray-400 font-semibold uppercase tracking-widest">
            v1.0.0
          </span>
          <div className="h-4 w-px bg-gray-200" />
          <p className="text-xs sm:text-sm text-gray-500">
            Powered by <span className="text-blue-600 font-bold">{poweredByText}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
