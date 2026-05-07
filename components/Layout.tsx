
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import QuickAddModal from './QuickAddModal';

const SidebarLink: React.FC<{ to: string, icon: string, label: string, active: boolean, isAi?: boolean }> = ({ to, icon, label, active, isAi }) => (
  <Link 
    to={to} 
    className={`group flex items-center space-x-3 px-4 py-3 rounded-2xl transition-all duration-300 ${
      active 
        ? 'text-white shadow-lg'
        : 'text-slate-400 hover:bg-white/5 hover:text-white'
    }`}
    style={active ? { 
      backgroundColor: 'var(--brand-primary)',
      boxShadow: '0 10px 15px -3px var(--brand-glow)'
    } : {}}
  >
    <div className={`flex items-center justify-center w-8 h-8 rounded-lg transition-colors ${active ? 'bg-white/20' : 'bg-slate-800 group-hover:bg-slate-700'}`}>
      <i className={`fas ${icon} text-sm ${active && isAi ? 'animate-pulse' : ''}`}></i>
    </div>
    <span className="font-semibold text-sm tracking-wide">{label}</span>
    {isAi && (
      <div className="ml-auto flex items-center space-x-1 bg-white/20 px-2 py-0.5 rounded-full border border-white/10">
        <span className="w-1 h-1 bg-white rounded-full animate-ping"></span>
        <span className="text-[9px] font-black text-white uppercase tracking-tighter">Live</span>
      </div>
    )}
  </Link>
);

