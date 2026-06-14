import type {
  User,
  AdverseReaction,
  Alert,
  Recall,
  BatchInspection,
  TraceWorkOrder,
  Drug,
  RiskLevel,
} from '@/types';
import type { DataScope } from '@/store/useMonitorStore';

export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 8)}`;
}

export function calculateRiskLevel(rate: number): RiskLevel {
  if (rate >= 11.5) return 'very_high';
  if (rate >= 10) return 'high';
  if (rate >= 8) return 'medium';
  return 'low';
}

export const initialDrugs: Drug[] = [
  { id: 'drug-001', genericName: '阿莫西林胶囊', tradeName: '阿莫仙', category: '抗生素', manufacturer: '珠海联邦制药股份有限公司', specification: '0.25g*24粒', riskScore: 85, reportCount: 1245, severeRate: 8.5 },
  { id: 'drug-002', genericName: '头孢克肟分散片', tradeName: '世福素', category: '抗生素', manufacturer: '广州白云山医药集团', specification: '0.1g*6片', riskScore: 78, reportCount: 987, severeRate: 7.2 },
  { id: 'drug-003', genericName: '布洛芬缓释胶囊', tradeName: '芬必得', category: '解热镇痛', manufacturer: '中美天津史克制药', specification: '0.3g*20粒', riskScore: 72, reportCount: 876, severeRate: 5.8 },
  { id: 'drug-004', genericName: '阿司匹林肠溶片', tradeName: '拜阿司匹灵', category: '解热镇痛', manufacturer: '拜耳医药保健有限公司', specification: '100mg*30片', riskScore: 68, reportCount: 765, severeRate: 6.2 },
  { id: 'drug-005', genericName: '盐酸二甲双胍片', tradeName: '格华止', category: '降糖药', manufacturer: '中美上海施贵宝制药', specification: '0.5g*20片', riskScore: 65, reportCount: 654, severeRate: 4.8 },
  { id: 'drug-006', genericName: '硝苯地平控释片', tradeName: '拜新同', category: '降压药', manufacturer: '拜耳医药保健有限公司', specification: '30mg*7片', riskScore: 70, reportCount: 723, severeRate: 6.5 },
  { id: 'drug-007', genericName: '奥美拉唑肠溶胶囊', tradeName: '洛赛克', category: '消化系统', manufacturer: '阿斯利康制药有限公司', specification: '20mg*14粒', riskScore: 58, reportCount: 543, severeRate: 4.2 },
  { id: 'drug-008', genericName: '氯雷他定片', tradeName: '开瑞坦', category: '抗过敏', manufacturer: '拜耳医药保健有限公司', specification: '10mg*6片', riskScore: 45, reportCount: 321, severeRate: 3.1 },
  { id: 'drug-009', genericName: '左氧氟沙星片', tradeName: '可乐必妥', category: '抗生素', manufacturer: '第一三共制药(北京)', specification: '0.5g*4片', riskScore: 82, reportCount: 1023, severeRate: 9.1 },
  { id: 'drug-010', genericName: '罗红霉素分散片', tradeName: '严迪', category: '抗生素', manufacturer: '哈药集团制药六厂', specification: '75mg*12片', riskScore: 62, reportCount: 567, severeRate: 5.4 },
  { id: 'drug-011', genericName: '对乙酰氨基酚片', tradeName: '泰诺林', category: '解热镇痛', manufacturer: '上海强生制药有限公司', specification: '0.5g*20片', riskScore: 55, reportCount: 432, severeRate: 3.8 },
  { id: 'drug-012', genericName: '辛伐他汀片', tradeName: '舒降之', category: '调血脂', manufacturer: '杭州默沙东制药有限公司', specification: '20mg*7片', riskScore: 52, reportCount: 398, severeRate: 4.5 },
  { id: 'drug-013', genericName: '苯磺酸氨氯地平片', tradeName: '络活喜', category: '降压药', manufacturer: '辉瑞制药有限公司', specification: '5mg*7片', riskScore: 60, reportCount: 487, severeRate: 5.1 },
  { id: 'drug-014', genericName: '盐酸左氧氟沙星注射液', tradeName: '左克', category: '抗生素', manufacturer: '扬子江药业集团有限公司', specification: '0.2g/100ml', riskScore: 88, reportCount: 1456, severeRate: 10.2 },
  { id: 'drug-015', genericName: '复方甘草片', tradeName: '复方甘草片', category: '呼吸系统', manufacturer: '广州白云山医药集团', specification: '100片', riskScore: 42, reportCount: 287, severeRate: 2.8 },
];

const regionData = [
  { code: '110000', name: '北京市', cities: [
    { code: '110108', name: '海淀区' }, { code: '110105', name: '朝阳区' }, { code: '110106', name: '丰台区' },
    { code: '110102', name: '西城区' }, { code: '110101', name: '东城区' },
  ]},
  { code: '310000', name: '上海市', cities: [
    { code: '310115', name: '浦东新区' }, { code: '310104', name: '徐汇区' }, { code: '310110', name: '杨浦区' },
    { code: '310112', name: '闵行区' },
  ]},
  { code: '440000', name: '广东省', cities: [
    { code: '440100', name: '广州市' }, { code: '440300', name: '深圳市' }, { code: '440600', name: '佛山市' },
    { code: '441900', name: '东莞市' },
  ]},
  { code: '320000', name: '江苏省', cities: [
    { code: '320100', name: '南京市' }, { code: '320500', name: '苏州市' }, { code: '320200', name: '无锡市' },
    { code: '320600', name: '南通市' },
  ]},
  { code: '330000', name: '浙江省', cities: [
    { code: '330100', name: '杭州市' }, { code: '330200', name: '宁波市' }, { code: '330300', name: '温州市' },
  ]},
  { code: '370000', name: '山东省', cities: [
    { code: '370100', name: '济南市' }, { code: '370200', name: '青岛市' }, { code: '370300', name: '淄博市' },
  ]},
  { code: '410000', name: '河南省', cities: [
    { code: '410100', name: '郑州市' }, { code: '410300', name: '洛阳市' },
  ]},
  { code: '510000', name: '四川省', cities: [
    { code: '510100', name: '成都市' }, { code: '510300', name: '自贡市' },
  ]},
  { code: '420000', name: '湖北省', cities: [
    { code: '420100', name: '武汉市' }, { code: '420500', name: '宜昌市' },
  ]},
  { code: '430000', name: '湖南省', cities: [
    { code: '430100', name: '长沙市' }, { code: '430200', name: '株洲市' },
  ]},
];

const hospitals = [
  { id: 'h-001', name: '北京协和医院' },
  { id: 'h-002', name: '北京大学第一医院' },
  { id: 'h-003', name: '上海瑞金医院' },
  { id: 'h-004', name: '复旦大学附属中山医院' },
  { id: 'h-005', name: '广东省人民医院' },
  { id: 'h-006', name: '广州市第一人民医院' },
  { id: 'h-007', name: '江苏省人民医院' },
  { id: 'h-008', name: '南京市鼓楼医院' },
  { id: 'h-009', name: '浙江大学医学院附属第一医院' },
  { id: 'h-010', name: '山东大学齐鲁医院' },
];

const reactionTypes = [
  '皮疹', '瘙痒', '恶心', '呕吐', '腹泻', '头痛', '头晕',
  '过敏性休克', '肝功能异常', '肾功能异常', '心律失常',
  '呼吸困难', '静脉炎', '发热', '面部浮肿', '胃肠道出血',
];

const severities: Array<{ value: 'mild' | 'moderate' | 'severe' | 'fatal'; weight: number }> = [
  { value: 'mild', weight: 50 },
  { value: 'moderate', weight: 30 },
  { value: 'severe', weight: 15 },
  { value: 'fatal', weight: 5 },
];

function pickWeighted<T>(items: Array<{ value: T; weight: number }>): T {
  const total = items.reduce((s, i) => s + i.weight, 0);
  let r = Math.random() * total;
  for (const item of items) {
    r -= item.weight;
    if (r <= 0) return item.value;
  }
  return items[0].value;
}

function randomDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - Math.floor(Math.random() * daysAgo));
  return d.toISOString().split('T')[0];
}

export const initialReactions: AdverseReaction[] = (() => {
  const list: AdverseReaction[] = [];
  for (let i = 0; i < 120; i++) {
    const drug = initialDrugs[Math.floor(Math.random() * initialDrugs.length)];
    const region = regionData[Math.floor(Math.random() * regionData.length)];
    const city = region.cities[Math.floor(Math.random() * region.cities.length)];
    const hospital = hospitals[Math.floor(Math.random() * hospitals.length)];
    const severity = pickWeighted(severities);
    const occur = randomDate(30);

    const severeReactionTypes = ['过敏性休克', '肝功能异常', '肾功能异常', '心律失常', '呼吸困难', '胃肠道出血'];
    let reactionType: string;
    if (severity === 'fatal') {
      reactionType = severeReactionTypes[Math.floor(Math.random() * severeReactionTypes.length)];
    } else if (severity === 'severe') {
      reactionType = Math.random() > 0.5
        ? severeReactionTypes[Math.floor(Math.random() * severeReactionTypes.length)]
        : reactionTypes[Math.floor(Math.random() * reactionTypes.length)];
    } else {
      reactionType = reactionTypes[Math.floor(Math.random() * reactionTypes.length)];
    }

    const batchNumber = Math.random() > 0.4
      ? '2026' + String(Math.floor(1000 + Math.random() * 8999))
      : undefined;

    list.push({
      id: `r-init-${String(i + 1).padStart(4, '0')}`,
      drugId: drug.id,
      drugName: drug.genericName,
      hospitalId: hospital.id,
      hospitalName: hospital.name,
      patientAge: Math.floor(10 + Math.random() * 80),
      patientGender: Math.random() > 0.5 ? 'male' : 'female',
      reactionType,
      severity,
      occurDate: occur,
      reportDate: randomDate(30),
      description: `患者${reactionType}，经对症处理后${severity === 'fatal' ? '抢救无效死亡' : severity === 'severe' ? '已好转' : '已痊愈'}`,
      regionCode: city.code,
      regionName: `${region.name}${city.name}`,
      batchNumber,
    });
  }
  return list.sort((a, b) => b.reportDate.localeCompare(a.reportDate));
})();

export const initialAlerts: Alert[] = [
  {
    id: 'alert-init-001',
    drugId: 'drug-014',
    drugName: '盐酸左氧氟沙星注射液',
    level: 'level1',
    triggerCondition: '连续7天不良反应发生率超过历史均值2倍',
    triggerValue: 2.35,
    threshold: 2.0,
    triggerTime: '2026-06-14T09:23:45.000Z',
    status: 'processing',
    regionCode: '320000',
    regionName: '江苏省',
    relatedReportCount: 156,
    disposalRecords: [
      { id: 'd-001', alertId: 'alert-init-001', handler: '系统自动', handlerRole: 'system', action: '生成预警', comment: '系统自动检测到异常', time: '2026-06-14T09:23:45.000Z' },
      { id: 'd-002', alertId: 'alert-init-001', handler: '张建国', handlerRole: '省药监局评价员', action: '分发至属地', comment: '已通知南京市药监分局进行现场核查', time: '2026-06-14T10:15:30.000Z' },
    ],
  },
  {
    id: 'alert-init-002',
    drugId: 'drug-001',
    drugName: '阿莫西林胶囊',
    level: 'level2',
    triggerCondition: '严重不良反应占比突增',
    triggerValue: 12.5,
    threshold: 10.0,
    triggerTime: '2026-06-13T14:56:12.000Z',
    status: 'confirmed',
    regionCode: '440000',
    regionName: '广东省',
    relatedReportCount: 234,
    disposalRecords: [
      { id: 'd-003', alertId: 'alert-init-002', handler: '系统自动', handlerRole: 'system', action: '生成预警', comment: '严重不良反应占比超过阈值', time: '2026-06-13T14:56:12.000Z' },
      { id: 'd-004', alertId: 'alert-init-002', handler: '李明华', handlerRole: '省药监局评价员', action: '核查确认', comment: '经核查情况属实，建议启动召回审批', time: '2026-06-14T08:30:00.000Z' },
    ],
  },
  {
    id: 'alert-init-003',
    drugId: 'drug-009',
    drugName: '左氧氟沙星片',
    level: 'level2',
    triggerCondition: '出现致死性严重不良反应',
    triggerValue: 1,
    threshold: 0,
    triggerTime: '2026-06-12T16:42:33.000Z',
    status: 'resolved',
    regionCode: '370000',
    regionName: '山东省',
    relatedReportCount: 89,
    disposalRecords: [
      { id: 'd-005', alertId: 'alert-init-003', handler: '系统自动', handlerRole: 'system', action: '生成预警', comment: '出现致死性不良反应', time: '2026-06-12T16:42:33.000Z' },
      { id: 'd-006', alertId: 'alert-init-003', handler: '王大伟', handlerRole: '省药监局评价员', action: '现场核查', comment: '已完成现场核查，死因为过敏性休克', time: '2026-06-13T10:20:00.000Z' },
      { id: 'd-007', alertId: 'alert-init-003', handler: '王大伟', handlerRole: '省药监局评价员', action: '处置完成', comment: '已加强该药品监测，建议限制性使用', time: '2026-06-14T15:00:00.000Z' },
    ],
  },
  {
    id: 'alert-init-004',
    drugId: 'drug-006',
    drugName: '硝苯地平控释片',
    level: 'level3',
    triggerCondition: '不良反应数量环比上升30%',
    triggerValue: 35.2,
    threshold: 30.0,
    triggerTime: '2026-06-11T11:20:00.000Z',
    status: 'pending',
    regionCode: '310000',
    regionName: '上海市',
    relatedReportCount: 145,
    disposalRecords: [
      { id: 'd-008', alertId: 'alert-init-004', handler: '系统自动', handlerRole: 'system', action: '生成预警', comment: '不良反应数量环比上升', time: '2026-06-11T11:20:00.000Z' },
    ],
  },
];

export const initialRecalls: Recall[] = [
  {
    id: 'recall-init-001',
    drugId: 'drug-014',
    drugName: '盐酸左氧氟沙星注射液',
    level: 'level2',
    reason: '严重不良反应发生率异常升高，怀疑存在质量隐患',
    status: 'pending_approval',
    createTime: '2026-06-14T10:30:00.000Z',
    createBy: '张建国',
    executionProgress: 0,
    batches: [
      { id: 'rb-001', batchNumber: '20260315', quantity: 50000, recalledQuantity: 0, produceDate: '2026-03-15' },
      { id: 'rb-002', batchNumber: '20260402', quantity: 30000, recalledQuantity: 0, produceDate: '2026-04-02' },
    ],
    approvalSteps: [
      { id: 'as-001', recallId: 'recall-init-001', stepOrder: 1, stepName: '医院药剂科确认', approverRole: 'hospital_pharmacy', status: 'approved', approver: '刘医生', comment: '情况属实，建议召回', approveTime: '2026-06-14T11:00:00.000Z' },
      { id: 'as-002', recallId: 'recall-init-001', stepOrder: 2, stepName: '省药监局复核', approverRole: 'provincial_drug_admin', status: 'current' },
      { id: 'as-003', recallId: 'recall-init-001', stepOrder: 3, stepName: '国家药监局批准', approverRole: 'national_drug_admin', status: 'pending' },
    ],
  },
  {
    id: 'recall-init-002',
    drugId: 'drug-001',
    drugName: '阿莫西林胶囊',
    level: 'level3',
    reason: '严重不良反应占比偏高，需启动市场抽检',
    status: 'executing',
    createTime: '2026-06-10T14:00:00.000Z',
    createBy: '李明华',
    executionProgress: 65,
    batches: [
      { id: 'rb-003', batchNumber: '20260208', quantity: 100000, recalledQuantity: 65000, produceDate: '2026-02-08' },
      { id: 'rb-004', batchNumber: '20260312', quantity: 80000, recalledQuantity: 52000, produceDate: '2026-03-12' },
    ],
    approvalSteps: [
      { id: 'as-004', recallId: 'recall-init-002', stepOrder: 1, stepName: '医院药剂科确认', approverRole: 'hospital_pharmacy', status: 'approved', approver: '陈主任', comment: '已确认本院病例', approveTime: '2026-06-10T15:30:00.000Z' },
      { id: 'as-005', recallId: 'recall-init-002', stepOrder: 2, stepName: '省药监局复核', approverRole: 'provincial_drug_admin', status: 'approved', approver: '李明华', comment: '同意启动三级召回', approveTime: '2026-06-11T09:00:00.000Z' },
      { id: 'as-006', recallId: 'recall-init-002', stepOrder: 3, stepName: '国家药监局批准', approverRole: 'national_drug_admin', status: 'approved', approver: '王局长', comment: '批准执行，密切跟踪', approveTime: '2026-06-11T16:30:00.000Z' },
    ],
  },
  {
    id: 'recall-init-003',
    drugId: 'drug-009',
    drugName: '左氧氟沙星片',
    level: 'level1',
    reason: '出现致死性不良反应，立即启动一级召回',
    status: 'completed',
    createTime: '2026-05-28T09:00:00.000Z',
    createBy: '王大伟',
    executionProgress: 100,
    batches: [
      { id: 'rb-005', batchNumber: '20260115', quantity: 25000, recalledQuantity: 25000, produceDate: '2026-01-15' },
    ],
    approvalSteps: [
      { id: 'as-007', recallId: 'recall-init-003', stepOrder: 1, stepName: '医院药剂科确认', approverRole: 'hospital_pharmacy', status: 'approved', approver: '周主任', comment: '确认致死病例', approveTime: '2026-05-28T10:00:00.000Z' },
      { id: 'as-008', recallId: 'recall-init-003', stepOrder: 2, stepName: '省药监局复核', approverRole: 'provincial_drug_admin', status: 'approved', approver: '王大伟', comment: '紧急一级召回', approveTime: '2026-05-28T11:30:00.000Z' },
      { id: 'as-009', recallId: 'recall-init-003', stepOrder: 3, stepName: '国家药监局批准', approverRole: 'national_drug_admin', status: 'approved', approver: '李局长', comment: '批准一级召回，速办', approveTime: '2026-05-28T14:00:00.000Z' },
    ],
  },
];

export const initialBatchInspections: BatchInspection[] = [
  { id: 'bi-init-001', drugId: 'drug-001', drugName: '阿莫西林胶囊', batchNumber: '20260208', produceDate: '2026-02-08', expireDate: '2028-02-07', inspectionResult: 'qualified', reportFile: '检验报告_20260208.pdf', reportDate: '2026-02-10', manufacturer: '珠海联邦制药股份有限公司' },
  { id: 'bi-init-002', drugId: 'drug-001', drugName: '阿莫西林胶囊', batchNumber: '20260312', produceDate: '2026-03-12', expireDate: '2028-03-11', inspectionResult: 'qualified', reportFile: '检验报告_20260312.pdf', reportDate: '2026-03-14', manufacturer: '珠海联邦制药股份有限公司' },
  { id: 'bi-init-003', drugId: 'drug-014', drugName: '盐酸左氧氟沙星注射液', batchNumber: '20260315', produceDate: '2026-03-15', expireDate: '2027-03-14', inspectionResult: 'qualified', reportFile: '检验报告_20260315.pdf', reportDate: '2026-03-18', manufacturer: '扬子江药业集团有限公司' },
  { id: 'bi-init-004', drugId: 'drug-014', drugName: '盐酸左氧氟沙星注射液', batchNumber: '20260402', produceDate: '2026-04-02', expireDate: '2027-04-01', inspectionResult: 'unqualified', reportFile: '检验报告_20260402.pdf', reportDate: '2026-04-05', manufacturer: '扬子江药业集团有限公司' },
  { id: 'bi-init-005', drugId: 'drug-003', drugName: '布洛芬缓释胶囊', batchNumber: '20260115', produceDate: '2026-01-15', expireDate: '2028-01-14', inspectionResult: 'qualified', reportFile: '检验报告_20260115.pdf', reportDate: '2026-01-18', manufacturer: '中美天津史克制药' },
];

export const initialTraceWorkOrders: TraceWorkOrder[] = [
  {
    id: 'wo-init-001',
    batchId: 'bi-init-004',
    batchNumber: '20260402',
    drugName: '盐酸左氧氟沙星注射液',
    relatedReactionType: '过敏性休克',
    relatedReportCount: 5,
    regions: ['江苏省南京市', '浙江省杭州市', '安徽省合肥市'],
    status: 'pending',
    createTime: '2026-06-14T10:00:00.000Z',
    handler: '系统自动',
  },
  {
    id: 'wo-init-002',
    batchId: 'bi-init-002',
    batchNumber: '20260312',
    drugName: '阿莫西林胶囊',
    relatedReactionType: '皮疹',
    relatedReportCount: 8,
    regions: ['广东省广州市', '福建省福州市'],
    status: 'processing',
    createTime: '2026-06-10T14:30:00.000Z',
    handler: '李明华',
    enterpriseReply: '我司已对该批次产品进行复检，各项指标符合标准。皮疹可能与患者个体差异有关。',
    replyTime: '2026-06-12T09:00:00.000Z',
  },
  {
    id: 'wo-init-003',
    batchId: 'bi-init-005',
    batchNumber: '20260115',
    drugName: '布洛芬缓释胶囊',
    relatedReactionType: '胃肠道反应',
    relatedReportCount: 12,
    regions: ['北京市海淀区', '天津市和平区', '河北省石家庄市'],
    status: 'replied',
    createTime: '2026-06-05T11:00:00.000Z',
    handler: '赵晓燕',
    enterpriseReply: '经调查，该批次产品质量合格。胃肠道反应为该药品已知不良反应，建议加强用药指导。',
    replyTime: '2026-06-08T15:30:00.000Z',
  },
];

const userPresets: Record<string, { role: string; org: string; region: string; regionCode: string }> = {
  national: { role: '国家药监局管理员', org: '国家药品监督管理局', region: '全国', regionCode: '000000' },
  provincial: { role: '省药监局评价员', org: '江苏省药品监督管理局', region: '江苏省', regionCode: '320000' },
  municipal: { role: '市药监分局人员', org: '南京市市场监督管理局', region: '江苏省南京市', regionCode: '320100' },
  hospital: { role: '医院药剂科主任', org: '江苏省人民医院', region: '江苏省南京市', regionCode: '320100' },
  enterprise: { role: '企业质量负责人', org: '扬子江药业集团有限公司', region: '全国', regionCode: '000000' },
};

export function generateInitialUser(roleLevel: string, username: string): {
  user: User;
  dataScope: DataScope;
} {
  const preset = userPresets[roleLevel] || userPresets.national;
  const id = `u-${generateId()}`;

  const levelMap: Record<string, any> = {
    national: { role: 'national', org: 'national' },
    provincial: { role: 'provincial', org: 'provincial' },
    municipal: { role: 'municipal', org: 'municipal' },
    hospital: { role: 'hospital', org: 'hospital' },
    enterprise: { role: 'enterprise', org: 'enterprise' },
  };
  const lv = levelMap[roleLevel] || levelMap.national;

  const user: User = {
    id,
    username,
    realName: username || preset.role,
    role: {
      id: `role-${lv.role}`,
      name: preset.role,
      level: lv.role,
      permissions: ['*'],
    },
    organization: {
      id: `org-${generateId()}`,
      name: preset.org,
      level: lv.org,
      regionCode: preset.regionCode,
      regionName: preset.region,
    },
  };

  const scope: DataScope = {
    level: lv.role,
    regionCode: preset.regionCode,
    regionName: preset.region,
    ...(lv.org === 'hospital' && { hospitalId: 'h-007', hospitalName: preset.org }),
    ...(lv.org === 'enterprise' && { enterpriseId: 'e-001', enterpriseName: preset.org }),
  };

  return { user, dataScope: scope };
}

export function calculateDashboardStats(): any {
  return null;
}
