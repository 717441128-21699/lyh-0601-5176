import type { ProvinceData, CityData, Drug, Alert, Recall, WeeklyReport, TrendData, AdverseReaction, ReactionTypeDistribution, TraceWorkOrder, BatchInspection, User, DashboardStats, DrugUsageData } from '@/types';

export const provinces: ProvinceData[] = [
  { code: '110000', name: '北京市', reportCount: 2845, severeCount: 312, severeRate: 10.97, riskLevel: 'high' },
  { code: '120000', name: '天津市', reportCount: 1523, severeCount: 145, severeRate: 9.52, riskLevel: 'medium' },
  { code: '130000', name: '河北省', reportCount: 3652, severeCount: 412, severeRate: 11.28, riskLevel: 'high' },
  { code: '140000', name: '山西省', reportCount: 2134, severeCount: 198, severeRate: 9.28, riskLevel: 'medium' },
  { code: '150000', name: '内蒙古自治区', reportCount: 1245, severeCount: 98, severeRate: 7.87, riskLevel: 'low' },
  { code: '210000', name: '辽宁省', reportCount: 2987, severeCount: 356, severeRate: 11.92, riskLevel: 'high' },
  { code: '220000', name: '吉林省', reportCount: 1876, severeCount: 201, severeRate: 10.71, riskLevel: 'medium' },
  { code: '230000', name: '黑龙江省', reportCount: 2134, severeCount: 267, severeRate: 12.51, riskLevel: 'high' },
  { code: '310000', name: '上海市', reportCount: 3256, severeCount: 389, severeRate: 11.95, riskLevel: 'high' },
  { code: '320000', name: '江苏省', reportCount: 4521, severeCount: 523, severeRate: 11.57, riskLevel: 'very_high' },
  { code: '330000', name: '浙江省', reportCount: 3987, severeCount: 445, severeRate: 11.16, riskLevel: 'high' },
  { code: '340000', name: '安徽省', reportCount: 2765, severeCount: 287, severeRate: 10.38, riskLevel: 'medium' },
  { code: '350000', name: '福建省', reportCount: 2432, severeCount: 256, severeRate: 10.53, riskLevel: 'medium' },
  { code: '360000', name: '江西省', reportCount: 2012, severeCount: 178, severeRate: 8.85, riskLevel: 'medium' },
  { code: '370000', name: '山东省', reportCount: 4876, severeCount: 567, severeRate: 11.63, riskLevel: 'very_high' },
  { code: '410000', name: '河南省', reportCount: 4234, severeCount: 489, severeRate: 11.55, riskLevel: 'very_high' },
  { code: '420000', name: '湖北省', reportCount: 3456, severeCount: 398, severeRate: 11.52, riskLevel: 'high' },
  { code: '430000', name: '湖南省', reportCount: 3123, severeCount: 334, severeRate: 10.69, riskLevel: 'high' },
  { code: '440000', name: '广东省', reportCount: 5234, severeCount: 612, severeRate: 11.69, riskLevel: 'very_high' },
  { code: '450000', name: '广西壮族自治区', reportCount: 1987, severeCount: 178, severeRate: 8.96, riskLevel: 'medium' },
  { code: '460000', name: '海南省', reportCount: 876, severeCount: 67, severeRate: 7.65, riskLevel: 'low' },
  { code: '500000', name: '重庆市', reportCount: 2345, severeCount: 278, severeRate: 11.85, riskLevel: 'high' },
  { code: '510000', name: '四川省', reportCount: 3876, severeCount: 423, severeRate: 10.91, riskLevel: 'high' },
  { code: '520000', name: '贵州省', reportCount: 1654, severeCount: 156, severeRate: 9.43, riskLevel: 'medium' },
  { code: '530000', name: '云南省', reportCount: 2234, severeCount: 234, severeRate: 10.47, riskLevel: 'medium' },
  { code: '540000', name: '西藏自治区', reportCount: 432, severeCount: 23, severeRate: 5.32, riskLevel: 'low' },
  { code: '610000', name: '陕西省', reportCount: 2567, severeCount: 289, severeRate: 11.26, riskLevel: 'high' },
  { code: '620000', name: '甘肃省', reportCount: 1432, severeCount: 123, severeRate: 8.59, riskLevel: 'medium' },
  { code: '630000', name: '青海省', reportCount: 654, severeCount: 45, severeRate: 6.88, riskLevel: 'low' },
  { code: '640000', name: '宁夏回族自治区', reportCount: 567, severeCount: 45, severeRate: 7.94, riskLevel: 'low' },
  { code: '650000', name: '新疆维吾尔自治区', reportCount: 1234, severeCount: 112, severeRate: 9.08, riskLevel: 'medium' },
];

