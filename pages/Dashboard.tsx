
import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import StatCard from '../components/StatCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { MOCK_DEALS } from '../constants';
import { useCustomers } from '../contexts/CustomerContext';

const data = [
  { name: '1月', sales: 4000, target: 2400 },
  { name: '2月', sales: 3000, target: 1398 },
  { name: '3月', sales: 2000, target: 9800 },
  { name: '4月', sales: 2780, target: 3908 },
  { name: '5月', sales: 1890, target: 4800 },
  { name: '6月', sales: 2390, target: 3800 },
  { name: '7月', sales: 3490, target: 4300 },
];

const Dashboard: React.FC = () => {
  const { customers, deals } = useCustomers();
  
  // Aggregate all activities from all customers
  const allActivities = useMemo(() => {
    const activities: any[] = [];
    customers.forEach(customer => {
      if (customer.followUpHistory) {
        customer.followUpHistory.forEach(history => {
          activities.push({
            ...history,
            customerName: customer.name,
            customerId: customer.id
          });
        });
      }
    });
    // Sort by date descending
    return activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [customers]);
  const stars = Array.from({ length: 20 }).map((_, i) => ({
    id: i,
    top: `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
    size: Math.random() * 2 + 1,
    duration: `${Math.random() * 3 + 2}s`,
    delay: `${Math.random() * 5}s`
  }));
  
  return (
    <div className="space-y-8 pb-12">
      {/* Editorial Welcome Section - The "AstroPilot Bridge" */}
      <div className="relative overflow-hidden rounded-[40px] bg-[#0A0F1E] p-10 text-white shadow-2xl border border-white/5">
        {/* Dynamic Starry Background */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          {stars.map(star => (
            <div 
              key={star.id}
              className="star"
              style={{
                top: star.top,
                left: star.left,
                width: `${star.size}px`,
                height: `${star.size}px`,
                '--duration': star.duration,
                animationDelay: star.delay
              } as any}
            />
          ))}
          {/* Nebula Glows */}
          <div className="absolute -right-20 -bottom-20 w-[500px] h-[500px] rounded-full nebula-glow opacity-20" style={{ background: 'radial-gradient(circle, var(--brand-primary) 0%, transparent 70%)' }}></div>
          <div className="absolute -left-20 -top-20 w-[400px] h-[400px] rounded-full nebula-glow opacity-10" style={{ background: 'radial-gradient(circle, var(--brand-accent) 0%, transparent 70%)' }}></div>
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-12">
          <div className="max-w-2xl">
            <div className="inline-flex items-center space-x-3 rounded-full px-4 py-1.5 text-[10px] font-black tracking-[0.2em] uppercase mb-6 border border-white/10 bg-white/5 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: 'var(--brand-accent)' }}></span>
                <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: 'var(--brand-accent)' }}></span>
              </span>
              <span className="text-slate-300">智慧领航系统 • 航线已锁定</span>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-black tracking-tighter mb-6 leading-[0.9] italic">
              星域领航 <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--brand-primary)] to-[var(--brand-accent)]">ASTROPILOT</span>
            </h1>
            
            <p className="text-lg text-slate-400 leading-relaxed mb-10 max-w-lg">
              征途是星辰大海。您的智慧领航台已就绪，当前正实时观测全球 <span className="text-white font-bold">184</span> 个贸易航点，
              为您捕捉每一个跨越星际的商机。
            </p>
            
            <div className="flex flex-wrap gap-5">
              <Link to="/assistant" className="group relative flex items-center space-x-3 text-white px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all active:scale-95 overflow-hidden" style={{ backgroundColor: 'var(--brand-primary)', boxShadow: '0 20px 40px -10px var(--brand-glow)' }}>
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                <span>开启智慧导航</span>
                <i className="fas fa-location-arrow text-white/50 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"></i>
              </Link>
              <Link to="/customers" className="flex items-center space-x-3 bg-white/5 hover:bg-white/10 text-white px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all backdrop-blur-md border border-white/10 active:scale-95">
                <span>观测全球客户</span>
              </Link>
            </div>
          </div>
          
          {/* The Navigation Compass Visual */}
          <div className="hidden lg:flex items-center justify-center relative">
            <div className="absolute inset-0 blur-[120px] rounded-full opacity-30" style={{ backgroundColor: 'var(--brand-primary)' }}></div>
            
            <div className="relative w-80 h-80 flex items-center justify-center">
              {/* Outer Ring */}
              <div className="absolute inset-0 rounded-full border border-white/10 animate-[spin_20s_linear_infinite]"></div>
              <div className="absolute inset-4 rounded-full border border-dashed border-white/5 animate-[spin_15s_linear_infinite_reverse]"></div>
              
              {/* Central Compass */}
              <div className="relative w-48 h-48 bg-slate-900/40 backdrop-blur-2xl rounded-full border border-white/10 flex items-center justify-center shadow-2xl compass-rotate">
                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[var(--brand-primary)]/20 to-transparent"></div>
                <i className="fas fa-compass text-6xl" style={{ color: 'var(--brand-accent)' }}></i>
                
                {/* Scanning Line */}
                <div className="absolute inset-0 rounded-full border-t-2 border-[var(--brand-primary)]/40 animate-spin"></div>
              </div>
              
              {/* Orbiting Data Points */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 text-[9px] font-bold tracking-widest">
                NORTH AMERICA: 45%
              </div>
              <div className="absolute bottom-10 -right-4 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 text-[9px] font-bold tracking-widest">
                EUROPE: 30%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bento Grid Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="年度总营收" value="¥2,985,000" trend={12.5} icon="fa-chart-line" />
        <StatCard label="全球活跃客户" value={customers.length} trend={8.2} icon="fa-globe-americas" />
        <StatCard label="进行中交易" value={deals.length} trend={-2.4} icon="fa-handshake" />
        <StatCard label="平均转化效率" value="4.2%" trend={5.7} icon="fa-bolt" />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sales Chart - Large Card */}
        <div className="lg:col-span-8 bento-card p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-xl font-bold text-slate-900">销售业绩趋势</h2>
              <p className="text-sm text-slate-500">2026 年度全球市场销售额分析</p>
            </div>
            <div className="flex bg-slate-100 p-1 rounded-xl">
              <button className="px-4 py-1.5 text-xs font-bold rounded-lg bg-white shadow-sm text-slate-900">月度</button>
              <button className="px-4 py-1.5 text-xs font-bold rounded-lg text-slate-500 hover:text-slate-700">季度</button>
            </div>
          </div>
          <div className="h-[340px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--brand-primary)" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="var(--brand-primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fontSize: 12, fill: '#94a3b8', fontWeight: 500}} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fontSize: 12, fill: '#94a3b8', fontWeight: 500}} 
                  dx={-10}
                />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '16px', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                    padding: '12px'
                  }}
                  itemStyle={{ fontWeight: 600, color: 'var(--brand-primary)' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="sales" 
                  name="销售额" 
                  stroke="var(--brand-primary)" 
                  strokeWidth={4} 
                  fillOpacity={1} 
                  fill="url(#colorSales)" 
                  animationDuration={2000}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Regional Distribution - Side Card */}
        <div className="lg:col-span-4 bento-card p-8 flex flex-col">
          <h2 className="text-xl font-bold text-slate-900 mb-2">全球市场份额</h2>
          <p className="text-sm text-slate-500 mb-8">主要出口地区贡献度</p>
          
          <div className="flex-1 space-y-6">
            {[
              { region: '北美市场', value: 35, color: 'var(--brand-primary)', icon: 'fa-flag-usa' },
              { region: '欧洲市场', value: 25, color: 'var(--brand-secondary)', icon: 'fa-euro-sign' },
              { region: '东亚市场', value: 20, color: '#6366f1', icon: 'fa-landmark' },
              { region: '东南亚', value: 10, color: 'var(--brand-accent)', icon: 'fa-globe-asia' },
              { region: '其他地区', value: 10, color: 'var(--brand-text)', icon: 'fa-ellipsis-h' },
            ].map((item) => (
              <div key={item.region} className="group cursor-default">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs" style={{ backgroundColor: `${item.color}20`, color: item.color }}>
                      <i className={`fas ${item.icon}`}></i>
                    </div>
                    <span className="font-bold text-slate-700">{item.region}</span>
                  </div>
                  <span className="text-sm font-black text-slate-900">{item.value}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-1000 group-hover:brightness-110" 
                    style={{ width: `${item.value}%`, backgroundColor: item.color }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-8 pt-6 border-t border-slate-100">
            <Link to="/analytics" className="block w-full py-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold text-sm transition-colors text-center">
              查看详细地区报告
            </Link>
          </div>
        </div>

        {/* Recent Activities - Aggregate from all customers */}
        <div className="lg:col-span-4 bento-card">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-900">最新动态</h2>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">最近 5 条</span>
          </div>
          <div className="p-6 space-y-6">
            {allActivities.slice(0, 5).map((activity, idx) => (
              <div key={idx} className="flex items-start space-x-4 relative">
                {idx !== allActivities.slice(0, 5).length - 1 && (
                  <div className="absolute left-[11px] top-6 bottom-[-24px] w-0.5 bg-slate-100"></div>
                )}
                <div className="w-6 h-6 rounded-full bg-white border-2 border-orange-500 flex-shrink-0 z-10"></div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-xs font-bold text-slate-900 truncate">{activity.customerName}</p>
                    <span className="text-[10px] text-slate-400">{activity.date}</span>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    <span className="font-bold text-orange-600 mr-1">[{activity.type.toUpperCase()}]</span>
                    {activity.content}
                  </p>
                </div>
              </div>
            ))}
            {allActivities.length === 0 && (
              <div className="text-center py-10 text-slate-400 italic text-sm">
                暂无动态记录
              </div>
            )}
          </div>
        </div>

        {/* Recent Customers Table - Full Width */}
        <div className="lg:col-span-8 bento-card overflow-hidden">
          <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div>
              <h2 className="text-xl font-bold text-slate-900">最近活跃客户</h2>
              <p className="text-sm text-slate-500">实时更新的全球客户动态</p>
            </div>
            <Link to="/customers" className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 text-sm font-bold hover:bg-slate-50 transition-colors shadow-sm">
              查看全部客户
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-slate-400 text-[10px] uppercase tracking-[0.2em] font-black">
                  <th className="px-8 py-5">客户详情</th>
                  <th className="px-8 py-5">国家/地区</th>
                  <th className="px-8 py-5">来源渠道</th>
                  <th className="px-8 py-5">评级</th>
                  <th className="px-8 py-5 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.slice(0, 5).map((c) => (
                  <tr key={c.id} className="group hover:bg-slate-50/80 transition-all">
                    <td className="px-8 py-5">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 rounded-2xl text-white flex items-center justify-center font-bold text-sm shadow-lg" style={{ background: 'linear-gradient(135deg, var(--brand-primary) 0%, var(--brand-secondary) 100%)', boxShadow: '0 4px 12px var(--brand-glow)' }}>
                          {c.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 group-hover:text-[var(--brand-primary)] transition-colors">{c.name}</p>
                          <p className="text-xs text-slate-500 font-medium">{c.company}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-semibold text-slate-700">{c.country}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-md">{c.source}</span>
                    </td>
                    <td className="px-8 py-5">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        c.category === 'A' ? 'bg-emerald-100 text-emerald-700' :
                        c.category === 'B' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                          c.category === 'A' ? 'bg-emerald-500' :
                          c.category === 'B' ? 'bg-amber-500' : 'bg-slate-500'
                        }`}></span>
                        {c.category} 级
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <Link to={`/customers/${c.id}`} className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-[var(--brand-primary)]/10 text-slate-400 hover:text-[var(--brand-primary)] transition-all">
                        <i className="fas fa-arrow-right text-xs"></i>
                      </Link>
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

export default Dashboard;
