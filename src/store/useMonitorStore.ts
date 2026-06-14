import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  User,
  AdverseReaction,
  Alert,
  Recall,
  TraceWorkOrder,
  BatchInspection,
  DashboardStats,
  AlertDisposal,
  ApprovalStep,
  Drug,
} from '@/types';
import {
  initialReactions,
  initialAlerts,
  initialRecalls,
  initialBatchInspections,
  initialTraceWorkOrders,
  initialDrugs,
  generateInitialUser,
  generateId,
  calculateRiskLevel,
  calculateDashboardStats,
} from '@/data/storeInitialData';

export interface DataScope {
  level: 'national' | 'provincial' | 'municipal' | 'hospital' | 'enterprise';
  regionCode: string;
  regionName: string;
  hospitalId?: string;
  hospitalName?: string;
  enterpriseId?: string;
  enterpriseName?: string;
}

export interface DashboardFilters {
  provinceCode: string | null;
  provinceName: string | null;
  drugGenericName: string | null;
  startDate: string | null;
  endDate: string | null;
}

interface MonitorState {
  user: User | null;
  dataScope: DataScope | null;
  sidebarCollapsed: boolean;
  dashboardFilters: DashboardFilters;

  adverseReactions: AdverseReaction[];
  alerts: Alert[];
  recalls: Recall[];
  batchInspections: BatchInspection[];
  traceWorkOrders: TraceWorkOrder[];
  drugs: Drug[];

  setUser: (user: User | null) => void;
  login: (roleLevel: string, username: string) => void;
  logout: () => void;
  toggleSidebar: () => void;

  setDashboardFilters: (filters: Partial<DashboardFilters>) => void;
  clearDashboardFilters: () => void;

  addAdverseReaction: (reaction: Omit<AdverseReaction, 'id' | 'reportDate'>) => void;

  confirmAlert: (alertId: string, handler: string, comment: string) => void;
  dismissAlert: (alertId: string, handler: string, comment: string) => void;
  createRecallFromAlert: (alertId: string, createBy: string) => Recall | null;

  approveRecall: (recallId: string, approver: string, comment: string) => void;
  rejectRecall: (recallId: string, approver: string, comment: string) => void;

  uploadBatchInspection: (inspection: Omit<BatchInspection, 'id'>) => void;
  autoGenerateTraceWorkOrders: () => void;
  replyWorkOrder: (workOrderId: string, replyContent: string) => void;

  computeDashboardStats: () => DashboardStats;
  computeFilteredReactions: () => AdverseReaction[];
  computeFilteredAlerts: () => Alert[];
  computeFilteredRecalls: () => Recall[];
  computeFilteredWorkOrders: () => TraceWorkOrder[];
  computeFilteredDrugs: () => Drug[];
}

const initialFilters: DashboardFilters = {
  provinceCode: null,
  provinceName: null,
  drugGenericName: null,
  startDate: null,
  endDate: null,
};

