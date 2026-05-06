
import React, { useState } from 'react';
import { DealStage } from '../types';
import { useCustomers } from '../contexts/CustomerContext';
import QuickAddModal from '../components/QuickAddModal';

const SalesPipeline: React.FC = () => {
  const { deals } = useCustomers();
  const stages = Object.values(DealStage);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const getDealsForStage = (stage: DealStage) => deals.filter(d => d.stage === stage);

  return (
    <div className="h-full flex flex-col space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">销售漏斗</h1>
          <p className="text-slate-500 text-sm">拖拽交易卡片以更新阶段</p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="bg-white border border-slate-200 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50">
            筛选
          </button>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-700 shadow-sm active:scale-95 transition-all"
          >
            新增交易
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-x-auto pb-4 space-x-6">
        {stages.map((stage) => {
          const stageDeals = getDealsForStage(stage);
          const totalAmount = stageDeals.reduce((sum, d) => sum + d.amount, 0);

          return (
            <div key={stage} className="min-w-[280px] w-80 shrink-0 flex flex-col">
              <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center space-x-2">
                  <h3 className="font-semibold text-slate-700 text-sm uppercase tracking-wider">{stage}</h3>
                  <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full text-[10px] font-bold">
                    {stageDeals.length}
                  </span>
                </div>
                <p className="text-xs font-medium text-slate-500">${totalAmount.toLocaleString()}</p>
              </div>
              
              <div className="flex-1 bg-slate-100 rounded-xl p-3 space-y-3 overflow-y-auto">
                {stageDeals.map((deal) => (
                  <div key={deal.id} className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 cursor-move hover:shadow-md transition-shadow">
                    <h4 className="font-semibold text-sm text-slate-900 mb-2">{deal.title}</h4>
                    <div className="flex justify-between items-center text-xs mb-3">
                      <span className="text-slate-500"><i className="far fa-clock mr-1"></i> {deal.closeDate}</span>
                      <span className="font-bold text-orange-600">${deal.amount.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold">
                          {deal.customerId}
                        </div>
                        <span className="text-[10px] text-slate-400">客户ID: {deal.customerId}</span>
                      </div>
                      <div className="flex -space-x-2">
                        <img src="https://picsum.photos/24/24?random=1" className="w-6 h-6 rounded-full border-2 border-white" alt="Team" />
                      </div>
                    </div>
                  </div>
                ))}
                {stageDeals.length === 0 && (
                  <div className="h-32 border-2 border-dashed border-slate-300 rounded-lg flex items-center justify-center text-slate-400 text-sm">
                    暂无交易
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <QuickAddModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        initialType="deal"
      />
    </div>
  );
};

export default SalesPipeline;
