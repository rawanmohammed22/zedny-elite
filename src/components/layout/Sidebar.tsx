import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
    LayoutDashboard,
    MessageSquare,
    Users,
    Settings,
    LogOut,
    ChevronLeft,
    ChevronRight,
    PieChart
} from 'lucide-react';
import { motion } from 'framer-motion';

export const Sidebar: React.FC = () => {
    const { user, logout } = useAuth();
    const [collapsed, setCollapsed] = useState(false);

    if (!user) return null;

    const adminLinks = [
        { icon: LayoutDashboard, label: 'Dashboard', to: '/admin' },
        { icon: Users, label: 'Employees', to: '/admin/employees' },
        { icon: PieChart, label: 'Analytics', to: '/admin/analytics' },
        { icon: Settings, label: 'Settings', to: '/admin/settings' },
    ];

    const employeeLinks = [
        { icon: LayoutDashboard, label: 'Dashboard', to: '/employee' },
        { icon: MessageSquare, label: 'My Reports', to: '/employee/reports' },
        { icon: Settings, label: 'Settings', to: '/employee/settings' },
    ];

    const links = user.role === 'admin' ? adminLinks : employeeLinks;

    return (
        <motion.div
            animate={{ width: collapsed ? 80 : 260 }}
            className="h-screen bg-secondary-900 text-white flex flex-col border-r border-secondary-800 transition-all duration-300 relative"
        >
            {/* Toggle Button */}
            <button
                onClick={() => setCollapsed(!collapsed)}
                className="absolute -right-3 top-8 bg-primary text-white rounded-full p-1 shadow-md hover:bg-primary-600 transition-colors z-50"
            >
                {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>

            {/* Logo area */}
            <div className="h-16 flex items-center gap-3 px-6 border-b border-secondary-800">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="font-bold text-white text-lg">Z</span>
                </div>
                {!collapsed && (
                    <span className="font-bold text-lg tracking-wide">ZEDNY.AI</span>
                )}
            </div>

            {/* Navigation */}
            <div className="flex-1 py-6 px-3 space-y-1">
                {links.map((link) => (
                    <NavLink
                        key={link.to}
                        to={link.to}
                        className={({ isActive }) => `
                            flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 group
                            ${isActive
                                ? 'bg-primary text-white shadow-md'
                                : 'text-secondary-400 hover:bg-secondary-800 hover:text-white'
                            }
                        `}
                    >
                        <link.icon className={`w-5 h-5 flex-shrink-0 ${collapsed ? 'mx-auto' : ''}`} />
                        {!collapsed && (
                            <span className="font-medium text-sm">{link.label}</span>
                        )}

                        {/* Tooltip for collapsed state */}
                        {collapsed && (
                            <div className="absolute left-16 bg-secondary-900 text-white text-xs px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none">
                                {link.label}
                            </div>
                        )}
                    </NavLink>
                ))}
            </div>

            {/* User Profile / Logout */}
            <div className="border-t border-secondary-800 p-4">
                <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'}`}>
                    <div className="w-9 h-9 rounded-full bg-secondary-700 flex items-center justify-center text-sm font-bold border border-secondary-600">
                        {user.name.charAt(0)}
                    </div>
                    {!collapsed && (
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{user.name}</p>
                            <p className="text-xs text-secondary-500 capitalize">{user.role}</p>
                        </div>
                    )}
                    {!collapsed && (
                        <button
                            onClick={logout}
                            className="text-secondary-500 hover:text-red-400 transition-colors"
                        >
                            <LogOut size={18} />
                        </button>
                    )}
                </div>
            </div>
        </motion.div>
    );
};
