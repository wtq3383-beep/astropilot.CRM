
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const regionalData = [
  { name: '北美市场', value: 450000, color: 'var(--brand-primary)' },
  { name: '欧洲市场', value: 300000, color: 'var(--brand-secondary)' },
  { name: '东南亚', value: 150000, color: 'var(--brand-accent)' },
  { name: '东亚市场', value: 280000, color: '#6366f1' },
  { name: '中东地区', value: 80000, color: '#f59e0b' },
  { name: '南美市场', value: 50000, color: '#10b981' },
  { name: '大洋洲', value: 45000, color: '#ec4899' },
  { region: '非洲市场', name: '非洲市场', value: 35000, color: '#8b5cf6' },
  { name: '独联体地区', value: 25000, color: '#06b6d4' },
  { name: '印度次大陆', value: 65000, color: '#f97316' },
  { name: '其他', value: 20000, color: 'var(--brand-text)' },
];

const performanceData = [
  { month: '1月', target: 4000, actual: 4200 },
  { month: '2月', target: 4500, actual: 4100 },
  { month: '3月', target: 5000, actual: 5800 },
  { month: '4月', target: 5500, actual: 6200 },
  { month: '5月', target: 6000, actual: 5900 },
  { month: '6月', target: 6500, actual: 7100 },
];

const Analytics: React.FC = () => {
  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight italic">
            进阶数据分析 <span className="text-[var(--brand-primary)]">ANALYTICS</span>
          </h1>
          <p className="text-slate-500 text-sm">深度洞察全球市场动态与绩效表现</p>
        </div>
        <div className="flex space-x-2">
          <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors shadow-sm">
            导出报表
          </button>
          <button className="px-4 py-2 bg-[var(--brand-primary)] text-white rounded-xl text-xs font-bold hover:brightness-110 transition-all shadow-lg shadow-[var(--brand-glow)]">
            生成AI洞察
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Regional Market Share - Pie Chart */}
        <div className="lg:col-span-5 bento-card p-8">
          <h2 className="text-xl font-bold text-slate-900 mb-6">全球市场份额分布</h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={regionalData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {regionalData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Performance vs Target - Bar Chart */}
        <div className="lg:col-span-7 bento-card p-8">
          <h2 className="text-xl font-bold text-slate-900 mb-6">销售目标达成情况</h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Legend />
                <Bar dataKey="target" name="目标销售额" fill="#e2e8f0" radius={[4, 4, 0, 0]} />
                <Bar dataKey="actual" name="实际销售额" fill="var(--brand-primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Detailed Regional Report Table */}
        <div className="lg:col-span-12 bento-card overflow-hidden">
          <div className="p-8 border-b border-slate-100">
            <h2 className="text-xl font-bold text-slate-900">详细地区绩效报表</h2>
            <p className="text-sm text-slate-500">各地区市场增长率与客户活跃度分析</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-slate-400 text-[10px] uppercase tracking-[0.2em] font-black">
                  <th className="px-8 py-5">地区名称</th>
                  <th className="px-8 py-5">销售总额</th>
                  <th className="px-8 py-5">同比增长</th>
                  <th className="px-8 py-5">活跃客户数</th>
                  <th className="px-8 py-5">市场潜力</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {regionalData.map((item) => (
                  <tr key={item.name} className="hover:bg-slate-50/80 transition-all">
                    <td className="px-8 py-5">
                      <div className="flex items-center space-x-3">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                        <span className="font-bold text-slate-900">{item.name}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 font-mono text-sm">¥{item.value.toLocaleString()}</td>
                    <td className="px-8 py-5">
                      <span className="text-emerald-600 font-bold">+{Math.floor(Math.random() * 20 + 5)}%</span>
                    </td>
                    <td className="px-8 py-5 font-medium text-slate-600">{Math.floor(Math.random() * 100 + 20)}</td>
                    <td className="px-8 py-5">
                      <div className="flex space-x-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <i key={star} className={`fas fa-star text-[10px] ${star <= Math.floor(Math.random() * 3 + 3) ? 'text-amber-400' : 'text-slate-200'}`}></i>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