export const getCitiesByProvince = (provinceCode: string): CityData[] => {
  const cityMap: Record<string, CityData[]> = {
    '110000': [
      { code: '110101', name: '东城区', reportCount: 245, severeCount: 32, severeRate: 13.06 },
      { code: '110102', name: '西城区', reportCount: 312, severeCount: 41, severeRate: 13.14 },
      { code: '110105', name: '朝阳区', reportCount: 456, severeCount: 52, severeRate: 11.40 },
      { code: '110106', name: '丰台区', reportCount: 378, severeCount: 38, severeRate: 10.05 },
      { code: '110107', name: '石景山区', reportCount: 189, severeCount: 18, severeRate: 9.52 },
      { code: '110108', name: '海淀区', reportCount: 523, severeCount: 67, severeRate: 12.81 },
      { code: '110109', name: '门头沟区', reportCount: 89, severeCount: 7, severeRate: 7.87 },
      { code: '110111', name: '房山区', reportCount: 156, severeCount: 14, severeRate: 8.97 },
      { code: '110112', name: '通州区', reportCount: 234, severeCount: 21, severeRate: 8.97 },
      { code: '110113', name: '顺义区', reportCount: 198, severeCount: 17, severeRate: 8.59 },
      { code: '110114', name: '昌平区', reportCount: 267, severeCount: 28, severeRate: 10.49 },
      { code: '110115', name: '大兴区', reportCount: 178, severeCount: 15, severeRate: 8.43 },
      { code: '110116', name: '怀柔区', reportCount: 87, severeCount: 6, severeRate: 6.90 },
      { code: '110117', name: '平谷区', reportCount: 65, severeCount: 5, severeRate: 7.69 },
    ],
    '310000': [
      { code: '310101', name: '黄浦区', reportCount: 234, severeCount: 28, severeRate: 11.97 },
      { code: '310104', name: '徐汇区', reportCount: 345, severeCount: 42, severeRate: 12.17 },
      { code: '310105', name: '长宁区', reportCount: 267, severeCount: 31, severeRate: 11.61 },
      { code: '310106', name: '静安区', reportCount: 289, severeCount: 35, severeRate: 12.11 },
      { code: '310107', name: '普陀区', reportCount: 312, severeCount: 36, severeRate: 11.54 },
      { code: '310109', name: '虹口区', reportCount: 278, severeCount: 32, severeRate: 11.51 },
      { code: '310110', name: '杨浦区', reportCount: 356, severeCount: 43, severeRate: 12.08 },
      { code: '310112', name: '闵行区', reportCount: 423, severeCount: 48, severeRate: 11.35 },
      { code: '310113', name: '宝山区', reportCount: 298, severeCount: 33, severeRate: 11.07 },
      { code: '310114', name: '嘉定区', reportCount: 245, severeCount: 26, severeRate: 10.61 },
      { code: '310115', name: '浦东新区', reportCount: 567, severeCount: 71, severeRate: 12.52 },
      { code: '310116', name: '金山区', reportCount: 134, severeCount: 12, severeRate: 8.96 },
      { code: '310117', name: '松江区', reportCount: 189, severeCount: 18, severeRate: 9.52 },
      { code: '310118', name: '青浦区', reportCount: 156, severeCount: 14, severeRate: 8.97 },
      { code: '310120', name: '奉贤区', reportCount: 123, severeCount: 10, severeRate: 8.13 },
    ],
    '440000': [
      { code: '440100', name: '广州市', reportCount: 1234, severeCount: 145, severeRate: 11.75 },
      { code: '440300', name: '深圳市', reportCount: 1456, severeCount: 178, severeRate: 12.23 },
      { code: '440400', name: '珠海市', reportCount: 345, severeCount: 38, severeRate: 11.01 },
      { code: '440500', name: '汕头市', reportCount: 289, severeCount: 32, severeRate: 11.07 },
      { code: '440600', name: '佛山市', reportCount: 567, severeCount: 65, severeRate: 11.46 },
      { code: '440700', name: '江门市', reportCount: 234, severeCount: 25, severeRate: 10.68 },
      { code: '440800', name: '湛江市', reportCount: 198, severeCount: 19, severeRate: 9.60 },
      { code: '440900', name: '茂名市', reportCount: 178, severeCount: 17, severeRate: 9.55 },
      { code: '441200', name: '肇庆市', reportCount: 156, severeCount: 14, severeRate: 8.97 },
      { code: '441300', name: '惠州市', reportCount: 267, severeCount: 30, severeRate: 11.24 },
      { code: '441400', name: '梅州市', reportCount: 134, severeCount: 11, severeRate: 8.21 },
      { code: '441500', name: '汕尾市', reportCount: 98, severeCount: 8, severeRate: 8.16 },
      { code: '441600', name: '河源市', reportCount: 89, severeCount: 7, severeRate: 7.87 },
      { code: '441700', name: '阳江市', reportCount: 112, severeCount: 9, severeRate: 8.04 },
      { code: '441800', name: '清远市', reportCount: 123, severeCount: 10, severeRate: 8.13 },
      { code: '441900', name: '东莞市', reportCount: 456, severeCount: 54, severeRate: 11.84 },
      { code: '442000', name: '中山市', reportCount: 312, severeCount: 36, severeRate: 11.54 },
      { code: '445100', name: '潮州市', reportCount: 134, severeCount: 12, severeRate: 8.96 },
      { code: '445200', name: '揭阳市', reportCount: 156, severeCount: 14, severeRate: 8.97 },
      { code: '445300', name: '云浮市', reportCount: 87, severeCount: 7, severeRate: 8.05 },
    ],
  };
  
  return cityMap[provinceCode] || [];
};

