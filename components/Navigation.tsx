'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const navItems = [
  { href: '/', label: 'Dashboard', icon: '📊' },
  { href: '/employees', label: 'Employees', icon: '👥' },
  { href: '/attendance', label: 'Attendance', icon: '🕐' },
  { href: '/leave', label: 'Leave Management', icon: '📅' },
];

export default function Navigation() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <nav className={`bg-indigo-900 text-white flex flex-col transition-all duration-300 ${collapsed ? 'w-16' : 'w-64'}`}>
      <div className="p-4 flex items-center justify-between border-b border-indigo-700">
        {!collapsed && (
          <div>
            <h1 className="text-lg font-bold">EMS</h1>
            <p className="text-xs text-indigo-300">Employee Management</p>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="text-indigo-300 hover:text-white p-1 rounded"
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          {collapsed ? '→' : '←'}
        </button>
      </div>

      <ul className="flex-1 py-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 transition-colors ${
                  isActive
                    ? 'bg-indigo-700 text-white'
                    : 'text-indigo-200 hover:bg-indigo-800 hover:text-white'
                }`}
                title={collapsed ? item.label : undefined}
              >
                <span className="text-xl">{item.icon}</span>
                {!collapsed && <span className="font-medium">{item.label}</span>}
              </Link>
            </li>
          );
        })}
      </ul>

      {!collapsed && (
        <div className="p-4 border-t border-indigo-700 text-xs text-indigo-400">
          © 2024 EMS Platform
        </div>
      )}
    </nav>
  );
}
