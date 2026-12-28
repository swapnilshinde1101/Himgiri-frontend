import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Sidebar from './Sidebar';
import Header from './Header';
import Footer from './Footer';
import { useAuthStore } from '../../store/authStore';
import { usePlatformBranding } from '../../hooks/usePlatformBranding';

import LoadingSpinner from '../shared/LoadingSpinner';

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { pathname } = useLocation();
  const orgName = useAuthStore((s) => s.user?.activeOrganizationName);
  const { appName, branding } = usePlatformBranding();
  const pageTitle = pathname.startsWith('/platform')
    ? `${appName} — Platform`
    : orgName
      ? `${orgName} — ${appName}`
      : appName;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden text-gray-900">
      <Helmet>
        <title>{pageTitle}</title>
        {branding.faviconUrl && <link rel="icon" href={branding.faviconUrl} />}
      </Helmet>
      {/* Sidebar - Desktop and Mobile handled via props */}
      <Sidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
        isCollapsed={isCollapsed}
      />

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 w-0 overflow-hidden transition-all duration-300">
        <Header 
          onOpenSidebar={() => setSidebarOpen(true)} 
          isCollapsed={isCollapsed}
          onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
        />
        
        <main className="flex-1 relative overflow-y-auto focus:outline-none p-4 lg:p-8 flex flex-col">
          <div className="max-w-7xl mx-auto w-full flex-1">
            <React.Suspense fallback={<div className="flex h-64 items-center justify-center"><LoadingSpinner size="lg" /></div>}>
              <Outlet />
            </React.Suspense>
          </div>
          
          <Footer />
        </main>
      </div>
    </div>
  );
}