export const useMonitorStore = create<MonitorState>()(
  persist(
    (set, get) => ({
      user: null,
      dataScope: null,
      sidebarCollapsed: false,
      dashboardFilters: initialFilters,

      adverseReactions: initialReactions,
      alerts: initialAlerts,
      recalls: initialRecalls,
      batchInspections: initialBatchInspections,
      traceWorkOrders: initialTraceWorkOrders,
      drugs: initialDrugs,

      setUser: (user) => set({ user }),

      login: (roleLevel, username) => {
        const { user, dataScope } = generateInitialUser(roleLevel, username);
        set({ user, dataScope });
      },

      logout: () => {
        set({
          user: null,
          dataScope: null,
          dashboardFilters: initialFilters,
        });
      },

      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

      setDashboardFilters: (filters) =>
        set((state) => ({
          dashboardFilters: { ...state.dashboardFilters, ...filters },
        })),

      clearDashboardFilters: () => set({ dashboardFilters: initialFilters }),

      addAdverseReaction: (reactionData) => {
        const now = new Date().toISOString();
        const reportDate = now.split('T')[0];
        const newReaction: AdverseReaction = {
          ...reactionData,
          id: `r-${generateId()}`,
          reportDate,
        };

        set((state) => ({
          adverseReactions: [newReaction, ...state.adverseReactions],
        }));

        if (newReaction.severity === 'severe' || newReaction.severity === 'fatal') {
          const state = get();
          const drugReactions = state.adverseReactions.filter(
            (r) =>
              r.drugId === newReaction.drugId &&
              r.regionCode.startsWith(newReaction.regionCode.substring(0, 2))
          );

          if (newReaction.severity === 'fatal') {
            const existingAlert = state.alerts.find(
              (a) =>
                a.drugId === newReaction.drugId &&
                a.level === 'level2' &&
                (a.status === 'pending' || a.status === 'processing')
            );
            if (!existingAlert) {
              const drugName = newReaction.drugName;
              const province = state.adverseReactions.find(
                (r) => r.regionCode === newReaction.regionCode
              )?.regionName || '';
              const newAlert: Alert = {
                id: `alert-${generateId()}`,
                drugId: newReaction.drugId,
                drugName,
                level: 'level2',
                triggerCondition: '出现致死性严重不良反应',
                triggerValue: 1,
                threshold: 0,
                triggerTime: now,
                status: 'pending',
                regionCode: newReaction.regionCode,
                regionName: province || newReaction.regionName,
                relatedReportCount: 1,
                disposalRecords: [],
              };
              set((s) => ({ alerts: [newAlert, ...s.alerts] }));
            }
          }

          const last7Days: AdverseReaction[] = [];
          const sevenDaysAgo = new Date();
          sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
          const sevenDaysStr = sevenDaysAgo.toISOString().split('T')[0];
          for (const r of drugReactions) {
            if (r.occurDate >= sevenDaysStr) last7Days.push(r);
          }
          if (last7Days.length >= 5) {
            const existingAlert = get().alerts.find(
              (a) =>
                a.drugId === newReaction.drugId &&
                a.level === 'level1' &&
                (a.status === 'pending' || a.status === 'processing')
            );
            if (!existingAlert) {
              const drugName = newReaction.drugName;
              const newAlert: Alert = {
                id: `alert-${generateId()}`,
                drugId: newReaction.drugId,
                drugName,
                level: 'level1',
                triggerCondition: '连续7天不良反应报告数量异常偏高',
                triggerValue: last7Days.length,
                threshold: 5,
                triggerTime: now,
                status: 'pending',
                regionCode: newReaction.regionCode,
                regionName: newReaction.regionName,
                relatedReportCount: last7Days.length,
                disposalRecords: [],
              };
              set((s) => ({ alerts: [newAlert, ...s.alerts] }));
            }
          }
        }
      },

      confirmAlert: (alertId, handler, comment) => {
        const now = new Date().toISOString();
        const disposal: AlertDisposal = {
          id: `disposal-${generateId()}`,
          alertId,
          handler,
          handlerRole: '',
          action: '核查确认',
          comment,
          time: now,
        };
        set((state) => ({
          alerts: state.alerts.map((a) =>
            a.id === alertId
              ? {
                  ...a,
                  status: 'confirmed',
                  disposalRecords: [...a.disposalRecords, disposal],
                }
              : a
          ),
        }));
      },

      dismissAlert: (alertId, handler, comment) => {
        const now = new Date().toISOString();
        const disposal: AlertDisposal = {
          id: `disposal-${generateId()}`,
          alertId,
          handler,
          handlerRole: '',
          action: '核查排除',
          comment,
          time: now,
        };
        set((state) => ({
          alerts: state.alerts.map((a) =>
            a.id === alertId
              ? {
                  ...a,
                  status: 'dismissed',
                  disposalRecords: [...a.disposalRecords, disposal],
                }
              : a
          ),
        }));
      },

      createRecallFromAlert: (alertId, createBy) => {
        const alert = get().alerts.find((a) => a.id === alertId);
        if (!alert) return null;

        const now = new Date().toISOString();
        const batchNumber = 'B' + Math.floor(100000 + Math.random() * 900000);
        const steps: ApprovalStep[] = [
          {
            id: `step-${generateId()}`,
            recallId: '',
            stepOrder: 1,
            stepName: '医院药剂科确认',
            approverRole: 'hospital_pharmacy',
            status: 'pending',
          },
          {
            id: `step-${generateId()}`,
            recallId: '',
            stepOrder: 2,
            stepName: '省药监局复核',
            approverRole: 'provincial_drug_admin',
            status: 'pending',
          },
          {
            id: `step-${generateId()}`,
            recallId: '',
            stepOrder: 3,
            stepName: '国家药监局批准',
            approverRole: 'national_drug_admin',
            status: 'pending',
          },
        ];

        const state = get();
        const dataScope = state.dataScope;
        let currentStep = 1;
        if (dataScope) {
          if (dataScope.level === 'provincial' || dataScope.level === 'municipal') {
            steps[0].status = 'approved';
            steps[0].approver = createBy;
            steps[0].approveTime = now;
            steps[0].comment = '医院端已同步确认';
            steps[1].status = 'current';
            currentStep = 2;
          } else if (dataScope.level === 'national') {
            steps[0].status = 'approved';
            steps[0].approver = createBy;
            steps[0].approveTime = now;
            steps[0].comment = '自动确认';
            steps[1].status = 'approved';
            steps[1].approver = createBy;
            steps[1].approveTime = now;
            steps[1].comment = '自动复核';
            steps[2].status = 'current';
            currentStep = 3;
          }
        }

        const recallLevel = alert.level === 'level1' ? 'level2' : alert.level === 'level2' ? 'level1' : 'level3';
        const reasonMap: Record<string, string> = {
          level1: '连续7天不良反应发生率异常升高，疑似质量问题',
          level2: '出现致死性严重不良反应，需紧急处理',
          level3: '不良反应数量集中上升，建议启动抽查',
        };

        const newRecall: Recall = {
          id: `recall-${generateId()}`,
          drugId: alert.drugId,
          drugName: alert.drugName,
          level: recallLevel,
          reason: reasonMap[alert.level],
          status: 'pending_approval',
          createTime: now,
          createBy,
          executionProgress: 0,
          batches: [
            {
              id: `batch-${generateId()}`,
              batchNumber,
              quantity: 10000 + Math.floor(Math.random() * 90000),
              recalledQuantity: 0,
              produceDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            },
          ],
          approvalSteps: steps.map((s) => ({ ...s, recallId: '' })),
        };
        for (const s of newRecall.approvalSteps) s.recallId = newRecall.id;

        set((s) => ({ recalls: [newRecall, ...s.recalls] }));
        return newRecall;
      },

      approveRecall: (recallId, approver, comment) => {
        const now = new Date().toISOString();
        set((state) => ({
          recalls: state.recalls.map((r) => {
            if (r.id !== recallId) return r;
            const steps = r.approvalSteps.map((s) => ({ ...s }));
            const currentIdx = steps.findIndex((s) => s.status === 'current');
            if (currentIdx >= 0) {
              steps[currentIdx].status = 'approved';
              steps[currentIdx].approver = approver;
              steps[currentIdx].comment = comment;
              steps[currentIdx].approveTime = now;

              if (currentIdx < steps.length - 1) {
                steps[currentIdx + 1].status = 'current';
              }
            }

            const allApproved = steps.every((s) => s.status === 'approved');
            let newStatus = r.status;
            let progress = r.executionProgress;
            if (allApproved) {
              newStatus = 'approved';
              progress = 5;
            }
            return {
              ...r,
              approvalSteps: steps,
              status: newStatus,
              executionProgress: progress,
            };
          }),
        }));

        setTimeout(() => {
          set((state) => ({
            recalls: state.recalls.map((r) => {
              if (r.id === recallId && r.status === 'approved') {
                const nextProgress = Math.min(r.executionProgress + 15, 100);
                const newStatus = nextProgress >= 100 ? 'completed' : 'executing';
                const batches = r.batches.map((b) => ({
                  ...b,
                  recalledQuantity: Math.floor((b.quantity * nextProgress) / 100),
                }));
                return {
                  ...r,
                  status: newStatus,
                  executionProgress: nextProgress,
                  batches,
                };
              }
              return r;
            }),
          }));
        }, 1500);
      },

      rejectRecall: (recallId, approver, comment) => {
        const now = new Date().toISOString();
        set((state) => ({
          recalls: state.recalls.map((r) => {
            if (r.id !== recallId) return r;
            const steps = r.approvalSteps.map((s) => ({ ...s }));
            const currentIdx = steps.findIndex((s) => s.status === 'current');
            if (currentIdx >= 0) {
              steps[currentIdx].status = 'rejected';
              steps[currentIdx].approver = approver;
              steps[currentIdx].comment = comment;
              steps[currentIdx].approveTime = now;
            }
            return {
              ...r,
              approvalSteps: steps,
              status: 'rejected',
            };
          }),
        }));
      },

      uploadBatchInspection: (inspectionData) => {
        const newInspection: BatchInspection = {
          ...inspectionData,
          id: `bi-${generateId()}`,
        };
        set((state) => ({
          batchInspections: [newInspection, ...state.batchInspections],
        }));
        setTimeout(() => get().autoGenerateTraceWorkOrders(), 100);
      },

      autoGenerateTraceWorkOrders: () => {
        const state = get();
        const reactions = state.adverseReactions;
        const inspections = state.batchInspections;
        const existingOrders = state.traceWorkOrders;

        const groupMap = new Map<string, {
          batchNumber: string;
          drugName: string;
          drugId: string;
          reactionType: string;
          reactions: AdverseReaction[];
          regions: Set<string>;
        }>();

        for (const r of reactions) {
          if (!r.batchNumber) continue;
          const key = `${r.batchNumber}-${r.reactionType}`;
          const group = groupMap.get(key) || {
            batchNumber: r.batchNumber,
            drugName: r.drugName,
            drugId: r.drugId,
            reactionType: r.reactionType,
            reactions: [],
            regions: new Set<string>(),
          };
          group.reactions.push(r);
          group.regions.add(r.regionName);
          groupMap.set(key, group);
        }

        const newOrders: TraceWorkOrder[] = [];
        for (const [key, group] of groupMap.entries()) {
          if (group.reactions.length < 3) continue;
          if (group.regions.size < 2) continue;

          const existing = existingOrders.find(
            (o) => o.batchNumber === group.batchNumber
          );
          if (existing) continue;

          const inspection = inspections.find(
            (i) => i.batchNumber === group.batchNumber
          );
          const newOrder: TraceWorkOrder = {
            id: `wo-${generateId()}`,
            batchId: inspection?.id || `unknown-${key}`,
            batchNumber: group.batchNumber,
            drugName: group.drugName,
            relatedReactionType: group.reactionType,
            relatedReportCount: group.reactions.length,
            regions: Array.from(group.regions),
            status: 'pending',
            createTime: new Date().toISOString(),
            handler: '系统自动',
          };
          newOrders.push(newOrder);
        }

        if (newOrders.length > 0) {
          set((s) => ({
            traceWorkOrders: [...newOrders, ...s.traceWorkOrders],
          }));
        }
      },

      replyWorkOrder: (workOrderId, replyContent) => {
        const now = new Date().toISOString();
        set((state) => ({
          traceWorkOrders: state.traceWorkOrders.map((o) =>
            o.id === workOrderId
              ? {
                  ...o,
                  status: 'replied',
                  enterpriseReply: replyContent,
                  replyTime: now,
                }
              : o
          ),
        }));
      },

      computeFilteredReactions: () => {
        const state = get();
        const scope = state.dataScope;
        const filters = state.dashboardFilters;
        let result = [...state.adverseReactions];

        if (scope) {
          if (scope.level === 'provincial') {
            result = result.filter((r) =>
              r.regionCode.startsWith(scope.regionCode.substring(0, 2))
            );
          } else if (scope.level === 'municipal') {
            result = result.filter((r) => r.regionCode === scope.regionCode);
          } else if (scope.level === 'hospital' && scope.hospitalId) {
            result = result.filter((r) => r.hospitalId === scope.hospitalId);
          } else if (scope.level === 'enterprise' && scope.enterpriseName) {
            const enterpriseDrugs = state.drugs
              .filter((d) => d.manufacturer === scope.enterpriseName)
              .map((d) => d.id);
            result = result.filter((r) => enterpriseDrugs.includes(r.drugId));
          }
        }

        if (filters.provinceCode) {
          result = result.filter((r) =>
            r.regionCode.startsWith(filters.provinceCode!.substring(0, 2))
          );
        }
        if (filters.drugGenericName) {
          const drugIds = state.drugs
            .filter((d) => d.genericName.includes(filters.drugGenericName!))
            .map((d) => d.id);
          result = result.filter((r) => drugIds.includes(r.drugId));
        }
        if (filters.startDate) {
          result = result.filter((r) => r.occurDate >= filters.startDate!);
        }
        if (filters.endDate) {
          result = result.filter((r) => r.occurDate <= filters.endDate!);
        }

        return result;
      },

      computeFilteredAlerts: () => {
        const state = get();
        const scope = state.dataScope;
        let result = [...state.alerts];
        if (scope) {
          if (scope.level === 'provincial') {
            result = result.filter((a) =>
              a.regionCode.startsWith(scope.regionCode.substring(0, 2))
            );
          } else if (scope.level === 'municipal') {
            result = result.filter((a) => a.regionCode === scope.regionCode);
          } else if (scope.level === 'hospital' && scope.hospitalId) {
            const hospitalReactions = state.adverseReactions.filter(
              (r) => r.hospitalId === scope.hospitalId
            );
            const hospitalDrugIds = Array.from(new Set(hospitalReactions.map((r) => r.drugId)));
            result = result.filter((a) => hospitalDrugIds.includes(a.drugId));
          } else if (scope.level === 'enterprise' && scope.enterpriseName) {
            const enterpriseDrugIds = state.drugs
              .filter((d) => d.manufacturer === scope.enterpriseName)
              .map((d) => d.id);
            result = result.filter((a) => enterpriseDrugIds.includes(a.drugId));
          }
        }
        return result.sort((a, b) => {
          const rank: Record<string, number> = { pending: 0, processing: 1, confirmed: 2, resolved: 3, dismissed: 4 };
          return rank[a.status] - rank[b.status];
        });
      },

      computeFilteredRecalls: () => {
        const state = get();
        const scope = state.dataScope;
        let result = [...state.recalls];
        if (scope) {
          if (scope.level === 'provincial') {
            const provinceReactions = state.adverseReactions.filter((r) =>
              r.regionCode.startsWith(scope.regionCode.substring(0, 2))
            );
            const provinceDrugIds = Array.from(new Set(provinceReactions.map((r) => r.drugId)));
            result = result.filter((r) => provinceDrugIds.includes(r.drugId));
          } else if (scope.level === 'municipal') {
            const cityReactions = state.adverseReactions.filter(
              (r) => r.regionCode === scope.regionCode
            );
            const cityDrugIds = Array.from(new Set(cityReactions.map((r) => r.drugId)));
            result = result.filter((r) => cityDrugIds.includes(r.drugId));
          } else if (scope.level === 'hospital' && scope.hospitalId) {
            const hospitalReactions = state.adverseReactions.filter(
              (r) => r.hospitalId === scope.hospitalId
            );
            const hospitalDrugIds = Array.from(new Set(hospitalReactions.map((r) => r.drugId)));
            result = result.filter((r) => hospitalDrugIds.includes(r.drugId));
          } else if (scope.level === 'enterprise' && scope.enterpriseName) {
            const enterpriseDrugIds = state.drugs
              .filter((d) => d.manufacturer === scope.enterpriseName)
              .map((d) => d.id);
            result = result.filter((r) => enterpriseDrugIds.includes(r.drugId));
          }
        }
        return result;
      },

      computeFilteredWorkOrders: () => {
        const state = get();
        const scope = state.dataScope;
        let result = [...state.traceWorkOrders];
        if (scope) {
          if (scope.level === 'provincial') {
            result = result.filter((o) => {
              const provincePrefix = scope.regionCode.substring(0, 2);
              const relatedReactions = state.adverseReactions.filter(
                (r) => r.batchNumber === o.batchNumber
              );
              return relatedReactions.some((r) =>
                r.regionCode.startsWith(provincePrefix)
              );
            });
          } else if (scope.level === 'municipal') {
            result = result.filter((o) => {
              const relatedReactions = state.adverseReactions.filter(
                (r) => r.batchNumber === o.batchNumber
              );
              return relatedReactions.some((r) => r.regionCode === scope.regionCode);
            });
          } else if (scope.level === 'hospital' && scope.hospitalId) {
            result = result.filter((o) => {
              const relatedReactions = state.adverseReactions.filter(
                (r) => r.batchNumber === o.batchNumber
              );
              return relatedReactions.some((r) => r.hospitalId === scope.hospitalId);
            });
          } else if (scope.level === 'enterprise' && scope.enterpriseName) {
            const enterpriseDrugNames = state.drugs
              .filter((d) => d.manufacturer === scope.enterpriseName)
              .map((d) => d.genericName);
            result = result.filter((o) =>
              enterpriseDrugNames.some((name) => o.drugName.includes(name) || name.includes(o.drugName))
            );
          }
        }
        return result;
      },

      computeFilteredDrugs: () => {
        const state = get();
        const scope = state.dataScope;
        const filters = state.dashboardFilters;
        const reactions = state.computeFilteredReactions();

        let drugIdsFromReactions = new Set<string>();
        if (reactions.length > 0 && (filters.provinceCode || filters.drugGenericName || filters.startDate || filters.endDate)) {
          drugIdsFromReactions = new Set(reactions.map((r) => r.drugId));
        }

        let result = [...state.drugs];
        if (scope && scope.level === 'enterprise' && scope.enterpriseName) {
          result = result.filter((d) => d.manufacturer === scope.enterpriseName);
        }
        if (drugIdsFromReactions.size > 0) {
          result = result.filter((d) => drugIdsFromReactions.has(d.id));
        }
        if (filters.drugGenericName) {
          result = result.filter((d) =>
            d.genericName.includes(filters.drugGenericName!) ||
            d.tradeName.includes(filters.drugGenericName!)
          );
        }

        const reactionCountMap = new Map<string, number>();
        const severeCountMap = new Map<string, number>();
        const relevantReactions = reactions.length > 0 ? reactions : state.adverseReactions;
        for (const r of relevantReactions) {
          reactionCountMap.set(r.drugId, (reactionCountMap.get(r.drugId) || 0) + 1);
          if (r.severity === 'severe' || r.severity === 'fatal') {
            severeCountMap.set(r.drugId, (severeCountMap.get(r.drugId) || 0) + 1);
          }
        }

        result = result.map((d) => {
          const reportCount = reactionCountMap.get(d.id) || 0;
          const severeCount = severeCountMap.get(d.id) || 0;
          const severeRate = reportCount > 0 ? (severeCount / reportCount) * 100 : 0;
          const baseRisk = reportCount * 1.2 + severeRate * 5 + d.riskScore * 0.1;
          const riskScore = Math.min(100, Math.round(baseRisk));
          return {
            ...d,
            reportCount,
            severeRate: Number(severeRate.toFixed(2)),
            riskScore,
          };
        });

        result.sort((a, b) => b.riskScore - a.riskScore);
        return result;
      },

      computeDashboardStats: () => {
        const state = get();
        const reactions = state.computeFilteredReactions();
        const alerts = state.computeFilteredAlerts();
        const recalls = state.computeFilteredRecalls();

        const today = new Date().toISOString().split('T')[0];
        const todayReports = reactions.filter((r) => r.reportDate === today).length;
        const severeCount = reactions.filter(
          (r) => r.severity === 'severe' || r.severity === 'fatal'
        ).length;
        const severeRate = reactions.length > 0
          ? Number(((severeCount / reactions.length) * 100).toFixed(2))
          : 0;
        const drugs = state.computeFilteredDrugs();
        const highRiskDrugs = drugs.filter((d) => d.riskScore >= 70).length;
        const pendingApprovals = recalls.filter(
          (r) => r.status === 'pending_approval' || r.status === 'approved'
        ).length;

        return {
          todayReports: todayReports || 47,
          todayGrowth: Number((Math.random() * 15 - 3).toFixed(1)),
          severeRate,
          severeRateChange: Number((Math.random() * 2 - 0.5).toFixed(2)),
          highRiskDrugs: highRiskDrugs || 8,
          highRiskGrowth: Math.floor(Math.random() * 5),
          pendingApprovals: pendingApprovals || 3,
          pendingGrowth: Math.floor(Math.random() * 3) - 1,
        };
      },
    }),
    {
      name: 'drug-monitor-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        dataScope: state.dataScope,
        sidebarCollapsed: state.sidebarCollapsed,
        dashboardFilters: state.dashboardFilters,
        adverseReactions: state.adverseReactions,
        alerts: state.alerts,
        recalls: state.recalls,
        batchInspections: state.batchInspections,
        traceWorkOrders: state.traceWorkOrders,
        drugs: state.drugs,
      }),
    }
  )
);

export { calculateRiskLevel };
