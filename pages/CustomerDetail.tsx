
import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { analyzeCustomerSentiment, classifyCustomer, generateFollowUpMessage } from '../services/geminiService';
import { useCustomers } from '../contexts/CustomerContext';

const CustomerDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { customers, updateCustomer, addFollowUpRecord } = useCustomers();
  const [customer, setCustomer] = useState(customers.find(c => c.id === id));

  // Sync local customer state if global state changes
  useMemo(() => {
    setCustomer(customers.find(c => c.id === id));
  }, [customers, id]);
  
  const [analysis, setAnalysis] = useState<{ sentiment: string; summary: string; nextStep: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const [classification, setClassification] = useState<{ category: string; reason: string; suggestion: string } | null>(null);
  const [isClassifying, setIsClassifying] = useState(false);

  const [followUpOptions, setFollowUpOptions] = useState<{ title: string; english: string; chinese: string }[]>([]);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number>(0);
  const [isGeneratingFollowUp, setIsGeneratingFollowUp] = useState(false);
  const [followUpGoal, setFollowUpGoal] = useState('询问采购进度');
  const [isSavingFollowUp, setIsSavingFollowUp] = useState(false);
  const [isAddingRecord, setIsAddingRecord] = useState(false);
  const [newRecord, setNewRecord] = useState({
    type: 'email',
    content: '',
    goal: ''
  });

  // Get communication history for analysis from real history
  const historyText = useMemo(() => {
    if (!customer?.followUpHistory) return "暂无沟通记录";
    return customer.followUpHistory
      .map(h => `${h.date}: [${h.type}] ${h.content}`)
      .join('\n');
  }, [customer]);

  const handleAIAnalysis = async () => {
    setLoading(true);
    const result = await analyzeCustomerSentiment(historyText);
    setAnalysis(result);
    setLoading(false);
  };

  const handleClassify = async () => {
    if (!customer) return;
    setIsClassifying(true);
    const result = await classifyCustomer(customer, historyText);
    if (result) {
      setClassification(result);
      updateCustomer(customer.id, { category: result.category as 'A' | 'B' | 'C' });
    }
    setIsClassifying(false);
  };

  const handleGenerateFollowUp = async () => {
    if (!customer) return;
    setIsGeneratingFollowUp(true);
    const result = await generateFollowUpMessage(customer.name, historyText, followUpGoal);
    setFollowUpOptions(result || []);
    setSelectedOptionIndex(0);
    setIsGeneratingFollowUp(false);
  };

  const handleSaveFollowUp = () => {
    if (!customer || followUpOptions.length === 0) return;
    const selected = followUpOptions[selectedOptionIndex];
    setIsSavingFollowUp(true);
    addFollowUpRecord(customer.id, {
      date: new Date().toISOString().split('T')[0],
      type: 'email',
      content: `${selected.english}\n\n[中文翻译]\n${selected.chinese}`,
      goal: followUpGoal
    });
    setTimeout(() => {
      setFollowUpOptions([]);
      setIsSavingFollowUp(false);
    }, 500);
  };

  const handleAddRecord = () => {
    if (!customer || !newRecord.content) return;
    addFollowUpRecord(customer.id, {
      date: new Date().toISOString().split('T')[0],
      type: newRecord.type as any,
      content: newRecord.content,
      goal: newRecord.goal
    });
    setNewRecord({ type: 'email', content: '', goal: '' });
    setIsAddingRecord(false);
  };

  if (!customer) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <h2 className="text-xl font-bold text-slate-900">未找到客户</h2>
        <Link to="/customers" className="text-orange-600 mt-4 hover:underline">返回列表</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-20">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link to="/customers" className="p-2 hover:bg-slate-200 rounded-full text-slate-500 transition-colors">
            <i className="fas fa-arrow-left"></i>
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">客户详情</h1>
        </div>
        <div className="flex space-x-2">
          <button 
            onClick={handleClassify}
            disabled={isClassifying}
            className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-bold hover:bg-slate-50 transition-all flex items-center shadow-sm"
          >
            {isClassifying ? <i className="fas fa-circle-notch fa-spin mr-2"></i> : <i className="fas fa-tags mr-2 text-orange-500"></i>}
            AI 自动分类
          </button>
          <button className="bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-orange-700 transition-all shadow-md">
            保存修改
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Card: Customer Basic Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-full -mr-16 -mt-16 opacity-50"></div>
            
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-6">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 text-white flex items-center justify-center text-3xl font-bold shadow-lg">
                  {customer.name.charAt(0)}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">{customer.name}</h2>
                  <p className="text-slate-500 font-medium">{customer.company}</p>
                  <div className="mt-2 flex items-center space-x-3">
                    <span className="flex items-center text-xs text-slate-400">
                      <i className="fas fa-map-marker-alt mr-1"></i> {customer.country}
                    </span>
                    <span className="flex items-center text-xs text-slate-400">
                      <i className="fas fa-industry mr-1"></i> {customer.industry || '未设置行业'}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      customer.category === 'A' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' :
                      customer.category === 'B' ? 'bg-orange-100 text-orange-700 border border-orange-200' : 'bg-slate-100 text-slate-700 border border-slate-200'
                    }`}>
                      {customer.category}级客户
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {classification && (
              <div className="mt-6 bg-orange-50 p-4 rounded-xl border border-orange-100 animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center space-x-2 mb-2">
                  <i className="fas fa-robot text-orange-600"></i>
                  <span className="text-xs font-bold text-orange-800 uppercase tracking-wider">AI 分类建议</span>
                </div>
                <p className="text-sm text-orange-900 font-medium mb-1">理由: {classification.reason}</p>
                <p className="text-xs text-orange-700 italic">建议: {classification.suggestion}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-8 mt-10 pt-10 border-t border-slate-100">
              <div className="space-y-4">
                <div className="flex items-center space-x-3 text-sm">
                  <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400">
                    <i className="fas fa-envelope"></i>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-400 uppercase tracking-wider font-bold">Email</p>
                    <p className="text-slate-700 font-medium truncate">{customer.email}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 text-sm">
                  <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400">
                    <i className="fas fa-phone"></i>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-400 uppercase tracking-wider font-bold">Phone</p>
                    <p className="text-slate-700 font-medium truncate">{customer.phone}</p>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center space-x-3 text-sm">
                  <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400">
                    <i className="fas fa-share-nodes"></i>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-400 uppercase tracking-wider font-bold">Social Media</p>
                    <p className="text-slate-700 font-medium truncate">{customer.socialMedia || '未设置'}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 text-sm">
                  <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400">
                    <i className="fas fa-calendar"></i>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-400 uppercase tracking-wider font-bold">Last Follow-up</p>
                    <p className="text-slate-700 font-medium truncate">{customer.lastContact}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">沟通历史回顾</h3>
              <button 
                onClick={() => setIsAddingRecord(true)}
                className="text-xs text-orange-600 font-bold hover:underline"
              >
                添加记录
              </button>
            </div>
            <div className="space-y-4">
              {customer.followUpHistory && customer.followUpHistory.length > 0 ? (
                customer.followUpHistory.map((record) => (
                  <div key={record.id} className="relative pl-6 border-l-2 border-slate-100 pb-4 last:pb-0">
                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-white border-2 border-orange-500"></div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-slate-400">{record.date}</span>
                      <span className="px-2 py-0.5 bg-slate-100 rounded text-[10px] text-slate-500 font-bold uppercase">{record.type}</span>
                    </div>
                    {record.goal && <p className="text-[10px] text-orange-600 font-bold mb-1">目标: {record.goal}</p>}
                    <p className="text-sm text-slate-600 leading-relaxed">{record.content}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-slate-400 italic text-sm">
                  暂无沟通记录
                </div>
              )}
            </div>
          </div>

          {/* Follow-up Generation */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">AI 自动跟进</h3>
              <div className="flex items-center space-x-2">
                <select 
                  value={followUpGoal}
                  onChange={(e) => setFollowUpGoal(e.target.value)}
                  className="text-xs border border-slate-200 rounded px-2 py-1 outline-none focus:ring-1 focus:ring-orange-500"
                >
                  <option>询问采购进度</option>
                  <option>提供样品折扣</option>
                  <option>邀请参加展会</option>
                  <option>节日问候</option>
                </select>
                <button 
                  onClick={handleGenerateFollowUp}
                  disabled={isGeneratingFollowUp}
                  className="bg-slate-900 text-white px-3 py-1 rounded text-xs font-bold hover:bg-slate-800 disabled:opacity-50"
                >
                  {isGeneratingFollowUp ? <i className="fas fa-circle-notch fa-spin"></i> : '生成跟进文案'}
                </button>
              </div>
            </div>
            {followUpOptions.length > 0 && (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 animate-in fade-in slide-in-from-bottom-2">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex space-x-2">
                    {followUpOptions.map((opt, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedOptionIndex(idx)}
                        className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all ${
                          selectedOptionIndex === idx
                            ? 'bg-orange-600 text-white shadow-md'
                            : 'bg-white text-slate-500 border border-slate-200 hover:border-orange-200'
                        }`}
                      >
                        {opt.title}
                      </button>
                    ))}
                  </div>
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => {
                        const selected = followUpOptions[selectedOptionIndex];
                        navigator.clipboard.writeText(`${selected.english}\n\n${selected.chinese}`);
                      }} 
                      className="text-[10px] text-orange-600 font-bold hover:underline"
                    >
                      复制全部
                    </button>
                    <button 
                      onClick={handleSaveFollowUp} 
                      disabled={isSavingFollowUp}
                      className="text-[10px] text-emerald-600 font-bold hover:underline flex items-center"
                    >
                      {isSavingFollowUp ? <i className="fas fa-circle-notch fa-spin mr-1"></i> : <i className="fas fa-save mr-1"></i>}
                      保存至记录
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">English Version</span>
                      <button 
                        onClick={() => navigator.clipboard.writeText(followUpOptions[selectedOptionIndex].english)}
                        className="text-[9px] text-blue-500 hover:underline"
                      >
                        复制英文
                      </button>
                    </div>
                    <div className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed font-sans bg-white p-3 rounded-lg border border-slate-100">
                      {followUpOptions[selectedOptionIndex].english}
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">中文翻译</span>
                      <button 
                        onClick={() => navigator.clipboard.writeText(followUpOptions[selectedOptionIndex].chinese)}
                        className="text-[9px] text-blue-500 hover:underline"
                      >
                        复制中文
                      </button>
                    </div>
                    <div className="text-sm text-slate-600 whitespace-pre-wrap leading-relaxed italic bg-orange-50/50 p-3 rounded-lg border border-orange-100/50">
                      {followUpOptions[selectedOptionIndex].chinese}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Card: AI Analysis */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-orange-600 via-orange-500 to-orange-700 p-6 rounded-2xl text-white shadow-xl shadow-orange-200">
            <div className="flex items-center space-x-2 mb-4">
              <i className="fas fa-sparkles text-xl text-orange-200 animate-pulse"></i>
              <h3 className="text-lg font-bold">Gemini 客户画像分析</h3>
            </div>
            <p className="text-orange-100 text-xs mb-6 leading-relaxed">
              基于该客户的往来邮件与沟通记录，AI 将自动分析客户情绪偏好并提供针对性建议。
            </p>
            
            <button 
              onClick={handleAIAnalysis}
              disabled={loading}
              className="w-full bg-white text-orange-600 font-bold py-3 rounded-xl hover:bg-orange-50 transition-all flex items-center justify-center space-x-2 disabled:opacity-50 shadow-lg"
            >
              {loading ? (
                <>
                  <i className="fas fa-circle-notch fa-spin"></i>
                  <span>正在深度分析中...</span>
                </>
              ) : (
                <>
                  <i className="fas fa-brain"></i>
                  <span>AI 分析画像</span>
                </>
              )}
            </button>

            {analysis && (
              <div className="mt-8 space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
                  <p className="text-xs text-orange-200 font-bold uppercase tracking-wider mb-2">成交倾向 / 情绪</p>
                  <div className="flex items-center space-x-2">
                    <span className={`w-3 h-3 rounded-full ${analysis.sentiment.includes('积极') ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]' : 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]'}`}></span>
                    <span className="font-bold text-lg">{analysis.sentiment}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs text-orange-200 font-bold uppercase tracking-wider">沟通要点总结</p>
                  <p className="text-sm leading-relaxed text-orange-50">
                    {analysis.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/10">
                  <p className="text-xs text-orange-200 font-bold uppercase tracking-wider mb-2">💡 建议下一步行动</p>
                  <div className="bg-white text-orange-700 p-3 rounded-lg text-sm font-medium shadow-sm">
                    {analysis.nextStep}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-widest text-center">快捷操作</h3>
            <div className="grid grid-cols-2 gap-3">
              <button className="p-4 bg-slate-50 hover:bg-orange-50 hover:text-orange-600 rounded-xl transition-all flex flex-col items-center space-y-2 text-slate-600">
                <i className="fas fa-envelope text-lg"></i>
                <span className="text-xs font-bold">发开发信</span>
              </button>
              <button className="p-4 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-600 rounded-xl transition-all flex flex-col items-center space-y-2 text-slate-600">
                <i className="fab fa-whatsapp text-lg"></i>
                <span className="text-xs font-bold">即时沟通</span>
              </button>
              <button className="p-4 bg-slate-50 hover:bg-amber-50 hover:text-amber-600 rounded-xl transition-all flex flex-col items-center space-y-2 text-slate-600">
                <i className="fas fa-file-invoice-dollar text-lg"></i>
                <span className="text-xs font-bold">发送报价</span>
              </button>
              <button className="p-4 bg-slate-50 hover:bg-rose-50 hover:text-rose-600 rounded-xl transition-all flex flex-col items-center space-y-2 text-slate-600">
                <i className="fas fa-user-slash text-lg"></i>
                <span className="text-xs font-bold">拉黑客户</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Add Record Modal */}
      {isAddingRecord && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">添加沟通记录</h3>
              <button onClick={() => setIsAddingRecord(false)} className="text-slate-400 hover:text-slate-600">
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">沟通方式</label>
                <select 
                  value={newRecord.type}
                  onChange={(e) => setNewRecord({...newRecord, type: e.target.value})}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
                >
                  <option value="email">邮件 (Email)</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="call">电话 (Call)</option>
                  <option value="meeting">会议 (Meeting)</option>
                  <option value="other">其他 (Other)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">沟通目标 (可选)</label>
                <input 
                  type="text"
                  value={newRecord.goal}
                  onChange={(e) => setNewRecord({...newRecord, goal: e.target.value})}
                  placeholder="例如: 询问采购进度"
                  className="w-full border border-slate-200 rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">沟通内容</label>
                <textarea 
                  value={newRecord.content}
                  onChange={(e) => setNewRecord({...newRecord, content: e.target.value})}
                  placeholder="输入详细的沟通内容..."
                  rows={4}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all resize-none"
                />
              </div>
            </div>
            <div className="p-6 bg-slate-50 rounded-b-2xl flex space-x-3">
              <button 
                onClick={() => setIsAddingRecord(false)}
                className="flex-1 px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-white transition-all"
              >
                取消
              </button>
              <button 
                onClick={handleAddRecord}
                disabled={!newRecord.content}
                className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-xl font-bold hover:bg-orange-700 disabled:opacity-50 shadow-lg shadow-orange-200 transition-all"
              >
                保存记录
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDetail;
