
import React, { useState } from 'react';
import { motion } from 'motion/react';

const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const toggleNotification = (key: keyof typeof notifications) => {
    const newValue = !notifications[key];
    setNotifications(prev => ({ ...prev, [key]: newValue }));
    showToast(`${key === 'system' ? '系统' : key === 'email' ? '邮件' : key === 'browser' ? '浏览器' : '营销'}通知设置已${newValue ? '开启' : '关闭'}`);
  };
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleSecurityAction = (action: string) => {
    showToast(`${action} 功能正在安全加密对接中，稍后开放。`);
  };

  // Load from localStorage on init
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('user_profile');
    return saved ? JSON.parse(saved) : {
      name: '王经理',
      role: '外贸部主管',
      email: 'wang@astropilot.com',
      phone: '+86 138 8888 8888'
    };
  });

  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('user_notifications');
    return saved ? JSON.parse(saved) : {
      system: true,
      email: true,
      browser: false,
      sms: false
    };
  });

  const [language, setLanguage] = useState(() => localStorage.getItem('user_language') || 'zh-CN');
  const [timezone, setTimezone] = useState(() => localStorage.getItem('user_timezone') || 'UTC+8');

  const handleSave = () => {
    setIsSaving(true);
    // Persist to localStorage
    localStorage.setItem('user_profile', JSON.stringify(profile));
    localStorage.setItem('user_notifications', JSON.stringify(notifications));
    localStorage.setItem('user_language', language);
    localStorage.setItem('user_timezone', timezone);

    // Simulate API call
    setTimeout(() => {
      setIsSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }, 1000);
  };

  const tabs = [
    { id: 'profile', icon: 'fa-user', label: '个人资料' },
    { id: 'security', icon: 'fa-shield-halved', label: '账号安全' },
    { id: 'notifications', icon: 'fa-bell', label: '通知设置' },
    { id: 'display', icon: 'fa-display', label: '显示与主题' },
    { id: 'integrations', icon: 'fa-plug', label: '第三方集成' },
    { id: 'billing', icon: 'fa-credit-card', label: '订阅与账单' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">系统设置</h1>
          <p className="text-slate-500 text-sm mt-1">管理您的个人偏好与系统配置</p>
        </div>
        <div className="flex items-center space-x-4">
          {saveSuccess && (
            <motion.span 
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-emerald-600 text-sm font-medium flex items-center"
            >
              <i className="fas fa-check-circle mr-2"></i> 保存成功
            </motion.span>
          )}
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="bg-slate-900 text-white px-6 py-2.5 rounded-2xl text-sm font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/10 active:scale-95 disabled:opacity-50 flex items-center"
          >
            {isSaving ? <i className="fas fa-circle-notch fa-spin mr-2"></i> : null}
            {isSaving ? '正在保存...' : '保存所有更改'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Sidebar Navigation for Settings */}
        <div className="space-y-1">
          {tabs.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === item.id ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              <i className={`fas ${item.icon} w-5`}></i>
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        {/* Settings Content */}
        <div className="md:col-span-2 space-y-6">
          {activeTab === 'profile' ? (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                  <h2 className="text-lg font-bold text-slate-900">个人资料</h2>
                  <p className="text-xs text-slate-500 mt-1">更新您的头像、姓名和职位信息</p>
                </div>
                <div className="p-8 space-y-6">
                  <div className="flex items-center space-x-6">
                    <div className="relative group">
                      <img src="https://picsum.photos/id/64/120/120" className="w-24 h-24 rounded-3xl border-4 border-white shadow-xl" alt="Avatar" />
                      <button className="absolute inset-0 bg-black/40 rounded-3xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <i className="fas fa-camera text-white text-xl"></i>
                      </button>
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-lg font-bold text-slate-900">{profile.name}</h3>
                      <p className="text-sm text-slate-500">{profile.role}</p>
                      <div className="flex space-x-2">
                        <button className="text-xs font-bold text-indigo-600 hover:underline">更换头像</button>
                        <span className="text-slate-300">|</span>
                        <button className="text-xs font-bold text-rose-500 hover:underline">删除</button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">显示名称</label>
                      <input 
                        type="text" 
                        value={profile.name} 
                        onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-medium focus:bg-white focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500/20 outline-none transition-all" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">职位</label>
                      <input 
                        type="text" 
                        value={profile.role} 
                        onChange={(e) => setProfile({ ...profile, role: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-medium focus:bg-white focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500/20 outline-none transition-all" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">电子邮箱</label>
                      <input 
                        type="email" 
                        value={profile.email} 
                        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-medium focus:bg-white focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500/20 outline-none transition-all" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">手机号码</label>
                      <input 
                        type="tel" 
                        value={profile.phone} 
                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-medium focus:bg-white focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500/20 outline-none transition-all" 
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                  <h2 className="text-lg font-bold text-slate-900">偏好设置</h2>
                  <p className="text-xs text-slate-500 mt-1">自定义您的工作环境</p>
                </div>
                <div className="p-8 space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">语言</label>
                      <select 
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-medium focus:bg-white outline-none transition-all"
                      >
                        <option value="zh-CN">简体中文</option>
                        <option value="en-US">English (US)</option>
                        <option value="ja-JP">日本語</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">时区</label>
                      <select 
                        value={timezone}
                        onChange={(e) => setTimezone(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-medium focus:bg-white outline-none transition-all"
                      >
                        <option value="UTC+8">北京时间 (UTC+8)</option>
                        <option value="UTC+0">格林威治时间 (UTC+0)</option>
                        <option value="UTC-5">纽约时间 (UTC-5)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : activeTab === 'security' ? (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                  <h2 className="text-lg font-bold text-slate-900">账号安全</h2>
                  <p className="text-xs text-slate-500 mt-1">保护您的账号免受未经授权的访问</p>
                </div>
                <div className="p-8 space-y-8">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
                        <i className="fas fa-key text-indigo-600"></i>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">修改密码</p>
                        <p className="text-xs text-slate-500">定期更新密码以提高安全性</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleSecurityAction('修改密码')}
                      className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold hover:bg-slate-50 transition-all"
                    >
                      立即修改
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
                        <i className="fas fa-shield-check text-emerald-600"></i>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">两步验证 (2FA)</p>
                        <p className="text-xs text-slate-500">为您的账号添加额外的安全层</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleSecurityAction('两步验证')}
                      className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-xs font-bold hover:bg-indigo-100 transition-all"
                    >
                      开启验证
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center">
                        <i className="fas fa-mobile-screen text-slate-600"></i>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">登录设备管理</p>
                        <p className="text-xs text-slate-500">查看并管理当前登录此账号的设备</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleSecurityAction('设备管理')}
                      className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold hover:bg-slate-50 transition-all"
                    >
                      查看列表
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : activeTab === 'notifications' ? (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                  <h2 className="text-lg font-bold text-slate-900">通知设置</h2>
                  <p className="text-xs text-slate-500 mt-1">选择您希望接收通知的方式和内容</p>
                </div>
                <div className="p-8 space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-900">系统应用通知</p>
                      <p className="text-xs text-slate-500">在浏览器和移动端接收实时提醒</p>
                    </div>
                    <button 
                      onClick={() => toggleNotification('system')}
                      className={`w-12 h-6 rounded-full transition-all duration-300 relative ${notifications.system ? 'bg-indigo-500' : 'bg-slate-200'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 ${notifications.system ? 'left-7' : 'left-1'}`}></div>
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-900">邮件通知</p>
                      <p className="text-xs text-slate-500">接收重要事件的邮件摘要</p>
                    </div>
                    <button 
                      onClick={() => toggleNotification('email')}
                      className={`w-12 h-6 rounded-full transition-all duration-300 relative ${notifications.email ? 'bg-indigo-500' : 'bg-slate-200'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 ${notifications.email ? 'left-7' : 'left-1'}`}></div>
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-900">浏览器推送</p>
                      <p className="text-xs text-slate-500">即使在关闭页面时也能接收通知</p>
                    </div>
                    <button 
                      onClick={() => toggleNotification('browser')}
                      className={`w-12 h-6 rounded-full transition-all duration-300 relative ${notifications.browser ? 'bg-indigo-500' : 'bg-slate-200'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 ${notifications.browser ? 'left-7' : 'left-1'}`}></div>
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-900">短信提醒</p>
                      <p className="text-xs text-slate-500">接收紧急客户询盘的短信通知</p>
                    </div>
                    <button 
                      onClick={() => setNotifications({ ...notifications, sms: !notifications.sms })}
                      className={`w-12 h-6 rounded-full transition-all duration-300 relative ${notifications.sms ? 'bg-indigo-500' : 'bg-slate-200'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 ${notifications.sms ? 'left-7' : 'left-1'}`}></div>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-12 rounded-3xl border border-slate-200 shadow-sm text-center space-y-4"
            >
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
                <i className={`fas ${tabs.find(t => t.id === activeTab)?.icon} text-3xl text-slate-300`}></i>
              </div>
              <h2 className="text-xl font-bold text-slate-900">{tabs.find(t => t.id === activeTab)?.label}</h2>
              <p className="text-slate-500 max-w-xs mx-auto">该功能模块正在开发中，敬请期待。您可以先在“个人资料”中进行设置。</p>
            </motion.div>
          )}
        </div>
      </div>
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 duration-300 z-50">
          <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse" />
          <span className="text-sm font-medium">{toast}</span>
        </div>
      )}
    </div>
  );
};

export default Settings;
