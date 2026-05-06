
import { Customer, LeadStatus, DealStage, Deal, Campaign } from './types';

export const MOCK_CUSTOMERS: Customer[] = [
  { 
    id: '1', 
    name: 'John Smith', 
    company: 'Global Tech US', 
    country: '美国', 
    email: 'john@globaltech.com', 
    phone: '+1-555-0123', 
    lastContact: '2023-10-25', 
    source: '广交会', 
    category: 'A', 
    website: 'www.globaltech.com', 
    socialMedia: '@john_gt', 
    industry: '消费电子',
    followUpHistory: [
      { id: 'h1', date: '2023-10-25', type: 'meeting', content: '广交会面谈，客户对我们的新型办公椅非常感兴趣，询问了 MOQ 和报价。', goal: '初步接触' },
      { id: 'h2', date: '2023-10-30', type: 'email', content: '发送初步报价单，客户反馈价格略高，但质量看起来不错。', goal: '发送报价' }
    ]
  },
  { 
    id: '2', 
    name: 'Maria Garcia', 
    company: 'Euro Trade SL', 
    country: '西班牙', 
    email: 'm.garcia@eurotrade.es', 
    phone: '+34-912-3456', 
    lastContact: '2023-11-02', 
    source: '环球资源', 
    category: 'B', 
    website: 'www.eurotrade.es', 
    socialMedia: 'linkedin.com/in/mariag', 
    industry: '家居用品',
    followUpHistory: [
      { id: 'h3', date: '2023-11-02', type: 'email', content: '环球资源询盘，询问样品寄送流程。', goal: '样品咨询' }
    ]
  },
  { id: '3', name: '田中明', company: '日本进口有限公司', country: '日本', email: 'tanaka@nippon.jp', phone: '+81-3-4567-8901', lastContact: '2023-11-15', source: 'LinkedIn', category: 'A', website: 'www.nippon-import.jp', socialMedia: 'Tanaka_Nippon', industry: '机械制造', followUpHistory: [] },
  { id: '4', name: 'Hans Müller', company: '柏林机械', country: '德国', email: 'hans@berlinmach.de', phone: '+49-30-98765', lastContact: '2023-11-18', source: '直接搜索', category: 'C', website: 'www.berlinmach.de', socialMedia: '-', industry: '重工业', followUpHistory: [] },
  { id: '5', name: 'Ahmed Khan', company: '迪拜物流', country: '阿联酋', email: 'ahmed@dubai-log.ae', phone: '+971-4-555-666', lastContact: '2023-11-20', source: '转介绍', category: 'A', website: 'www.dubai-logistics.ae', socialMedia: '@ahmed_logistics', industry: '物流运输', followUpHistory: [] },
];

export const MOCK_DEALS: Deal[] = [
  { id: 'd1', title: '500台办公椅订单 - GT', customerId: '1', amount: 25000, stage: DealStage.QUOTATION, closeDate: '2023-12-15' },
  { id: 'd2', title: '样品订单 - Euro Trade', customerId: '2', amount: 1200, stage: DealStage.PI_SENT, closeDate: '2023-11-30' },
  { id: 'd3', title: 'Q4大宗出货', customerId: '3', amount: 85000, stage: DealStage.DEPOSIT_RECEIVED, closeDate: '2024-01-10' },
  { id: 'd4', title: '试订单', customerId: '5', amount: 5000, stage: DealStage.PROSPECTING, closeDate: '2023-12-05' },
];

export const MOCK_CAMPAIGNS: Campaign[] = [
  { id: 'c1', name: '2023圣诞促销', type: '邮件', status: '已完成', reach: 12500, conversion: 2.4, date: '2023-11-01' },
  { id: 'c2', name: '科技新品发布', type: '社媒', status: '已发送', reach: 5000, conversion: 1.8, date: '2023-11-15' },
  { id: 'c3', name: '春季采购会引流', type: '展会', status: '草稿', reach: 0, conversion: 0, date: '2024-03-20' },
];