export const drugs: Drug[] = [
  { id: '1', genericName: '阿莫西林胶囊', tradeName: '阿莫仙', category: '抗生素', manufacturer: '珠海联邦制药', specification: '0.25g*24粒', riskScore: 85, reportCount: 1245, severeRate: 8.5 },
  { id: '2', genericName: '头孢克肟分散片', tradeName: '世福素', category: '抗生素', manufacturer: '广州白云山制药', specification: '0.1g*6片', riskScore: 78, reportCount: 987, severeRate: 7.2 },
  { id: '3', genericName: '布洛芬缓释胶囊', tradeName: '芬必得', category: '解热镇痛', manufacturer: '中美史克', specification: '0.3g*20粒', riskScore: 72, reportCount: 876, severeRate: 5.8 },
  { id: '4', genericName: '阿司匹林肠溶片', tradeName: '拜阿司匹灵', category: '解热镇痛', manufacturer: '拜耳医药', specification: '100mg*30片', riskScore: 68, reportCount: 765, severeRate: 6.2 },
  { id: '5', genericName: '二甲双胍片', tradeName: '格华止', category: '降糖药', manufacturer: '中美上海施贵宝', specification: '0.5g*20片', riskScore: 65, reportCount: 654, severeRate: 4.8 },
  { id: '6', genericName: '硝苯地平控释片', tradeName: '拜新同', category: '降压药', manufacturer: '拜耳医药', specification: '30mg*7片', riskScore: 70, reportCount: 723, severeRate: 6.5 },
  { id: '7', genericName: '奥美拉唑肠溶胶囊', tradeName: '洛赛克', category: '消化系统', manufacturer: '阿斯利康', specification: '20mg*14粒', riskScore: 58, reportCount: 543, severeRate: 4.2 },
  { id: '8', genericName: '氯雷他定片', tradeName: '开瑞坦', category: '抗过敏', manufacturer: '拜耳医药', specification: '10mg*6片', riskScore: 45, reportCount: 321, severeRate: 3.1 },
  { id: '9', genericName: '左氧氟沙星片', tradeName: '可乐必妥', category: '抗生素', manufacturer: '第一三共制药', specification: '0.5g*4片', riskScore: 82, reportCount: 1023, severeRate: 9.1 },
  { id: '10', genericName: '罗红霉素分散片', tradeName: '严迪', category: '抗生素', manufacturer: '哈药六厂', specification: '75mg*12片', riskScore: 62, reportCount: 567, severeRate: 5.4 },
  { id: '11', genericName: '对乙酰氨基酚片', tradeName: '泰诺林', category: '解热镇痛', manufacturer: '上海强生', specification: '0.5g*20片', riskScore: 55, reportCount: 432, severeRate: 3.8 },
  { id: '12', genericName: '辛伐他汀片', tradeName: '舒降之', category: '调血脂', manufacturer: '杭州默沙东', specification: '20mg*7片', riskScore: 52, reportCount: 398, severeRate: 4.5 },
  { id: '13', genericName: '苯磺酸氨氯地平片', tradeName: '络活喜', category: '降压药', manufacturer: '辉瑞制药', specification: '5mg*7片', riskScore: 60, reportCount: 487, severeRate: 5.1 },
  { id: '14', genericName: '盐酸左氧氟沙星注射液', tradeName: '左克', category: '抗生素', manufacturer: '扬子江药业', specification: '0.2g/100ml', riskScore: 88, reportCount: 1456, severeRate: 10.2 },
  { id: '15', genericName: '复方甘草片', tradeName: '复方甘草片', category: '呼吸系统', manufacturer: '广州白云山制药', specification: '100片', riskScore: 42, reportCount: 287, severeRate: 2.8 },
];

export const getTopRiskDrugs = (limit: number = 10): Drug[] => {
  return [...drugs].sort((a, b) => b.riskScore - a.riskScore).slice(0, limit);
};

