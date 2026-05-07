import React from 'react';

const AIAssistant: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-slate-900">AI 智能助理</h1>
        <p className="text-slate-500">实时语音助手在当前 Vercel 部署中已关闭</p>
      </div>

      <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-3xl p-10 shadow-sm space-y-6">
        <div className="w-20 h-20 mx-auto rounded-full bg-orange-50 text-orange-600 flex items-center justify-center text-3xl">
          <i className="fas fa-microphone-slash"></i>
        </div>

        <div className="text-center space-y-3">
          <h2 className="text-xl font-bold text-slate-900">已禁用客户端实时语音连接</h2>
          <p className="text-sm text-slate-500 leading-relaxed">
            原实现会在浏览器里直接连接 Gemini Live，并依赖客户端注入密钥。迁移到 Vercel 后，为避免泄露服务端密钥，这个功能默认关闭。
          </p>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-sm text-slate-600 space-y-2">
          <p>当前仍可正常使用：</p>
          <p>1. CRM AI 分析接口 `/api/crm/ai`</p>
          <p>2. 文本类 AI 功能，如客户分类、跟进建议、营销文案、线索发现</p>
          <p>3. 社媒授权模拟接口 `/api/auth/*`</p>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
