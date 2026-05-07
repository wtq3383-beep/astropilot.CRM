import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface LandingPageProps {
  onLogin: () => void;
}

interface StoredUser {
  account: string;
  password: string;
  createdAt: string;
}

const STORAGE_KEY = 'astropilot_users';
const DEFAULT_INVITE_CODE = 'INVITE-2026';
const DEFAULT_ACCOUNT = '18030705500';
const DEFAULT_PASSWORD = '123456';

function loadUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveUsers(users: StoredUser[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

const LandingPage: React.FC<LandingPageProps> = ({ onLogin }) => {
  const [stars, setStars] = useState<{ id: number; top: string; left: string; size: number; duration: number; delay: number }[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [formData, setFormData] = useState({
    account: '',
    password: '',
    confirmPassword: '',
    inviteCode: DEFAULT_INVITE_CODE,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const newStars = Array.from({ length: 50 }).map((_, i) => ({
      id: i,
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      size: Math.random() * 2 + 1,
      duration: Math.random() * 3 + 2,
      delay: Math.random() * 5
    }));
    setStars(newStars);
  }, []);

  const helperText = useMemo(() => {
    if (mode === 'register') {
      return '首次使用请先注册账号，邀请码默认为 INVITE-2026。';
    }
    return `可直接使用演示账号 ${DEFAULT_ACCOUNT} / ${DEFAULT_PASSWORD} 登录。`;
  }, [mode]);

  const resetForm = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setMessage(null);
    setFormData({
      account: '',
      password: '',
      confirmPassword: '',
      inviteCode: DEFAULT_INVITE_CODE,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    window.setTimeout(() => {
      const users = loadUsers();
      const account = formData.account.trim();
      const password = formData.password.trim();
      const inviteCode = formData.inviteCode.trim();

      if (!account || !password) {
        setIsLoading(false);
        setMessage('请输入完整账号和密码。');
        return;
      }

      if (mode === 'register') {
        if (inviteCode !== DEFAULT_INVITE_CODE) {
          setIsLoading(false);
          setMessage('邀请码无效，请联系管理员获取正确的邀请码。');
          return;
        }

        if (password.length < 6) {
          setIsLoading(false);
          setMessage('密码至少需要 6 位。');
          return;
        }

        if (password !== formData.confirmPassword.trim()) {
          setIsLoading(false);
          setMessage('两次输入的密码不一致。');
          return;
        }

        if (users.some((user) => user.account === account) || account === DEFAULT_ACCOUNT) {
          setIsLoading(false);
          setMessage('该账号已存在，请直接登录。');
          return;
        }

        saveUsers([
          ...users,
          {
            account,
            password,
            createdAt: new Date().toISOString(),
          },
        ]);

        setIsLoading(false);
        setMessage('注册成功，请使用新账号登录。');
        setFormData({
          account,
          password: '',
          confirmPassword: '',
          inviteCode: DEFAULT_INVITE_CODE,
        });
        setMode('login');
        return;
      }

      const matchedUser =
        (account === DEFAULT_ACCOUNT && password === DEFAULT_PASSWORD) ||
        users.some((user) => user.account === account && user.password === password);

      if (!matchedUser) {
        setIsLoading(false);
        setMessage('账号或密码不正确。');
        return;
      }

      setIsLoading(false);
      onLogin();
    }, 800);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.1, filter: 'blur(20px)' }}
      transition={{ duration: 0.8 }}
      className="fixed inset-0 z-[9999] bg-[#05070A] flex flex-col items-center justify-center overflow-hidden font-sans"
    >
      <div className="absolute inset-0 pointer-events-none">
        {stars.map((star) => (
          <motion.div
            key={star.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.2, 1, 0.2], scale: [1, 1.2, 1] }}
            transition={{ duration: star.duration, repeat: Infinity, delay: star.delay, ease: 'easeInOut' }}
            className="absolute bg-white rounded-full"
            style={{
              top: star.top,
              left: star.left,
              width: `${star.size}px`,
              height: `${star.size}px`,
            }}
          />
        ))}

        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full opacity-20 blur-[120px]"
          style={{ background: 'radial-gradient(circle, var(--brand-primary) 0%, transparent 70%)' }}
        />
      </div>

      <div className="relative z-10 w-full max-w-lg px-6">
        <AnimatePresence mode="wait">
          {!showForm ? (
            <motion.div
              key="welcome"
              initial={{ opacity: 0, y: 40, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -40, scale: 0.9 }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
              className="text-center"
            >
              <div className="inline-flex items-center space-x-3 rounded-full px-4 py-1.5 text-[10px] font-black tracking-[0.3em] uppercase mb-8 border border-white/10 bg-white/5 backdrop-blur-md text-slate-400">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: 'var(--brand-accent)' }}></span>
                  <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: 'var(--brand-accent)' }}></span>
                </span>
                <span>智能外贸领航系统 · 准备启航</span>
              </div>

              <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-white mb-4 italic leading-none">
                星域领航
              </h1>
              <motion.h2
                initial={{ opacity: 0, letterSpacing: '0.5em' }}
                animate={{ opacity: 1, letterSpacing: '0.2em' }}
                transition={{ delay: 0.5, duration: 1.5 }}
                className="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[var(--brand-primary)] to-[var(--brand-accent)] uppercase mb-12"
              >
                ASTROPILOT
              </motion.h2>

              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5, duration: 1 }}>
                <button
                  onClick={() => setShowForm(true)}
                  className="group relative px-12 py-5 rounded-2xl font-black text-sm uppercase tracking-[0.2em] text-white transition-all active:scale-95 overflow-hidden"
                  style={{
                    backgroundColor: 'var(--brand-primary)',
                    boxShadow: '0 20px 50px -10px var(--brand-glow)',
                    animation: 'pulse-gold 3s infinite'
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                  <span className="relative z-10 flex items-center space-x-3">
                    <span>进入登录与注册</span>
                    <i className="fas fa-chevron-right text-white/50 group-hover:translate-x-1 transition-transform"></i>
                  </span>
                </button>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key="auth-form"
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="bg-slate-900/40 backdrop-blur-2xl border border-white/10 p-10 rounded-[40px] shadow-2xl"
            >
              <div className="text-center mb-8">
                <h3 className="text-2xl font-black text-white italic tracking-tight">
                  {mode === 'login' ? '身份验证' : '注册账号'}
                </h3>
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] mt-2">
                  {mode === 'login' ? 'Authentication Required' : 'Create Your Account'}
                </p>
              </div>

              <div className="mb-6 grid grid-cols-2 gap-2 rounded-2xl bg-white/5 p-1 border border-white/10">
                <button
                  type="button"
                  onClick={() => resetForm('login')}
                  className={`rounded-2xl px-4 py-3 text-sm font-bold transition-all ${mode === 'login' ? 'bg-[var(--brand-primary)] text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  登录
                </button>
                <button
                  type="button"
                  onClick={() => resetForm('register')}
                  className={`rounded-2xl px-4 py-3 text-sm font-bold transition-all ${mode === 'register' ? 'bg-[var(--brand-primary)] text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  注册
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                    登录账号
                  </label>
                  <div className="relative group">
                    <i className="fas fa-user absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-[var(--brand-primary)] transition-colors"></i>
                    <input
                      type="text"
                      required
                      value={formData.account}
                      onChange={(e) => setFormData({ ...formData, account: e.target.value })}
                      placeholder="请输入手机号或账号"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white text-sm font-bold outline-none focus:border-[var(--brand-primary)]/50 focus:ring-4 focus:ring-[var(--brand-primary)]/10 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                    登录密码
                  </label>
                  <div className="relative group">
                    <i className="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-[var(--brand-primary)] transition-colors"></i>
                    <input
                      type="password"
                      required
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="请输入密码"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white text-sm font-bold outline-none focus:border-[var(--brand-primary)]/50 focus:ring-4 focus:ring-[var(--brand-primary)]/10 transition-all"
                    />
                  </div>
                </div>

                {mode === 'register' && (
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                      确认密码
                    </label>
                    <div className="relative group">
                      <i className="fas fa-shield-alt absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-[var(--brand-primary)] transition-colors"></i>
                      <input
                        type="password"
                        required
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        placeholder="请再次输入密码"
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white text-sm font-bold outline-none focus:border-[var(--brand-primary)]/50 focus:ring-4 focus:ring-[var(--brand-primary)]/10 transition-all"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                    邀请码
                  </label>
                  <div className="relative group">
                    <i className="fas fa-ticket-alt absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-[var(--brand-primary)] transition-colors"></i>
                    <input
                      type="text"
                      required={mode === 'register'}
                      value={formData.inviteCode}
                      onChange={(e) => setFormData({ ...formData, inviteCode: e.target.value })}
                      placeholder="INVITE-2026"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white text-sm font-bold outline-none focus:border-[var(--brand-primary)]/50 focus:ring-4 focus:ring-[var(--brand-primary)]/10 transition-all"
                    />
                  </div>
                </div>

                <div className="rounded-2xl bg-white/5 border border-white/10 px-4 py-3 text-xs text-slate-400 leading-relaxed">
                  {helperText}
                </div>

                {message && (
                  <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-orange-300">
                    {message}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full relative group px-8 py-5 rounded-2xl font-black text-sm uppercase tracking-[0.2em] text-white transition-all active:scale-95 overflow-hidden mt-4"
                  style={{
                    backgroundColor: 'var(--brand-primary)',
                    boxShadow: '0 20px 40px -10px var(--brand-glow)'
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                  <span className="relative z-10 flex items-center justify-center space-x-3">
                    {isLoading ? (
                      <i className="fas fa-circle-notch animate-spin text-xl"></i>
                    ) : (
                      <>
                        <span>{mode === 'login' ? '验证并启航' : '创建并启航'}</span>
                        <i className={`fas ${mode === 'login' ? 'fa-rocket' : 'fa-user-plus'}`}></i>
                      </>
                    )}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="w-full text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-white transition-colors"
                >
                  返回欢迎页
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="mt-12 text-center text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em]"
        >
          © 2026 AstroPilot Intelligence · All Rights Reserved
        </motion.p>
      </div>

      <div className="absolute inset-0 pointer-events-none opacity-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1200px] h-[1200px] border border-white/20 rounded-full"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-dashed border-white/10 rounded-full animate-[spin_60s_linear_infinite]"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-px h-full bg-gradient-to-b from-transparent via-white/20 to-transparent"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
      </div>
    </motion.div>
  );
};

export default LandingPage;
