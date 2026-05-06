
import React, { useState, useRef } from 'react';
import { useCustomers } from '../contexts/CustomerContext';

interface InvoiceItem {
  description: string;
  descriptionEn: string;
  type: 'manual' | 'electric' | 'smart' | '';
  size: string;
  area?: number;
  options: string[];
  optionPrices?: Record<string, number>;
  skylight: 'louver' | 'aluminum' | 'folding' | '';
  skylightPrice?: number;
  quantity: number;
  unit: string;
  unitEn: string;
  price: number;
}

const Finance: React.FC = () => {
  const { customers } = useCustomers();
  const [selectedTemplate, setSelectedTemplate] = useState<'standard' | 'modern' | 'minimal'>('standard');
  const [selectedCustomer, setSelectedCustomer] = useState(customers[0]?.id || '');
  const [invoiceNumber, setInvoiceNumber] = useState(`INV-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}-001`);
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  
  const [items, setItems] = useState<InvoiceItem[]>([
    { 
      description: '户外凉棚', 
      descriptionEn: 'Outdoor Pergola', 
      type: 'electric',
      size: '3x3m',
      area: 9,
      options: ['防风卷帘'],
      quantity: 1, 
      unit: '套', 
      unitEn: 'Set', 
      price: 1200 
    }
  ]);

  const customer = customers.find(c => c.id === selectedCustomer);
  const subtotal = items.reduce((sum, item) => {
    const itemTotal = item.quantity * item.price;
    const skylightTotal = item.skylight ? (item.skylightPrice || 0) : 0;
    const optionsTotal = item.options.reduce((s, opt) => s + (item.optionPrices?.[opt] || 0), 0);
    return sum + itemTotal + skylightTotal + optionsTotal;
  }, 0);
  const tax = subtotal * 0.05; // Example tax
  const total = subtotal + tax;

  const companyInfo = {
    name: '成都华锦嘉宜电子商务有限公司',
    nameEn: 'Chengdu Huajin Jiayi E-commerce Co., Ltd.',
    phone: '13281468627',
    website: 'www.xcanod.com',
    address: '中国四川省成都市',
    addressEn: 'Chengdu, Sichuan Province, China',
    logo: 'https://storage.googleapis.com/mle-hosting-p-89159159733/ais-dev-bsr4bdemmbfspvhvvxw7pm-89159159733.us-west1.run.app/attachments/7397750e-7901-4467-872f-51d023419020.png'
  };

  const handlePrint = () => {
    window.print();
  };

  const addItem = () => {
    setItems([...items, { 
      description: '户外凉棚', 
      descriptionEn: 'Outdoor Pergola', 
      type: '', 
      size: '', 
      area: 0,
      options: [], 
      skylight: '',
      quantity: 1, 
      unit: '套', 
      unitEn: 'Set', 
      price: 0 
    }]);
  };

  const updateItem = (index: number, field: keyof InvoiceItem, value: any) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateOptionPrice = (itemIdx: number, option: string, price: number) => {
    const newItems = [...items];
    const item = newItems[itemIdx];
    const newOptionPrices = { ...(item.optionPrices || {}), [option]: price };
    newItems[itemIdx] = { ...item, optionPrices: newOptionPrices };
    setItems(newItems);
  };

  const optionMapping: Record<string, string> = {
    '防风卷帘': 'Windproof Roller Blinds',
    'LED灯带': 'LED Strip Lights',
    '雨水感应': 'Rain Sensor',
    '加热器': 'Heater',
    '侧边玻璃': 'Side Glass',
    '耐力板': 'Polycarbonate Sheet',
    '长城铝瓦': 'Great Wall Aluminum Tile',
    '百叶门': 'Louver Door'
  };

  const skylightMapping: Record<string, string> = {
    'louver': 'Louver Window',
    'aluminum': 'Aluminum Alloy',
    'folding': 'Folding Canopy'
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">财务管理 / Finance Management</h1>
          <p className="text-slate-500 text-sm">生成并管理您的外贸发票与账单 / Generate and manage invoices</p>
        </div>
        <div className="flex space-x-2">
          <button 
            onClick={handlePrint}
            className="bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-700 flex items-center space-x-2 shadow-sm transition-all"
          >
            <i className="fas fa-print"></i>
            <span>打印 / 下载 PDF (Print)</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 no-print">
        {/* Controls */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 border-b pb-2">配置选项 / Options</h3>
            
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">模板选择 / Template</label>
              <select 
                value={selectedTemplate}
                onChange={(e) => setSelectedTemplate(e.target.value as any)}
                className="w-full border border-slate-200 rounded-lg p-2 text-sm outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="standard">经典标准型 / Standard</option>
                <option value="modern">现代简约型 / Modern</option>
                <option value="minimal">极简专业型 / Minimal</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">选择客户 / Customer</label>
              <select 
                value={selectedCustomer}
                onChange={(e) => setSelectedCustomer(e.target.value)}
                className="w-full border border-slate-200 rounded-lg p-2 text-sm outline-none focus:ring-2 focus:ring-orange-500"
              >
                {customers.map(c => (
                  <option key={c.id} value={c.id}>{c.name} - {c.company}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">发票编号 / Invoice No.</label>
              <input 
                type="text" 
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="w-full border border-slate-200 rounded-lg p-2 text-sm outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">日期 / Date</label>
              <input 
                type="date" 
                value={invoiceDate}
                onChange={(e) => setInvoiceDate(e.target.value)}
                className="w-full border border-slate-200 rounded-lg p-2 text-sm outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 border-b pb-2">产品明细 / Items</h3>
            {items.map((item, idx) => (
              <div key={idx} className="p-3 bg-slate-50 rounded-lg space-y-3 relative border border-slate-100">
                <button 
                  onClick={() => removeItem(idx)}
                  className="absolute top-1 right-1 text-slate-300 hover:text-red-500"
                >
                  <i className="fas fa-times-circle"></i>
                </button>
                
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">产品名称 / Product Name</label>
                  <input 
                    placeholder="产品名称 (CN)" 
                    value={item.description}
                    onChange={(e) => updateItem(idx, 'description', e.target.value)}
                    className="w-full border border-slate-200 rounded p-1 text-xs"
                  />
                  <input 
                    placeholder="Description (EN)" 
                    value={item.descriptionEn}
                    onChange={(e) => updateItem(idx, 'descriptionEn', e.target.value)}
                    className="w-full border border-slate-200 rounded p-1 text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">款式 / Type</label>
                    <select 
                      value={item.type}
                      onChange={(e) => updateItem(idx, 'type', e.target.value)}
                      className="w-full border border-slate-200 rounded p-1 text-xs"
                    >
                      <option value="">选择款式</option>
                      <option value="manual">手动款 (Manual)</option>
                      <option value="electric">电动款 (Electric)</option>
                      <option value="smart">智能款 (Smart)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">尺寸 / Size</label>
                    <input 
                      placeholder="如: 3x4m" 
                      value={item.size}
                      onChange={(e) => updateItem(idx, 'size', e.target.value)}
                      className="w-full border border-slate-200 rounded p-1 text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">天窗配置 / Skylight</label>
                  <select 
                    value={item.skylight}
                    onChange={(e) => updateItem(idx, 'skylight', e.target.value)}
                    className="w-full border border-slate-200 rounded p-1 text-xs"
                  >
                    <option value="">无 (None)</option>
                    <option value="louver">百叶窗 (Louver Window)</option>
                    <option value="aluminum">铝合金 (Aluminum Alloy)</option>
                    <option value="folding">折叠天幕 (Folding Canopy)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">选配功能 / Options</label>
                  <div className="flex flex-wrap gap-1">
                    {['防风卷帘', 'LED灯带', '雨水感应', '加热器', '侧边玻璃', '耐力板', '长城铝瓦', '百叶门'].map(opt => (
                      <button
                        key={opt}
                        onClick={() => {
                          const newOpts = item.options.includes(opt) 
                            ? item.options.filter(o => o !== opt)
                            : [...item.options, opt];
                          updateItem(idx, 'options', newOpts);
                        }}
                        className={`text-[10px] px-2 py-0.5 rounded border ${item.options.includes(opt) ? 'bg-orange-600 border-orange-600 text-white' : 'bg-white border-slate-200 text-slate-500'}`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">数量 / Qty</label>
                    <input 
                      type="number" 
                      value={item.quantity}
                      onChange={(e) => updateItem(idx, 'quantity', parseFloat(e.target.value))}
                      className="w-full border border-slate-200 rounded p-1 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">单价 / Price</label>
                    <input 
                      type="number" 
                      value={item.price}
                      onChange={(e) => updateItem(idx, 'price', parseFloat(e.target.value))}
                      className="w-full border border-slate-200 rounded p-1 text-xs"
                    />
                  </div>
                  <div className="flex items-end justify-end pb-1">
                    <div className="text-xs font-bold text-orange-600">
                      ${(item.quantity * item.price).toFixed(2)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <button 
              onClick={addItem}
              className="w-full py-2 border-2 border-dashed border-slate-200 rounded-lg text-slate-400 hover:border-orange-400 hover:text-orange-500 transition-all text-xs font-bold"
            >
              + 添加产品 / Add Item
            </button>
          </div>
        </div>

        {/* Preview Area */}
        <div className="lg:col-span-3 bg-slate-200 p-8 rounded-xl overflow-auto min-h-[800px] flex justify-center">
          <div id="invoice-preview" className={`bg-white shadow-2xl w-[210mm] min-h-[297mm] p-[15mm] text-slate-800 font-sans flex flex-col ${
            selectedTemplate === 'standard' ? 'border-t-8 border-orange-500' : 
            selectedTemplate === 'modern' ? 'border-l-[12px] border-orange-600' : 
            'border border-slate-100'
          }`}>
            <div className="mb-4 text-[10px] text-orange-500 font-bold no-print italic">
              <i className="fas fa-edit mr-1"></i> Tip: You can click on the text in the preview to edit it directly / 提示：您可以直接点击预览中的文字进行编辑
            </div>
            
            {selectedTemplate === 'standard' && (
              <>
                {/* English Version Section */}
                <div className="flex-grow">
                  {/* Header with Logo and Company Info */}
                  <div className="flex justify-between items-center mb-1 pb-1 border-b border-slate-100">
                    <div className="w-1/2">
                      <img src={companyInfo.logo} alt="XCANOD Logo" className="h-24 w-auto object-contain" referrerPolicy="no-referrer" />
                    </div>
                    <div className="w-2/3 text-right">
                      <h2 contentEditable suppressContentEditableWarning className="text-sm font-black text-slate-900 uppercase outline-none focus:bg-orange-50">{companyInfo.nameEn}</h2>
                      <div className="mt-2 text-xs space-y-1 text-slate-500">
                        <p><i className="fas fa-map-marker-alt mr-1 text-orange-500"></i> <span contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">{companyInfo.addressEn}</span></p>
                        <p><i className="fas fa-phone mr-1 text-orange-500"></i> <span contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">{companyInfo.phone}</span></p>
                        <p><i className="fas fa-globe mr-1 text-orange-500"></i> <span contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">{companyInfo.website}</span></p>
                      </div>
                    </div>
                  </div>

                  {/* Centered Title */}
                  <div className="text-center mb-1">
                    <h1 contentEditable suppressContentEditableWarning className="text-2xl font-black text-slate-900 tracking-[0.2em] uppercase outline-none focus:bg-orange-50 border-y-2 border-slate-900 py-1 inline-block px-12">PROFORMA INVOICE</h1>
                  </div>

                  {/* Invoice Info and Bill To */}
                  <div className="grid grid-cols-2 gap-12 mb-2">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-[10px] font-black text-orange-500 uppercase tracking-widest mb-2 border-b border-orange-100 pb-1">BILL TO</h3>
                        {customer ? (
                          <div className="space-y-1">
                            <p contentEditable suppressContentEditableWarning className="font-bold text-slate-900 text-lg outline-none focus:bg-orange-50">{customer.name}</p>
                            <p contentEditable suppressContentEditableWarning className="text-sm font-medium text-slate-700 outline-none focus:bg-orange-50">{customer.company}</p>
                            <p contentEditable suppressContentEditableWarning className="text-xs text-slate-500 outline-none focus:bg-orange-50">{customer.country}</p>
                            <p contentEditable suppressContentEditableWarning className="text-xs text-slate-500 outline-none focus:bg-orange-50">{customer.email}</p>
                            <p contentEditable suppressContentEditableWarning className="text-xs text-slate-500 outline-none focus:bg-orange-50">{customer.phone}</p>
                          </div>
                        ) : (
                          <p className="text-slate-300 italic">No customer selected</p>
                        )}
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="bg-slate-50 p-4 rounded-lg border-l-4 border-orange-500">
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <p className="font-bold text-slate-500 uppercase text-[10px]">Invoice No:</p>
                          <p contentEditable suppressContentEditableWarning className="font-bold text-slate-900 outline-none focus:bg-orange-50">{invoiceNumber}</p>
                          <p className="font-bold text-slate-500 uppercase text-[10px]">Date:</p>
                          <p contentEditable suppressContentEditableWarning className="font-bold text-slate-900 outline-none focus:bg-orange-50">{invoiceDate}</p>
                        </div>
                      </div>
                      <div>
                        <h3 className="text-[10px] font-black text-orange-500 uppercase tracking-widest mb-2 border-b border-orange-100 pb-1">PAYMENT INFO</h3>
                        <div className="space-y-1 text-[10px] text-slate-600">
                          <p><span className="font-bold">Bank:</span> <span contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">Industrial and Commercial Bank of China</span></p>
                          <p><span className="font-bold">SWIFT:</span> <span contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">ICBKCNBJXXX</span></p>
                          <p><span className="font-bold">Account:</span> <span contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">6222 0000 0000 0000 000</span></p>
                          <p><span className="font-bold">Beneficiary:</span> <span contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">{companyInfo.nameEn}</span></p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Table */}
                  <table className="w-full mb-2 border-collapse">
                    <thead>
                      <tr className="bg-slate-900 text-white text-left">
                        <th className="px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider w-10 border-r border-slate-700">No.</th>
                        <th className="px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider">Description</th>
                        <th className="px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-center w-20 border-x border-slate-700">Area (m²)</th>
                        <th className="px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-center w-20 border-x border-slate-700">Qty</th>
                        <th className="px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-right w-28 border-x border-slate-700">Price</th>
                        <th className="px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-right w-28">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 border-x border-b border-slate-200">
                      {(() => {
                        let serialNo = 1;

                        return items.map((item, i) => (
                          <React.Fragment key={i}>
                            {/* Main Product Row */}
                            <tr className="hover:bg-orange-50/30 align-top group">
                              <td className="px-3 py-2 text-xs text-slate-400 font-mono border-r border-slate-100 relative">
                                {serialNo++}
                                <button 
                                  onClick={() => removeItem(i)}
                                  className="absolute -left-6 top-2 text-red-500 opacity-0 group-hover:opacity-100 no-print transition-opacity"
                                  title="Remove Item"
                                >
                                  <i className="fas fa-minus-circle"></i>
                                </button>
                              </td>
                              <td className="px-3 py-2">
                                <p contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'descriptionEn', e.currentTarget.innerText)} className="font-bold text-slate-900 outline-none focus:bg-orange-50 text-xs">{item.descriptionEn}</p>
                                <div className="mt-0.5 text-[9px] text-slate-500 space-y-0.5">
                                  {item.type && <p><span className="font-bold">Type:</span> <span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'type', e.currentTarget.innerText.toLowerCase() as any)} className="outline-none focus:bg-orange-50">{item.type.charAt(0).toUpperCase() + item.type.slice(1)}</span></p>}
                                  {item.size && <p><span className="font-bold">Size:</span> <span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'size', e.currentTarget.innerText)} className="outline-none focus:bg-orange-50">{item.size}</span></p>}
                                </div>
                              </td>
                              <td className="px-3 py-2 text-center text-xs border-x border-slate-100">
                                <span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'area', parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:bg-orange-50">{item.area || 0}</span>
                              </td>
                              <td className="px-3 py-2 text-center text-xs border-x border-slate-100">
                                <span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'quantity', parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:bg-orange-50">{item.quantity}</span> <span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'unitEn', e.currentTarget.innerText)} className="outline-none focus:bg-orange-50">{item.unitEn}</span>
                              </td>
                              <td className="px-3 py-2 text-right text-xs font-mono border-x border-slate-100">$<span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'price', parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:bg-orange-50">{item.price.toFixed(2)}</span></td>
                              <td className="px-3 py-2 text-right text-xs font-bold font-mono">$<span className="outline-none focus:bg-orange-50">{(item.quantity * item.price).toFixed(2)}</span></td>
                            </tr>

                            {/* Skylight Row */}
                            {item.skylight && (
                              <tr className="hover:bg-orange-50/30 align-top bg-slate-50/30">
                                <td className="px-3 py-1 text-[9px] text-slate-400 font-mono border-r border-slate-100">{serialNo++}</td>
                                <td className="px-3 py-1">
                                  <p contentEditable suppressContentEditableWarning className="text-[10px] text-slate-700 outline-none focus:bg-orange-50 italic">Skylight: {skylightMapping[item.skylight]}</p>
                                </td>
                                <td className="px-3 py-1 border-x border-slate-100"></td>
                                <td className="px-3 py-1 text-center text-[10px] text-slate-400 italic border-x border-slate-100">
                                  <span contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">Incl.</span>
                                </td>
                                <td className="px-3 py-1 text-right text-[10px] text-slate-400 italic border-x border-slate-100">
                                  $<span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'skylightPrice', parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:bg-orange-50">{(item.skylightPrice || 0).toFixed(2)}</span>
                                </td>
                                <td className="px-3 py-1 text-right text-[10px] text-slate-400 italic font-mono">
                                  $<span className="outline-none focus:bg-orange-50">{(item.skylightPrice || 0).toFixed(2)}</span>
                                </td>
                              </tr>
                            )}

                            {/* Option Rows */}
                            {item.options.map((opt, optIdx) => (
                              <tr key={optIdx} className="hover:bg-orange-50/30 align-top bg-slate-50/30">
                                <td className="px-3 py-1 text-[9px] text-slate-400 font-mono border-r border-slate-100">{serialNo++}</td>
                                <td className="px-3 py-1">
                                  <p contentEditable suppressContentEditableWarning className="text-[10px] text-slate-700 outline-none focus:bg-orange-50 italic">Option: {optionMapping[opt] || opt}</p>
                                </td>
                                <td className="px-3 py-1 border-x border-slate-100"></td>
                                <td className="px-3 py-1 text-center text-[10px] text-slate-400 italic border-x border-slate-100">
                                  <span contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">Incl.</span>
                                </td>
                                <td className="px-3 py-1 text-right text-[10px] text-slate-400 italic border-x border-slate-100">
                                  $<span contentEditable suppressContentEditableWarning onBlur={(e) => updateOptionPrice(i, opt, parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:bg-orange-50">{(item.optionPrices?.[opt] || 0).toFixed(2)}</span>
                                </td>
                                <td className="px-3 py-1 text-right text-[10px] text-slate-400 italic font-mono">
                                  $<span className="outline-none focus:bg-orange-50">{(item.optionPrices?.[opt] || 0).toFixed(2)}</span>
                                </td>
                              </tr>
                            ))}
                          </React.Fragment>
                        ));
                      })()}
                    </tbody>
                    <tfoot className="no-print">
                      <tr>
                        <td colSpan={6} className="py-2 text-center">
                          <button 
                            onClick={addItem}
                            className="text-slate-400 hover:text-slate-600 font-bold text-[9px] flex items-center justify-center mx-auto space-x-1"
                          >
                            <i className="fas fa-plus-circle"></i>
                            <span>Add Item / 添加项目</span>
                          </button>
                        </td>
                      </tr>
                    </tfoot>
                  </table>

                  {/* Summary Table with Serial Numbers */}
                  <div className="flex justify-end mb-2">
                    <table className="w-64 border-collapse border border-slate-200">
                      <thead>
                        <tr className="bg-slate-100 text-[8px] uppercase font-bold text-slate-500">
                          <th className="px-2 py-0.5 border-r border-slate-200 w-8">No.</th>
                          <th className="px-2 py-0.5 text-left">Summary Item</th>
                          <th className="px-2 py-0.5 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-slate-100">
                          <td className="py-1 px-2 text-center text-[9px] text-slate-400 border-r border-slate-100">S1</td>
                          <td className="py-1 px-2 text-[10px] text-slate-600 font-medium">Subtotal:</td>
                          <td className="py-1 px-2 text-right font-mono text-[10px]">$<span contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">{subtotal.toFixed(2)}</span></td>
                        </tr>
                        <tr className="border-b border-slate-100">
                          <td className="py-1 px-2 text-center text-[9px] text-slate-400 border-r border-slate-100">S2</td>
                          <td className="py-1 px-2 text-[10px] text-slate-600 font-medium">Tax (5%):</td>
                          <td className="py-1 px-2 text-right font-mono text-[10px]">$<span contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">{tax.toFixed(2)}</span></td>
                        </tr>
                        <tr className="bg-orange-500 text-white">
                          <td className="py-2 px-2 text-center text-[9px] font-bold border-r border-orange-400">S3</td>
                          <td className="py-2 px-2 font-black uppercase tracking-tighter text-xs">TOTAL AMOUNT:</td>
                          <td className="py-2 px-2 text-right font-black font-mono text-base">$<span contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">{total.toFixed(2)}</span></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Chinese Translation Section - Integrated at the bottom */}
                <div className="border-t-4 border-slate-900 pt-2 mt-2 bg-slate-50/50 p-4 rounded-b-lg">
                  <div className="flex justify-between items-center mb-4">
                    <div className="w-1/2">
                      <img src={companyInfo.logo} alt="XCANOD Logo" className="h-12 w-auto object-contain" referrerPolicy="no-referrer" />
                    </div>
                    <div className="w-2/3 text-right">
                      <h2 contentEditable suppressContentEditableWarning className="text-[10px] font-bold text-slate-700 outline-none focus:bg-orange-50">{companyInfo.name}</h2>
                      <p className="text-[8px] text-slate-500">地址: <span contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">{companyInfo.address}</span> | 电话: <span contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">{companyInfo.phone}</span></p>
                    </div>
                  </div>

                  <div className="text-center mb-1">
                    <h1 contentEditable suppressContentEditableWarning className="text-sm font-bold tracking-[0.5em] text-slate-800 outline-none focus:bg-orange-50 border-y border-slate-200 py-0.5 inline-block px-6">形式发票 (中文对照翻译)</h1>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-1 text-[9px]">
                    <div className="space-y-0.5">
                      <p className="font-bold text-slate-400 uppercase tracking-widest border-b pb-0.5 mb-0.5">付款人</p>
                      {customer ? (
                        <div className="text-slate-600">
                          <p contentEditable suppressContentEditableWarning className="font-bold outline-none focus:bg-orange-50">{customer.name}</p>
                          <p contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">{customer.company}</p>
                        </div>
                      ) : (
                        <p className="italic">未选择客户</p>
                      )}
                    </div>
                    <div className="text-right space-y-0.5">
                      <p className="font-bold text-slate-400 uppercase tracking-widest border-b pb-0.5 mb-0.5">发票详情</p>
                      <p>编号: <span contentEditable suppressContentEditableWarning className="font-bold outline-none focus:bg-orange-50">{invoiceNumber}</span></p>
                      <p>日期: <span contentEditable suppressContentEditableWarning className="font-bold outline-none focus:bg-orange-50">{invoiceDate}</span></p>
                    </div>
                  </div>

                  <table className="w-full mb-2 text-[8px] border-collapse border border-slate-200 bg-white">
                    <thead>
                      <tr className="bg-slate-100 text-slate-600">
                        <th className="px-2 py-0.5 border-r border-slate-200 w-8">序号</th>
                        <th className="px-2 py-0.5 text-left">货物描述</th>
                        <th className="px-2 py-0.5 text-center w-16 border-x border-slate-200">面积 (平方)</th>
                        <th className="px-2 py-0.5 text-center w-16 border-x border-slate-200">数量</th>
                        <th className="px-2 py-0.5 text-right w-20 border-x border-slate-200">单价</th>
                        <th className="px-2 py-0.5 text-right w-20">总计</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(() => {
                        let serialNo = 1;
                        return items.map((item, i) => (
                          <React.Fragment key={i}>
                            <tr className="align-top group">
                              <td className="px-2 py-1 text-center text-slate-300 font-mono border-r border-slate-100 relative">
                                {serialNo++}
                                <button 
                                  onClick={() => removeItem(i)}
                                  className="absolute -left-4 top-1 text-red-500 opacity-0 group-hover:opacity-100 no-print transition-opacity"
                                  title="Remove Item"
                                >
                                  <i className="fas fa-minus-circle text-[8px]"></i>
                                </button>
                              </td>
                              <td className="px-2 py-1">
                                <p contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'description', e.currentTarget.innerText)} className="font-medium text-slate-700 outline-none focus:bg-orange-50">{item.description}</p>
                                <div className="text-[7px] text-slate-400 space-y-0.5 mt-0.5">
                                  {item.type && <span>款式: <span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'type', e.currentTarget.innerText === '手动款' ? 'manual' : e.currentTarget.innerText === '电动款' ? 'electric' : 'smart')} className="outline-none focus:bg-orange-50">{item.type === 'manual' ? '手动款' : item.type === 'electric' ? '电动款' : '智能款'}</span> </span>}
                                  {item.size && <span>尺寸: <span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'size', e.currentTarget.innerText)} className="outline-none focus:bg-orange-50">{item.size}</span> </span>}
                                </div>
                              </td>
                              <td className="px-2 py-1 text-center border-x border-slate-100">
                                <span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'area', parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:bg-orange-50">{item.area || 0}</span>
                              </td>
                              <td className="px-2 py-1 text-center border-x border-slate-100"><span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'quantity', parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:bg-orange-50">{item.quantity}</span> <span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'unit', e.currentTarget.innerText)} className="outline-none focus:bg-orange-50">{item.unit}</span></td>
                              <td className="px-2 py-1 text-right font-mono border-x border-slate-100">$<span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'price', parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:bg-orange-50">{item.price.toFixed(2)}</span></td>
                              <td className="px-2 py-1 text-right font-bold font-mono text-slate-700">${(item.quantity * item.price).toFixed(2)}</td>
                            </tr>
                            {item.skylight && (
                              <tr className="bg-slate-50/50">
                                <td className="px-2 py-0.5 text-center text-slate-300 font-mono border-r border-slate-100">{serialNo++}</td>
                                <td className="px-2 py-0.5 italic text-slate-400">天窗: {item.skylight === 'louver' ? '百叶窗' : item.skylight === 'aluminum' ? '铝合金' : '折叠天幕'}</td>
                                <td className="px-2 py-0.5 border-x border-slate-100"></td>
                                <td className="px-2 py-0.5 text-center border-x border-slate-100">包含</td>
                                <td className="px-2 py-0.5 text-right border-x border-slate-100">
                                  $<span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'skylightPrice', parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:bg-orange-50">{(item.skylightPrice || 0).toFixed(2)}</span>
                                </td>
                                <td className="px-2 py-0.5 text-right font-mono text-slate-400">
                                  $<span className="outline-none focus:bg-orange-50">{(item.skylightPrice || 0).toFixed(2)}</span>
                                </td>
                              </tr>
                            )}
                            {item.options.map((opt, optIdx) => (
                              <tr key={optIdx} className="bg-slate-50/50">
                                <td className="px-2 py-0.5 text-center text-slate-300 font-mono border-r border-slate-100">{serialNo++}</td>
                                <td className="px-2 py-0.5 italic text-slate-400">选项: {opt}</td>
                                <td className="px-2 py-0.5 border-x border-slate-100"></td>
                                <td className="px-2 py-0.5 text-center border-x border-slate-100">包含</td>
                                <td className="px-2 py-0.5 text-right border-x border-slate-100">
                                  $<span contentEditable suppressContentEditableWarning onBlur={(e) => updateOptionPrice(i, opt, parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:bg-orange-50">{(item.optionPrices?.[opt] || 0).toFixed(2)}</span>
                                </td>
                                <td className="px-2 py-0.5 text-right font-mono text-slate-400">
                                  $<span className="outline-none focus:bg-orange-50">{(item.optionPrices?.[opt] || 0).toFixed(2)}</span>
                                </td>
                              </tr>
                            ))}
                          </React.Fragment>
                        ));
                      })()}
                    </tbody>
                    <tfoot className="no-print">
                      <tr>
                        <td colSpan={5} className="py-4 text-center">
                          <button 
                            onClick={addItem}
                            className="text-slate-400 hover:text-slate-600 font-bold text-[10px] flex items-center justify-center mx-auto space-x-1"
                          >
                            <i className="fas fa-plus-circle"></i>
                            <span>Add Item / 添加项目</span>
                          </button>
                        </td>
                      </tr>
                    </tfoot>
                  </table>

                  <div className="flex justify-end mb-2">
                    <table className="w-56 border-collapse text-[9px] border border-slate-200 bg-white">
                      <tbody>
                        <tr className="border-b border-slate-100">
                          <td className="py-1 px-2 text-center text-slate-300 border-r border-slate-100 w-6">S1</td>
                          <td className="py-1 px-2 text-slate-500">小计:</td>
                          <td className="py-1 px-2 text-right font-mono">$<span contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">{subtotal.toFixed(2)}</span></td>
                        </tr>
                        <tr className="border-b border-slate-100">
                          <td className="py-1 px-2 text-center text-slate-300 border-r border-slate-100 w-6">S2</td>
                          <td className="py-1 px-2 text-slate-500">税费 (5%):</td>
                          <td className="py-1 px-2 text-right font-mono">$<span contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">{tax.toFixed(2)}</span></td>
                        </tr>
                        <tr className="font-bold bg-slate-900 text-white">
                          <td className="py-2 px-2 text-center border-r border-slate-700 w-6">S3</td>
                          <td className="py-2 px-2">总计金额:</td>
                          <td className="py-2 px-2 text-right font-mono text-xs">$<span contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">{total.toFixed(2)}</span></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Footer Signatures */}
                  <div className="mt-12 pt-8 border-t border-slate-200 text-center">
                    <p contentEditable suppressContentEditableWarning className="text-sm font-bold text-slate-900 mb-1 uppercase outline-none focus:bg-orange-50">Thank you for your business / 感谢您的合作！</p>
                    <div className="mt-10 flex justify-center space-x-24">
                      <div className="w-48 border-b border-slate-900 pb-1">
                        <p className="text-[8px] text-slate-400 uppercase font-bold tracking-widest">Authorized Signature / 授权签字</p>
                      </div>
                      <div className="w-48 border-b border-slate-900 pb-1">
                        <p className="text-[8px] text-slate-400 uppercase font-bold tracking-widest">Customer Signature / 客户签字</p>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {selectedTemplate === 'modern' && (
              <div className="flex flex-col h-full">
                {/* English Section */}
                <div className="flex-grow">
                  <div className="flex justify-between items-start mb-4">
                    <div className="space-y-4">
                      <img src={companyInfo.logo} alt="Logo" className="h-20 w-auto object-contain" referrerPolicy="no-referrer" />
                      <div className="text-xs text-slate-500 max-w-xs">
                        <p contentEditable suppressContentEditableWarning className="font-bold text-slate-900 text-xs mb-1 outline-none focus:bg-orange-50">{companyInfo.nameEn}</p>
                        <p contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">{companyInfo.addressEn}</p>
                        <p>Tel: <span contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">{companyInfo.phone}</span></p>
                        <p>Web: <span contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">{companyInfo.website}</span></p>
                      </div>
                    </div>
                    <div className="text-right">
                      <h1 contentEditable suppressContentEditableWarning className="text-6xl font-black text-orange-600 mb-2 outline-none focus:bg-orange-50 tracking-tighter">INVOICE</h1>
                      <div className="text-sm">
                        <p className="text-slate-400 font-bold uppercase text-[10px]">Invoice Number</p>
                        <p contentEditable suppressContentEditableWarning className="font-bold text-slate-900 outline-none focus:bg-orange-50">{invoiceNumber}</p>
                        <p className="text-slate-400 mt-2 font-bold uppercase text-[10px]">Date Issued</p>
                        <p contentEditable suppressContentEditableWarning className="font-bold text-slate-900 outline-none focus:bg-orange-50">{invoiceDate}</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-8 mb-4 bg-slate-50 p-8 rounded-3xl border border-slate-100">
                    <div>
                      <h3 className="text-[10px] font-black text-orange-600 uppercase mb-4 tracking-widest">Invoice To</h3>
                      {customer ? (
                        <div className="space-y-1">
                          <p contentEditable suppressContentEditableWarning className="font-black text-slate-900 text-xl outline-none focus:bg-orange-50">{customer.name}</p>
                          <p contentEditable suppressContentEditableWarning className="text-sm font-bold text-slate-600 outline-none focus:bg-orange-50">{customer.company}</p>
                          <p contentEditable suppressContentEditableWarning className="text-xs text-slate-500 outline-none focus:bg-orange-50">{customer.country}</p>
                          <p contentEditable suppressContentEditableWarning className="text-xs text-slate-500 outline-none focus:bg-orange-50">{customer.email}</p>
                        </div>
                      ) : (
                        <p className="text-slate-300 italic">Select a customer</p>
                      )}
                    </div>
                    <div>
                      <h3 className="text-[10px] font-black text-orange-600 uppercase mb-4 tracking-widest">Payment Details</h3>
                      <div className="text-xs text-slate-600 space-y-2">
                        <p className="flex justify-between border-b border-slate-200 pb-1"><span className="font-bold text-slate-400">Bank:</span> <span contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">ICBC China</span></p>
                        <p className="flex justify-between border-b border-slate-200 pb-1"><span className="font-bold text-slate-400">SWIFT:</span> <span contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">ICBKCNBJXXX</span></p>
                        <p className="flex justify-between border-b border-slate-200 pb-1"><span className="font-bold text-slate-400">Account:</span> <span contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">6222 0000 0000 0000 000</span></p>
                      </div>
                    </div>
                  </div>

                  <table className="w-full mb-2">
                    <thead>
                      <tr className="text-left border-b-2 border-slate-900">
                        <th className="py-2 text-[8px] font-black text-slate-400 uppercase tracking-widest">Item Description</th>
                        <th className="py-2 text-[8px] font-black text-slate-400 uppercase tracking-widest text-center">Area (m²)</th>
                        <th className="py-2 text-[8px] font-black text-slate-400 uppercase tracking-widest text-center">Qty</th>
                        <th className="py-2 text-[8px] font-black text-slate-400 uppercase tracking-widest text-right">Price</th>
                        <th className="py-2 text-[8px] font-black text-slate-400 uppercase tracking-widest text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {items.map((item, i) => (
                        <React.Fragment key={i}>
                          <tr className="group">
                            <td className="py-2 relative">
                              <button 
                                onClick={() => removeItem(i)}
                                className="absolute -left-6 top-2 text-red-500 opacity-0 group-hover:opacity-100 no-print transition-opacity"
                                title="Remove Item"
                              >
                                <i className="fas fa-minus-circle text-[8px]"></i>
                              </button>
                              <p contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'descriptionEn', e.currentTarget.innerText)} className="font-black text-slate-900 text-sm outline-none focus:bg-orange-50">{item.descriptionEn}</p>
                              <div className="flex gap-2 mt-0.5">
                                {item.type && <span className="text-[7px] bg-slate-100 px-1.5 py-0.5 rounded-full text-slate-500 font-bold uppercase">{item.type}</span>}
                                {item.size && <span className="text-[7px] bg-slate-100 px-1.5 py-0.5 rounded-full text-slate-500 font-bold uppercase">{item.size}</span>}
                              </div>
                            </td>
                            <td className="py-2 text-center text-slate-600 font-bold text-xs">
                              <span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'area', parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:bg-orange-50">{item.area || 0}</span>
                            </td>
                            <td className="py-2 text-center text-slate-600 font-bold text-xs">
                              <span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'quantity', parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:bg-orange-50">{item.quantity}</span> <span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'unitEn', e.currentTarget.innerText)} className="outline-none focus:bg-orange-50">{item.unitEn}</span>
                            </td>
                            <td className="py-2 text-right text-slate-600 font-mono text-xs">$<span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'price', parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:bg-orange-50">{item.price.toFixed(2)}</span></td>
                            <td className="py-2 text-right font-black text-slate-900 font-mono text-xs">$<span className="outline-none focus:bg-orange-50">{(item.quantity * item.price).toFixed(2)}</span></td>
                          </tr>
                          {item.skylight && (
                            <tr className="bg-slate-50/30">
                              <td className="py-1 pl-4 text-[10px] text-slate-500 italic">
                                <i className="fas fa-caret-right mr-2 text-orange-500"></i>
                                Skylight: {skylightMapping[item.skylight]}
                              </td>
                              <td className="py-1"></td>
                              <td className="py-1 text-center text-[9px] text-slate-400">Included</td>
                              <td className="py-1 text-right text-[9px] text-slate-400 font-mono">
                                $<span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'skylightPrice', parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:bg-orange-50">{(item.skylightPrice || 0).toFixed(2)}</span>
                              </td>
                              <td className="py-1 text-right text-[9px] text-slate-400 font-mono">
                                $<span className="outline-none focus:bg-orange-50">{(item.skylightPrice || 0).toFixed(2)}</span>
                              </td>
                            </tr>
                          )}
                          {item.options.map((opt, optIdx) => (
                            <tr key={optIdx} className="bg-slate-50/30">
                              <td className="py-1 pl-4 text-[10px] text-slate-500 italic">
                                <i className="fas fa-caret-right mr-2 text-orange-500"></i>
                                Option: {optionMapping[opt] || opt}
                              </td>
                              <td className="py-1"></td>
                              <td className="py-1 text-center text-[9px] text-slate-400">Included</td>
                              <td className="py-1 text-right text-[9px] text-slate-400 font-mono">
                                $<span contentEditable suppressContentEditableWarning onBlur={(e) => updateOptionPrice(i, opt, parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:bg-orange-50">{(item.optionPrices?.[opt] || 0).toFixed(2)}</span>
                              </td>
                              <td className="py-1 text-right text-[9px] text-slate-400 font-mono">
                                $<span className="outline-none focus:bg-orange-50">{(item.optionPrices?.[opt] || 0).toFixed(2)}</span>
                              </td>
                            </tr>
                          ))}
                        </React.Fragment>
                      ))}
                    </tbody>
                    <tfoot className="no-print">
                      <tr>
                        <td colSpan={5} className="py-4 text-right">
                          <button 
                            onClick={addItem}
                            className="bg-orange-600 text-white px-3 py-1 rounded text-[8px] font-bold hover:bg-orange-700 transition-colors"
                          >
                            + Add Item / 添加项目
                          </button>
                        </td>
                      </tr>
                    </tfoot>
                  </table>

                  <div className="flex justify-end pt-8 border-t-2 border-slate-900 mb-4">
                    <div className="w-72 space-y-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400 font-bold uppercase text-[10px]">Subtotal</span>
                        <span className="font-bold text-slate-900 font-mono">$<span contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">{subtotal.toFixed(2)}</span></span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400 font-bold uppercase text-[10px]">Tax (5%)</span>
                        <span className="font-bold text-slate-900 font-mono">$<span contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">{tax.toFixed(2)}</span></span>
                      </div>
                      <div className="flex justify-between items-center pt-4 border-t border-slate-200">
                        <span className="font-black text-slate-900 text-lg tracking-tighter uppercase">Total Amount</span>
                        <span className="font-black text-3xl text-orange-600 font-mono tracking-tighter">$<span contentEditable suppressContentEditableWarning className="outline-none focus:bg-orange-50">{total.toFixed(2)}</span></span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Chinese Section for Modern */}
                <div className="mt-12 pt-12 border-t-2 border-dashed border-slate-200">
                  <div className="bg-slate-900 text-white p-8 rounded-3xl">
                    <div className="flex justify-between items-center mb-4">
                      <h2 contentEditable suppressContentEditableWarning className="text-2xl font-bold outline-none focus:text-orange-400">形式发票 <span className="text-slate-500 font-light text-sm ml-2">PROFORMA INVOICE</span></h2>
                      <img src={companyInfo.logo} alt="Logo" className="h-10 object-contain brightness-0 invert" referrerPolicy="no-referrer" />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-12 text-sm mb-4">
                      <div className="space-y-4">
                        <div>
                          <p className="text-slate-500 text-[10px] font-bold uppercase mb-1">收款方 / From</p>
                          <p contentEditable suppressContentEditableWarning className="text-xs font-bold outline-none focus:text-orange-400">{companyInfo.name}</p>
                          <p contentEditable suppressContentEditableWarning className="text-[10px] text-slate-400 outline-none focus:text-orange-400">{companyInfo.address}</p>
                        </div>
                        <div>
                          <p className="text-slate-500 text-[10px] font-bold uppercase mb-1">付款方 / To</p>
                          <p contentEditable suppressContentEditableWarning className="font-bold outline-none focus:text-orange-400">{customer?.name || '未选择客户'}</p>
                          <p contentEditable suppressContentEditableWarning className="text-xs text-slate-400 outline-none focus:text-orange-400">{customer?.company}</p>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div className="flex justify-between border-b border-slate-800 pb-2">
                          <span className="text-slate-500 text-[10px] font-bold uppercase">发票编号</span>
                          <span contentEditable suppressContentEditableWarning className="font-bold outline-none focus:text-orange-400">{invoiceNumber}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-800 pb-2">
                          <span className="text-slate-500 text-[10px] font-bold uppercase">日期</span>
                          <span contentEditable suppressContentEditableWarning className="font-bold outline-none focus:text-orange-400">{invoiceDate}</span>
                        </div>
                        <div className="flex justify-between items-end pt-4">
                          <span className="text-orange-500 text-[10px] font-bold uppercase">总计金额</span>
                          <span className="text-3xl font-black text-orange-500 font-mono">$<span contentEditable suppressContentEditableWarning className="outline-none focus:text-orange-400">{total.toFixed(2)}</span></span>
                        </div>
                      </div>
                    </div>

                    {/* Added Table for Modern Chinese Section */}
                    <table className="w-full mt-2 mb-2">
                      <thead>
                        <tr className="text-left border-b border-slate-800">
                          <th className="py-2 text-[8px] font-bold text-slate-500 uppercase tracking-widest">项目描述</th>
                          <th className="py-2 text-[8px] font-bold text-slate-500 uppercase tracking-widest text-center">面积 (平方)</th>
                          <th className="py-2 text-[8px] font-bold text-slate-500 uppercase tracking-widest text-center">数量</th>
                          <th className="py-2 text-[8px] font-bold text-slate-500 uppercase tracking-widest text-right">单价</th>
                          <th className="py-2 text-[8px] font-bold text-slate-500 uppercase tracking-widest text-right">金额</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {items.map((item, i) => (
                          <React.Fragment key={i}>
                            <tr className="group">
                              <td className="py-2 relative">
                                <button 
                                  onClick={() => removeItem(i)}
                                  className="absolute -left-6 top-2 text-red-500 opacity-0 group-hover:opacity-100 no-print transition-opacity"
                                  title="Remove Item"
                                >
                                  <i className="fas fa-minus-circle text-[8px]"></i>
                                </button>
                                <p contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'description', e.currentTarget.innerText)} className="font-bold text-white text-sm outline-none focus:text-orange-400">{item.description}</p>
                                <div className="flex gap-2 mt-0.5">
                                  {item.type && <span className="text-[7px] bg-slate-800 px-1.5 py-0.5 rounded-full text-slate-400 font-bold uppercase">{item.type}</span>}
                                  {item.size && <span className="text-[7px] bg-slate-800 px-1.5 py-0.5 rounded-full text-slate-400 font-bold uppercase">{item.size}</span>}
                                </div>
                              </td>
                              <td className="py-2 text-center text-slate-400 font-bold text-xs">
                                <span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'area', parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:text-orange-400">{item.area || 0}</span>
                              </td>
                              <td className="py-2 text-center text-slate-400 font-bold text-xs">
                                <span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'quantity', parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:text-orange-400">{item.quantity}</span> <span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'unit', e.currentTarget.innerText)} className="outline-none focus:text-orange-400">{item.unit}</span>
                              </td>
                              <td className="py-2 text-right text-slate-400 font-mono text-xs">$<span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'price', parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:text-orange-400">{item.price.toFixed(2)}</span></td>
                              <td className="py-2 text-right font-bold text-white font-mono text-xs">$<span className="outline-none focus:text-orange-400">{(item.quantity * item.price).toFixed(2)}</span></td>
                            </tr>
                            {item.skylight && (
                              <tr className="bg-slate-800/50">
                                <td className="py-1 pl-4 text-[10px] text-slate-400 italic">
                                  <i className="fas fa-caret-right mr-2 text-orange-500"></i>
                                  天窗: {item.skylight === 'louver' ? '百叶窗' : item.skylight === 'aluminum' ? '铝合金' : '折叠天幕'}
                                </td>
                                <td className="py-1"></td>
                                <td className="py-1 text-center text-[9px] text-slate-500">包含</td>
                                <td className="py-1 text-right text-[9px] text-slate-400 font-mono">
                                  $<span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'skylightPrice', parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:text-orange-400">{(item.skylightPrice || 0).toFixed(2)}</span>
                                </td>
                                <td className="py-1 text-right text-[9px] text-slate-400 font-mono">
                                  $<span className="outline-none focus:text-orange-400">{(item.skylightPrice || 0).toFixed(2)}</span>
                                </td>
                              </tr>
                            )}
                            {item.options.map((opt, optIdx) => (
                              <tr key={optIdx} className="bg-slate-800/50">
                                <td className="py-1 pl-4 text-[10px] text-slate-400 italic">
                                  <i className="fas fa-caret-right mr-2 text-orange-500"></i>
                                  选项: {opt}
                                </td>
                                <td className="py-1"></td>
                                <td className="py-1 text-center text-[9px] text-slate-500">包含</td>
                                <td className="py-1 text-right text-[9px] text-slate-400 font-mono">
                                  $<span contentEditable suppressContentEditableWarning onBlur={(e) => updateOptionPrice(i, opt, parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:text-orange-400">{(item.optionPrices?.[opt] || 0).toFixed(2)}</span>
                                </td>
                                <td className="py-1 text-right text-[9px] text-slate-400 font-mono">
                                  $<span className="outline-none focus:text-orange-400">{(item.optionPrices?.[opt] || 0).toFixed(2)}</span>
                                </td>
                              </tr>
                            ))}
                          </React.Fragment>
                        ))}
                      </tbody>
                      <tfoot className="no-print">
                        <tr>
                          <td colSpan={5} className="py-4 text-right">
                            <button 
                              onClick={addItem}
                              className="bg-orange-600 text-white px-3 py-1 rounded text-[8px] font-bold hover:bg-orange-700 transition-colors"
                            >
                              + Add Item / 添加项目
                            </button>
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                  
                  <div className="mt-12 flex justify-between items-center px-8">
                    <div className="text-center">
                      <div className="w-48 h-px bg-slate-300 mb-2"></div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Authorized Signature / 授权签字</p>
                    </div>
                    <p className="text-xs font-bold text-slate-400 italic">Thank you for choosing {companyInfo.nameEn}</p>
                    <div className="text-center">
                      <div className="w-48 h-px bg-slate-300 mb-2"></div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Customer Signature / 客户签字</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {selectedTemplate === 'minimal' && (
              <div className="flex flex-col h-full text-slate-900">
                {/* English Section */}
                <div className="flex-grow">
                  <div className="flex justify-between items-center mb-8">
                    <h1 contentEditable suppressContentEditableWarning className="text-3xl font-light tracking-[0.3em] outline-none focus:bg-slate-50">INVOICE</h1>
                    <img src={companyInfo.logo} alt="Logo" className="h-10 grayscale opacity-50 object-contain" referrerPolicy="no-referrer" />
                  </div>

                  <div className="grid grid-cols-3 gap-8 mb-4 text-[9px]">
                    <div className="space-y-2">
                      <p className="text-slate-300 uppercase tracking-[0.2em] font-black">From</p>
                      <div className="space-y-0.5">
                        <p contentEditable suppressContentEditableWarning className="font-black outline-none focus:bg-slate-50">{companyInfo.nameEn}</p>
                        <p contentEditable suppressContentEditableWarning className="outline-none focus:bg-slate-50">{companyInfo.addressEn}</p>
                        <p contentEditable suppressContentEditableWarning className="outline-none focus:bg-slate-50">{companyInfo.phone}</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="text-slate-300 uppercase tracking-[0.2em] font-black">To</p>
                      {customer ? (
                        <div className="space-y-0.5">
                          <p contentEditable suppressContentEditableWarning className="font-black outline-none focus:bg-slate-50">{customer.name}</p>
                          <p contentEditable suppressContentEditableWarning className="outline-none focus:bg-slate-50">{customer.company}</p>
                          <p contentEditable suppressContentEditableWarning className="outline-none focus:bg-slate-50">{customer.country}</p>
                        </div>
                      ) : (
                        <p className="italic">No customer</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <p className="text-slate-300 uppercase tracking-[0.2em] font-black">Details</p>
                      <div className="space-y-0.5">
                        <p><span className="text-slate-400">No:</span> <span contentEditable suppressContentEditableWarning className="font-black outline-none focus:bg-slate-50">{invoiceNumber}</span></p>
                        <p><span className="text-slate-400">Date:</span> <span contentEditable suppressContentEditableWarning className="font-black outline-none focus:bg-slate-50">{invoiceDate}</span></p>
                      </div>
                    </div>
                  </div>

                  <table className="w-full mb-4">
                    <thead>
                      <tr className="text-left text-[8px] text-slate-300 uppercase tracking-[0.3em] border-b border-slate-900">
                        <th className="pb-2 font-black">Description</th>
                        <th className="pb-2 font-black text-center">Area (m²)</th>
                        <th className="pb-2 font-black text-right">Qty</th>
                        <th className="pb-2 font-black text-right">Price</th>
                        <th className="pb-2 font-black text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {items.map((item, i) => (
                        <React.Fragment key={i}>
                          <tr className="group">
                            <td className="py-2 relative">
                              <button 
                                onClick={() => removeItem(i)}
                                className="absolute -left-6 top-2 text-red-500 opacity-0 group-hover:opacity-100 no-print transition-opacity"
                                title="Remove Item"
                              >
                                <i className="fas fa-minus-circle text-[8px]"></i>
                              </button>
                              <p contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'descriptionEn', e.currentTarget.innerText)} className="font-black text-xs outline-none focus:bg-slate-50">{item.descriptionEn}</p>
                              <p className="text-[8px] text-slate-400 mt-0.5 uppercase tracking-widest">{item.type} {item.size}</p>
                            </td>
                            <td className="py-2 text-center text-xs">
                              <span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'area', parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:bg-slate-50">{item.area || 0}</span>
                            </td>
                            <td className="py-2 text-right text-xs">
                              <span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'quantity', parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:bg-slate-50">{item.quantity}</span> <span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'unitEn', e.currentTarget.innerText)} className="outline-none focus:bg-slate-50">{item.unitEn}</span>
                            </td>
                            <td className="py-2 text-right text-xs font-mono">$<span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'price', parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:bg-slate-50">{item.price.toFixed(2)}</span></td>
                            <td className="py-2 text-right font-black text-xs font-mono">$<span className="outline-none focus:bg-slate-50">{(item.quantity * item.price).toFixed(2)}</span></td>
                          </tr>
                          {item.skylight && (
                            <tr className="text-[8px] text-slate-400 italic">
                              <td className="py-1 pl-4">+ Skylight: {skylightMapping[item.skylight]}</td>
                              <td className="py-1"></td>
                              <td className="py-1 text-right">Included</td>
                              <td className="py-1 text-right font-mono">
                                $<span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'skylightPrice', parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:bg-slate-50">{(item.skylightPrice || 0).toFixed(2)}</span>
                              </td>
                              <td className="py-1 text-right font-mono">
                                $<span className="outline-none focus:bg-slate-50">{(item.skylightPrice || 0).toFixed(2)}</span>
                              </td>
                            </tr>
                          )}
                          {item.options.map((opt, optIdx) => (
                            <tr key={optIdx} className="text-[8px] text-slate-400 italic">
                              <td className="py-1 pl-4">+ Option: {optionMapping[opt] || opt}</td>
                              <td className="py-1"></td>
                              <td className="py-1 text-right">Included</td>
                              <td className="py-1 text-right font-mono">
                                $<span contentEditable suppressContentEditableWarning onBlur={(e) => updateOptionPrice(i, opt, parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:bg-slate-50">{(item.optionPrices?.[opt] || 0).toFixed(2)}</span>
                              </td>
                              <td className="py-1 text-right font-mono">
                                $<span className="outline-none focus:bg-slate-50">{(item.optionPrices?.[opt] || 0).toFixed(2)}</span>
                              </td>
                            </tr>
                          ))}
                        </React.Fragment>
                      ))}
                    </tbody>
                    <tfoot className="no-print">
                      <tr>
                        <td colSpan={5} className="py-4 text-right">
                          <button 
                            onClick={addItem}
                            className="text-slate-400 hover:text-slate-600 font-bold text-[8px] flex items-center justify-center mx-auto space-x-1"
                          >
                            <i className="fas fa-plus-circle"></i>
                            <span>Add Item / 添加项目</span>
                          </button>
                        </td>
                      </tr>
                    </tfoot>
                  </table>

                  <div className="flex justify-between items-start border-t border-slate-900 pt-6 mb-4">
                    <div className="text-[8px] text-slate-400 max-w-xs space-y-2">
                      <div>
                        <p className="font-black uppercase mb-0.5 tracking-widest text-slate-900">Payment Terms</p>
                        <p contentEditable suppressContentEditableWarning className="outline-none focus:bg-slate-50">Please pay within 15 days. Bank: ICBC China, Account 6222...000</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] text-slate-300 font-black uppercase tracking-widest mb-0.5">Total Amount Due</p>
                      <p className="text-4xl font-light tracking-tighter font-mono">$<span contentEditable suppressContentEditableWarning className="outline-none focus:bg-slate-50">{total.toFixed(2)}</span></p>
                    </div>
                  </div>
                </div>

                {/* Chinese Section for Minimal */}
                <div className="border-t border-slate-100 pt-8 mt-8">
                  <div className="flex justify-between items-center mb-4">
                    <h2 contentEditable suppressContentEditableWarning className="text-base font-light tracking-[0.5em] outline-none focus:bg-slate-50">形式发票 (中文对照)</h2>
                    <p className="text-[8px] text-slate-300 font-bold uppercase tracking-widest">Minimalist Edition</p>
                  </div>

                  <div className="grid grid-cols-2 gap-8 text-[8px] mb-4">
                    <div className="space-y-2">
                      <div className="border-l border-slate-900 pl-4">
                        <p className="text-slate-300 font-bold mb-0.5">客户信息</p>
                        <p contentEditable suppressContentEditableWarning className="font-bold outline-none focus:bg-slate-50">{customer?.name || '未选择'}</p>
                        <p contentEditable suppressContentEditableWarning className="outline-none focus:bg-slate-50">{customer?.company}</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-right">
                      <div className="border-r border-slate-900 pr-4">
                        <p className="text-slate-300 font-bold mb-0.5">发票详情</p>
                        <p>编号: <span contentEditable suppressContentEditableWarning className="font-bold outline-none focus:bg-slate-50">{invoiceNumber}</span></p>
                        <p>日期: <span contentEditable suppressContentEditableWarning className="font-bold outline-none focus:bg-slate-50">{invoiceDate}</span></p>
                      </div>
                    </div>
                  </div>

                  <table className="w-full text-[8px] mb-2">
                    <thead>
                      <tr className="text-left text-slate-300 uppercase tracking-widest border-b border-slate-900">
                        <th className="pb-1 font-bold">描述</th>
                        <th className="pb-1 font-bold text-center">面积 (平方)</th>
                        <th className="pb-1 font-bold text-right">数量</th>
                        <th className="pb-1 font-bold text-right">单价</th>
                        <th className="pb-1 font-bold text-right">总计</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {items.map((item, i) => (
                        <React.Fragment key={i}>
                          <tr className="group">
                            <td className="py-2 font-bold relative">
                              <button 
                                onClick={() => removeItem(i)}
                                className="absolute -left-6 top-2 text-red-500 opacity-0 group-hover:opacity-100 no-print transition-opacity"
                                title="Remove Item"
                              >
                                <i className="fas fa-minus-circle"></i>
                              </button>
                              <span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'description', e.currentTarget.innerText)} className="outline-none focus:bg-slate-50">{item.description}</span>
                            </td>
                            <td className="py-2 text-center">
                              <span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'area', parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:bg-slate-50">{item.area || 0}</span>
                            </td>
                            <td className="py-2 text-right"><span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'quantity', parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:bg-slate-50">{item.quantity}</span> <span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'unit', e.currentTarget.innerText)} className="outline-none focus:bg-slate-50">{item.unit}</span></td>
                            <td className="py-2 text-right font-mono">$<span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'price', parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:bg-slate-50">{item.price.toFixed(2)}</span></td>
                            <td className="py-2 text-right font-black font-mono">${(item.quantity * item.price).toFixed(2)}</td>
                          </tr>
                          {item.skylight && (
                            <tr className="text-[7px] text-slate-400 italic">
                              <td className="py-1 pl-4">+ 天窗: {item.skylight === 'louver' ? '百叶窗' : item.skylight === 'aluminum' ? '铝合金' : '折叠天幕'}</td>
                              <td className="py-1"></td>
                              <td className="py-1 text-right">包含</td>
                              <td className="py-1 text-right font-mono">
                                $<span contentEditable suppressContentEditableWarning onBlur={(e) => updateItem(i, 'skylightPrice', parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:bg-slate-50">{(item.skylightPrice || 0).toFixed(2)}</span>
                              </td>
                              <td className="py-1 text-right font-mono">
                                $<span className="outline-none focus:bg-slate-50">{(item.skylightPrice || 0).toFixed(2)}</span>
                              </td>
                            </tr>
                          )}
                          {item.options.map((opt, optIdx) => (
                            <tr key={optIdx} className="text-[7px] text-slate-400 italic">
                              <td className="py-1 pl-4">+ 选配: {opt}</td>
                              <td className="py-1"></td>
                              <td className="py-1 text-right">包含</td>
                              <td className="py-1 text-right font-mono">
                                $<span contentEditable suppressContentEditableWarning onBlur={(e) => updateOptionPrice(i, opt, parseFloat(e.currentTarget.innerText) || 0)} className="outline-none focus:bg-slate-50">{(item.optionPrices?.[opt] || 0).toFixed(2)}</span>
                              </td>
                              <td className="py-1 text-right font-mono">
                                $<span className="outline-none focus:bg-slate-50">{(item.optionPrices?.[opt] || 0).toFixed(2)}</span>
                              </td>
                            </tr>
                          ))}
                        </React.Fragment>
                      ))}
                    </tbody>
                    <tfoot className="no-print">
                      <tr>
                        <td colSpan={5} className="py-4 text-center">
                          <button 
                            onClick={addItem}
                            className="text-slate-400 hover:text-slate-600 font-bold text-[8px] flex items-center justify-center mx-auto space-x-1"
                          >
                            <i className="fas fa-plus-circle"></i>
                            <span>Add Item / 添加项目</span>
                          </button>
                        </td>
                      </tr>
                    </tfoot>
                  </table>

                  <div className="flex justify-between items-center">
                    <div className="flex space-x-8">
                      <div className="text-center">
                        <div className="w-24 h-px bg-slate-200 mb-1"></div>
                        <p className="text-[7px] text-slate-300 uppercase">Authorized Signature</p>
                      </div>
                      <div className="text-center">
                        <div className="w-24 h-px bg-slate-200 mb-1"></div>
                        <p className="text-[7px] text-slate-300 uppercase">Customer Signature</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[8px] text-slate-300 font-bold uppercase mb-0.5">Total Amount</p>
                      <p className="text-xl font-light font-mono">$<span contentEditable suppressContentEditableWarning className="outline-none focus:bg-slate-50">{total.toFixed(2)}</span></p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #invoice-preview, #invoice-preview * {
            visibility: visible;
          }
          #invoice-preview {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 0;
            box-shadow: none;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Finance;
