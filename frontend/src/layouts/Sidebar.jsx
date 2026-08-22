import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Map,
  Compass,
  User,
  PlusCircle,
  LogOut
} from 'lucide-react';
import useAuth from '../hooks/useAuth';

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const links = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'My Trips', path: '/trips', icon: Map },
    { name: 'Discover Cities', path: '/discover', icon: Compass },
    { name: 'Profile & Settings', path: '/profile', icon: User },
  ];

  return (
    <aside className="w-64 bg-[#0F2C59] text-white min-h-screen p-5 flex flex-col justify-between shadow-xl">
      <div className="space-y-6">
        {/* Brand */}
        <div className="flex items-center gap-3 px-2">
          <span className="text-2xl">✈️</span>
          <span className="text-xl font-bold tracking-tight text-white">GlobeTrotter</span>
        </div>

        {/* Plan New Trip Action */}
        <Link
          to="/trips/new"
          className="w-full py-2.5 px-4 bg-[#00A896] hover:bg-[#008f80] text-white font-semibold text-sm rounded-lg shadow transition flex items-center justify-center gap-2"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Plan New Trip</span>
        </Link>

        {/* Navigation Links */}
        <nav className="space-y-1 pt-2">
          {links.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
                  active
                    ? 'bg-white/15 text-white font-semibold'
                    : 'text-gray-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 text-teal-400" />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User Info & Logout */}
      <div className="border-t border-white/10 pt-4 space-y-3">
        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 rounded-full bg-[#F86F03] text-white font-bold text-xs flex items-center justify-center">
            {user?.first_name ? user.first_name[0].toUpperCase() : user?.username?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-semibold text-white truncate">{user?.full_name || user?.username}</p>
            <p className="text-[11px] text-gray-400 truncate">{user?.email}</p>
          </div>
        </div>

        <button
          onClick={logout}
          className="w-full py-2 px-3 text-xs font-semibold text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition flex items-center gap-2"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Log Out</span>
        </button>
      </div>
    </aside>
  );
}