export const reactionTypes: ReactionTypeDistribution[] = [
  { type: '皮肤及其附件损害', count: 3245, percentage: 26.8 },
  { type: '消化系统损害', count: 2567, percentage: 21.2 },
  { type: '全身性损害', count: 1987, percentage: 16.4 },
  { type: '神经系统损害', count: 1543, percentage: 12.7 },
  { type: '呼吸系统损害', count: 1234, percentage: 10.2 },
  { type: '心血管系统损害', count: 876, percentage: 7.2 },
  { type: '泌尿系统损害', count: 432, percentage: 3.6 },
  { type: '其他', count: 234, percentage: 1.9 },
];

export const generateTrendData = (days: number = 30): TrendData[] => {
  const data: TrendData[] = [];
  const baseDate = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(baseDate);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    const baseCount = 800 + Math.random() * 400;
    const severeBase = baseCount * (0.08 + Math.random() * 0.04);
    
    data.push({
      date: dateStr,
      reportCount: Math.round(baseCount),
      severeCount: Math.round(severeBase),
      severeRate: Number(((severeBase / baseCount) * 100).toFixed(2)),
    });
  }
  
  return data;
};

export const alerts: Alert[] = [
  {
    id: 'alert-001',
    drugId: '14',
    drugName: '盐酸左氧氟沙星注射液',
    level: 'level1',
    triggerCondition: '连续7天不良反应发生率超过历史均值2倍',
    triggerValue: 2.35,
    threshold: 2.0,
    triggerTime: '2026-06-14 09:23:45',
    status: 'processing',
    regionCode: '320000',
    regionName: '江苏省',
    relatedReportCount: 156,
    disposalRecords: [
      { id: 'd1', alertId: 'alert-001', handler: '系统自动', handlerRole: 'system', action: '生成预警', comment: '系统自动检测到异常', time: '2026-06-14 09:23:45' },
      { id: 'd2', alertId: 'alert-001', handler: '张建国', handlerRole: '江苏省药监局评价员', action: '分发至属地', comment: '已通知南京市药监分局进行现场核查', time: '2026-06-14 10:15:30' },
    ],
  },
  {
    id: 'alert-002',
    drugId: '1',
    drugName: '阿莫西林胶囊',
    level: 'level2',
    triggerCondition: '严重不良反应占比突增',
    triggerValue: 12.5,
    threshold: 10.0,
    triggerTime: '2026-06-13 14:56:12',
    status: 'confirmed',
    regionCode: '440000',
    regionName: '广东省',
    relatedReportCount: 234,
    disposalRecords: [
      { id: 'd1', alertId: 'alert-002', handler: '系统自动', handlerRole: 'system', action: '生成预警', comment: '严重不良反应占比超过阈值', time: '2026-06-13 14:56:12' },
      { id: 'd2', alertId: 'alert-002', handler: '李明华', handlerRole: '广东省药监局评价员', action: '核查确认', comment: '经核查情况属实，建议启动召回审批', time: '2026-06-14 08:30:00' },
    ],
  },
  {
    id: 'alert-003',
    drugId: '9',
    drugName: '左氧氟沙星片',
    level: 'level2',
    triggerCondition: '致死性严重不良反应',
    triggerValue: 1,
    threshold: 0,
    triggerTime: '2026-06-12 16:42:33',
    status: 'resolved',
    regionCode: '370000',
    regionName: '山东省',
    relatedReportCount: 89,
    disposalRecords: [
      { id: 'd1', alertId: 'alert-003', handler: '系统自动', handlerRole: 'system', action: '生成预警', comment: '出现致死性不良反应', time: '2026-06-12 16:42:33' },
      { id: 'd2', alertId: 'alert-003', handler: '王大伟', handlerRole: '山东省药监局评价员', action: '现场核查', comment: '已完成现场核查，死因为过敏性休克', time: '2026-06-13 10:20:00' },
      { id: 'd3', alertId: 'alert-003', handler: '王大伟', handlerRole: '山东省药监局评价员', action: '处置完成', comment: '已加强该药品监测，建议限制性使用', time: '2026-06-14 15:00:00' },
    ],
  },
  {
    id: 'alert-004',
    drugId: '6',
    drugName: '硝苯地平控释片',
    level: 'level3',
    triggerCondition: '不良反应数量环比上升30%',
    triggerValue: 35.2,
    threshold: 30.0,
    triggerTime: '2026-06-11 11:20:00',
    status: 'pending',
    regionCode: '310000',
    regionName: '上海市',
    relatedReportCount: 145,
    disposalRecords: [
      { id: 'd1', alertId: 'alert-004', handler: '系统自动', handlerRole: 'system', action: '生成预警', comment: '不良反应数量环比上升', time: '2026-06-11 11:20:00' },
    ],
  },
  {
    id: 'alert-005',
    drugId: '3',
    drugName: '布洛芬缓释胶囊',
    level: 'level3',
    triggerCondition: '同一批次不良反应集中',
    triggerValue: 23,
    threshold: 15,
    triggerTime: '2026-06-10 09:15:00',
    status: 'dismissed',
    regionCode: '110000',
    regionName: '北京市',
    relatedReportCount: 67,
    disposalRecords: [
      { id: 'd1', alertId: 'alert-005', handler: '系统自动', handlerRole: 'system', action: '生成预警', comment: '同一批次报告数量异常', time: '2026-06-10 09:15:00' },
      { id: 'd2', alertId: 'alert-005', handler: '赵晓燕', handlerRole: '北京市药监局评价员', action: '核查排除', comment: '经核查为季节性感冒高发导致，非药品质量问题', time: '2026-06-11 14:30:00' },
    ],
  },
];

