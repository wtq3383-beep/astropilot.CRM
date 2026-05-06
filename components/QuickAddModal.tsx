
import React, { useState } from 'react';
import { useCustomers } from '../contexts/CustomerContext';
import { DealStage, LeadStatus } from '../types';

interface QuickAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialType?: 'customer' | 'lead' | 'activity' | 'deal';
}

const QuickAddModal: React.FC<QuickAddModalProps> = ({ isOpen, onClose, initialType = 'customer' }) => {
  const { addCustomer, customers, addFollowUpRecord, addDeal } = useCustomers();
  const [activeType, setActiveType] = useState<'customer' | 'lead' | 'activity' | 'deal'>(initialType);
  
  const [customerData, setCustomerData] = useState({
    name: '',
    company: '',
    email: '',
    country: '',
    phone: '',
    source: '手动录入',
    category: 'B' as 'A' | 'B' | 'C',
    website: '',
    socialMedia: '',
    industry: ''
  });

  const [leadData, setLeadData] = useState({
    name: '',
    company: '',
    email: '',
    source: '手动录入',
    status: LeadStatus.NEW
  });

  const [activityData, setActivityData] = useState({
    customerId: '',
    date: new Date().toISOString().split('T')[0],
    type: 'email' as 'email' | 'call' | 'visit' | 'meeting' | 'social',
    content: '',
    goal: ''
  });

  const [dealData, setDealData] = useState({
    title: '',
    customerId: '',
    amount: 0,
    stage: DealStage.PROSPECTING,
    closeDate: new Date().toISOString().split('T')[0]
  });

  // Reset activeType when modal opens if initialType is provided
  React.useEffect(() => {
    if (isOpen) {
      setActiveType(initialType);
    }
  }, [isOpen, initialType]);

  const handleAddCustomer = () => {
    addCustomer(customerData);
    onClose();
    setCustomerData({
      name: '',
      company: '',
      email: '',
      country: '',
      phone: '',
      source: '手动录入',
      category: 'B',
      website: '',
      socialMedia: '',
      industry: ''
    });
  };

  const handleAddLead = () => {
    addCustomer({
      ...leadData,
      country: '未知',
      phone: '',
      category: 'C'
    });
    setLeadData({
      name: '',
      company: '',
      email: '',
      source: '手动录入',
      status: LeadStatus.NEW
    });
    onClose();
  };

  const handleAddActivity = () => {
    if (!activityData.customerId) return;
    addFollowUpRecord(activityData.customerId, {
      date: activityData.date,
      type: activityData.type,
      content: activityData.content,
      goal: activityData.goal
    });
    setActivityData({
      customerId: '',
      date: new Date().toISOString().split('T')[0],
      type: 'email',
      content: '',
      goal: ''
    });
    onClose();
  };

  const handleAddDeal = () => {
    if (!dealData.customerId) return;
    addDeal({
      title: dealData.title,
      customerId: dealData.customerId,
      amount: Number(dealData.amount),
      stage: dealData.stage,
      closeDate: dealData.closeDate
    });
    setDealData({
      title: '',
      customerId: '',
      amount: 0,
      stage: DealStage.PROSPECTING,
      closeDate: new Date().toISOString().split('T')[0]
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 backdrop-blur-md p-4">
      <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in duration-300 flex flex-col max-h-[90vh] border border-white/20">
        <div className="p-8 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/50">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">快速录入</h2>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Quick Entry System</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-all">
            <i className="fas fa-times text-lg"></i>
          </button>
        </div>
        
        <div className="p-8 space-y-8 overflow-y-auto custom-scrollbar">
          <div className="flex p-1.5 bg-slate-100 rounded-2xl border border-slate-200">
            {[
              { id: 'customer', label: '新客户', icon: 'fa-user-plus' },
              { id: 'lead', label: '新线索', icon: 'fa-bolt' },
              { id: 'activity', label: '新活动', icon: 'fa-calendar-plus' },
              { id: 'deal', label: '新交易', icon: 'fa-handshake' },
            ].map((tab) => (
                <button 
                  key={tab.id}
                  onClick={() => setActiveType(tab.id as any)}
                  className={`flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    activeType === tab.id 
                      ? 'bg-white shadow-lg' 
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                  style={activeType === tab.id ? { color: 'var(--brand-primary)', boxShadow: '0 10px 15px -3px var(--brand-glow)' } : {}}
                >
                <i className={`fas ${tab.icon} text-[10px]`}></i>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {activeType === 'customer' && (
            <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-300">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">客户姓名</label>
                  <div className="relative group">
                    <i className="fas fa-user absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[var(--brand-primary)] transition-colors"></i>
                    <input 
                      type="text" 
                      value={customerData.name}
                      onChange={(e) => setCustomerData({...customerData, name: e.target.value})}
                      placeholder="请输入姓名" 
                      className="w-full bg-slate-50 border-2 border-transparent rounded-2xl py-3 pl-12 pr-4 focus:bg-white focus:border-[var(--brand-primary)]/20 focus:ring-4 focus:ring-[var(--brand-primary)]/5 text-sm font-bold outline-none transition-all" 
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">公司名称</label>
                  <div className="relative group">
                    <i className="fas fa-building absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[var(--brand-primary)] transition-colors"></i>
                    <input 
                      type="text" 
                      value={customerData.company}
                      onChange={(e) => setCustomerData({...customerData, company: e.target.value})}
                      placeholder="公司全称" 
                      className="w-full bg-slate-50 border-2 border-transparent rounded-2xl py-3 pl-12 pr-4 focus:bg-white focus:border-[var(--brand-primary)]/20 focus:ring-4 focus:ring-[var(--brand-primary)]/5 text-sm font-bold outline-none transition-all" 
                    />
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">电子邮箱</label>
                <div className="relative group">
                  <i className="fas fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[var(--brand-primary)] transition-colors"></i>
                  <input 
                    type="email" 
                    value={customerData.email}
                    onChange={(e) => setCustomerData({...customerData, email: e.target.value})}
                    placeholder="example@email.com" 
                    className="w-full bg-slate-50 border-2 border-transparent rounded-2xl py-3 pl-12 pr-4 focus:bg-white focus:border-[var(--brand-primary)]/20 focus:ring-4 focus:ring-[var(--brand-primary)]/5 text-sm font-bold outline-none transition-all" 
                  />
                </div>
              </div>
              <div className="pt-4">
                <button 
                  onClick={handleAddCustomer} 
                  className="w-full text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all active:scale-[0.98]"
                  style={{ backgroundColor: 'var(--brand-primary)', boxShadow: '0 20px 40px var(--brand-glow)' }}
                >
                  保存并录入系统
                </button>
              </div>
            </div>
          )}

          {activeType === 'lead' && (
            <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-300">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">线索姓名</label>
                  <input 
                    type="text" 
                    value={leadData.name}
                    onChange={(e) => setLeadData({...leadData, name: e.target.value})}
                    placeholder="请输入姓名" 
                    className="w-full bg-slate-50 border-2 border-transparent rounded-2xl py-3 px-4 focus:bg-white focus:border-[var(--brand-primary)]/20 text-sm font-bold outline-none transition-all" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">公司名称</label>
                  <input 
                    type="text" 
                    value={leadData.company}
                    onChange={(e) => setLeadData({...leadData, company: e.target.value})}
                    placeholder="公司全称" 
                    className="w-full bg-slate-50 border-2 border-transparent rounded-2xl py-3 px-4 focus:bg-white focus:border-[var(--brand-primary)]/20 text-sm font-bold outline-none transition-all" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">线索状态</label>
                <select 
                  value={leadData.status}
                  onChange={(e) => setLeadData({...leadData, status: e.target.value as LeadStatus})}
                  className="w-full bg-slate-50 border-2 border-transparent rounded-2xl py-3 px-4 focus:bg-white focus:border-[var(--brand-primary)]/20 text-sm font-bold outline-none transition-all"
                >
                  {Object.values(LeadStatus).map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
              <div className="pt-4">
                <button 
                  onClick={handleAddLead} 
                  className="w-full text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all active:scale-[0.98]"
                  style={{ backgroundColor: 'var(--brand-primary)', boxShadow: '0 20px 40px var(--brand-glow)' }}
                >
                  创建新线索
                </button>
              </div>
            </div>
          )}

          {activeType === 'activity' && (
            <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-300">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">关联客户</label>
                <select 
                  value={activityData.customerId}
                  onChange={(e) => setActivityData({...activityData, customerId: e.target.value})}
                  className="w-full bg-slate-50 border-2 border-transparent rounded-2xl py-3 px-4 focus:bg-white focus:border-[var(--brand-primary)]/20 text-sm font-bold outline-none transition-all"
                >
                  <option value="">请选择客户</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.company})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">活动日期</label>
                  <input 
                    type="date" 
                    value={activityData.date}
                    onChange={(e) => setActivityData({...activityData, date: e.target.value})}
                    className="w-full bg-slate-50 border-2 border-transparent rounded-2xl py-3 px-4 focus:bg-white focus:border-[var(--brand-primary)]/20 text-sm font-bold outline-none transition-all" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">活动类型</label>
                  <select 
                    value={activityData.type}
                    onChange={(e) => setActivityData({...activityData, type: e.target.value as any})}
                    className="w-full bg-slate-50 border-2 border-transparent rounded-2xl py-3 px-4 focus:bg-white focus:border-[var(--brand-primary)]/20 text-sm font-bold outline-none transition-all"
                  >
                    <option value="email">邮件</option>
                    <option value="call">电话</option>
                    <option value="visit">拜访</option>
                    <option value="meeting">会议</option>
                    <option value="social">社媒</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">活动内容</label>
                <textarea 
                  value={activityData.content}
                  onChange={(e) => setActivityData({...activityData, content: e.target.value})}
                  placeholder="记录活动详细内容..." 
                  rows={3}
                  className="w-full bg-slate-50 border-2 border-transparent rounded-2xl py-3 px-4 focus:bg-white focus:border-[var(--brand-primary)]/20 text-sm font-bold outline-none transition-all resize-none" 
                />
              </div>
              <div className="pt-4">
                <button 
                  onClick={handleAddActivity} 
                  disabled={!activityData.customerId}
                  className="w-full text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ backgroundColor: 'var(--brand-primary)', boxShadow: '0 20px 40px var(--brand-glow)' }}
                >
                  记录活动
                </button>
              </div>
            </div>
          )}

          {activeType === 'deal' && (
            <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-300">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">交易标题</label>
                <input 
                  type="text" 
                  value={dealData.title}
                  onChange={(e) => setDealData({...dealData, title: e.target.value})}
                  placeholder="例如: 500台办公椅订单" 
                  className="w-full bg-slate-50 border-2 border-transparent rounded-2xl py-3 px-4 focus:bg-white focus:border-[var(--brand-primary)]/20 text-sm font-bold outline-none transition-all" 
                />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">关联客户</label>
                  <select 
                    value={dealData.customerId}
                    onChange={(e) => setDealData({...dealData, customerId: e.target.value})}
                    className="w-full bg-slate-50 border-2 border-transparent rounded-2xl py-3 px-4 focus:bg-white focus:border-[var(--brand-primary)]/20 text-sm font-bold outline-none transition-all"
                  >
                    <option value="">请选择客户</option>
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.company})</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">交易金额 (¥)</label>
                  <input 
                    type="number" 
                    value={dealData.amount}
                    onChange={(e) => setDealData({...dealData, amount: Number(e.target.value)})}
                    className="w-full bg-slate-50 border-2 border-transparent rounded-2xl py-3 px-4 focus:bg-white focus:border-[var(--brand-primary)]/20 text-sm font-bold outline-none transition-all" 
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">交易阶段</label>
                  <select 
                    value={dealData.stage}
                    onChange={(e) => setDealData({...dealData, stage: e.target.value as DealStage})}
                    className="w-full bg-slate-50 border-2 border-transparent rounded-2xl py-3 px-4 focus:bg-white focus:border-[var(--brand-primary)]/20 text-sm font-bold outline-none transition-all"
                  >
                    {Object.values(DealStage).map(stage => (
                      <option key={stage} value={stage}>{stage}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">预计结案日期</label>
                  <input 
                    type="date" 
                    value={dealData.closeDate}
                    onChange={(e) => setDealData({...dealData, closeDate: e.target.value})}
                    className="w-full bg-slate-50 border-2 border-transparent rounded-2xl py-3 px-4 focus:bg-white focus:border-[var(--brand-primary)]/20 text-sm font-bold outline-none transition-all" 
                  />
                </div>
              </div>
              <div className="pt-4">
                <button 
                  onClick={handleAddDeal} 
                  disabled={!dealData.customerId || !dealData.title}
                  className="w-full text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ backgroundColor: 'var(--brand-primary)', boxShadow: '0 20px 40px var(--brand-glow)' }}
                >
                  创建交易
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuickAddModal;
