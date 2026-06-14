import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  User,
  LogOut,
  Settings,
  ChevronDown,
  Menu,
} from 'lucide-react';
import { useMonitorStore } from '@/store/useMonitorStore';

const pageTitleMap: Record<string, string> = {
  '/dashboard': '核心看板',
  '/alerts': '预警中心',
  '/approvals': '审批中心',
  '/traceability': '批次溯源',
  '/weekly-report': '周度报告',
  '/data-report': '数据上报',
  '/system': '系统管理',
  '/system/users': '系统管理',
};

const getPageTitle = (pathname: string): string => {
  if (pathname.startsWith('/province')) {
    return '省份详情';
  }
  if (pathname.startsWith('/system')) {
    return '系统管理';
  }
  return pageTitleMap[pathname] || '药品监管系统';
};

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useMonitorStore((state) => state.user);
  const logout = useMonitorStore((state) => state.logout);
  const toggleSidebar = useMonitorStore((state) => state.toggleSidebar);
  const sidebarCollapsed = useMonitorStore((state) => state.sidebarCollapsed);
  const [searchValue, setSearchValue] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const pageTitle = getPageTitle(location.pathname);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm">
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
          title={sidebarCollapsed ? '展开侧边栏' : '折叠侧边栏'}
        >
          <Menu className="w-5 h-5 text-gray-600" />
        </button>
        <h2 className="text-xl font-semibold text-gray-800">{pageTitle}</h2>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="搜索药品、报告..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="w-64 pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
          />
        </div>

        <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200">
          <Bell className="w-5 h-5 text-gray-600" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-accent-red rounded-full"></span>
        </button>

        <div className="relative">
          <button
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            className="flex items-center gap-3 p-1.5 pr-3 rounded-lg hover:bg-gray-100 transition-colors duration-200"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-gray-800">{user?.realName || '管理员'}</p>
              <p className="text-xs text-gray-500">{user?.role?.name || '系统管理员'}</p>
            </div>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>

          {userMenuOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-card-hover border border-gray-100 py-2 z-50 animate-fade-in">
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-medium text-gray-800">{user?.realName || '管理员'}</p>
                <p className="text-xs text-gray-500 mt-0.5">{user?.organization?.name || '国家药监局'}</p>
              </div>
              <div className="py-1">
                <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-200">
                  <Settings className="w-4 h-4" />
                  <span>账户设置</span>
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-accent-red hover:bg-red-50 transition-colors duration-200"
                >
                  <LogOut className="w-4 h-4" />
                  <span>退出登录</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