export const recalls: Recall[] = [
  {
    id: 'recall-001',
    drugId: '14',
    drugName: '盐酸左氧氟沙星注射液',
    level: 'level2',
    reason: '严重不良反应发生率异常升高，怀疑存在质量隐患',
    status: 'pending_approval',
    createTime: '2026-06-14 10:30:00',
    createBy: '张建国',
    executionProgress: 0,
    batches: [
      { id: 'b1', batchNumber: '20260315', quantity: 50000, recalledQuantity: 0, produceDate: '2026-03-15' },
      { id: 'b2', batchNumber: '20260402', quantity: 30000, recalledQuantity: 0, produceDate: '2026-04-02' },
    ],
    approvalSteps: [
      { id: 's1', recallId: 'recall-001', stepOrder: 1, stepName: '医院药剂科确认', approverRole: 'hospital_pharmacy', status: 'approved', approver: '刘医生', comment: '情况属实，建议召回', approveTime: '2026-06-14 11:00:00' },
      { id: 's2', recallId: 'recall-001', stepOrder: 2, stepName: '省药监局复核', approverRole: 'provincial_drug_admin', status: 'current', approver: undefined, comment: undefined, approveTime: undefined },
      { id: 's3', recallId: 'recall-001', stepOrder: 3, stepName: '国家药监局批准', approverRole: 'national_drug_admin', status: 'pending', approver: undefined, comment: undefined, approveTime: undefined },
    ],
  },
  {
    id: 'recall-002',
    drugId: '1',
    drugName: '阿莫西林胶囊',
    level: 'level3',
    reason: '严重不良反应占比偏高，需启动市场抽检',
    status: 'executing',
    createTime: '2026-06-10 14:00:00',
    createBy: '李明华',
    executionProgress: 65,
    batches: [
      { id: 'b1', batchNumber: '20260208', quantity: 100000, recalledQuantity: 65000, produceDate: '2026-02-08' },
      { id: 'b2', batchNumber: '20260312', quantity: 80000, recalledQuantity: 52000, produceDate: '2026-03-12' },
    ],
    approvalSteps: [
      { id: 's1', recallId: 'recall-002', stepOrder: 1, stepName: '医院药剂科确认', approverRole: 'hospital_pharmacy', status: 'approved', approver: '陈主任', comment: '已确认本院病例', approveTime: '2026-06-10 15:30:00' },
      { id: 's2', recallId: 'recall-002', stepOrder: 2, stepName: '省药监局复核', approverRole: 'provincial_drug_admin', status: 'approved', approver: '李明华', comment: '同意启动三级召回', approveTime: '2026-06-11 09:00:00' },
      { id: 's3', recallId: 'recall-002', stepOrder: 3, stepName: '国家药监局批准', approverRole: 'national_drug_admin', status: 'approved', approver: '王局长', comment: '批准执行，密切跟踪', approveTime: '2026-06-11 16:30:00' },
    ],
  },
  {
    id: 'recall-003',
    drugId: '9',
    drugName: '左氧氟沙星片',
    level: 'level1',
    reason: '出现致死性不良反应，立即启动一级召回',
    status: 'completed',
    createTime: '2026-05-28 09:00:00',
    createBy: '王大伟',
    executionProgress: 100,
    batches: [
      { id: 'b1', batchNumber: '20260115', quantity: 25000, recalledQuantity: 25000, produceDate: '2026-01-15' },
    ],
    approvalSteps: [
      { id: 's1', recallId: 'recall-003', stepOrder: 1, stepName: '医院药剂科确认', approverRole: 'hospital_pharmacy', status: 'approved', approver: '周主任', comment: '确认致死病例', approveTime: '2026-05-28 10:00:00' },
      { id: 's2', recallId: 'recall-003', stepOrder: 2, stepName: '省药监局复核', approverRole: 'provincial_drug_admin', status: 'approved', approver: '王大伟', comment: '紧急一级召回', approveTime: '2026-05-28 11:30:00' },
      { id: 's3', recallId: 'recall-003', stepOrder: 3, stepName: '国家药监局批准', approverRole: 'national_drug_admin', status: 'approved', approver: '李局长', comment: '批准一级召回，速办', approveTime: '2026-05-28 14:00:00' },
    ],
  },
];

