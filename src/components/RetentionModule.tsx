'use client';

import React, { useMemo } from 'react';
import { DepartmentMetric, EarlyWarningStudent, PdpaPolicy, RetentionReason } from '@/lib/types';
import { EChartBox } from './EChartBox';
import { ShieldAlert, Lock, ShieldCheck } from 'lucide-react';

interface RetentionModuleProps {
  departments: (DepartmentMetric & { suspensionDisplay?: string; dropoutDisplay?: string })[];
  reasons: RetentionReason[];
  earlyWarnings: EarlyWarningStudent[];
  earlyWarningBlocked: boolean;
  pdpaPolicy: PdpaPolicy;
  rlsScope: string;
  selectedYear: number | null;
  selectedDepartment: string;
  onSelectDepartment: (d: string) => void;
  canIngest: boolean;
  onGoToIngest: () => void;
}

export const RetentionModule: React.FC<RetentionModuleProps> = ({
  departments,
  reasons,
  earlyWarnings,
  earlyWarningBlocked,
  pdpaPolicy,
  rlsScope,
  selectedYear,
  selectedDepartment,
  onSelectDepartment,
  canIngest,
  onGoToIngest,
}) => {
  const reasonOption = useMemo(() => {
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: 'rgba(15, 23, 42, 0.94)',
        borderWidth: 0,
        textStyle: { color: '#fff', fontSize: 12 },
      },
      legend: { top: 0, textStyle: { fontSize: 11.5, color: '#475569' } },
      grid: { left: 136, right: 24, top: 34, bottom: 26 },
      xAxis: {
        type: 'value',
        axisLabel: { fontSize: 11, color: '#64748B' },
        splitLine: { lineStyle: { color: '#F1F5F9', type: 'dashed' } },
      },
      yAxis: {
        type: 'category',
        data: [...reasons].reverse().map((r) => r.reason),
        axisLabel: { fontSize: 11.5, color: '#1E293B' },
      },
      series: [
        {
          name: '休學人數',
          type: 'bar',
          stack: 'r',
          barMaxWidth: 20,
          data: [...reasons].reverse().map((r) => r.suspension),
          itemStyle: { color: '#F59E0B' },
        },
        {
          name: '退學人數',
          type: 'bar',
          stack: 'r',
          barMaxWidth: 20,
          data: [...reasons].reverse().map((r) => r.dropout),
          itemStyle: { color: '#E11D48', borderRadius: [0, 4, 4, 0] },
        },
      ],
    };
  }, [reasons]);

  const quadrantOption = useMemo(() => {
    const colors: Record<string, string> = {
      科技創新學院: '#0F766E',
      休閒創意學院: '#1D4ED8',
      人文管理學院: '#B91C1C',
    };
    return {
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(15, 23, 42, 0.94)',
        borderWidth: 0,
        textStyle: { color: '#fff', fontSize: 12 },
        formatter: (p: any) => {
          const d: DepartmentMetric = p.data.raw;
          return `<div style="font-weight:700;margin-bottom:4px">${d.name}（${d.college}）</div>
            <div>在學人數：<b>${d.enrolled} 人</b></div>
            <div>新生註冊率：<b>${d.registrationRate}%</b></div>
            <div>休退學率：<b>${d.dropoutRate}%</b>（休 ${d.suspensionCount} / 退 ${d.dropoutCount}）</div>
            <div>就學穩定率：<b>${d.stabilityRate}%</b></div>`;
        },
      },
      grid: { left: 54, right: 24, top: 28, bottom: 44 },
      xAxis: {
        type: 'value',
        name: '新生註冊率 (%)',
        nameLocation: 'middle',
        nameGap: 26,
        min: 30,
        max: 100,
        axisLabel: { fontSize: 11, color: '#64748B', formatter: '{value}%' },
        splitLine: { lineStyle: { color: '#F1F5F9', type: 'dashed' } },
      },
      yAxis: {
        type: 'value',
        name: '休退學率 (%)',
        nameTextStyle: { fontSize: 11, color: '#64748B' },
        min: 0,
        max: Math.max(25, Math.ceil(Math.max(...departments.map((d) => d.dropoutRate), 15) / 5) * 5 + 5),
        axisLabel: { fontSize: 11, color: '#64748B', formatter: '{value}%' },
        splitLine: { lineStyle: { color: '#F1F5F9', type: 'dashed' } },
      },
      series: [
        {
          type: 'scatter',
          data: departments.map((d) => {
            const isSelected = selectedDepartment === d.name;
            const isDimmed = selectedDepartment !== '全部系所' && !isSelected;
            return {
              value: [d.registrationRate, d.dropoutRate],
              raw: d,
              symbolSize: Math.max(18, Math.min(48, Math.sqrt(d.enrolled) * 1.9)),
              itemStyle: {
                color: colors[d.college] || '#475569',
                opacity: isDimmed ? 0.25 : 0.9,
                borderColor: isSelected ? '#F59E0B' : '#fff',
                borderWidth: isSelected ? 3.5 : 1.5,
              },
              label: {
                show: true,
                position: 'top',
                formatter: d.name.replace('(所)', '').replace('(進修轉型)', ''),
                fontSize: isSelected ? 11.5 : 10.5,
                fontWeight: isSelected ? 'bold' : 'normal',
                color: isDimmed ? '#94A3B8' : '#0F172A',
              },
            };
          }),
          markLine: {
            silent: true,
            lineStyle: { type: 'dashed', color: '#E11D48', width: 1.2 },
            data: [{ xAxis: 75 }, { yAxis: 10 }],
          },
        },
      ],
    };
  }, [departments, selectedDepartment]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 ir-card p-4">
          <h3 className="text-[15px] font-bold text-slate-900">
            ⚠️ {selectedYear ? `${selectedYear} 學年度` : ''}休學與退學主要原因結構分析
          </h3>
          <p className="text-xs text-slate-500 mb-2">
            由後台匯入之真實「休退學原因結構」CSV 直接驅動（零示範假資料）
          </p>
          {reasons.length === 0 ? (
            <div className="h-[320px] flex flex-col items-center justify-center text-center bg-slate-50/70 rounded-xl border border-dashed border-slate-200 p-6 space-y-2.5">
              <div className="text-xs font-bold text-slate-700">目前此期別尚無已匯入之真實「休退學原因結構」資料</div>
              {canIngest && (
                <button
                  type="button"
                  onClick={onGoToIngest}
                  className="px-3.5 py-1.5 rounded-lg bg-[#0F766E] text-white text-xs font-bold cursor-pointer"
                >
                  前往匯入休退學原因 CSV
                </button>
              )}
            </div>
          ) : (
            <EChartBox option={reasonOption} height={320} />
          )}
        </div>

        <div className="lg:col-span-6 ir-card p-4">
          <h3 className="text-[15px] font-bold text-slate-900">
            🎯 {selectedYear ? `${selectedYear} 學年度` : ''}系所休退學四象限預警矩陣（點擊氣泡下鑽系所）
          </h3>
          <p className="text-xs text-slate-500 mb-2">
            左上紅區（註冊率 &lt;75% 且休退率 &gt;10%）為高預警系所；點擊氣泡可連動篩選下方個案預警清單
          </p>
          {departments.length === 0 ? (
            <div className="h-[320px] flex flex-col items-center justify-center text-center bg-slate-50/70 rounded-xl border border-dashed border-slate-200 p-6 space-y-2.5">
              <div className="text-xs font-bold text-slate-700">目前此期別尚無已匯入之真實「各系所校務核心統計」資料</div>
              {canIngest && (
                <button
                  type="button"
                  onClick={onGoToIngest}
                  className="px-3.5 py-1.5 rounded-lg bg-[#0F766E] text-white text-xs font-bold cursor-pointer"
                >
                  前往匯入系所統計 CSV
                </button>
              )}
            </div>
          ) : (
            <EChartBox
              option={quadrantOption}
              height={320}
              onChartClick={(p) => {
                const deptName = p?.data?.raw?.name;
                if (deptName) {
                  onSelectDepartment(selectedDepartment === deptName ? '全部系所' : deptName);
                }
              }}
            />
          )}
        </div>
      </div>

      {/* PDPA & RBAC Protected Early Warning Student Table */}
      <div className="ir-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-[15px] font-bold text-slate-900 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              AI 早期休退學高風險個案預警清單（PDPA 個資去識別化保護）
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              目前權限範圍：<b>{rlsScope}</b>｜k-匿名門檻：<b>k ≥ {pdpaPolicy.kAnonymityThreshold}</b>｜學號已強制 SHA-256 匿名化
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            個資法合規去識別化已啟用
          </span>
        </div>

        {earlyWarningBlocked ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-6 text-center space-y-2">
            <Lock className="w-8 h-8 text-amber-600 mx-auto" />
            <div className="text-sm font-bold text-amber-900">
              受 RBAC 最小權限原則與《個人資料保護法》保護：唯讀帳號 (bi_reader) 無法檢視學生個案預警清單
            </div>
            <p className="text-xs text-amber-800 max-w-xl mx-auto">
              此清單僅開放予「系統最高管理員 (SUPER_ADMIN)」、「校務研究分析師 (IR_ANALYST)」及所屬學院之「學院院長／系主任 (DEAN_CHAIR，僅限檢視本院學生)」。如需測試院級隔離效果，請切換帳號重新登入。
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-y border-slate-200 text-slate-600">
                  <th className="py-2.5 px-2.5">匿名代碼 (SHA-256)</th>
                  <th className="py-2.5 px-2">遮罩姓名</th>
                  <th className="py-2.5 px-2">學院／系所</th>
                  <th className="py-2.5 px-2">年級</th>
                  <th className="py-2.5 px-2 text-right">缺曠率</th>
                  <th className="py-2.5 px-2 text-right">期中預警</th>
                  <th className="py-2.5 px-2 text-center">AI 風險分</th>
                  <th className="py-2.5 px-2">主要風險因子</th>
                  <th className="py-2.5 px-2">AI 建議輔導作為</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {earlyWarnings.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-slate-500">
                      目前此期別尚無已匯入之真實去識別化早期預警個案（請由教務處／學務處上傳「學生早期預警明細」CSV，入庫前將自動完成學號雜湊與個資遮蔽）
                    </td>
                  </tr>
                ) : (
                  earlyWarnings.map((w) => (
                  <tr key={w.anonId} className="hover:bg-slate-50">
                    <td className="py-2.5 px-2.5 font-mono font-bold text-[#0F766E]">{w.anonId}</td>
                    <td className="py-2.5 px-2 font-semibold text-slate-900">{w.maskedName}</td>
                    <td className="py-2.5 px-2">
                      <div className="font-semibold text-slate-800">{w.department}</div>
                      <div className="text-[10.5px] text-slate-500">{w.college}</div>
                    </td>
                    <td className="py-2.5 px-2 text-slate-600">{w.grade}</td>
                    <td className="py-2.5 px-2 text-right font-semibold text-rose-700">{w.absenceRate}%</td>
                    <td className="py-2.5 px-2 text-right font-semibold">{w.midtermFails} 科</td>
                    <td className="py-2.5 px-2 text-center">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          w.riskLevel === '高風險'
                            ? 'bg-rose-100 text-rose-800'
                            : w.riskLevel === '中風險'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-sky-100 text-sky-800'
                        }`}
                      >
                        {w.riskScore} ({w.riskLevel})
                      </span>
                    </td>
                    <td className="py-2.5 px-2 text-slate-700">{w.primaryFactor}</td>
                    <td className="py-2.5 px-2 text-slate-600 max-w-[260px]">{w.recommendedAction}</td>
                  </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
