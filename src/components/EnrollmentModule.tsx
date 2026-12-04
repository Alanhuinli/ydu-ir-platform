'use client';

import React, { useMemo, useState } from 'react';
import { DepartmentMetric } from '@/lib/types';
import { EChartBox } from './EChartBox';

interface EnrollmentModuleProps {
  departments: DepartmentMetric[];
  studentOrigins: { region: string; count: number; type: string }[];
  selectedYear: number | null;
  selectedDepartment: string;
  onSelectDepartment: (d: string) => void;
  canIngest: boolean;
  onGoToIngest: () => void;
}

export const EnrollmentModule: React.FC<EnrollmentModuleProps> = ({
  departments,
  studentOrigins,
  selectedYear,
  selectedDepartment,
  onSelectDepartment,
  canIngest,
  onGoToIngest,
}) => {
  const [sortBy, setSortBy] = useState<'enrolled' | 'registrationRate' | 'licensePassRate' | 'employmentRate'>('enrolled');

  const originOption = useMemo(() => {
    const rev = [...studentOrigins].reverse();
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: 'rgba(15, 23, 42, 0.94)',
        borderWidth: 0,
        textStyle: { color: '#fff', fontSize: 12 },
      },
      grid: { left: 132, right: 36, top: 16, bottom: 26 },
      xAxis: {
        type: 'value',
        axisLabel: { fontSize: 11, color: '#64748B' },
        splitLine: { lineStyle: { color: '#F1F5F9', type: 'dashed' } },
      },
      yAxis: {
        type: 'category',
        data: rev.map((r) => r.region),
        axisLabel: { fontSize: 11, color: '#1E293B' },
      },
      series: [
        {
          name: '學生人數',
          type: 'bar',
          barMaxWidth: 18,
          data: rev.map((r) => ({
            value: r.count,
            itemStyle: {
              color: r.type === '境外生' ? '#0D9488' : '#1E3A8A',
              borderRadius: [0, 4, 4, 0],
            },
          })),
          label: { show: true, position: 'right', fontSize: 10.5, color: '#334155' },
        },
      ],
    };
  }, [studentOrigins]);

  const hasInternalOutcomeSurvey = useMemo(
    () => departments.some((d) => d.licensePassRate > 0 || d.employmentRate > 0),
    [departments]
  );

  const outcomeOption = useMemo(() => {
    const s1Name = hasInternalOutcomeSurvey ? '專業證照取得率 (%)' : '新生註冊率 (%)';
    const s2Name = hasInternalOutcomeSurvey ? '企業實習留任率 (%)' : '境外生占比 (%)';
    const s3Name = hasInternalOutcomeSurvey ? '畢業就業／升學率 (%)' : '就學穩定率 (%)';

    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: 'rgba(15, 23, 42, 0.94)',
        borderWidth: 0,
        textStyle: { color: '#fff', fontSize: 12 },
      },
      legend: { top: 0, textStyle: { fontSize: 11.5, color: '#475569' } },
      grid: { left: 48, right: 18, top: 34, bottom: 62 },
      xAxis: {
        type: 'category',
        data: departments.map((d) => d.name.replace('(所)', '').replace('(進修轉型)', '')),
        axisLabel: { fontSize: 10.5, color: '#334155', rotate: 28 },
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: 100,
        axisLabel: { fontSize: 11, color: '#64748B', formatter: '{value}%' },
        splitLine: { lineStyle: { color: '#F1F5F9', type: 'dashed' } },
      },
      series: [
        {
          name: s1Name,
          type: 'bar',
          data: departments.map((d) => ({
            value: hasInternalOutcomeSurvey ? d.licensePassRate : d.registrationRate,
            deptName: d.name,
            itemStyle: {
              color: '#2563EB',
              borderRadius: [3, 3, 0, 0],
              opacity: selectedDepartment === '全部系所' || selectedDepartment === d.name ? 1 : 0.3,
            },
          })),
        },
        {
          name: s2Name,
          type: 'bar',
          data: departments.map((d) => ({
            value: hasInternalOutcomeSurvey
              ? d.internshipRetentionRate
              : d.enrolled > 0
              ? Math.round((d.international / d.enrolled) * 1000) / 10
              : 0,
            deptName: d.name,
            itemStyle: {
              color: '#0D9488',
              borderRadius: [3, 3, 0, 0],
              opacity: selectedDepartment === '全部系所' || selectedDepartment === d.name ? 1 : 0.3,
            },
          })),
        },
        {
          name: s3Name,
          type: 'line',
          smooth: true,
          lineStyle: { width: 2.5, color: '#D97706' },
          itemStyle: { color: '#D97706' },
          data: departments.map((d) => (hasInternalOutcomeSurvey ? d.employmentRate : d.stabilityRate)),
        },
      ],
    };
  }, [departments, selectedDepartment, hasInternalOutcomeSurvey]);

  const sortedDepts = useMemo(() => {
    return [...departments].sort((a, b) => b[sortBy] - a[sortBy]);
  }, [departments, sortBy]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 ir-card p-4">
          <h3 className="text-[15px] font-bold text-slate-900">
            🌍 {selectedYear ? `${selectedYear} 學年度` : ''}境內外生源分佈
          </h3>
          <p className="text-xs text-slate-500 mb-2">
            由後台匯入之真實「境內外生源分布」CSV 直接驅動（深藍為本國生、青綠為境外生）
          </p>
          {studentOrigins.length === 0 ? (
            <div className="h-[350px] flex flex-col items-center justify-center text-center bg-slate-50/70 rounded-xl border border-dashed border-slate-200 p-6 space-y-2.5">
              <div className="text-xs font-bold text-slate-700">目前此期別尚無已匯入之真實「境內外生源分布」資料</div>
              {canIngest && (
                <button
                  type="button"
                  onClick={onGoToIngest}
                  className="px-3.5 py-1.5 rounded-lg bg-[#0F766E] text-white text-xs font-bold cursor-pointer"
                >
                  前往匯入生源分布 CSV
                </button>
              )}
            </div>
          ) : (
            <EChartBox option={originOption} height={350} />
          )}
        </div>

        <div className="lg:col-span-7 ir-card p-4">
          <h3 className="text-[15px] font-bold text-slate-900">
            🎓 {selectedYear ? `${selectedYear} 學年度` : ''}各系所辦學成效對比（點擊長條連動篩選）
          </h3>
          <p className="text-xs text-slate-500 mb-2">
            多維度檢視證照取得率、企業實習留任率與就業升學率；點擊長條或下方表格列可焦點對比單一系所
          </p>
          {departments.length === 0 ? (
            <div className="h-[350px] flex flex-col items-center justify-center text-center bg-slate-50/70 rounded-xl border border-dashed border-slate-200 p-6 space-y-2.5">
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
              option={outcomeOption}
              height={350}
              onChartClick={(p) => {
                const target = departments[p?.dataIndex]?.name;
                if (target) {
                  onSelectDepartment(selectedDepartment === target ? '全部系所' : target);
                }
              }}
            />
          )}
        </div>
      </div>

      {/* Department Performance Scorecard */}
      <div className="ir-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-[15px] font-bold text-slate-900">
              📋 育達科技大學 {selectedYear ? `${selectedYear} 學年度` : ''}各院系辦學績效計分卡
            </h3>
            <p className="text-xs text-slate-500">
              支援多指標排序，點擊任一系所列即可與全站儀表板互動連動篩選
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['enrolled', '依在學人數'],
                ['registrationRate', '依註冊率'],
                ['licensePassRate', '依證照率'],
                ['employmentRate', '依就業率'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setSortBy(k)}
                className={`px-2.5 py-1 text-xs rounded-md font-semibold cursor-pointer ${
                  sortBy === k ? 'bg-[#0B1F3A] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right border-collapse">
            <thead>
              <tr className="bg-slate-50 border-y border-slate-200 text-slate-600">
                <th className="py-2.5 px-2.5 text-left">學院</th>
                <th className="py-2.5 px-2 text-left">系所名稱</th>
                <th className="py-2.5 px-2">在學人數</th>
                <th className="py-2.5 px-2">境外生</th>
                <th className="py-2.5 px-2">新生註冊率</th>
                <th className="py-2.5 px-2">就學穩定率</th>
                <th className="py-2.5 px-2">休退學率</th>
                <th className="py-2.5 px-2">證照取得率</th>
                <th className="py-2.5 px-2">實習留任率</th>
                <th className="py-2.5 px-2">就業升學率</th>
                <th className="py-2.5 px-2">滿意度</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedDepts.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-8 text-center text-slate-500">
                    尚無已匯入之真實各系所績效計分卡資料
                  </td>
                </tr>
              ) : (
                sortedDepts.map((d) => {
                const isSelected = selectedDepartment === d.name;
                return (
                  <tr
                    key={d.id}
                    onClick={() => onSelectDepartment(isSelected ? '全部系所' : d.name)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-amber-50/90 ring-1 ring-inset ring-amber-300' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2 px-2.5 text-left text-slate-500">{d.college}</td>
                    <td className="py-2 px-2 text-left font-bold text-slate-900">
                      {isSelected && <span className="text-amber-600 mr-1">▸</span>}
                      {d.name}
                    </td>
                  <td className="py-2 px-2 font-semibold">{d.enrolled}</td>
                  <td className="py-2 px-2 text-teal-700 font-medium">{d.international}</td>
                  <td className={`py-2 px-2 font-bold ${d.registrationRate >= 78 ? 'text-emerald-700' : d.registrationRate < 73 ? 'text-rose-600' : 'text-slate-800'}`}>
                    {d.registrationRate}%
                  </td>
                  <td className="py-2 px-2">{d.stabilityRate}%</td>
                  <td className={`py-2 px-2 font-semibold ${d.dropoutRate >= 11 ? 'text-rose-600' : 'text-slate-700'}`}>
                    {d.dropoutRate > 0 ? `${d.dropoutRate}%` : '-'}
                  </td>
                  <td className="py-2 px-2 text-blue-700 font-medium">
                    {d.licensePassRate > 0 ? `${d.licensePassRate}%` : '-'}
                  </td>
                  <td className="py-2 px-2 text-teal-700">
                    {d.internshipRetentionRate > 0 ? `${d.internshipRetentionRate}%` : '-'}
                  </td>
                  <td className="py-2 px-2 font-bold text-emerald-700">
                    {d.employmentRate > 0 ? `${d.employmentRate}%` : '-'}
                  </td>
                    <td className="py-2 px-2 text-amber-700 font-semibold">
                      {d.satisfactionScore > 0 ? `${d.satisfactionScore} / 5` : d.studentFacultyRatio > 0 ? `生師比 ${d.studentFacultyRatio}` : '-'}
                    </td>
                  </tr>
                );
              })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
