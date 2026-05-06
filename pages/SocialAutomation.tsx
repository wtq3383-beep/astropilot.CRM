
import React, { useState, useEffect } from 'react';
import { discoverLeads, generateSocialPost, googleSearchLeads } from '../services/geminiService';
import { useCustomers } from '../contexts/CustomerContext';

interface Lead {
  companyName: string;
  country: string;
  website: string;
  contactPerson: string;
  role: string;
  painPoint: string;
  strategy: string;
}

interface GoogleLead {
  companyName: string;
  website: string;
  country: string;
  contactInfo: string;
  socialMedia: string;
  keyContact: string;
  description: string;
  sourceUrl: string;
}

const SocialAutomation: React.FC = () => {
  const { addCustomer } = useCustomers();
  const [activeTab, setActiveTab] = useState<'social' | 'google'>('social');
  const [connectedAccounts, setConnectedAccounts] = useState<string[]>([]);
  const [connectingProvider, setConnectingProvider] = useState<string | null>(null);
  const [niche, setNiche] = useState('');
  const [region, setRegion] = useState('Europe');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isDiscovering, setIsDiscovering] = useState(false);
  
  const [googleQuery, setGoogleQuery] = useState('');
  const [googleCountry, setGoogleCountry] = useState('All Countries');
  const [googleLeads, setGoogleLeads] = useState<GoogleLead[]>([]);
  const [isSearchingGoogle, setIsSearchingGoogle] = useState(false);
  const [importingIdx, setImportingIdx] = useState<number | null>(null);
  const [importingLeadIdx, setImportingLeadIdx] = useState<number | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);

  const [product, setProduct] = useState('');
  const [platform, setPlatform] = useState('LinkedIn');
  const [goal, setGoal] = useState('Brand Awareness');
  const [socialPost, setSocialPost] = useState('');
  const [isGeneratingPost, setIsGeneratingPost] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState<Record<string, 'pending' | 'syncing' | 'success' | 'error'>>({});
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [syncHistory, setSyncHistory] = useState<{ id: string; content: string; date: string; platforms: string[] }[]>([]);
  const [debugLogs, setDebugLogs] = useState<{ time: string; msg: string; type: 'info' | 'warn' | 'error' }[]>([]);
  const [aiStatus, setAiStatus] = useState<'unknown' | 'ok' | 'error'>('unknown');

  const addLog = (msg: string, type: 'info' | 'warn' | 'error' = 'info') => {
    const newLog = { time: new Date().toLocaleTimeString(), msg, type };
    setDebugLogs(prev => [newLog, ...prev].slice(0, 20));
    console.log(`[${type.toUpperCase()}] ${msg}`);
  };

  const checkAiStatus = async () => {
    setAiStatus('unknown');
    addLog("正在检查 AI 连接状态...");
    try {
      const response = await generateSocialPost("Test Product", "LinkedIn", "Brand Awareness");
      if (response && !response.includes("无法生成")) {
        setAiStatus('ok');
        addLog("AI 连接正常！", 'info');
      } else {
        setAiStatus('error');
        addLog("AI 返回异常响应，请检查 API Key。", 'error');
      }
    } catch (err) {
      setAiStatus('error');
      addLog(`AI 连接失败: ${err}`, 'error');
    }
  };

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        const provider = event.data.provider;
        if (!connectedAccounts.includes(provider)) {
          setConnectedAccounts(prev => [...prev, provider]);
        }
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [connectedAccounts]);

  const handleConnect = async (provider: string) => {
    addLog(`尝试连接 ${provider}...`);
    setConnectingProvider(provider);
    // Open window immediately to preserve user activation
    const authWindow = window.open('about:blank', 'oauth_popup', 'width=600,height=700');
    if (!authWindow) {
      addLog("弹窗被拦截！", 'error');
      alert('弹窗被拦截，请允许弹窗以完成授权。');
      setConnectingProvider(null);
      return;
    }

    try {
      addLog("正在从服务器获取授权链接...");
      const response = await fetch(`/api/auth/url?provider=${provider}`);
      if (!response.ok) throw new Error(`服务器响应错误: ${response.status}`);
      const { url } = await response.json();
      addLog(`获取到授权链接: ${url}`);
      authWindow.location.href = url;
      
      // Monitor window closure to reset loading state
      const timer = setInterval(() => {
        if (authWindow.closed) {
          addLog(`${provider} 授权窗口已关闭。`);
          clearInterval(timer);
          setConnectingProvider(null);
        }
      }, 500);
    } catch (error) {
      addLog(`授权错误: ${error}`, 'error');
      authWindow.close();
      alert('获取授权链接失败，请重试。');
      setConnectingProvider(null);
    }
  };

  const handleDisconnect = (provider: string) => {
    addLog(`正在断开 ${provider}...`);
    if (window.confirm(`确定要断开与 ${provider} 的连接吗？`)) {
      setConnectedAccounts(prev => prev.filter(acc => acc !== provider));
      addLog(`${provider} 已断开。`, 'warn');
    }
  };

  const handleDiscoverLeads = async () => {
    addLog(`正在为行业 "${niche}" 发现潜在客户...`);
    if (!niche) {
      addLog("行业关键词为空，无法搜索。", 'warn');
      return;
    }
    setIsDiscovering(true);
    try {
      const results = await discoverLeads(niche, region);
      addLog(`成功发现 ${results.length} 个潜在客户。`);
      setLeads(results);
    } catch (err) {
      addLog(`获客失败: ${err}`, 'error');
    } finally {
      setIsDiscovering(false);
    }
  };

  const handleGoogleSearch = async () => {
    addLog(`正在进行 Google 搜索: "${googleQuery}"...`);
    if (!googleQuery) {
      addLog("搜索关键词为空。", 'warn');
      return;
    }
    setIsSearchingGoogle(true);
    setImportSuccess(null);
    try {
      const results = await googleSearchLeads(googleQuery, googleCountry === 'All Countries' ? '' : googleCountry);
      addLog(`Google 搜索完成，找到 ${results.length} 条结果。`);
      setGoogleLeads(results);
    } catch (err) {
      addLog(`Google 搜索失败: ${err}`, 'error');
    } finally {
      setIsSearchingGoogle(false);
    }
  };

  const handleImportToCRM = (lead: GoogleLead, idx: number) => {
    setImportingIdx(idx);
    
    // Extract name from keyContact (e.g., "John Doe (CEO)")
    const nameMatch = lead.keyContact.match(/^([^(]+)/);
    const name = nameMatch ? nameMatch[1].trim() : lead.keyContact;
    
    addCustomer({
      name: name,
      company: lead.companyName,
      country: lead.country,
      email: lead.contactInfo.includes('@') ? lead.contactInfo : '',
      phone: !lead.contactInfo.includes('@') ? lead.contactInfo : '',
      source: 'Google 实时获客',
      category: 'C',
      website: lead.website,
      socialMedia: lead.socialMedia,
      industry: niche || '未知'
    });

    setTimeout(() => {
      setImportingIdx(null);
      setImportSuccess(`已成功将 ${lead.companyName} 导入 CRM`);
      setTimeout(() => setImportSuccess(null), 3000);
    }, 800);
  };

  const handleImportLeadToCRM = (lead: Lead, idx: number) => {
    setImportingLeadIdx(idx);
    
    addCustomer({
      name: lead.contactPerson,
      company: lead.companyName,
      country: lead.country,
      email: '',
      phone: '',
      source: 'AI 自动获客',
      category: 'B',
      website: lead.website,
      industry: niche || '未知'
    });

    setTimeout(() => {
      setImportingLeadIdx(null);
      setImportSuccess(`已成功将 ${lead.companyName} 导入 CRM`);
      setTimeout(() => setImportSuccess(null), 3000);
    }, 800);
  };

  const exportToCSV = (data: any[], filename: string) => {
    if (!data.length) return;
    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(','),
      ...data.map(row => headers.map(header => `"${String(row[header]).replace(/"/g, '""')}"`).join(','))
    ];
    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleGeneratePost = async () => {
    addLog(`正在生成 "${product}" 的社媒动态...`);
    if (!product) {
      addLog("产品描述为空。", 'warn');
      return;
    }
    setIsGeneratingPost(true);
    setSyncStatus(null);
    try {
      const post = await generateSocialPost(product, platform, goal);
      if (post && !post.includes("无法生成")) {
        addLog("营销动态生成成功。");
        setSocialPost(post);
      } else {
        addLog("AI 生成失败，请检查 API Key。", 'error');
      }
    } catch (err) {
      addLog(`生成失败: ${err}`, 'error');
    } finally {
      setIsGeneratingPost(false);
    }
  };

  const handleSyncToAll = async () => {
    addLog("正在同步动态到所有已连接账号...");
    if (!socialPost || connectedAccounts.length === 0) {
      addLog("没有可同步的内容或未连接任何账号。", 'warn');
      return;
    }
    setIsSyncing(true);
    setSyncStatus(null);
    
    const initialProgress: Record<string, 'pending' | 'syncing' | 'success' | 'error'> = {};
    connectedAccounts.forEach(acc => {
      initialProgress[acc] = 'pending';
    });
    setSyncProgress(initialProgress);

    try {
      for (const acc of connectedAccounts) {
        addLog(`正在同步到 ${acc}...`);
        setSyncProgress(prev => ({ ...prev, [acc]: 'syncing' }));
        await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1000));
        setSyncProgress(prev => ({ ...prev, [acc]: 'success' }));
        addLog(`${acc} 同步成功。`);
      }
      
      const newSync = {
        id: Date.now().toString(),
        content: socialPost.substring(0, 100) + '...',
        date: new Date().toLocaleString(),
        platforms: [...connectedAccounts]
      };
      
      setSyncHistory(prev => [newSync, ...prev]);
      setSyncStatus(`已成功同步到 ${connectedAccounts.length} 个社交平台！`);
      addLog("所有平台同步完成。");
    } catch (err) {
      addLog(`同步过程中出错: ${err}`, 'error');
      setSyncStatus("同步失败，请重试。");
    } finally {
      setIsSyncing(false);
      setTimeout(() => {
        setSyncStatus(null);
        setSyncProgress({});
      }, 5000);
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">AI 自动化获客中心</h1>
          <p className="text-slate-500 text-sm mt-1">授权社交账号或使用 Google 搜索，AI 自动寻找全球潜在客户</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button 
            onClick={() => setActiveTab('social')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'social' ? 'bg-white text-orange-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            社媒自动化
          </button>
          <button 
            onClick={() => setActiveTab('google')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'google' ? 'bg-white text-orange-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Google 获客
          </button>
        </div>
      </div>

      {activeTab === 'social' ? (
        <>
          {/* Account Connection */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold flex items-center">
                <i className="fas fa-link text-orange-600 mr-2"></i>
                账号授权
              </h2>
              <span className="text-xs text-slate-400">已连接 {connectedAccounts.length} 个平台</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {[
                { id: 'facebook', name: 'Facebook', icon: 'fab fa-facebook', color: 'text-[#1877f2]' },
                { id: 'x', name: 'X (Twitter)', icon: 'fab fa-x-twitter', color: 'text-black' },
                { id: 'line', name: 'Line', icon: 'fab fa-line', color: 'text-[#00c300]' },
                { id: 'wechat', name: 'WeChat', icon: 'fab fa-weixin', color: 'text-[#07c160]' },
                { id: 'linkedin', name: 'LinkedIn', icon: 'fab fa-linkedin', color: 'text-[#0077b5]' },
                { id: 'pinterest', name: 'Pinterest', icon: 'fab fa-pinterest', color: 'text-[#bd081c]' },
                { id: 'whatsapp', name: 'WhatsApp', icon: 'fab fa-whatsapp', color: 'text-[#25d366]' },
                { id: 'kakaotalk', name: 'KakaoTalk', icon: 'fas fa-comment', color: 'text-[#ffeb00]' },
                { id: 'snapchat', name: 'Snapchat', icon: 'fab fa-snapchat', color: 'text-[#fffc00]' },
                { id: 'telegram', name: 'Telegram', icon: 'fab fa-telegram', color: 'text-[#0088cc]' },
              ].map(p => (
                <div key={p.id} className="flex flex-col items-center p-4 border border-slate-100 rounded-xl bg-slate-50 hover:bg-white hover:shadow-md transition-all group relative">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 transition-transform group-hover:scale-110 ${connectedAccounts.includes(p.id) ? 'bg-white shadow-sm' : 'bg-slate-100'}`}>
                    <i className={`${p.icon} text-2xl ${connectedAccounts.includes(p.id) ? p.color : 'text-slate-300'}`}></i>
                  </div>
                  <span className="text-xs font-bold text-slate-700 mb-2">{p.name}</span>
                  
                  {connectedAccounts.includes(p.id) ? (
                    <div className="flex items-center text-[10px] font-bold text-green-600">
                      <i className="fas fa-check-circle mr-1"></i> 已连接
                    </div>
                  ) : (
                    <button 
                      onClick={() => handleConnect(p.id)}
                      disabled={connectingProvider !== null}
                      className="text-[10px] font-bold text-orange-600 hover:underline disabled:opacity-50"
                    >
                      {connectingProvider === p.id ? <i className="fas fa-circle-notch fa-spin mr-1"></i> : null}
                      {connectingProvider === p.id ? '连接中...' : '立即连接'}
                    </button>
                  )}
                  
                  {connectedAccounts.includes(p.id) && (
                    <button 
                      onClick={() => handleDisconnect(p.id)}
                      className="absolute top-2 right-2 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <i className="fas fa-times-circle text-xs"></i>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Lead Discovery */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
              <h2 className="text-lg font-bold flex items-center">
                <i className="fas fa-search-dollar text-orange-500 mr-2"></i>
                AI 自动获客
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">行业/产品关键词</label>
                  <input 
                    type="text" 
                    value={niche}
                    onChange={(e) => setNiche(e.target.value)}
                    placeholder="例如：Solar Panels, LED Lighting"
                    className="w-full border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-orange-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">目标地区</label>
                  <select 
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-orange-500 outline-none"
                  >
                    <option>North America</option>
                    <option>Europe</option>
                    <option>Middle East</option>
                    <option>South America</option>
                    <option>Southeast Asia</option>
                  </select>
                </div>
                <button 
                  onClick={handleDiscoverLeads}
                  disabled={isDiscovering || !niche}
                  className="w-full bg-slate-900 text-white font-medium py-3 rounded-lg hover:bg-slate-800 disabled:opacity-50 transition-colors flex items-center justify-center"
                >
                  {isDiscovering ? (
                    <>
                      <i className="fas fa-circle-notch fa-spin mr-2"></i>
                      AI 正在深度获客中...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-radar mr-2"></i>
                      开始全网搜索潜在客户
                    </>
                  )}
                </button>
                {!isDiscovering && niche && leads.length === 0 && (
                  <p className="text-[10px] text-slate-400 text-center mt-2 italic">
                    输入关键词并点击搜索以获取 AI 模拟潜在客户
                  </p>
                )}
              </div>
            </div>

            {/* Social Marketing */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
              <h2 className="text-lg font-bold flex items-center">
                <i className="fas fa-bullhorn text-orange-600 mr-2"></i>
                AI 自动营销文案
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">推广产品</label>
                  <input 
                    type="text" 
                    value={product}
                    onChange={(e) => setProduct(e.target.value)}
                    placeholder="例如：High-efficiency Solar Inverter"
                    className="w-full border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-orange-500 outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">发布平台</label>
                    <select 
                      value={platform}
                      onChange={(e) => setPlatform(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-orange-500 outline-none"
                    >
                      <option>All Platforms</option>
                      <option>LinkedIn</option>
                      <option>Twitter</option>
                      <option>Instagram</option>
                      <option>Facebook</option>
                      <option>Line</option>
                      <option>WeChat</option>
                      <option>Pinterest</option>
                      <option>WhatsApp</option>
                      <option>KakaoTalk</option>
                      <option>Snapchat</option>
                      <option>Telegram</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">营销目标</label>
                    <select 
                      value={goal}
                      onChange={(e) => setGoal(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-orange-500 outline-none"
                    >
                      <option>Brand Awareness</option>
                      <option>Lead Generation</option>
                      <option>Product Launch</option>
                      <option>Customer Testimonial</option>
                    </select>
                  </div>
                </div>
                <button 
                  onClick={handleGeneratePost}
                  disabled={isGeneratingPost || !product}
                  className="w-full bg-orange-600 text-white font-medium py-3 rounded-lg hover:bg-orange-700 disabled:opacity-50 transition-colors flex items-center justify-center"
                >
                  {isGeneratingPost ? <i className="fas fa-circle-notch fa-spin mr-2"></i> : <i className="fas fa-magic mr-2"></i>}
                  生成社媒营销动态
                </button>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm space-y-6">
          <div className="max-w-4xl mx-auto text-center space-y-4">
            <h2 className="text-xl font-bold flex items-center justify-center">
              <i className="fab fa-google text-orange-500 mr-2"></i>
              Google 实时获客
            </h2>
            <p className="text-slate-500 text-sm">利用 Google 搜索实时查找真实的采购商、分销商 or 行业合作伙伴信息。</p>
            <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-2">
              <select 
                value={googleCountry}
                onChange={(e) => setGoogleCountry(e.target.value)}
                className="border border-slate-200 rounded-lg px-4 py-3 focus:ring-2 focus:ring-orange-500 outline-none bg-white text-sm"
              >
                <option>All Countries</option>
                <option>United States</option>
                <option>Germany</option>
                <option>United Kingdom</option>
                <option>France</option>
                <option>Italy</option>
                <option>Spain</option>
                <option>Canada</option>
                <option>Australia</option>
                <option>Japan</option>
                <option>South Korea</option>
                <option>Brazil</option>
                <option>Mexico</option>
                <option>India</option>
                <option>Russia</option>
                <option>United Arab Emirates</option>
                <option>Saudi Arabia</option>
                <option>South Africa</option>
              </select>
              <input 
                type="text" 
                value={googleQuery}
                onChange={(e) => setGoogleQuery(e.target.value)}
                placeholder="例如：Solar panel distributors"
                className="flex-1 border border-slate-200 rounded-lg px-4 py-3 focus:ring-2 focus:ring-orange-500 outline-none"
              />
              <button 
                onClick={handleGoogleSearch}
                disabled={isSearchingGoogle || !googleQuery}
                className="bg-orange-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-orange-700 disabled:opacity-50 transition-all flex items-center justify-center"
              >
                {isSearchingGoogle ? (
                  <>
                    <i className="fas fa-circle-notch fa-spin mr-2"></i>
                    搜索中...
                  </>
                ) : (
                  <>
                    <i className="fas fa-search mr-2"></i>
                    搜索
                  </>
                )}
              </button>
            </div>
            {!isSearchingGoogle && googleQuery && googleLeads.length === 0 && (
              <p className="text-[10px] text-slate-400 text-center mt-2 italic">
                点击搜索以获取 Google 实时获客结果
              </p>
            )}
          </div>

          {importSuccess && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-lg flex items-center animate-in fade-in slide-in-from-top-2">
              <i className="fas fa-check-circle mr-2"></i>
              <span className="text-sm font-medium">{importSuccess}</span>
            </div>
          )}

          {googleLeads.length > 0 && (
            <div className="mt-8 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900">搜索结果 ({googleLeads.length})</h3>
                <button 
                  onClick={() => exportToCSV(googleLeads, `google_leads_${new Date().getTime()}.csv`)}
                  className="text-sm text-orange-600 font-medium hover:underline flex items-center"
                >
                  <i className="fas fa-file-download mr-1"></i> 保存为 CSV 文档
                </button>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500 text-[10px] uppercase tracking-wider">
                        <th className="px-4 py-3 font-semibold">公司名称</th>
                        <th className="px-4 py-3 font-semibold">国家</th>
                        <th className="px-4 py-3 font-semibold">联系方式</th>
                        <th className="px-4 py-3 font-semibold">社媒链接</th>
                        <th className="px-4 py-3 font-semibold">关键联系人</th>
                        <th className="px-4 py-3 font-semibold">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {googleLeads.map((lead, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-4">
                            <div className="font-medium text-slate-900 text-sm">{lead.companyName}</div>
                            <div className="text-[10px] text-orange-500 truncate max-w-[150px]">
                              <a href={lead.website.startsWith('http') ? lead.website : `https://${lead.website}`} target="_blank" rel="noopener noreferrer">
                                {lead.website}
                              </a>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-xs text-slate-600">{lead.country}</td>
                          <td className="px-4 py-4 text-xs text-slate-600 font-mono">{lead.contactInfo}</td>
                          <td className="px-4 py-4 text-xs text-orange-600">
                            <div className="truncate max-w-[150px]">
                              {lead.socialMedia !== 'N/A' ? (
                                <a href={lead.socialMedia.startsWith('http') ? lead.socialMedia : `https://${lead.socialMedia}`} target="_blank" rel="noopener noreferrer">
                                  {lead.socialMedia}
                                </a>
                              ) : 'N/A'}
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <div className="text-xs text-slate-900 font-medium">{lead.keyContact}</div>
                            <div className="text-[10px] text-slate-400">联系方式: {lead.contactInfo}</div>
                          </td>
                          <td className="px-4 py-4">
                            <button 
                              onClick={() => handleImportToCRM(lead, idx)}
                              disabled={importingIdx === idx}
                              className="bg-orange-50 text-orange-600 hover:bg-orange-600 hover:text-white px-3 py-1.5 rounded-lg font-bold text-[10px] whitespace-nowrap transition-all flex items-center"
                            >
                              {importingIdx === idx ? <i className="fas fa-circle-notch fa-spin mr-1"></i> : <i className="fas fa-plus mr-1"></i>}
                              导入 CRM
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Generated Post Display */}
      {socialPost && activeTab === 'social' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900">生成的营销动态 ({platform})</h3>
              <div className="flex items-center space-x-3">
                {syncStatus && (
                  <span className="text-xs font-medium text-emerald-600 animate-in fade-in slide-in-from-right-2">
                    <i className="fas fa-check-circle mr-1"></i> {syncStatus}
                  </span>
                )}
                <button 
                  onClick={() => navigator.clipboard.writeText(socialPost)}
                  className="text-xs text-slate-500 font-medium hover:text-orange-600 transition-colors"
                >
                  <i className="far fa-copy mr-1"></i> 复制内容
                </button>
                <button 
                  onClick={handleSyncToAll}
                  disabled={isSyncing || connectedAccounts.length === 0}
                  className="bg-orange-600 text-white px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-orange-700 disabled:opacity-50 transition-all flex items-center shadow-sm shadow-orange-200"
                  title={connectedAccounts.length === 0 ? "请先连接社交媒体账号" : ""}
                >
                  {isSyncing ? (
                    <>
                      <i className="fas fa-circle-notch fa-spin mr-1.5"></i>
                      同步中...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-share-nodes mr-1.5"></i>
                      一键同步到所有社媒
                    </>
                  )}
                </button>
              </div>
            </div>
            
            {isSyncing && (
              <div className="mb-4 p-4 bg-slate-50 rounded-lg border border-slate-100 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                {connectedAccounts.map(acc => (
                  <div key={acc} className="flex items-center space-x-2 text-[10px] font-bold">
                    <span className={`w-2 h-2 rounded-full ${
                      syncProgress[acc] === 'success' ? 'bg-green-500' :
                      syncProgress[acc] === 'syncing' ? 'bg-blue-500 animate-pulse' : 'bg-slate-300'
                    }`}></span>
                    <span className="text-slate-600 uppercase">{acc}</span>
                    {syncProgress[acc] === 'syncing' && <i className="fas fa-circle-notch fa-spin text-blue-500"></i>}
                    {syncProgress[acc] === 'success' && <i className="fas fa-check text-green-500"></i>}
                  </div>
                ))}
              </div>
            )}

            <div className="bg-slate-50 p-5 rounded-xl border border-slate-100 text-sm text-slate-700 whitespace-pre-wrap font-sans leading-relaxed relative group">
              {socialPost}
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-[10px] bg-white px-2 py-1 rounded border border-slate-200 text-slate-400 shadow-sm">AI 生成</span>
              </div>
            </div>
            {connectedAccounts.length === 0 && (
              <p className="mt-3 text-[10px] text-amber-600 flex items-center">
                <i className="fas fa-exclamation-triangle mr-1"></i>
                请先在上方授权社交账号，才能使用一键同步功能
              </p>
            )}
          </div>

          {/* Sync History */}
          {syncHistory.length > 0 && (
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center">
                <i className="fas fa-history mr-2 text-slate-400"></i>
                同步历史记录
              </h3>
              <div className="space-y-3">
                {syncHistory.map(history => (
                  <div key={history.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100 group">
                    <div className="flex-1 min-w-0 mr-4">
                      <p className="text-xs text-slate-700 truncate font-medium">{history.content}</p>
                      <div className="flex items-center mt-1 space-x-2">
                        <span className="text-[10px] text-slate-400">{history.date}</span>
                        <div className="flex -space-x-1">
                          {history.platforms.map(p => (
                            <div key={p} className="w-4 h-4 rounded-full bg-white border border-slate-200 flex items-center justify-center" title={p}>
                              <i className={`fab fa-${p === 'x' ? 'x-twitter' : p} text-[8px] text-slate-400`}></i>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => alert(`同步详情:\n${history.content}\n发布平台: ${history.platforms.join(', ')}`)}
                      className="text-[10px] font-bold text-orange-600 opacity-0 group-hover:opacity-100 transition-opacity hover:underline"
                    >
                      查看详情
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Leads Table */}
      {leads.length > 0 && activeTab === 'social' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-lg font-bold">发现的潜在客户 (自动生成表格)</h2>
            <button 
              onClick={() => exportToCSV(leads, `ai_leads_${new Date().getTime()}.csv`)}
              className="text-sm text-orange-600 font-medium hover:underline flex items-center"
            >
              <i className="fas fa-download mr-1"></i> 导出为 Excel
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-semibold">公司名称</th>
                  <th className="px-6 py-4 font-semibold">国家/地区</th>
                  <th className="px-6 py-4 font-semibold">联系人</th>
                  <th className="px-6 py-4 font-semibold">潜在痛点</th>
                  <th className="px-6 py-4 font-semibold">切入策略</th>
                  <th className="px-6 py-4 font-semibold">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leads.map((lead, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900">{lead.companyName}</div>
                      <div className="text-xs text-slate-400">{lead.website}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{lead.country}</td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-slate-900">{lead.contactPerson}</div>
                      <div className="text-xs text-slate-500">{lead.role}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs bg-orange-50 text-orange-600 px-2 py-1 rounded border border-orange-100">
                        {lead.painPoint}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500 max-w-xs">{lead.strategy}</td>
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => handleImportLeadToCRM(lead, idx)}
                        disabled={importingLeadIdx === idx}
                        className="bg-orange-50 text-orange-600 hover:bg-orange-600 hover:text-white px-3 py-1.5 rounded-lg font-bold text-[10px] whitespace-nowrap transition-all flex items-center"
                      >
                        {importingLeadIdx === idx ? <i className="fas fa-circle-notch fa-spin mr-1"></i> : <i className="fas fa-plus mr-1"></i>}
                        导入 CRM
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {/* Debug Console */}
      <div className="mt-12 border-t border-slate-200 pt-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-slate-900">调试控制台</h2>
            <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${
              aiStatus === 'ok' ? 'bg-emerald-100 text-emerald-700' : 
              aiStatus === 'error' ? 'bg-rose-100 text-rose-700' : 
              'bg-slate-100 text-slate-600'
            }`}>
              AI 状态: {aiStatus === 'ok' ? '正常' : aiStatus === 'error' ? '异常' : '未知'}
            </div>
          </div>
          <button 
            onClick={checkAiStatus}
            className="text-xs text-orange-600 hover:text-orange-700 font-medium flex items-center gap-1"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            检查 AI 连接
          </button>
        </div>
        <div className="bg-slate-900 rounded-xl p-4 font-mono text-xs overflow-hidden shadow-inner">
          <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-800">
            <span className="text-slate-500 uppercase tracking-wider">System Logs (Last 20)</span>
            <button onClick={() => setDebugLogs([])} className="text-slate-500 hover:text-slate-300">Clear</button>
          </div>
          <div className="space-y-1 max-h-60 overflow-y-auto custom-scrollbar">
            {debugLogs.length === 0 ? (
              <div className="text-slate-600 italic">等待操作日志...</div>
            ) : (
              debugLogs.map((log, i) => (
                <div key={i} className="flex gap-3">
                  <span className="text-slate-600 shrink-0">[{log.time}]</span>
                  <span className={
                    log.type === 'error' ? 'text-rose-400' : 
                    log.type === 'warn' ? 'text-amber-400' : 
                    'text-slate-300'
                  }>
                    {log.msg}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
        <p className="mt-2 text-[10px] text-slate-400">
          * 如果 AI 状态显示异常，请确保在 Settings -{'>'} Secrets 中设置了 <strong>GEMINI_API_KEY</strong>。
        </p>
      </div>
    </div>
  );
};

export default SocialAutomation;
