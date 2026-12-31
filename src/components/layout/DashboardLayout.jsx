import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useAuth } from '../../context/AuthContext';
import { SUPPORT_NAV, ADMIN_NAV } from '../../utils/navigation';
import { cn } from '../../utils/formatters';

export default function DashboardLayout({ variant = 'admin' }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = variant === 'support' ? SUPPORT_NAV : ADMIN_NAV;

  const handleLogout = async () => {
    await logout();
    navigate(variant === 'support' ? '/support/login' : '/admin/login', {
      replace: true,
    });
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <Sidebar
        variant={variant}
        navItems={navItems}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((p) => !p)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={handleLogout}
        user={user}
      />

      <Header
        variant={variant}
        user={user}
        collapsed={collapsed}
        onOpenMobileMenu={() => setMobileOpen(true)}
        onLogout={handleLogout}
      />

      <main
        className={cn(
          'flex-1 px-4 sm:px-6 py-6 transition-all duration-200',
          collapsed ? 'lg:ml-[72px]' : 'lg:ml-[252px]'
        )}
      >
        <div className="max-w-[1440px] mx-auto page-fade">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
