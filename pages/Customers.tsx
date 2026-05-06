
import React, { useState, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { Customer } from '../types';
import { classifyCustomer } from '../services/geminiService';
import { useCustomers } from '../contexts/CustomerContext';

const Customers: React.FC = () => {
  const { customers, addCustomer, addCustomers, updateCustomer } = useCustomers();
  const [filterCategory, setFilterCategory] = useState<'All' | 'A' | 'B' | 'C'>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isClassifyingId, setIsClassifyingId] = useState<string | null>(null);
  const [isBatchClassifying, setIsBatchClassifying] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: '',
    company: '',
    country: '',
    email: '',
    phone: '',
    source: '',
    category: 'B' as 'A' | 'B' | 'C',
    website: '',
    socialMedia: '',
    industry: ''
  });

  const handleAIClassify = async (c: Customer) => {
    setIsClassifyingId(c.id);
    // Use real history if available, otherwise mock
    const historyText = c.followUpHistory && c.followUpHistory.length > 0 
      ? c.followUpHistory.map(h => `${h.date}: ${h.content}`).join('\n')
      : "暂无详细沟通记录，仅有基础资料。";
    
    const result = await classifyCustomer(c, historyText);
    if (result) {
      updateCustomer(c.id, { category: result.category as 'A' | 'B' | 'C' });
    }
    setIsClassifyingId(null);
  };

  const handleBatchClassify = async () => {
    if (customers.length === 0) return;
    setIsBatchClassifying(true);
    
    // Process in sequence to avoid overwhelming the API
    for (const c of customers) {
      setIsClassifyingId(c.id);
      const historyText = c.followUpHistory && c.followUpHistory.length > 0 
        ? c.followUpHistory.map(h => `${h.date}: ${h.content}`).join('\n')
        : "暂无详细沟通记录。";
      
      const result = await classifyCustomer(c, historyText);
      if (result) {
        updateCustomer(c.id, { category: result.category as 'A' | 'B' | 'C' });
      }
    }
    
    setIsClassifyingId(null);
    setIsBatchClassifying(false);
    alert('AI 批量分类完成！');
  };

  const handleExportExcel = () => {
    const data = customers.map(c => ({
      '客户姓名': c.name,
      '所属公司': c.company,
      '国家/地区': c.country,
      '行业类型': c.industry || '',
      '客户网址': c.website || '',
      '来源渠道': c.source,
      '电子邮箱': c.email,
      '社媒信息': c.socialMedia || '',
      '联系电话': c.phone,
      '客户分类': c.category + '级',
      '最后跟进': c.lastContact
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Customers");
    XLSX.writeFile(wb, `Customer_List_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    console.log("Starting import for file:", file.name);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = evt.target?.result;
        const wb = XLSX.read(data, { type: 'array' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const jsonData = XLSX.utils.sheet_to_json(ws) as any[];

        console.log("Parsed JSON data:", jsonData);

        if (jsonData.length === 0) {
          alert("表格中没有找到数据，请检查文件内容。");
          return;
        }

        const toImport: any[] = [];
        jsonData.forEach(row => {
          // Flexible header mapping
          const newCust = {
            name: row['客户姓名'] || row['Name'] || row['姓名'] || '',
            company: row['所属公司'] || row['Company'] || row['公司'] || '',
            country: row['国家/地区'] || row['Country'] || row['国家'] || '',
            email: row['电子邮箱'] || row['Email'] || row['邮箱'] || '',
            phone: row['联系电话'] || row['Phone'] || row['电话'] || '',
            source: row['来源渠道'] || row['Source'] || row['来源'] || '导入',
            category: (String(row['客户分类'] || row['Category'] || row['分类'] || 'B').charAt(0).toUpperCase()) as 'A' | 'B' | 'C',
            website: row['客户网址'] || row['Website'] || row['网址'] || '',
            socialMedia: row['社媒信息'] || row['Social'] || row['社媒'] || '',
            industry: row['行业类型'] || row['Industry'] || row['行业'] || ''
          };

          // Basic validation: name and email are usually required
          if (newCust.name || newCust.email || newCust.company) {
            toImport.push(newCust);
          }
        });

        if (toImport.length > 0) {
          addCustomers(toImport);
          alert(`导入完成！成功导入 ${toImport.length} 条客户数据。`);
        } else {
          alert("未发现有效的客户数据。");
        }
        if (fileInputRef.current) fileInputRef.current.value = '';
      } catch (error) {
        console.error("Excel import error:", error);
        alert("导入失败，请确保文件格式正确（.xlsx, .xls 或 .csv）。");
      }
    };

    reader.onerror = (error) => {
      console.error("FileReader error:", error);
      alert("读取文件时出错。");
    };

    reader.readAsArrayBuffer(file);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addCustomer(formData);
    setIsModalOpen(false);
    setFormData({
      name: '',
      company: '',
      country: '',
      email: '',
      phone: '',
      source: '',
      category: 'B',
      website: '',
      socialMedia: '',
      industry: ''
    });
  };

  const filteredCustomers = useMemo(() => {
    if (filterCategory === 'All') return customers;
    return customers.filter(c => c.category === filterCategory);
  }, [customers, filterCategory]);

  const categories = [
    { label: '全部', value: 'All' as const },
    { label: 'A级核心', value: 'A' as const, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'B级普通', value: 'B' as const, color: 'text-orange-600', bg: 'bg-orange-50' },
    { label: 'C级潜在', value: 'C' as const, color: 'text-slate-600', bg: 'bg-slate-50' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">客户管理中心</h1>
          <p className="text-slate-500 text-sm">管理您的全球客户资源与合作关系</p>
        </div>
        <div className="flex space-x-2">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImportExcel} 
            className="hidden" 
            accept=".xlsx, .xls, .csv" 
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 flex items-center space-x-2 shadow-sm transition-all"
            title="导入客户表格"
          >
            <i className="fas fa-file-import text-blue-500"></i>
            <span>导入</span>
          </button>
          <button 
            onClick={handleExportExcel}
            className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 flex items-center space-x-2 shadow-sm transition-all"
            title="下载客户列表"
          >
            <i className="fas fa-file-export text-emerald-500"></i>
            <span>导出</span>
          </button>
          <button 
            onClick={handleBatchClassify}
            disabled={isBatchClassifying}
            className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 flex items-center space-x-2 shadow-sm transition-all disabled:opacity-50"
          >
            {isBatchClassifying ? (
              <i className="fas fa-circle-notch fa-spin text-orange-500"></i>
            ) : (
              <i className="fas fa-robot text-orange-500"></i>
            )}
            <span>AI 批量分类</span>
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-700 flex items-center space-x-2 shadow-sm transition-all self-start"
          >
            <i className="fas fa-plus"></i>
            <span>新建客户</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center space-x-2 bg-white p-1 rounded-xl border border-slate-200 shadow-sm w-fit">
        {categories.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setFilterCategory(cat.value)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              filterCategory === cat.value
                ? 'bg-orange-600 text-white shadow-sm'
                : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">客户名称/公司</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">国家/地区</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">行业类型</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">联系方式</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">分类</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredCustomers.length > 0 ? (
                filteredCustomers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
                          {c.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{c.name}</p>
                          <p className="text-xs text-slate-500">{c.company}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{c.country}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      <span className="px-2 py-1 bg-slate-100 rounded text-xs">{c.industry || '-'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-xs text-slate-600">{c.email}</p>
                      <p className="text-[10px] text-slate-400">{c.phone}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                          c.category === 'A' ? 'bg-emerald-100 text-emerald-700' :
                          c.category === 'B' ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {c.category}级
                        </span>
                        <button 
                          onClick={() => handleAIClassify(c)}
                          disabled={isClassifyingId === c.id}
                          className="text-slate-300 hover:text-orange-500 transition-colors"
                          title="AI 重新分类"
                        >
                          {isClassifyingId === c.id ? <i className="fas fa-circle-notch fa-spin text-xs"></i> : <i className="fas fa-robot text-xs"></i>}
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Link 
                        to={`/customers/${c.id}`}
                        className="text-orange-600 hover:text-orange-800 text-sm font-medium transition-colors"
                      >
                        查看详情
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400 italic">
                    在该分类下未找到客户
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between shrink-0">
              <h2 className="text-xl font-bold text-slate-900">新增客户资料</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">客户姓名</label>
                  <input required name="name" value={formData.name} onChange={handleInputChange} type="text" placeholder="请输入姓名" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-orange-500 outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">所属公司</label>
                  <input required name="company" value={formData.company} onChange={handleInputChange} type="text" placeholder="公司全称" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-orange-500 outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">国家/地区</label>
                  <input required name="country" value={formData.country} onChange={handleInputChange} type="text" placeholder="例如：美国" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-orange-500 outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">行业类型</label>
                  <input name="industry" value={formData.industry} onChange={handleInputChange} type="text" placeholder="如：消费电子、化工" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-orange-500 outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">客户网址</label>
                  <input name="website" value={formData.website} onChange={handleInputChange} type="text" placeholder="www.example.com" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-orange-500 outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">来源渠道</label>
                  <input required name="source" value={formData.source} onChange={handleInputChange} type="text" placeholder="如：广交会、LinkedIn" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-orange-500 outline-none" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">电子邮箱</label>
                <input required name="email" value={formData.email} onChange={handleInputChange} type="email" placeholder="example@email.com" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-orange-500 outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">社媒信息</label>
                <input name="socialMedia" value={formData.socialMedia} onChange={handleInputChange} type="text" placeholder="LinkedIn, WhatsApp ID 等" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-orange-500 outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">联系电话</label>
                  <input required name="phone" value={formData.phone} onChange={handleInputChange} type="tel" placeholder="含区号" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-orange-500 outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">客户分类</label>
                  <select name="category" value={formData.category} onChange={handleInputChange} className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-orange-500 outline-none">
                    <option value="A">A级 (核心客户)</option>
                    <option value="B">B级 (普通客户)</option>
                    <option value="C">C级 (潜在客户)</option>
                  </select>
                </div>
              </div>
              <div className="pt-4 flex space-x-3 shrink-0">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition-colors">取消</button>
                <button type="submit" className="flex-1 px-4 py-2.5 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 shadow-md transition-colors">保存客户</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;
