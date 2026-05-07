
import React, { useState } from 'react';
import { generateMarketingEmail, generateVeoVideo } from '../services/geminiService';
import { MOCK_CAMPAIGNS } from '../constants';

const Marketing: React.FC = () => {
  const [product, setProduct] = useState('');
  const [market, setMarket] = useState('全球市场');
  const [tone, setTone] = useState('专业');
  const [generatedContent, setGeneratedContent] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Veo State
  const [veoLoading, setVeoLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [prompt, setPrompt] = useState('');

  const handleGenerate = async () => {
    if (!product) return;
    setLoading(true);
    const content = await generateMarketingEmail(product, market, tone);
    setGeneratedContent(content || '');
    setLoading(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleGenerateVideo = async () => {
    if (!selectedFile) return;
    setVeoLoading(true);
    try {
      const url = await generateVeoVideo(selectedFile, prompt || 'Make this product image dynamic and cinematic for a global marketing campaign.');
      if (url) {
        setVideoUrl(url);
      } else {
        alert('当前 Vercel 部署未启用 Veo 视频生成功能。');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setVeoLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">营销中心</h1>
        <button className="bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-700 flex items-center space-x-2 transition-all">
          <i className="fas fa-plus"></i>
          <span>新建营销活动</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI Email Column */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center space-x-2 text-orange-600 mb-2">
            <i className="fas fa-robot text-xl"></i>
            <h2 className="text-lg font-bold">AI 开发信助手</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">目标产品</label>
              <input 
                type="text" 
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                placeholder="例如：人体工学办公椅"
                className="w-full border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-orange-500 outline-none"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">目标市场</label>
                <select value={market} onChange={(e) => setMarket(e.target.value)} className="w-full border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-orange-500 outline-none">
                  <option>北美</option><option>欧洲</option><option>中东</option><option>东南亚</option><option>全球市场</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">文案语调</label>
                <select value={tone} onChange={(e) => setTone(e.target.value)} className="w-full border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-orange-500 outline-none">
                  <option>专业</option><option>热情</option><option>咨询式</option><option>紧急</option>
                </select>
              </div>
            </div>

            <button 
              onClick={handleGenerate}
              disabled={loading || !product}
              className="w-full bg-slate-900 text-white font-medium py-3 rounded-lg hover:bg-slate-800 disabled:opacity-50 transition-colors flex items-center justify-center"
            >
              {loading ? <i className="fas fa-circle-notch fa-spin mr-2"></i> : <i className="fas fa-sparkles mr-2"></i>}
              智能生成开发信
            </button>
          </div>

          {generatedContent && (
            <div className="mt-6 border-t border-slate-100 pt-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-bold text-slate-900">生成的邮件内容 (英文)</span>
                <button onClick={() => navigator.clipboard.writeText(generatedContent)} className="text-xs text-orange-600 font-medium hover:underline">复制内容</button>
              </div>
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-sm text-slate-600 whitespace-pre-wrap max-h-96 overflow-y-auto font-mono leading-relaxed">
                {generatedContent}
              </div>
            </div>
          )}
        </div>

        {/* Veo Animation Column */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center space-x-2 text-orange-600 mb-2">
            <i className="fas fa-video text-xl"></i>
            <h2 className="text-lg font-bold">Veo 产品动效生成</h2>
          </div>
          
          <div className="space-y-4">
            <p className="text-sm text-slate-500 leading-relaxed">
              上传一张产品图片，AI 将为您生成一段 1080p 的展示视频，非常适合在 TikTok/Instagram 等平台营销。
            </p>
            
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center text-center space-y-2 hover:border-orange-400 transition-colors cursor-pointer relative">
              <input type="file" accept="image/*" onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-pointer" />
              <i className="fas fa-cloud-upload-alt text-3xl text-slate-300"></i>
              <span className="text-sm font-medium text-slate-600">{selectedFile ? selectedFile.name : '点击或拖拽上传产品图'}</span>
              <span className="text-xs text-slate-400">支持 JPG, PNG, WEBP</span>
            </div>

            <input 
              type="text" 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="描述视频动作（如：镜头缓慢拉近，光影流动...）"
              className="w-full border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-orange-500 outline-none text-sm"
            />

            <button 
              onClick={handleGenerateVideo}
              disabled={veoLoading || !selectedFile}
              className="w-full bg-orange-600 text-white font-medium py-3 rounded-lg hover:bg-orange-700 disabled:opacity-50 transition-colors flex items-center justify-center"
            >
              {veoLoading ? <i className="fas fa-circle-notch fa-spin mr-2"></i> : <i className="fas fa-film mr-2"></i>}
              {veoLoading ? '正在生成 1080p 视频 (约1-2分钟)...' : '生成营销短视频'}
            </button>
          </div>

          {videoUrl && (
            <div className="mt-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <video src={videoUrl} controls className="w-full rounded-xl shadow-lg aspect-video bg-black"></video>
              <a href={videoUrl} download="marketing_video.mp4" className="mt-4 inline-flex items-center text-orange-600 text-sm font-bold hover:underline">
                <i className="fas fa-download mr-2"></i> 下载成品视频
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Marketing;