const Layout: React.FC<{ children: React.ReactNode; onLogout: () => void }> = ({ children, onLogout }) => {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('astrolink-theme') || 'astropilot');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('astrolink-theme', theme);
  }, [theme]);

  const menuItems = [
    { to: '/', icon: 'fa-grid-2', label: '仪表盘' },
    { to: '/customers', icon: 'fa-users-viewfinder', label: '客户管理' },
    { to: '/sales', icon: 'fa-funnel-dollar', label: '销售漏斗' },
    { to: '/marketing', icon: 'fa-megaphone', label: '营销中心' },
    { to: '/social', icon: 'fa-share-nodes', label: '社媒自动化' },
    { to: '/finance', icon: 'fa-wallet', label: '财务管理' },
    { to: '/assistant', icon: 'fa-wand-magic-sparkles', label: 'AI 助手', isAi: true },
    { to: '/analytics', icon: 'fa-chart-mixed', label: '数据分析' },
    { to: '/options', icon: 'fa-layer-group', label: '选配功能' },
  ];

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-slate-950 border-r border-white/5 transform transition-transform duration-500 lg:relative lg:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          {/* Logo Section */}
          <div className="px-8 py-10">
            <div className="flex items-center space-x-3">
              <div className="relative group">
                <div className="absolute -inset-2 bg-indigo-500/20 rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="relative h-12 w-12 bg-white rounded-2xl flex items-center justify-center shadow-2xl overflow-hidden p-2">
                  <img 
                    src="https://storage.googleapis.com/mle-hosting-p-89159159733/ais-dev-bsr4bdemmbfspvhvvxw7pm-89159159733.us-west1.run.app/attachments/7397750e-7901-4467-872f-51d023419020.png" 
                    alt="Logo" 
                    className="h-full w-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-black text-white leading-none tracking-tighter">星域领航</span>
                <span className="text-[10px] font-black text-[var(--brand-primary)] uppercase tracking-[0.2em] mt-1">AstroPilot Pro</span>
              </div>
            </div>
          </div>
          
          {/* Navigation */}
          <nav className="flex-1 px-6 space-y-1.5 overflow-y-auto custom-scrollbar">
            <div className="mb-4 px-2 text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">主菜单</div>
            {menuItems.map(item => (
              <SidebarLink 
                key={item.to} 
                {...item} 
                active={location.pathname === item.to} 
              />
            ))}
          </nav>

          {/* User Profile Section */}
          <div className="p-6 space-y-4">
            {/* Visual Lab / Theme Switcher */}
            <div className="bg-white/5 rounded-2xl p-3 border border-white/5">
              <div className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] mb-3 px-1">视觉实验室</div>
              <div className="flex items-center justify-between px-1">
                {[
                  { id: 'astropilot', color: 'bg-[#FF8C42]', label: '星辉橙' },
                  { id: 'indigo', color: 'bg-indigo-500', label: '靛蓝' },
                  { id: 'emerald', color: 'bg-emerald-500', label: '翡翠' },
                  { id: 'violet', color: 'bg-violet-500', label: '紫罗兰' }
                ].map(t => (
                  <button 
                    key={t.id}
                    onClick={() => setTheme(t.id)}
                    className={`group relative w-8 h-8 rounded-xl transition-all duration-300 ${theme === t.id ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-950 scale-110' : 'opacity-40 hover:opacity-100'}`}
                  >
                    <div className={`absolute inset-0 ${t.color} rounded-xl shadow-lg`}></div>
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                      {t.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white/5 rounded-[24px] p-4 border border-white/5 backdrop-blur-sm">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <img src="https://picsum.photos/id/64/80/80" className="w-10 h-10 rounded-xl border border-white/10" alt="Avatar" />
                  <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-slate-950"></div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white truncate">王经理</p>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">外贸部主管</p>
                </div>
                <Link to="/settings" className="text-slate-500 hover:text-white transition-colors">
                  <i className="fas fa-cog"></i>
                </Link>
              </div>
              <button
                onClick={onLogout}
                className="mt-4 w-full flex items-center justify-center space-x-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-bold text-slate-300 transition-all hover:bg-white/10 hover:text-white"
              >
                <i className="fas fa-right-from-bracket"></i>
                <span>退出登录</span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="h-20 bg-white/80 backdrop-blur-xl border-b border-slate-200 flex items-center justify-between px-8 shrink-0 z-10">
          <div className="flex items-center space-x-6 flex-1">
            <button className="lg:hidden text-slate-600" onClick={() => setIsMobileMenuOpen(true)}>
              <i className="fas fa-bars-staggered text-xl"></i>
            </button>
            
            <div className="flex-1 max-w-xl">
              <div className="relative group">
                <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors"></i>
                <input 
                  type="text" 
                  placeholder="搜索全球客户、交易、活动..." 
                  className="w-full bg-slate-100/50 border-2 border-transparent rounded-2xl py-2.5 pl-12 pr-4 focus:bg-white focus:border-indigo-500/20 focus:ring-4 focus:ring-indigo-500/5 text-sm font-medium outline-none transition-all"
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center space-x-1">
                  <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-bold text-slate-400 bg-white border border-slate-200 rounded">⌘</kbd>
                  <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-bold text-slate-400 bg-white border border-slate-200 rounded">K</kbd>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-6">
            <div className="hidden sm:flex items-center space-x-1 text-slate-400">
              <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
              <span className="text-[10px] font-bold uppercase tracking-widest">服务器在线</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <button className="relative p-2.5 text-slate-500 hover:bg-slate-100 rounded-xl transition-all active:scale-95">
                <i className="far fa-bell text-lg"></i>
                <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-indigo-500 rounded-full border-2 border-white"></span>
              </button>
              <button className="p-2.5 text-slate-500 hover:bg-slate-100 rounded-xl transition-all active:scale-95">
                <i className="far fa-question-circle text-lg"></i>
              </button>
            </div>

            <div className="h-8 w-px bg-slate-200"></div>

            <button 
              onClick={() => setIsQuickAddOpen(true)}
              className="flex items-center space-x-2 bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-2xl text-sm font-bold transition-all shadow-xl shadow-slate-900/10 active:scale-95"
            >
              <i className="fas fa-plus-circle"></i>
              <span>快速录入</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-8 bg-slate-50/30 custom-scrollbar">
          {children}
        </main>

        <QuickAddModal 
          isOpen={isQuickAddOpen} 
          onClose={() => setIsQuickAddOpen(false)} 
        />
      </div>
    </div>
  );
};

export default Layout;
