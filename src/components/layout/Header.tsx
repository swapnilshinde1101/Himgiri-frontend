import React, { useEffect, useRef, useState } from 'react';
import {
  Menu,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Building2,
  ShieldCheck,
  ArrowLeftRight,
  KeyRound,
  User as UserIcon,
  Info,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { authService } from '../../services/authService';
import { tenantService } from '../../services/tenantService';
import { useNavigate, useLocation } from 'react-router-dom';
import { usePlatformBranding } from '../../hooks/usePlatformBranding';
import ActionModal from '../shared/ActionModal';
import ChangePasswordModal from './ChangePasswordModal';
import ProfileModal from './ProfileModal';
import AboutSystemModal from './AboutSystemModal';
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

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const headerTitle = isPlatformRoute
    ? `${appName} Platform`
    : (user?.activeOrganizationName || appName);
  const organizations = user?.organizations || [];
  const roleLabel = isPlatformRoute
    ? 'Platform Admin'
    : (user?.role || '');
  const userInitial = user?.name?.trim()?.charAt(0)?.toUpperCase() || 'U';

  useEffect(() => {
    if (!isMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen]);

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
    <>
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30">
      <div className="flex items-center gap-2 min-w-0">
        <button
          className="p-2 rounded-md text-himgiri-secondary lg:hidden hover:bg-himgiri-secondary-light"
          onClick={onOpenSidebar}
          aria-label="Open sidebar"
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

        <div className="h-6 w-px bg-gray-200 mx-1" />

        {/* Account Dropdown Menu */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-himgiri-primary/20"
            aria-haspopup="menu"
            aria-expanded={isMenuOpen}
          >
            <div className="h-9 w-9 shrink-0 rounded-xl bg-himgiri-primary-light text-himgiri-primary flex items-center justify-center font-black text-sm">
              {userInitial}
            </div>
            <div className="hidden md:block text-left leading-tight max-w-[160px]">
              <p className="text-sm font-bold text-gray-900 truncate">{user?.name}</p>
              <p className="text-[10px] font-black uppercase tracking-wider text-gray-400 truncate">
                {roleLabel}
              </p>
            </div>
            <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${isMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {isMenuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-60 bg-white rounded-2xl border border-gray-200 shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-150"
            >
              <div className="px-4 py-2.5 border-b border-gray-100">
                <p className="text-sm font-bold text-gray-900 truncate">{user?.name}</p>
                <p className="text-xs text-gray-500 truncate font-mono">{user?.email}</p>
              </div>

              <div className="py-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsMenuOpen(false);
                    setIsProfileOpen(true);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors"
                >
                  <UserIcon className="h-4 w-4 text-gray-400" />
                  My Profile
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsMenuOpen(false);
                    setIsChangePasswordOpen(true);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors"
                >
                  <KeyRound className="h-4 w-4 text-gray-400" />
                  Change Password
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsMenuOpen(false);
                    setIsAboutOpen(true);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors"
                >
                  <Info className="h-4 w-4 text-gray-400" />
                  About System
                </button>
              </div>

              <div className="pt-1 border-t border-gray-100">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsMenuOpen(false);
                    setIsLogoutModalOpen(true);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>

      {user && (
        <ProfileModal
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
          user={user}
          isPlatformRoute={isPlatformRoute}
        />
      )}

      <ChangePasswordModal
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
        onSuccess={() => {
          setIsChangePasswordOpen(false);
          logout();
          navigate('/admin/login');
        }}
      />

      <AboutSystemModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
        scopeLabel={headerTitle}
      />

      <ActionModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleLogout}
        variant="warning"
        title="Confirm Sign Out"
        message={`Are you sure you want to sign out of ${headerTitle}?`}
        confirmText="Sign Out"
      />
    </>
  );
}
