
export enum LeadStatus {
  NEW = '新客户',
  CONTACTED = '已联系',
  QUALIFIED = '初步意向',
  NEGOTIATING = '商务洽谈',
  LOST = '已流失'
}

export enum DealStage {
  PROSPECTING = '潜在机会',
  QUOTATION = '方案报价',
  PI_SENT = 'PI已发送',
  DEPOSIT_RECEIVED = '定金已收',
  PRODUCTION = '生产中',
  SHIPPED = '已发货',
  CLOSED_WON = '成交关闭'
}

export interface FollowUpRecord {
  id: string;
  date: string;
  type: 'email' | 'call' | 'visit' | 'meeting' | 'social';
  content: string;
  goal?: string;
}

export interface Customer {
  id: string;
  name: string;
  company: string;
  country: string;
  email: string;
  phone: string;
  lastContact: string;
  source: string;
  category: 'A' | 'B' | 'C';
  website?: string;
  socialMedia?: string;
  industry?: string;
  followUpHistory?: FollowUpRecord[];
}

export interface Deal {
  id: string;
  title: string;
  customerId: string;
  amount: number;
  stage: DealStage;
  closeDate: string;
}

export interface Campaign {
  id: string;
  name: string;
  type: '邮件' | '社媒' | '展会';
  status: '草稿' | '已发送' | '已完成';
  reach: number;
  conversion: number;
  date: string;
}
