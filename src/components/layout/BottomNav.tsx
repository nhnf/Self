import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ArrowLeftRight, PiggyBank, Target, Wallet } from 'lucide-react';
import { clsx } from 'clsx';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/transactions', icon: ArrowLeftRight, label: 'Transaksi' },
  { to: '/wallets', icon: Wallet, label: 'Dompet' },
  { to: '/savings', icon: PiggyBank, label: 'Tabungan' },
  { to: '/budgets', icon: Target, label: 'Anggaran' },
];

/**
 * Floating bottom navigation bar for mobile — capsule shape with active indicator.
 */
export function BottomNav() {
  return (
    <nav
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-sm"
      aria-label="Navigasi utama"
    >
      <div className="bg-white/90 backdrop-blur-md rounded-[28px] shadow-[0_8px_32px_rgba(94,106,210,0.15)] border border-white/60 px-2 py-2">
        <ul className="flex items-center justify-around" role="list">
          {navItems.map(({ to, icon: Icon, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  clsx(
                    'flex flex-col items-center gap-0.5 px-3 py-2 rounded-2xl transition-all duration-200',
                    isActive
                      ? 'bg-accent text-white shadow-accent-glow'
                      : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                  )
                }
                aria-label={label}
              >
                {({ isActive }) => (
                  <>
                    <Icon size={20} strokeWidth={isActive ? 2.5 : 1.8} />
                    <span className="text-[10px] font-medium leading-none">{label}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
