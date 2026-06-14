import { useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  AlertTriangle,
  ClipboardCheck,
  PackageSearch,
  FileBarChart,
  Upload,
  Settings,
  Pill,
} from 'lucide-react';
import { useMonitorStore } from '@/store/useMonitorStore';
import type { LucideIcon } from 'lucide-react';

type ScopeLevel = 'national' | 'provincial' | 'municipal' | 'hospital' | 'enterprise';

interface MenuItem {
  path: string;
  label: string;
  icon: LucideIcon;
  hiddenFor?: ScopeLevel[];
}

const menuItems: MenuItem[] = [
  { path: '/dashboard', label: '核心看板', icon: LayoutDashboard },
  { path: '/alerts', label: '预警中心', icon: AlertTriangle },
  { path: '/approvals', label: '审批中心', icon: ClipboardCheck, hiddenFor: ['enterprise'] },
  { path: '/traceability', label: '批次溯源', icon: PackageSearch },
  { path: '/weekly-report', label: '周度报告', icon: FileBarChart },
  { path: '/data-report', label: '数据上报', icon: Upload },
  { path: '/system/users', label: '系统管理', icon: Settings },
];

export default function Sidebar() {
  const dataScope = useMonitorStore((state) => state.dataScope);
  const sidebarCollapsed = useMonitorStore((state) => state.sidebarCollapsed);

  const visibleMenuItems = useMemo(() => {
    return menuItems.filter((item) => {
      if (!item.hiddenFor || !dataScope) return true;
      return !item.hiddenFor.includes(dataScope.level);
    });
  }, [dataScope]);

  return (
    <aside
      className={`h-screen bg-gradient-to-b from-primary-950 to-primary-900 text-white flex flex-col transition-all duration-300 ${
        sidebarCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="h-16 flex items-center gap-3 px-4 border-b border-white/10">
        <div className="w-10 h-10 bg-white/15 rounded-xl flex items-center justify-center flex-shrink-0">
          <Pill className="w-6 h-6" />
        </div>
        {!sidebarCollapsed && (
          <div className="overflow-hidden">
            <h1 className="font-bold text-lg truncate">药品监管系统</h1>
            <p className="text-xs text-gray-400 truncate">Drug Supervision Platform</p>
          </div>
        )}
      </div>

      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {visibleMenuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/dashboard'}
              className={({ isActive }) =>
                `sidebar-item ${isActive ? 'active' : ''} ${
                  sidebarCollapsed ? 'justify-center px-2' : ''
                }`
              }
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {!sidebarCollapsed && <span className="text-sm">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        {!sidebarCollapsed && (
          <div className="text-xs text-gray-400 text-center">
            <p>v1.0.0</p>
          </div>
        )}
      </div>
    </aside>
  );
}
