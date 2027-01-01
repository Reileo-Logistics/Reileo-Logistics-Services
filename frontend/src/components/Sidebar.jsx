import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import {
  LayoutDashboard, Home, ClipboardList, Receipt, Car, Bell,
  AlertTriangle, Wrench, Package, Fuel, BarChart3, FileText, LogOut, Settings2, Users, UserCheck, UserCog, X, CircleDollarSign,
  CircleHelp, BookOpen,
} from 'lucide-react';
import AccountManagementModal from './AccountManagementModal.jsx';

const NAV = [
  { to: '/dashboard',    label: 'Dashboard',        Icon: LayoutDashboard },
  { to: '/home',         label: 'Home',             Icon: Home },
  { to: '/bookings',     label: 'Bookings',         Icon: ClipboardList },
  { to: '/customers',    label: 'Customers',        Icon: Users },
  { to: '/vendors',      label: 'Vendors',          Icon: Users },
  { to: '/personnel',    label: 'Personnel',        Icon: UserCheck },
  // { to: '/payroll', label: 'Payroll', Icon: CircleDollarSign },
  // { to: '/payroll-summary', label: 'Payroll Summary', Icon: Receipt },
  //{ to: '/billing',      label: 'Billing Mgmt',     Icon: Receipt },
  //{ to: '/assets',       label: 'Asset Mgmt',       Icon: Car },
  { to: '/vehicles',     label: 'Vehicles',         Icon: Car },
  //{ to: '/reminders',    label: 'Reminders',        Icon: Bell },
  //{ to: '/incidents',    label: 'Incidents',        Icon: AlertTriangle },
  //{ to: '/parts',        label: 'Parts Mgmt',       Icon: Wrench },
  //{ to: '/work-orders',  label: 'Work Order',       Icon: Package },
  //{ to: '/fuel',         label: 'Fuel Record',      Icon: Fuel },
  { to: '/reports',      label: 'Reports',          Icon: BarChart3 },
  { to: '/logs',         label: 'Logs',             Icon: FileText },
  { to: '/settings',     label: 'Settings',         Icon: Settings2 },
  { to: '/faq',          label: 'FAQ',              Icon: CircleHelp },
  { to: '/user-manual',  label: 'User Manual',      Icon: BookOpen },
];

export default function Sidebar({ isOpen = false, onClose = () => {} }) {
  const { user, logout, refresh } = useAuth();
  const navigate = useNavigate();
  const [accountOpen, setAccountOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleEscape = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
    <aside className={`sidebar${isOpen ? ' sidebar-open' : ''}`} aria-label="Primary navigation">
      <div className="sidebar-brand">
        <img src="/logo.png" alt="Reileo Logistics Services" />
        <button
          type="button"
          className="sidebar-close-btn"
          onClick={onClose}
          aria-label="Close menu"
        >
          <X size={18} />
        </button>
      </div>
      <nav className="sidebar-nav" aria-label="Application pages">
        {NAV.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} onClick={onClose}>
            <Icon size={16} /> <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-user">
        <button
          type="button"
          className="sidebar-account-trigger"
          onClick={() => { setAccountOpen(true); onClose(); }}
          aria-haspopup="dialog"
        >
          <UserCog size={15} />
          <span>
            <span className="u-name">{user?.username || 'User'}</span>
            <span className="u-role">Manage account</span>
          </span>
        </button>
        <button type="button" onClick={handleLogout}>
          <LogOut size={12} style={{ verticalAlign: -2, marginRight: 6 }} />
          Logout
        </button>
      </div>
    </aside>
    <AccountManagementModal
      isOpen={accountOpen}
      onClose={() => setAccountOpen(false)}
      onUpdated={refresh}
    />
    </>
  );
}
