export type RoleLevel = 'national' | 'provincial' | 'municipal' | 'hospital' | 'enterprise';

export interface Role {
  id: string;
  name: string;
  level: RoleLevel;
  permissions: string[];
}

export type OrgLevel = 'national' | 'provincial' | 'municipal' | 'district' | 'hospital' | 'enterprise';

export interface Organization {
  id: string;
  name: string;
  level: OrgLevel;
  parentId?: string;
  regionCode?: string;
  regionName?: string;
}

export interface User {
  id: string;
  username: string;
  realName: string;
  role: Role;
  organization: Organization;
  avatar?: string;
}

export interface Drug {
  id: string;
  genericName: string;
  tradeName: string;
  category: string;
  manufacturer: string;
  specification: string;
  riskScore: number;
  reportCount: number;
  severeRate: number;
}

export type ReactionSeverity = 'mild' | 'moderate' | 'severe' | 'fatal';

export interface AdverseReaction {
  id: string;
  drugId: string;
  drugName: string;
  hospitalId: string;
  hospitalName: string;
  patientAge: number;
  patientGender: 'male' | 'female';
  reactionType: string;
  severity: ReactionSeverity;
  occurDate: string;
  reportDate: string;
  description: string;
  regionCode: string;
  regionName: string;
  batchNumber?: string;
}

export type AlertLevel = 'level1' | 'level2' | 'level3';
export type AlertStatus = 'pending' | 'processing' | 'confirmed' | 'resolved' | 'dismissed';

export interface AlertDisposal {
  id: string;
  alertId: string;
  handler: string;
  handlerRole: string;
  action: string;
  comment: string;
  time: string;
}

export interface Alert {
  id: string;
  drugId: string;
  drugName: string;
  level: AlertLevel;
  triggerCondition: string;
  triggerValue: number;
  threshold: number;
  triggerTime: string;
  status: AlertStatus;
  regionCode: string;
  regionName: string;
  relatedReportCount: number;
  disposalRecords: AlertDisposal[];
}

export type RecallLevel = 'level1' | 'level2' | 'level3';
export type RecallStatus = 'draft' | 'pending_approval' | 'approved' | 'executing' | 'completed' | 'rejected';

export interface RecallBatch {
  id: string;
  batchNumber: string;
  quantity: number;
  recalledQuantity: number;
  produceDate: string;
}

export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'current';

export interface ApprovalStep {
  id: string;
  recallId: string;
  stepOrder: number;
  stepName: string;
  approverRole: string;
  status: ApprovalStatus;
  approver?: string;
  comment?: string;
  approveTime?: string;
}

export interface Recall {
  id: string;
  drugId: string;
  drugName: string;
  level: RecallLevel;
  reason: string;
  status: RecallStatus;
  createTime: string;
  createBy: string;
  batches: RecallBatch[];
  approvalSteps: ApprovalStep[];
  executionProgress: number;
}

export interface BatchInspection {
  id: string;
  drugId: string;
  drugName: string;
  batchNumber: string;
  produceDate: string;
  expireDate: string;
  inspectionResult: 'qualified' | 'unqualified';
  reportFile: string;
  reportDate: string;
  manufacturer: string;
}

export type WorkOrderStatus = 'pending' | 'processing' | 'replied' | 'closed';

export interface TraceWorkOrder {
  id: string;
  batchId: string;
  batchNumber: string;
  drugName: string;
  relatedReactionType: string;
  relatedReportCount: number;
  regions: string[];
  status: WorkOrderStatus;
  createTime: string;
  enterpriseReply?: string;
  replyTime?: string;
  handler: string;
}

export interface WeeklyReport {
  id: string;
  week: string;
  startDate: string;
  endDate: string;
  orgId: string;
  orgName: string;
  summary: {
    totalReports: number;
    severeCount: number;
    severeRate: number;
    newAlerts: number;
    ongoingRecalls: number;
    completedRecalls: number;
    yoyRate: number;
    momRate: number;
  };
  severeTypeDistribution: { type: string; count: number }[];
  topRiskDrugs: Drug[];
  recallProgress: Recall[];
  inspectionRecommendations: {
    priority: 'high' | 'medium' | 'low';
    drugName: string;
    reason: string;
    suggestedAction: string;
  }[];
  createTime: string;
}

export interface DashboardStats {
  todayReports: number;
  todayGrowth: number;
  severeRate: number;
  severeRateChange: number;
  highRiskDrugs: number;
  highRiskGrowth: number;
  pendingApprovals: number;
  pendingGrowth: number;
}

export type RiskLevel = 'low' | 'medium' | 'high' | 'very_high';

export interface ProvinceData {
  code: string;
  name: string;
  reportCount: number;
  severeCount: number;
  severeRate: number;
  riskLevel: RiskLevel;
}

export interface CityData {
  code: string;
  name: string;
  reportCount: number;
  severeCount: number;
  severeRate: number;
}

export interface TrendData {
  date: string;
  reportCount: number;
  severeCount: number;
  severeRate: number;
}

export interface DrugUsageData {
  drugName: string;
  usageCount: number;
  reactionCount: number;
  reactionRate: number;
}

export interface ReactionTypeDistribution {
  type: string;
  count: number;
  percentage: number;
}