export const batchInspections: BatchInspection[] = [
  { id: 'bi-001', drugId: '1', drugName: '阿莫西林胶囊', batchNumber: '20260208', produceDate: '2026-02-08', expireDate: '2028-02-07', inspectionResult: 'qualified', reportFile: '检验报告_20260208.pdf', reportDate: '2026-02-10', manufacturer: '珠海联邦制药' },
  { id: 'bi-002', drugId: '1', drugName: '阿莫西林胶囊', batchNumber: '20260312', produceDate: '2026-03-12', expireDate: '2028-03-11', inspectionResult: 'qualified', reportFile: '检验报告_20260312.pdf', reportDate: '2026-03-14', manufacturer: '珠海联邦制药' },
  { id: 'bi-003', drugId: '14', drugName: '盐酸左氧氟沙星注射液', batchNumber: '20260315', produceDate: '2026-03-15', expireDate: '2027-03-14', inspectionResult: 'qualified', reportFile: '检验报告_20260315.pdf', reportDate: '2026-03-18', manufacturer: '扬子江药业' },
  { id: 'bi-004', drugId: '14', drugName: '盐酸左氧氟沙星注射液', batchNumber: '20260402', produceDate: '2026-04-02', expireDate: '2027-04-01', inspectionResult: 'unqualified', reportFile: '检验报告_20260402.pdf', reportDate: '2026-04-05', manufacturer: '扬子江药业' },
  { id: 'bi-005', drugId: '3', drugName: '布洛芬缓释胶囊', batchNumber: '20260115', produceDate: '2026-01-15', expireDate: '2028-01-14', inspectionResult: 'qualified', reportFile: '检验报告_20260115.pdf', reportDate: '2026-01-18', manufacturer: '中美史克' },
];

export const traceWorkOrders: TraceWorkOrder[] = [
  {
    id: 'wo-001',
    batchId: 'bi-004',
    batchNumber: '20260402',
    drugName: '盐酸左氧氟沙星注射液',
    relatedReactionType: '过敏性休克',
    relatedReportCount: 5,
    regions: ['江苏省', '浙江省', '安徽省'],
    status: 'pending',
    createTime: '2026-06-14 10:00:00',
    handler: '张建国',
  },
  {
    id: 'wo-002',
    batchId: 'bi-002',
    batchNumber: '20260312',
    drugName: '阿莫西林胶囊',
    relatedReactionType: '皮疹',
    relatedReportCount: 8,
    regions: ['广东省', '福建省'],
    status: 'processing',
    createTime: '2026-06-10 14:30:00',
    handler: '李明华',
    enterpriseReply: '我司已对该批次产品进行复检，各项指标符合标准。皮疹可能与患者个体差异有关。',
    replyTime: '2026-06-12 09:00:00',
  },
  {
    id: 'wo-003',
    batchId: 'bi-005',
    batchNumber: '20260115',
    drugName: '布洛芬缓释胶囊',
    relatedReactionType: '胃肠道反应',
    relatedReportCount: 12,
    regions: ['北京市', '天津市', '河北省'],
    status: 'replied',
    createTime: '2026-06-05 11:00:00',
    handler: '赵晓燕',
    enterpriseReply: '经调查，该批次产品质量合格。胃肠道反应为该药品已知不良反应，建议加强用药指导。',
    replyTime: '2026-06-08 15:30:00',
  },
  {
    id: 'wo-004',
    batchId: 'bi-001',
    batchNumber: '20260208',
    drugName: '阿莫西林胶囊',
    relatedReactionType: '过敏反应',
    relatedReportCount: 3,
    regions: ['山东省'],
    status: 'closed',
    createTime: '2026-05-20 09:30:00',
    handler: '王大伟',
    enterpriseReply: '该批次产品质量合格，过敏反应为青霉素类药物常见不良反应。',
    replyTime: '2026-05-22 10:00:00',
  },
];

