import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Lock,
  Shield,
  RefreshCw,
  CheckCircle,
  LogIn,
  Activity,
  FileText,
  AlertTriangle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMonitorStore } from '@/store/useMonitorStore';

const roles = [
  { value: 'national', label: '国家药监局' },
  { value: 'provincial', label: '省药监局' },
  { value: 'municipal', label: '市药监局' },
  { value: 'hospital', label: '医院药剂科' },
  { value: 'enterprise', label: '药品生产企业' },
];

export default function Login() {
  const navigate = useNavigate();
  const login = useMonitorStore((state) => state.login);
  const autoGenerateTraceWorkOrders = useMonitorStore((state) => state.autoGenerateTraceWorkOrders);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('123456');
  const [role, setRole] = useState<'national' | 'provincial' | 'municipal' | 'hospital' | 'enterprise'>('national');
  const [captcha, setCaptcha] = useState('');
  const [captchaCode, setCaptchaCode] = useState('A7K2');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  const refreshCaptcha = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let result = '';
    for (let i = 0; i < 4; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaCode(result);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim()) {
      alert('请输入用户名');
      return;
    }
    if (!password.trim()) {
      alert('请输入密码');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      login(role, username);
      autoGenerateTraceWorkOrders();
      setLoading(false);
      navigate('/dashboard');
    }, 1000);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-primary-50 via-white to-primary-100 p-4">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-2xl overflow-hidden flex">
        <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-primary-700 via-primary-800 to-primary-950 p-12 flex-col justify-between relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-20 left-10 w-40 h-40 rounded-full bg-white blur-3xl"></div>
            <div className="absolute bottom-20 right-10 w-60 h-60 rounded-full bg-primary-400 blur-3xl"></div>
          </div>

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">药品不良反应</h1>
                <p className="text-primary-200 text-sm">智能监测预警系统</p>
              </div>
            </div>

            <h2 className="text-3xl font-bold text-white mb-4">
              药品安全
              <br />
              守护健康
            </h2>
            <p className="text-primary-200 leading-relaxed">
              基于大数据和人工智能的药品不良反应监测预警平台，实现药品安全风险的早发现、早预警、早处置。
            </p>
          </div>

          <div className="relative z-10 space-y-4">
            <div className="flex items-center gap-3 text-white/90">
              <div className="w-10 h-10 bg-white/15 rounded-lg flex items-center justify-center">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <p className="font-medium">实时监测</p>
                <p className="text-sm text-primary-200">全国药品不良反应数据实时采集</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-white/90">
              <div className="w-10 h-10 bg-white/15 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <p className="font-medium">智能预警</p>
                <p className="text-sm text-primary-200">AI算法自动识别异常风险信号</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-white/90">
              <div className="w-10 h-10 bg-white/15 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <p className="font-medium">追溯分析</p>
                <p className="text-sm text-primary-200">全流程追溯，辅助决策分析</p>
              </div>
            </div>
          </div>

          <p className="relative z-10 text-primary-300 text-sm">
            © 2026 国家药品监督管理局
          </p>
        </div>

        <div className="w-full md:w-1/2 p-8 md:p-12">
          <div className="max-w-md mx-auto">
            <div className="md:hidden flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-gradient-to-br from-primary-600 to-primary-800 rounded-xl flex items-center justify-center">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-neutral-dark">药品不良反应</h1>
                <p className="text-gray-500 text-xs">智能监测预警系统</p>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-neutral-dark mb-2">欢迎登录</h2>
            <p className="text-gray-500 mb-8">请输入您的账号信息登录系统</p>

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  用户角色
                </label>
                <div className="relative">
                  <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as 'national' | 'provincial' | 'municipal' | 'hospital' | 'enterprise')}
                    className={cn(
                      'w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg',
                      'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent',
                      'transition-all duration-200 bg-white'
                    )}
                  >
                    {roles.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  用户名
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="请输入用户名"
                    className={cn(
                      'w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg',
                      'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent',
                      'transition-all duration-200'
                    )}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  密码
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="请输入密码"
                    className={cn(
                      'w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg',
                      'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent',
                      'transition-all duration-200'
                    )}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  验证码
                </label>
                <div className="flex gap-3">
                  <div className="relative flex-1">
                    <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={captcha}
                      onChange={(e) => setCaptcha(e.target.value)}
                      placeholder="请输入验证码"
                      maxLength={4}
                      className={cn(
                        'w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg',
                        'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent',
                        'transition-all duration-200'
                      )}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={refreshCaptcha}
                    className={cn(
                      'px-4 py-2.5 border border-gray-300 rounded-lg',
                      'bg-gradient-to-r from-primary-50 to-primary-100',
                      'font-mono font-bold text-primary-700 text-lg tracking-widest',
                      'hover:from-primary-100 hover:to-primary-200',
                      'transition-all duration-200 select-none',
                      'min-w-[110px] flex items-center justify-center gap-2'
                    )}
                  >
                    <span>{captchaCode}</span>
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <div
                    onClick={() => setRememberMe(!rememberMe)}
                    className={cn(
                      'w-5 h-5 rounded border-2 flex items-center justify-center transition-all duration-200',
                      rememberMe
                        ? 'bg-primary-600 border-primary-600'
                        : 'border-gray-300 hover:border-primary-400'
                    )}
                  >
                    {rememberMe && (
                      <CheckCircle className="w-4 h-4 text-white" />
                    )}
                  </div>
                  <span className="text-sm text-gray-600">记住我</span>
                </label>
                <a
                  href="#"
                  className="text-sm text-primary-600 hover:text-primary-700 hover:underline"
                >
                  忘记密码？
                </a>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={cn(
                  'w-full py-3 rounded-lg font-medium text-white',
                  'bg-gradient-to-r from-primary-600 via-primary-700 to-primary-800',
                  'hover:from-primary-700 hover:via-primary-800 hover:to-primary-900',
                  'shadow-lg shadow-primary-500/30',
                  'transition-all duration-300 hover:shadow-xl hover:shadow-primary-500/40',
                  'flex items-center justify-center gap-2',
                  'disabled:opacity-70 disabled:cursor-not-allowed'
                )}
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    登录中...
                  </>
                ) : (
                  <>
                    <LogIn className="w-5 h-5" />
                    登 录
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-gray-100">
              <p className="text-center text-sm text-gray-400">
                登录即表示您同意
                <a href="#" className="text-primary-500 hover:underline">
                  {' '}
                  用户协议
                </a>{' '}
                和
                <a href="#" className="text-primary-500 hover:underline">
                  {' '}
                  隐私政策
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
