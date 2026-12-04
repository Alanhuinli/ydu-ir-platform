'use client';

import React, { useMemo } from 'react';
import { AcademicYearTrend, DepartmentMetric } from '@/lib/types';
import { EChartBox } from './EChartBox';

interface OverviewModuleProps {
  departments: (DepartmentMetric & { suspensionDisplay?: string; dropoutDisplay?: string })[];
  annualTrends: AcademicYearTrend[];
  rlsScope: string;
  selectedCollege: string;
  onSelectCollege: (c: string) => void;
}

export const OverviewModule: React.FC<OverviewModuleProps> = ({
  departments,
  annualTrends,
  rlsScope,
  selectedCollege,
  onSelectCollege,
}) => {
  const visibleDepts = useMemo(() => {
    if (selectedCollege === '全部學院') return departments;
    return departments.filter((d) => d.college === selectedCollege);
  }, [departments, selectedCollege]);

  const kpi = useMemo(() => {
    const enrolled = visibleDepts.reduce((s, d) => s + d.enrolled, 0);
    const intl = visibleDepts.reduce((s, d) => s + d.international, 0);
    const intlPct = enrolled ? ((intl / enrolled) * 100).toFixed(2) : '0.00';
    const avgReg = visibleDepts.length
      ? (visibleDepts.reduce((s, d) => s + d.registrationRate * d.enrolled, 0) / (enrolled || 1)).toFixed(2)
      : '0.00';
    const avgStab = visibleDepts.length
      ? (visibleDepts.reduce((s, d) => s + d.stabilityRate * d.enrolled, 0) / (enrolled || 1)).toFixed(2)
      : '0.00';
    const totalDrop = visibleDepts.reduce((s, d) => s + d.suspensionCount + d.dropoutCount, 0);
    const dropRate = enrolled ? ((totalDrop / enrolled) * 100).toFixed(2) : '0.00';
    const avgEmp = visibleDepts.length
      ? (visibleDepts.reduce((s, d) => s + d.employmentRate, 0) / visibleDepts.length).toFixed(1)
      : '0.0';
    return { enrolled, intl, intlPct, avgReg, avgStab, totalDrop, dropRate, avgEmp };
  }, [visibleDepts]);

  const trendOption = useMemo(() => {
    return {
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(15, 23, 42, 0.94)',
        borderWidth: 0,
        textStyle: { color: '#fff', fontSize: 12 },
      },
      legend: { top: 0, textStyle: { fontSize: 11.5, color: '#475569' } },
      grid: { left: 54, right: 54, top: 38, bottom: 32 },
      xAxis: {
        type: 'category',
        data: annualTrends.map((t) => `${t.rocYear}學年\n(${t.adYear})`),
        axisLabel: { fontSize: 11, color: '#475569' },
      },
      yAxis: [
        {
          type: 'value',
          name: '學生人數',
          nameTextStyle: { fontSize: 11, color: '#64748B' },
          axisLabel: { fontSize: 11, color: '#64748B' },
          splitLine: { lineStyle: { color: '#F1F5F9', type: 'dashed' } },
        },
        {
          type: 'value',
          name: '比率 (%)',
          min: 60,
          max: 95,
          nameTextStyle: { fontSize: 11, color: '#64748B' },
          axisLabel: { fontSize: 11, color: '#64748B', formatter: '{value}%' },
          splitLine: { show: false },
        },
      ],
      series: [
        {
          name: '本國在學生',
          type: 'bar',
          stack: 'stu',
          barMaxWidth: 28,
          data: annualTrends.map((t) => t.enrolled - t.international),
          itemStyle: { color: '#1E3A8A' },
        },
        {
          name: '境外學位生',
          type: 'bar',
          stack: 'stu',
          barMaxWidth: 28,
          data: annualTrends.map((t) => t.international),
          itemStyle: { color: '#0D9488', borderRadius: [4, 4, 0, 0] },
        },
        {
          name: '新生註冊率 (%)',
          type: 'line',
          yAxisIndex: 1,
          smooth: true,
          lineStyle: { width: 2.5, color: '#D97706' },
          itemStyle: { color: '#D97706' },
          data: annualTrends.map((t) => t.registrationRate),
        },
        {
          name: '日間就學穩定率 (%)',
          type: 'line',
          yAxisIndex: 1,
          smooth: true,
          lineStyle: { width: 2.5, color: '#E11D48' },
          itemStyle: { color: '#E11D48' },
          data: annualTrends.map((t) => t.dayStabilityRate),
        },
      ],
    };
  }, [annualTrends]);

  const collegeDonutOption = useMemo(() => {
    const map = new Map<string, number>();
    for (const d of departments) {
      map.set(d.college, (map.get(d.college) || 0) + d.enrolled);
    }
    const items = Array.from(map.entries()).map(([name, value]) => ({ name, value }));
    return {
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(15, 23, 42, 0.94)',
        borderWidth: 0,
        textStyle: { color: '#fff', fontSize: 12 },
        formatter: '{b}<br/>在學人數：<b>{c}</b> 人 ({d}%)',
      },
      legend: { bottom: 0, textStyle: { fontSize: 11.5, color: '#475569' } },
      color: ['#0F766E', '#1D4ED8', '#B91C1C'],
      series: [
        {
          type: 'pie',
          radius: ['46%', '74%'],
          center: ['50%', '43%'],
          itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
          label: { show: true, fontSize: 11, formatter: '{b}\n{d}%' },
          data: items,
        },
      ],
    };
  }, [departments]);

  const radarOption = useMemo(() => {
    const avgLic = visibleDepts.length
      ? visibleDepts.reduce((s, d) => s + d.licensePassRate, 0) / visibleDepts.length
      : 0;
    const avgInt = visibleDepts.length
      ? visibleDepts.reduce((s, d) => s + d.internshipRetentionRate, 0) / visibleDepts.length
      : 0;
    const avgSat = visibleDepts.length
      ? (visibleDepts.reduce((s, d) => s + d.satisfactionScore, 0) / visibleDepts.length) * 20
      : 0;

    return {
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.94)',
        borderWidth: 0,
        textStyle: { color: '#fff', fontSize: 12 },
      },
      radar: {
        radius: '64%',
        indicator: [
          { name: '新生註冊率', max: 100 },
          { name: '就學穩定率', max: 100 },
          { name: '專業證照率', max: 100 },
          { name: '實習留任率', max: 100 },
          { name: '就業升學率', max: 100 },
          { name: '學習滿意度', max: 100 },
        ],
        axisName: { color: '#334155', fontSize: 11 },
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              value: [
                Number(kpi.avgReg),
                Number(kpi.avgStab),
                Number(avgLic.toFixed(1)),
                Number(avgInt.toFixed(1)),
                Number(kpi.avgEmp),
                Number(avgSat.toFixed(1)),
              ],
              name: selectedCollege === '全部學院' ? '目前檢視範圍' : selectedCollege,
              areaStyle: { color: 'rgba(15, 118, 110, 0.22)' },
              lineStyle: { width: 2.5, color: '#0F766E' },
              itemStyle: { color: '#0F766E' },
            },
          ],
        },
      ],
    };
  }, [visibleDepts, kpi, selectedCollege]);

  return (
    <div className="space-y-4">
      {/* 6 Top-Bordered Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        <div className="ir-card border-t-4 border-t-[#1E3A8A] p-4">
          <div className="text-xs font-medium text-slate-500">在學學生總數</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {kpi.enrolled.toLocaleString()} <span className="text-sm font-semibold">人</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">權限範圍：{rlsScope}</div>
        </div>

        <div className="ir-card border-t-4 border-t-[#0D9488] p-4">
          <div className="text-xs font-medium text-slate-500">境外學位生規模</div>
          <div className="text-2xl font-extrabold text-[#0F766E] mt-1">
            {kpi.intl.toLocaleString()} <span className="text-sm font-semibold">人</span>
          </div>
          <div className="text-[11px] text-teal-700 font-semibold mt-1">
            佔比 {kpi.intlPct}%（新南向與產學專班）
          </div>
        </div>

        <div className="ir-card border-t-4 border-t-[#D97706] p-4">
          <div className="text-xs font-medium text-slate-500">加權新生註冊率</div>
          <div className="text-2xl font-extrabold text-[#B45309] mt-1">{kpi.avgReg}%</div>
          <div className="text-[11px] text-slate-500 mt-1">教育部 114 全校公開：76.24%</div>
        </div>

        <div className="ir-card border-t-4 border-t-[#059669] p-4">
          <div className="text-xs font-medium text-slate-500">就學穩定率</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">{kpi.avgStab}%</div>
          <div className="text-[11px] text-slate-500 mt-1">日間 82.12% ｜ 進修 84.59%</div>
        </div>

        <div className="ir-card border-t-4 border-t-[#E11D48] p-4">
          <div className="text-xs font-medium text-slate-500">休退學總計與比率</div>
          <div className="text-2xl font-extrabold text-rose-700 mt-1">
            {kpi.totalDrop} <span className="text-sm font-semibold">人 ({kpi.dropRate}%)</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">較 108 學年下降 37.3%</div>
        </div>

        <div className="ir-card border-t-4 border-t-[#7C3AED] p-4">
          <div className="text-xs font-medium text-slate-500">畢業就業／升學率</div>
          <div className="text-2xl font-extrabold text-purple-700 mt-1">{kpi.avgEmp}%</div>
          <div className="text-[11px] text-slate-500 mt-1">114 產學計畫 68 件 / 5,130 萬</div>
        </div>
      </div>

      {/* Main Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 ir-card p-4">
          <h3 className="text-[15px] font-bold text-slate-900">
            📈 育達科大歷年在學結構（本國／境外）與註冊／穩定率趨勢（108–114 學年）
          </h3>
          <p className="text-xs text-slate-500 mb-2">
            整合教育部大專校院校務資訊公開平臺趨勢，呈現境外生擴張與留任率逐年改善之雙重曲線
          </p>
          <EChartBox option={trendOption} height={330} />
        </div>

        <div className="lg:col-span-3 ir-card p-4">
          <h3 className="text-[15px] font-bold text-slate-900">🏫 三大學院在學規模佔比</h3>
          <p className="text-xs text-slate-500 mb-2">點擊扇形可立即篩選單一學院指標</p>
          <EChartBox
            option={collegeDonutOption}
            height={330}
            onChartClick={(p) => {
              if (p?.name) {
                onSelectCollege(selectedCollege === p.name ? '全部學院' : p.name);
              }
            }}
          />
        </div>

        <div className="lg:col-span-3 ir-card p-4">
          <h3 className="text-[15px] font-bold text-slate-900">🎯 校務六維健康度雷達</h3>
          <p className="text-xs text-slate-500 mb-2">註冊、穩定、證照、實習、就業與滿意度</p>
          <EChartBox option={radarOption} height={330} />
        </div>
      </div>
    </div>
  );
};