export const weeklyReports: WeeklyReport[] = [
  {
    id: 'wr-2026-w24',
    week: '2026年第24周',
    startDate: '2026-06-09',
    endDate: '2026-06-15',
    orgId: 'national',
    orgName: '全国',
    summary: {
      totalReports: 8765,
      severeCount: 987,
      severeRate: 11.26,
      newAlerts: 12,
      ongoingRecalls: 5,
      completedRecalls: 2,
      yoyRate: 8.5,
      momRate: -2.3,
    },
    severeTypeDistribution: [
      { type: '过敏性休克', count: 234 },
      { type: '严重皮疹', count: 189 },
      { type: '肝功能异常', count: 156 },
      { type: '肾功能异常', count: 134 },
      { type: '心律失常', count: 98 },
      { type: '其他', count: 176 },
    ],
    topRiskDrugs: getTopRiskDrugs(5),
    recallProgress: recalls.filter(r => r.status === 'executing' || r.status === 'pending_approval'),
    inspectionRecommendations: [
      { priority: 'high', drugName: '盐酸左氧氟沙星注射液', reason: '严重不良反应发生率异常升高，多个省份出现集中报告', suggestedAction: '启动飞行检查，重点核查生产工艺和质量控制' },
      { priority: 'high', drugName: '阿莫西林胶囊', reason: '同一批次多地区出现过敏反应报告', suggestedAction: '对涉事批次进行抽样检验，排查质量隐患' },
      { priority: 'medium', drugName: '硝苯地平控释片', reason: '不良反应数量环比上升35%', suggestedAction: '加强监测，分析上升原因' },
      { priority: 'medium', drugName: '布洛芬缓释胶囊', reason: '春季过敏季叠加，胃肠道反应增加', suggestedAction: '发布用药提示，指导合理用药' },
      { priority: 'low', drugName: '氯雷他定片', reason: '报告数量略有上升，均为轻微不良反应', suggestedAction: '常规监测，无需特殊处理' },
    ],
    createTime: '2026-06-16 08:00:00',
  },
  {
    id: 'wr-2026-w23',
    week: '2026年第23周',
    startDate: '2026-06-02',
    endDate: '2026-06-08',
    orgId: 'national',
    orgName: '全国',
    summary: {
      totalReports: 8972,
      severeCount: 1023,
      severeRate: 11.40,
      newAlerts: 9,
      ongoingRecalls: 4,
      completedRecalls: 3,
      yoyRate: 6.2,
      momRate: 1.5,
    },
    severeTypeDistribution: [
      { type: '过敏性休克', count: 245 },
      { type: '严重皮疹', count: 201 },
      { type: '肝功能异常', count: 167 },
      { type: '肾功能异常', count: 123 },
      { type: '心律失常', count: 112 },
      { type: '其他', count: 175 },
    ],
    topRiskDrugs: getTopRiskDrugs(5),
    recallProgress: recalls.slice(0, 2),
    inspectionRecommendations: [
      { priority: 'high', drugName: '左氧氟沙星片', reason: '出现致死性不良反应', suggestedAction: '启动一级召回，全面排查' },
      { priority: 'medium', drugName: '头孢克肟分散片', reason: '不良反应数量上升', suggestedAction: '加强监测' },
      { priority: 'low', drugName: '二甲双胍片', reason: '轻微波动', suggestedAction: '常规监测' },
    ],
    createTime: '2026-06-09 08:00:00',
  },
];

export const currentUser: User = {
  id: 'user-001',
  username: 'admin',
  realName: '系统管理员',
  role: {
    id: 'role-001',
    name: '国家药监局管理员',
    level: 'national',
    permissions: ['*'],
  },
  organization: {
    id: 'org-001',
    name: '国家药品监督管理局',
    level: 'national',
    regionCode: '000000',
    regionName: '全国',
  },
};

export const dashboardStats: DashboardStats = {
  todayReports: 287,
  todayGrowth: 12.5,
  severeRate: 11.26,
  severeRateChange: 0.35,
  highRiskDrugs: 23,
  highRiskGrowth: 2,
  pendingApprovals: 8,
  pendingGrowth: -1,
};

export const getDrugUsageData = (provinceCode: string): DrugUsageData[] => {
  return [
    { drugName: '阿莫西林胶囊', usageCount: 45678, reactionCount: 234, reactionRate: 0.51 },
    { drugName: '布洛芬缓释胶囊', usageCount: 38976, reactionCount: 156, reactionRate: 0.40 },
    { drugName: '头孢克肟分散片', usageCount: 32456, reactionCount: 198, reactionRate: 0.61 },
    { drugName: '硝苯地平控释片', usageCount: 28765, reactionCount: 123, reactionRate: 0.43 },
    { drugName: '二甲双胍片', usageCount: 25678, reactionCount: 87, reactionRate: 0.34 },
    { drugName: '奥美拉唑肠溶胶囊', usageCount: 23456, reactionCount: 76, reactionRate: 0.32 },
    { drugName: '左氧氟沙星片', usageCount: 21234, reactionCount: 145, reactionRate: 0.68 },
    { drugName: '氯雷他定片', usageCount: 18765, reactionCount: 45, reactionRate: 0.24 },
    { drugName: '阿司匹林肠溶片', usageCount: 17654, reactionCount: 67, reactionRate: 0.38 },
    { drugName: '辛伐他汀片', usageCount: 15432, reactionCount: 54, reactionRate: 0.35 },
  ];
};

