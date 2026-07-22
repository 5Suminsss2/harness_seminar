import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { SettingsIcon, TicketIcon, UserIcon } from './ui/Icon';
import './layout.css';

interface LayoutProps {
  children: ReactNode;
}

const NAV_ITEMS = [
  { to: '/', label: '홈' },
  { to: '/create', label: '티켓 만들기' },
  { to: '/archive', label: '보관함' },
];

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const user = useAuthStore((s) => s.user);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="container app-header__inner">
          <Link to="/" className="app-header__brand">
            <TicketIcon size="md" />
            <span>오리지널 티켓 생성기</span>
          </Link>
          <nav className="app-header__nav" aria-label="주요 메뉴">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={
                  location.pathname === item.to
                    ? 'app-header__link app-header__link--active'
                    : 'app-header__link'
                }
              >
                {item.label}
              </Link>
            ))}
            {user ? (
              <Link to="/settings" className="app-header__link" aria-label="설정">
                <SettingsIcon size="sm" />
              </Link>
            ) : (
              <Link to="/login" className="app-header__link" aria-label="로그인">
                <UserIcon size="sm" />
              </Link>
            )}
          </nav>
        </div>
      </header>
      <main className="app-main">{children}</main>
    </div>
  );
}
