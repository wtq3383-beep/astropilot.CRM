
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface Feature {
  id: string;
  name: string;
  description: string;
  icon: string;
  enabled: boolean;
  isCustom?: boolean;
}

const Options: React.FC = () => {
  const [features, setFeatures] = useState<Feature[]>(() => {
    const saved = localStorage.getItem('astropilot-features');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'multi-lang', name: '多语言支持', description: '支持英语、日语、德语等多国语言界面切换。', icon: 'fa-language', enabled: true },
      { id: 'adv-security', name: '高级安全防护', description: '开启双重身份验证与异地登录提醒。', icon: 'fa-shield-halved', enabled: false },
      { id: 'cloud-sync', name: '实时云端同步', description: '多端数据实时同步，确保信息无缝衔接。', icon: 'fa-cloud-arrow-up', enabled: true },
      { id: 'api-access', name: 'API 开发者接口', description: '开放 RESTful API，支持第三方系统集成。', icon: 'fa-code', enabled: false },
    ];
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newFeature, setNewFeature] = useState({ name: '', description: '', icon: 'fa-rocket' });

  useEffect(() => {
    localStorage.setItem('astropilot-features', JSON.stringify(features));
  }, [features]);

  const toggleFeature = (id: string) => {
    setFeatures(features.map(f => f.id === id ? { ...f, enabled: !f.enabled } : f));
  };

  const addCustomFeature = () => {
    if (!newFeature.name) return;
    const feature: Feature = {
      id: `custom-${Date.now()}`,
      name: newFeature.name,
      description: newFeature.description || '自定义添加的功能模块。',
      icon: newFeature.icon,
      enabled: true,
      isCustom: true
    };
    setFeatures([...features, feature]);
    setNewFeature({ name: '', description: '', icon: 'fa-rocket' });
    setIsModalOpen(false);
  };

  const removeFeature = (id: string) => {
    setFeatures(features.filter(f => f.id !== id));
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight italic">选配功能 <span className="text-slate-400 not-italic font-normal ml-2">/ Options</span></h1>
          <p className="text-slate-500 mt-1 font-medium">定制您的专属领航系统，开启更多可能。</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center space-x-2 bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-2xl font-bold transition-all shadow-xl shadow-slate-900/10 active:scale-95"
        >
          <i className="fas fa-plus-circle"></i>
          <span>添加自定义功能</span>
        </button>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feature, index) => (
          <motion.div
            key={feature.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className={`group relative bg-white rounded-[32px] p-8 border-2 transition-all duration-500 ${feature.enabled ? 'border-[var(--brand-primary)]/20 shadow-xl shadow-[var(--brand-primary)]/5' : 'border-slate-100 hover:border-slate-200 shadow-sm'}`}
          >
            <div className="flex items-start justify-between mb-6">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl transition-all duration-500 ${feature.enabled ? 'bg-[var(--brand-primary)] text-white shadow-lg shadow-[var(--brand-primary)]/30 scale-110' : 'bg-slate-100 text-slate-400'}`}>
                <i className={`fas ${feature.icon}`}></i>
              </div>
              <div className="flex items-center space-x-2">
                {feature.isCustom && (
                  <button 
                    onClick={() => removeFeature(feature.id)}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all"
                  >
                    <i className="fas fa-trash-can text-xs"></i>
                  </button>
                )}
                <button 
                  onClick={() => toggleFeature(feature.id)}
                  className={`relative w-14 h-7 rounded-full transition-colors duration-300 ${feature.enabled ? 'bg-[var(--brand-primary)]' : 'bg-slate-200'}`}
                >
                  <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all duration-300 ${feature.enabled ? 'left-8' : 'left-1'}`}></div>
                </button>
              </div>
            </div>

            <h3 className={`text-xl font-black mb-2 transition-colors ${feature.enabled ? 'text-slate-900' : 'text-slate-400'}`}>{feature.name}</h3>
            <p className="text-slate-500 text-sm leading-relaxed font-medium">{feature.description}</p>

            {feature.enabled && (
              <div className="mt-6 pt-6 border-t border-slate-50 flex items-center text-[10px] font-black text-[var(--brand-primary)] uppercase tracking-widest">
                <span className="w-1.5 h-1.5 bg-[var(--brand-primary)] rounded-full mr-2 animate-pulse"></span>
                功能已激活
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
            ></motion.div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-[40px] p-10 shadow-2xl overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-[var(--brand-primary)] to-[var(--brand-accent)]"></div>
              
              <div className="mb-8">
                <h2 className="text-2xl font-black text-slate-900 italic">新增自定义功能</h2>
                <p className="text-slate-500 text-sm font-medium mt-1">扩展您的 AstroPilot 领航能力。</p>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">功能名称</label>
                  <input 
                    type="text" 
                    value={newFeature.name}
                    onChange={(e) => setNewFeature({...newFeature, name: e.target.value})}
                    placeholder="例如：智能翻译助手"
                    className="w-full bg-slate-50 border-2 border-transparent rounded-2xl py-4 px-6 focus:bg-white focus:border-[var(--brand-primary)]/20 focus:ring-4 focus:ring-[var(--brand-primary)]/5 text-sm font-bold outline-none transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">功能描述</label>
                  <textarea 
                    value={newFeature.description}
                    onChange={(e) => setNewFeature({...newFeature, description: e.target.value})}
                    placeholder="简要描述该功能的作用..."
                    rows={3}
                    className="w-full bg-slate-50 border-2 border-transparent rounded-2xl py-4 px-6 focus:bg-white focus:border-[var(--brand-primary)]/20 focus:ring-4 focus:ring-[var(--brand-primary)]/5 text-sm font-bold outline-none transition-all resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">图标选择</label>
                  <div className="grid grid-cols-5 gap-3">
                    {['fa-rocket', 'fa-bolt', 'fa-gear', 'fa-chart-line', 'fa-message', 'fa-globe', 'fa-link', 'fa-star', 'fa-heart', 'fa-shield'].map(icon => (
                      <button
                        key={icon}
                        onClick={() => setNewFeature({...newFeature, icon})}
                        className={`w-full aspect-square rounded-xl flex items-center justify-center transition-all ${newFeature.icon === icon ? 'bg-[var(--brand-primary)] text-white shadow-lg' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                      >
                        <i className={`fas ${icon}`}></i>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex space-x-4 pt-4">
                  <button 
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 px-6 py-4 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all"
                  >
                    取消
                  </button>
                  <button 
                    onClick={addCustomFeature}
                    className="flex-1 bg-slate-900 text-white px-6 py-4 rounded-2xl font-bold transition-all shadow-xl shadow-slate-900/10 active:scale-95"
                  >
                    确认添加
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Options;