export const getAdverseReactions = (provinceCode?: string, limit: number = 20): AdverseReaction[] => {
  const reactions: AdverseReaction[] = [
    { id: 'r1', drugId: '1', drugName: '阿莫西林胶囊', hospitalId: 'h1', hospitalName: '江苏省人民医院', patientAge: 35, patientGender: 'female', reactionType: '皮疹', severity: 'mild', occurDate: '2026-06-14', reportDate: '2026-06-14', description: '服药后3天出现全身皮疹，瘙痒明显', regionCode: '320000', regionName: '江苏省', batchNumber: '20260312' },
    { id: 'r2', drugId: '14', drugName: '盐酸左氧氟沙星注射液', hospitalId: 'h2', hospitalName: '南京市第一医院', patientAge: 62, patientGender: 'male', reactionType: '过敏性休克', severity: 'fatal', occurDate: '2026-06-13', reportDate: '2026-06-13', description: '输液5分钟后出现过敏性休克，经抢救无效死亡', regionCode: '320100', regionName: '南京市', batchNumber: '20260402' },
    { id: 'r3', drugId: '3', drugName: '布洛芬缓释胶囊', hospitalId: 'h3', hospitalName: '北京协和医院', patientAge: 28, patientGender: 'female', reactionType: '胃肠道反应', severity: 'moderate', occurDate: '2026-06-14', reportDate: '2026-06-14', description: '服药后出现恶心、胃部不适', regionCode: '110000', regionName: '北京市', batchNumber: '20260115' },
    { id: 'r4', drugId: '9', drugName: '左氧氟沙星片', hospitalId: 'h4', hospitalName: '山东大学齐鲁医院', patientAge: 58, patientGender: 'male', reactionType: '肝功能异常', severity: 'severe', occurDate: '2026-06-12', reportDate: '2026-06-13', description: '用药一周后ALT升高至正常上限3倍', regionCode: '370000', regionName: '山东省', batchNumber: '20260208' },
    { id: 'r5', drugId: '6', drugName: '硝苯地平控释片', hospitalId: 'h5', hospitalName: '上海瑞金医院', patientAge: 72, patientGender: 'male', reactionType: '头痛', severity: 'mild', occurDate: '2026-06-14', reportDate: '2026-06-14', description: '开始服药后出现轻度头痛，持续约2小时', regionCode: '310000', regionName: '上海市', batchNumber: '20260315' },
    { id: 'r6', drugId: '2', drugName: '头孢克肟分散片', hospitalId: 'h6', hospitalName: '广州市第一人民医院', patientAge: 45, patientGender: 'female', reactionType: '过敏反应', severity: 'moderate', occurDate: '2026-06-13', reportDate: '2026-06-13', description: '服药后出现面部浮肿、瘙痒', regionCode: '440100', regionName: '广州市', batchNumber: '20260215' },
    { id: 'r7', drugId: '5', drugName: '二甲双胍片', hospitalId: 'h7', hospitalName: '浙江大学医学院附属第一医院', patientAge: 52, patientGender: 'female', reactionType: '腹泻', severity: 'mild', occurDate: '2026-06-14', reportDate: '2026-06-14', description: '开始用药后出现轻度腹泻，持续3天后缓解', regionCode: '330000', regionName: '浙江省', batchNumber: '20260120' },
    { id: 'r8', drugId: '7', drugName: '奥美拉唑肠溶胶囊', hospitalId: 'h8', hospitalName: '武汉同济医院', patientAge: 48, patientGender: 'male', reactionType: '头痛', severity: 'mild', occurDate: '2026-06-12', reportDate: '2026-06-13', description: '服药第2天出现轻微头痛', regionCode: '420000', regionName: '湖北省', batchNumber: '20260301' },
    { id: 'r9', drugId: '14', drugName: '盐酸左氧氟沙星注射液', hospitalId: 'h9', hospitalName: '苏州市立医院', patientAge: 67, patientGender: 'female', reactionType: '静脉炎', severity: 'moderate', occurDate: '2026-06-14', reportDate: '2026-06-14', description: '输液部位出现红肿、疼痛', regionCode: '320500', regionName: '苏州市', batchNumber: '20260402' },
    { id: 'r10', drugId: '1', drugName: '阿莫西林胶囊', hospitalId: 'h10', hospitalName: '深圳市人民医院', patientAge: 33, patientGender: 'male', reactionType: '发热', severity: 'mild', occurDate: '2026-06-13', reportDate: '2026-06-13', description: '服药后第1天出现低热，体温37.8℃', regionCode: '440300', regionName: '深圳市', batchNumber: '20260312' },
  ];
  
  if (provinceCode) {
    return reactions.filter(r => r.regionCode.startsWith(provinceCode.substring(0, 2))).slice(0, limit);
  }
  
  return reactions.slice(0, limit);
};
