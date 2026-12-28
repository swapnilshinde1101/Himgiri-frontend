import React, { useState } from 'react';
import { Menu, LogOut, ChevronLeft, ChevronRight, Building2, ShieldCheck, ArrowLeftRight, KeyRound } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { authService } from '../../services/authService';
import { tenantService } from '../../services/tenantService';
import { useNavigate, useLocation } from 'react-router-dom';
import { usePlatformBranding } from '../../hooks/usePlatformBranding';
import ActionModal from '../shared/ActionModal';
import ChangePasswordModal from './ChangePasswordModal';
import toast from 'react-hot-toast';

interface HeaderProps {
  onOpenSidebar: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export default function Header({ onOpenSidebar, isCollapsed, onToggleCollapse }: HeaderProps) {
  const { user, logout, switchSession } = useAuthStore();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { appName } = usePlatformBranding();
  const isPlatformRoute = pathname.startsWith('/platform');
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);

  const headerTitle = isPlatformRoute
    ? `${appName} Platform`
    : (user?.activeOrganizationName || appName);
  const organizations = user?.organizations || [];

  const handleLogout = async () => {
    await authService.logout();
    logout();
    toast.success('Logged out successfully');
    navigate('/admin/login');
  };

  const handleExitToPlatform = async () => {
    if (user?.isPlatformSuperAdmin && (user.isImpersonated || user.activeOrganizationId)) {
      setIsSwitching(true);
      try {
        const platformSession = await tenantService.platform.exitImpersonation();
        switchSession(platformSession);
      } catch {
        // Still return to platform console even if exiting fails
      } finally {
        setIsSwitching(false);
      }
    }
    navigate('/platform/dashboard');
  };

  const handleSwitchOrg = async (targetOrgId: string) => {
    if (!targetOrgId || targetOrgId === user?.activeOrganizationId) return;
    setIsSwitching(true);
    try {
      const updatedUser = await tenantService.switchOrganization(targetOrgId);
      switchSession(updatedUser);
      toast.success(`Switched to ${updatedUser.activeOrganizationName || 'organization'}`);
      navigate('/admin/dashboard');
    } catch {
      // Handled by api.ts interceptor
    } finally {
      setIsSwitching(false);
    }
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30">
      <div className="flex items-center gap-2">
        <button
          className="p-2 rounded-md text-himgiri-secondary lg:hidden hover:bg-himgiri-secondary-light"
          onClick={onOpenSidebar}
        >
          <Menu className="h-6 w-6" />
        </button>

        {/* Sidebar Toggle Button (Desktop) */}
        <button
          onClick={onToggleCollapse}
          className="hidden lg:flex p-2 rounded-xl text-himgiri-secondary hover:text-himgiri-primary hover:bg-himgiri-secondary-light transition-all border border-transparent hover:border-himgiri-primary-light"
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {isCollapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
        </button>

        <h2 className="ml-2 text-lg font-bold text-gray-800 hidden sm:block tracking-tight truncate max-w-[260px]">
          {headerTitle}
        </h2>
      </div>

      <div className="flex items-center space-x-2">
        {!isPlatformRoute && organizations.length > 1 && (
          <div className="hidden md:flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5">
            <ArrowLeftRight className="h-3.5 w-3.5 text-gray-400" />
            <select
              value={user?.activeOrganizationId || ''}
              disabled={isSwitching}
              onChange={(e) => handleSwitchOrg(e.target.value)}
              className="bg-transparent text-xs font-bold text-gray-700 focus:outline-none cursor-pointer"
              aria-label="Switch organization"
            >
              {organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name} ({org.role})
                </option>
              ))}
            </select>
          </div>
        )}

        {!isPlatformRoute && user?.isPlatformSuperAdmin && (
          <button
            type="button"
            disabled={isSwitching}
            onClick={handleExitToPlatform}
            className={
              user.isImpersonated
                ? 'flex items-center gap-1.5 text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-3 py-2 rounded-xl transition-all'
                : 'hidden sm:flex items-center gap-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3 py-2 rounded-xl transition-all'
            }
            title={user.isImpersonated ? 'Exit impersonated school session and return to platform' : 'Return to Platform Console'}
          >
            <ShieldCheck className="h-4 w-4" />
            <span>{user.isImpersonated ? 'Exit to Platform' : 'Back to Platform'}</span>
          </button>
        )}

        {!isPlatformRoute && !user?.isPlatformSuperAdmin && organizations.length <= 1 && user?.activeOrganizationSlug && (
          <div className="hidden md:flex items-center gap-1.5 text-xs font-semibold text-gray-500 px-2">
            <Building2 className="h-3.5 w-3.5" />
            <span>{user.activeOrganizationSlug}</span>
          </div>
        )}

        <div className="h-6 w-px bg-gray-200 mx-2" />

        <button
          type="button"
          onClick={() => setIsChangePasswordOpen(true)}
          className="flex items-center gap-1.5 text-sm font-bold text-gray-600 hover:text-gray-900 hover:bg-gray-100 px-3 py-2 rounded-xl transition-all"
          title="Change Password"
        >
          <KeyRound className="h-4 w-4" />
          <span className="hidden lg:inline font-sans uppercase tracking-wider text-xs">Password</span>
        </button>

        <button
          onClick={() => setIsLogoutModalOpen(true)}
          className="flex items-center gap-2 text-sm font-bold text-himgiri-danger hover:bg-himgiri-danger-light px-4 py-2 rounded-xl transition-all"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden md:inline font-sans uppercase tracking-wider text-xs">Logout</span>
        </button>
      </div>

      <ChangePasswordModal
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
        onSuccess={() => {
          setIsChangePasswordOpen(false);
          logout();
          navigate('/admin/login');
        }}
      />

      <ActionModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleLogout}
        variant="warning"
        title="Confirm Logout"
        message={`Are you sure you want to log out of ${headerTitle}?`}
        confirmText="Logout Now"
      />
    </header>
  );
}
