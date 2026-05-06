
import React, { useState } from 'react';
import { motion } from 'motion/react';

interface LoginPageProps {
  onLogin: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('admin@astrolink.com');
  const [password, setPassword] = useState('********');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate login
    setTimeout(() => {
      setIsLoading(false);
      onLogin();
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-600/20 rounded-full blur-[120px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 p-8 rounded-3xl shadow-2xl">
          <div className="text-center mb-10">
            <motion.div 
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg"
              style={{ background: 'linear-gradient(to br, var(--brand-primary), var(--brand-accent))', boxShadow: '0 10px 15px -3px var(--brand-glow)' }}
            >
              <i className="fas fa-compass text-white text-2xl"></i>
            </motion.div>
            <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">星域领航</h1>
            <p className="text-slate-400 text-sm uppercase tracking-widest font-semibold">AstroPilot CRM Pro</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">电子邮箱</label>
              <div className="relative">
                <i className="far fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"></i>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  placeholder="name@company.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">登录密码</label>
                <a href="#" className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">忘记密码?</a>
              </div>
              <div className="relative">
                <i className="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"></i>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <div className="flex items-center space-x-2 px-1">
              <input type="checkbox" id="remember" className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-indigo-600 focus:ring-indigo-500" defaultChecked />
              <label htmlFor="remember" className="text-sm text-slate-400">记住登录状态</label>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={isLoading}
              type="submit"
              className="w-full text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center space-x-2"
              style={{ background: 'linear-gradient(to r, var(--brand-primary), var(--brand-primary-hover))', boxShadow: '0 10px 15px -3px var(--brand-glow)' }}
            >
              {isLoading ? (
                <i className="fas fa-circle-notch animate-spin text-xl"></i>
              ) : (
                <>
                  <span>进入系统</span>
                  <i className="fas fa-sign-in-alt"></i>
                </>
              )}
            </motion.button>
          </form>

          <div className="mt-8 pt-8 border-t border-slate-800 text-center">
            <p className="text-slate-500 text-sm">还没有账号? <a href="#" className="text-indigo-400 font-semibold hover:underline">联系管理员开通</a></p>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-slate-600 text-xs tracking-widest uppercase">
            &copy; 2026 AstroPilot Intelligence. All Rights Reserved.
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
