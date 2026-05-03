import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuthStore, useUIStore } from '../shared/stores';
import { clsx } from 'clsx';

const NAV_ITEMS = [
  { to: '/dashboard', icon: '⌂', label: 'Dashboard' },
  { to: '/', icon: '◈', label: 'Canvas', exact: true },
  { to: '/workflows', icon: '⊟', label: 'Workflows' },
  { to: '/templates', icon: '⊞', label: 'Templates' },
  { to: '/analytics', icon: '▦', label: 'Analytics' },
  { to: '/settings', icon: '⚙', label: 'Settings' },
];

export function AppLayout() {
  const { user, logout } = useAuthStore();
  const { sidebarOpen, toggleSidebar, theme, toggleTheme } = useUIStore();
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <aside
        className={clsx(
          'flex flex-col bg-[#1A3C5E] text-white transition-all duration-200 flex-shrink-0',
          sidebarOpen ? 'w-52' : 'w-14'
        )}
      >
        <div className="flex items-center gap-3 px-4 py-4 border-b border-white/10">
          <span className="text-xl flex-shrink-0">⚡</span>
          {sidebarOpen && <span className="font-bold text-sm tracking-wide">Quantixone</span>}
        </div>

        <nav className="flex-1 py-4 space-y-1 px-2">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
                  isActive
                    ? 'bg-white/20 text-white font-medium'
                    : 'text-white/60 hover:bg-white/10 hover:text-white'
                )
              }
            >
              <span className="text-base flex-shrink-0">{item.icon}</span>
              {sidebarOpen && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="mx-2 mb-2 flex items-center gap-3 px-3 py-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg text-sm"
          title="Toggle theme"
        >
          <span className="text-base flex-shrink-0">{theme === 'dark' ? '☀' : '☽'}</span>
          {sidebarOpen && <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>}
        </button>

        <div className="border-t border-white/10 p-3 relative">
          <button
            onClick={() => setShowUserMenu((v) => !v)}
            className="flex items-center gap-2 w-full hover:bg-white/10 rounded-lg p-2 transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-blue-400 flex items-center justify-center text-xs font-bold flex-shrink-0">
              {user?.name?.[0] ?? 'U'}
            </div>
            {sidebarOpen && (
              <div className="text-left overflow-hidden">
                <p className="text-xs font-medium text-white truncate">{user?.name}</p>
                <p className="text-xs text-white/50 truncate">{user?.role}</p>
              </div>
            )}
          </button>

          {showUserMenu && (
            <div className="absolute bottom-14 left-2 right-2 bg-white rounded-xl shadow-lg border overflow-hidden z-50">
              <button
                onClick={logout}
                className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                Sign out
              </button>
            </div>
          )}
        </div>

        <button
          onClick={toggleSidebar}
          className="absolute z-20 -ml-3 mt-16 bg-white border border-gray-200 rounded-full w-6 h-6 text-xs text-gray-500 shadow flex items-center justify-center hover:bg-gray-50 transition-all"
          style={{ left: sidebarOpen ? '13rem' : '3.5rem' }}
        >
          {sidebarOpen ? '‹' : '›'}
        </button>
      </aside>

      <main className="flex-1 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
