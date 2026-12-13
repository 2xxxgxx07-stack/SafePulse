import React, { useState, useMemo } from 'react';
import {
  Search,
  RefreshCw,
  Download,
  TrendingUp,
  TrendingDown,
  AlertOctagon,
  ShieldAlert,
  ShieldCheck,
  Clock,
  Baby,
  Users,
  Accessibility,
  LineChart as LineChartIcon,
  Table2,
  X,
  FileImage,
  FileText,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  LineChart,
  Line,
} from 'recharts';
import { useCms } from '../context/CmsContext';
import {
  HEALTH_REGIONS,
  DISASTER_TYPES,
  REGION_BASE_COUNTS,
  AGE_GENDER_BASE,
  PHASE_TREND_BASE,
  BASE_DASHBOARD_OFFSET,
  maskCitizenId,
} from '../data/mockData';
import RiskBadge from '../components/RiskBadge';
import MultiSelectDropdown from '../components/MultiSelectDropdown';
import ThaiDatePicker, { formatThaiDate } from '../components/ThaiDatePicker';

export default function DashboardPage() {
  const { incidents, victims, addToast, setActivePage, setSelectedIncidentId } = useCms();

  const [regionFilters, setRegionFilters] = useState([]); // empty = all regions
  const [disasterFilters, setDisasterFilters] = useState([]); // empty = all disaster types
  const [dateFrom, setDateFrom] = useState('2026-01-01');
  const [dateTo, setDateTo] = useState('2026-12-31');
  const [trendView, setTrendView] = useState('chart'); // 'chart' | 'table'
  const [trendRegions, setTrendRegions] = useState([]); // empty = all regions
  const [showExportModal, setShowExportModal] = useState(false);

  const regionOptions = useMemo(
    () => HEALTH_REGIONS.map((r) => ({ value: r.id, label: `${r.name} (${r.area})` })),
    []
  );
  const regionShortOptions = useMemo(
    () => HEALTH_REGIONS.map((r) => ({ value: r.id, label: r.name })),
    []
  );
  const disasterOptions = useMemo(
    () => DISASTER_TYPES.map((d) => ({ value: d.id, label: d.label })),
    []
  );

  // Filter factor for interactive multi-select filtering
  const regionFactor = useMemo(() => {
    if (regionFilters.length === 0 || regionFilters.length === HEALTH_REGIONS.length) return 1;
    const totalBase = REGION_BASE_COUNTS.reduce((s, r) => s + r.count, 0);
    const selectedBase = REGION_BASE_COUNTS.filter((r) => regionFilters.includes(r.regionId)).reduce(
      (s, r) => s + r.count,
      0
    );
    return selectedBase / totalBase;
  }, [regionFilters]);

  const disasterFactor = useMemo(() => {
    if (disasterFilters.length === 0 || disasterFilters.length === DISASTER_TYPES.length) return 1;
    const totalBase = DISASTER_TYPES.reduce((s, d) => s + d.baseCount, 0);
    const selectedBase = DISASTER_TYPES.filter((d) => disasterFilters.includes(d.id)).reduce(
      (s, d) => s + d.baseCount,
      0
    );
    return selectedBase / totalBase;
  }, [disasterFilters]);

  const dateRangeFactor = useMemo(() => {
    const start = new Date(dateFrom);
    const end = new Date(dateTo);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) return 1;
    const diffDays = Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1);
    return Math.min(1, diffDays / 365);
  }, [dateFrom, dateTo]);

  const scaleFactor = regionFactor * disasterFactor * dateRangeFactor;

  const stats = useMemo(() => {
    const liveHigh = victims.filter((v) => v.currentRisk === 'high').length;
    const liveMed = victims.filter((v) => v.currentRisk === 'medium').length;
    const liveLow = victims.filter((v) => v.currentRisk === 'low').length;
    const livePending = victims.filter(
      (v) => v.currentRisk === 'pending' || v.currentRisk === 'unassessed'
    ).length;

    const liveChild = victims.filter((v) => v.group === 'child').length;
    const liveAdult = victims.filter((v) => v.group === 'adult' || v.group === 'elderly').length;
    const liveDisabled = victims.filter((v) => v.group === 'disabled').length;

    const totalIncidents = Math.round(
      (BASE_DASHBOARD_OFFSET.totalIncidents + incidents.length) * scaleFactor
    );
    const high = Math.round((BASE_DASHBOARD_OFFSET.high + liveHigh) * scaleFactor);
    const medium = Math.round((BASE_DASHBOARD_OFFSET.medium + liveMed) * scaleFactor);
    const low = Math.round((BASE_DASHBOARD_OFFSET.low + liveLow) * scaleFactor);
    const pending = Math.round((BASE_DASHBOARD_OFFSET.pending + livePending) * scaleFactor);

    return {
      totalIncidents,
      high,
      medium,
      low,
      pending,
      children: Math.round((BASE_DASHBOARD_OFFSET.children + liveChild) * scaleFactor),
      adults: Math.round((BASE_DASHBOARD_OFFSET.adults + liveAdult) * scaleFactor),
      disabled: Math.round((BASE_DASHBOARD_OFFSET.disabled + liveDisabled) * scaleFactor),
    };
  }, [incidents.length, victims, scaleFactor]);

  const donutData = [
    { name: 'เสี่ยงสูง', value: stats.high, color: '#c91c1c' },
    { name: 'เสี่ยงปานกลาง', value: stats.medium, color: '#e27822' },
    { name: 'เสี่ยงต่ำ', value: stats.low, color: '#12ad49' },
    { name: 'รอประเมิน', value: stats.pending, color: '#64748b' },
  ];

  const regionChartData = useMemo(() => {
    const showAll = regionFilters.length === 0 || regionFilters.length === HEALTH_REGIONS.length;
    return REGION_BASE_COUNTS.map((r) => {
      const liveInRegion = incidents.filter((i) => i.regionId === r.regionId).length;
      const val =
        showAll || regionFilters.includes(r.regionId)
          ? Math.round((r.count + liveInRegion) * disasterFactor)
          : 0;
      return { name: r.label, count: val };
    });
  }, [incidents, regionFilters, disasterFactor]);

  const ageGenderData = useMemo(() => {
    return AGE_GENDER_BASE.map((row) => ({
      ageGroup: row.ageGroup,
      ชาย: Math.round(row.male * scaleFactor),
      หญิง: Math.round(row.female * scaleFactor),
    }));
  }, [scaleFactor]);

  const phaseTrendData = useMemo(() => {
    const showAll = trendRegions.length === 0 || trendRegions.length === HEALTH_REGIONS.length;
    const totalBase = REGION_BASE_COUNTS.reduce((s, r) => s + r.count, 0);
    const rf = showAll
      ? 1
      : REGION_BASE_COUNTS.filter((r) => trendRegions.includes(r.regionId)).reduce(
        (s, r) => s + r.count,
        0
      ) / totalBase;
    const liveP1High = victims.filter((v) => v.phase1 === 'high').length;
    const liveP2High = victims.filter((v) => v.phase2 === 'high').length;
    const liveP3High = victims.filter((v) => v.phase3 === 'high').length;

    return PHASE_TREND_BASE.map((row, idx) => {
      const extraHigh = idx === 0 ? liveP1High : idx === 1 ? liveP2High : liveP3High;
      return {
        phase: row.phase,
        เสี่ยงสูง: Math.round((row.high + extraHigh) * rf),
        เสี่ยงปานกลาง: Math.round(row.medium * rf),
        เสี่ยงต่ำ: Math.round(row.low * rf),
        ยังไม่ประเมิน: Math.round(row.unassessed * rf),
      };
    });
  }, [trendRegions, victims]);

  const disasterProgress = DISASTER_TYPES.map((d) => {
    const showAll = disasterFilters.length === 0 || disasterFilters.length === DISASTER_TYPES.length;
    const val =
      showAll || disasterFilters.includes(d.id) ? Math.round(d.baseCount * regionFactor) : 0;
    const pct = Math.min(100, Math.round((val / Math.max(1, stats.totalIncidents)) * 100));
    return { ...d, val, pct };
  });

  const handleRefresh = () => {
    addToast('รีเฟรชข้อมูลสถิติล่าสุดเรียบร้อยแล้ว', 'success');
  };

  return (
    <div className="space-y-5">
      {/* Top Filter Bar */}
      <div className="bg-white rounded-xl border border-[#e0e7eb] p-4 flex flex-wrap items-end gap-3">
        <div className="min-w-[200px] flex-1">
          <MultiSelectDropdown
            label="เขตสุขภาพ (เลือกได้มากกว่า 1)"
            options={regionOptions}
            value={regionFilters}
            onChange={setRegionFilters}
            allLabel="ทั้งหมด (เขตสุขภาพที่ 1–13)"
            unitLabel="เขตสุขภาพ"
          />
        </div>

        <div className="min-w-[200px] flex-1">
          <MultiSelectDropdown
            label="ประเภทภัยพิบัติ (เลือกได้มากกว่า 1)"
            options={disasterOptions}
            value={disasterFilters}
            onChange={setDisasterFilters}
            allLabel="ทุกประเภทภัยพิบัติ"
            unitLabel="ประเภท"
          />
        </div>

        <div className="w-40">
          <ThaiDatePicker
            label="ตั้งแต่ (พ.ศ.)"
            value={dateFrom}
            onChange={setDateFrom}
            max={dateTo}
          />
        </div>

        <div className="w-40">
          <ThaiDatePicker
            label="ถึง (พ.ศ.)"
            value={dateTo}
            onChange={setDateTo}
            min={dateFrom}
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => addToast('กรองข้อมูลตามเงื่อนไขที่เลือกแล้ว', 'info')}
            className="px-3.5 py-2 rounded-lg bg-[#08752b] hover:bg-[#16a63a] text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Search className="w-3.5 h-3.5" />
            ค้นหา
          </button>
          <button
            type="button"
            onClick={handleRefresh}
            className="px-3 py-2 rounded-lg border border-[#e0e7eb] hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            รีเฟรช
          </button>
          <button
            type="button"
            onClick={() => setShowExportModal(true)}
            className="px-3.5 py-2 rounded-lg bg-[#102631] hover:bg-[#193847] text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-[#ff730f]" />
            Export Data
          </button>
        </div>
      </div>

      {/* Unified Hero KPI Card (emphasizing เหตุการณ์ทั้งหมด) */}
      {(() => {
        const totalForPct = Math.max(1, stats.high + stats.medium + stats.low + stats.pending);
        const highPct = Math.round((stats.high / totalForPct) * 100);
        const medPct = Math.round((stats.medium / totalForPct) * 100);
        const lowPct = Math.round((stats.low / totalForPct) * 100);
        const pendingPct = Math.max(0, 100 - highPct - medPct - lowPct);

        return (
          <div className="bg-white rounded-xl border border-[#e0e7eb] shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            {/* Primary Emphasized Metric: เหตุการณ์ทั้งหมด */}
            <div className="lg:col-span-4 bg-gradient-to-br from-[#08752b] to-[#102631] text-white p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden">
              <div
                className="absolute -right-10 -bottom-10 w-36 h-36 rounded-full bg-white/10 pointer-events-none"
                aria-hidden="true"
              />
              <div className="flex items-center gap-3 relative z-10">
                <span className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-white" aria-hidden="true" />
                </span>
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-100 uppercase tracking-wide">
                    <span className="w-2 h-2 rounded-full bg-[#ff730f]" />
                    ภาพรวมทั้งหมด
                  </span>
                  <h2 className="text-base font-bold mt-0.5">เหตุการณ์ทั้งหมด</h2>
                </div>
              </div>

              <div className="mt-4 relative z-10">
                <div className="text-4xl xl:text-[42px] font-bold tabular-nums tracking-tight leading-none">
                  {stats.totalIncidents.toLocaleString('th-TH')}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/15 text-emerald-100 font-semibold tabular-nums">
                    <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                    +4.2%
                  </span>
                  <span className="text-emerald-100/90">เทียบเดือนก่อน</span>
                </div>
              </div>
            </div>

            {/* Secondary Risk Breakdown Inside Same Unified Card (4 columns incl. รอประเมิน) */}
            <div className="lg:col-span-8 flex flex-col justify-between">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#e0e7eb] flex-1">
                {[
                  {
                    label: 'ผู้ได้รับผลกระทบเสี่ยงสูง',
                    value: stats.high,
                    pct: highPct,
                    trend: '-2.8%',
                    up: false,
                    textColor: 'text-[#b91c1c]',
                    iconBg: 'bg-red-50',
                    icon: AlertOctagon,
                  },
                  {
                    label: 'เสี่ยงปานกลาง',
                    value: stats.medium,
                    pct: medPct,
                    trend: '+1.1%',
                    up: true,
                    textColor: 'text-[#9a3412]',
                    iconBg: 'bg-amber-50',
                    icon: ShieldAlert,
                  },
                  {
                    label: 'เสี่ยงต่ำ (ฟื้นตัวได้ดี)',
                    value: stats.low,
                    pct: lowPct,
                    trend: '+6.4%',
                    up: true,
                    textColor: 'text-[#08752b]',
                    iconBg: 'bg-emerald-50',
                    icon: ShieldCheck,
                  },
                  {
                    label: 'รอประเมิน',
                    value: stats.pending,
                    pct: pendingPct,
                    trend: '-5.1%',
                    up: false,
                    textColor: 'text-slate-700',
                    iconBg: 'bg-slate-100',
                    icon: Clock,
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="p-5 flex flex-col justify-between hover:bg-slate-50/70 transition-colors">
                      <div className="flex items-center gap-2">
                        <span className={`w-7 h-7 rounded-lg ${item.iconBg} flex items-center justify-center shrink-0`}>
                          <Icon className={`w-4 h-4 ${item.textColor}`} aria-hidden="true" />
                        </span>
                        <span className="text-xs font-semibold text-slate-600 leading-snug">
                          {item.label}
                        </span>
                      </div>

                      <div className="mt-3">
                        <div className="flex flex-wrap items-baseline gap-1.5">
                          <span className={`text-xl xl:text-2xl font-bold tabular-nums tracking-tight ${item.textColor}`}>
                            {item.value.toLocaleString('th-TH')}
                          </span>
                          <span className="text-xs font-semibold text-slate-500 tabular-nums">
                            ({item.pct}%)
                          </span>
                        </div>
                        <div className="mt-1.5 flex items-center gap-1 text-xs tabular-nums">
                          {item.up ? (
                            <TrendingUp className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                          ) : (
                            <TrendingDown className="w-3.5 h-3.5 text-rose-700" aria-hidden="true" />
                          )}
                          <span className="font-semibold text-slate-700">{item.trend}</span>
                          <span className="text-slate-500">เทียบเดือนก่อน</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Stacked Proportion Strip */}
              <div className="px-5 py-3 bg-slate-50/80 border-t border-[#e0e7eb]">
                <div className="flex items-center justify-between text-[11px] font-medium text-slate-600 mb-1.5">
                  <span>สัดส่วนระดับความเสี่ยงของผู้ได้รับผลกระทบทั้งหมด</span>
                  <span className="tabular-nums font-semibold">
                    รอประเมิน {stats.pending.toLocaleString('th-TH')} ({pendingPct}%)
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full overflow-hidden flex bg-slate-200">
                  <div
                    className="h-full bg-[#b91c1c] transition-all duration-500"
                    style={{ width: `${highPct}%` }}
                    title={`เสี่ยงสูง ${highPct}%`}
                  />
                  <div
                    className="h-full bg-[#e27822] transition-all duration-500"
                    style={{ width: `${medPct}%` }}
                    title={`เสี่ยงปานกลาง ${medPct}%`}
                  />
                  <div
                    className="h-full bg-[#12ad49] transition-all duration-500"
                    style={{ width: `${lowPct}%` }}
                    title={`เสี่ยงต่ำ ${lowPct}%`}
                  />
                  <div
                    className="h-full bg-slate-400 transition-all duration-500"
                    style={{ width: `${pendingPct}%` }}
                    title={`รอประเมิน ${pendingPct}%`}
                  />
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Unified Overview Card: กลุ่มผู้ได้รับผลกระทบทั้งหมด (broken down by group) */}
      {(() => {
        const totalAffectedGroups = Math.max(1, stats.children + stats.adults + stats.disabled);
        const childPct = Math.round((stats.children / totalAffectedGroups) * 100);
        const adultPct = Math.round((stats.adults / totalAffectedGroups) * 100);
        const disabledPct = Math.max(0, 100 - childPct - adultPct);

        return (
          <div className="bg-white rounded-xl border border-[#e0e7eb] shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            {/* Total Affected Groups Anchor */}
            <div className="lg:col-span-4 bg-gradient-to-br from-[#102631] to-[#193847] text-white p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden">
              <div
                className="absolute -right-10 -bottom-10 w-32 h-32 rounded-full bg-white/5 pointer-events-none"
                aria-hidden="true"
              />
              <div className="flex items-center gap-3 relative z-10">
                <span className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5 text-white" aria-hidden="true" />
                </span>
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 tracking-wide">
                    <span className="w-2 h-2 rounded-full bg-sky-400" />
                    ภาพรวมตามกลุ่มเป้าหมาย
                  </span>
                  <h2 className="text-base font-bold mt-0.5">กลุ่มผู้ได้รับผลกระทบทั้งหมด</h2>
                </div>
              </div>

              <div className="mt-4 relative z-10">
                <div className="text-3xl xl:text-4xl font-bold tabular-nums tracking-tight leading-none">
                  {totalAffectedGroups.toLocaleString('th-TH')}
                </div>
                <div className="mt-2.5 text-xs text-slate-300">
                  รวมเด็ก ผู้ใหญ่/ผู้สูงอายุ และผู้พิการ
                </div>
              </div>
            </div>

            {/* Breakdown by Group (No left border, icon before label) */}
            <div className="lg:col-span-8 flex flex-col justify-between">
              <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#e0e7eb] flex-1">
                {[
                  {
                    label: 'กลุ่มเปราะบาง: เด็ก',
                    value: stats.children,
                    pct: childPct,
                    trend: '+1.9%',
                    up: true,
                    textColor: 'text-sky-800',
                    iconBg: 'bg-sky-50',
                    icon: Baby,
                  },
                  {
                    label: 'ผู้ใหญ่ / ผู้สูงอายุ',
                    value: stats.adults,
                    pct: adultPct,
                    trend: '+3.0%',
                    up: true,
                    textColor: 'text-indigo-800',
                    iconBg: 'bg-indigo-50',
                    icon: Users,
                  },
                  {
                    label: 'กลุ่มเปราะบาง: ผู้พิการ',
                    value: stats.disabled,
                    pct: disabledPct,
                    trend: '-0.8%',
                    up: false,
                    textColor: 'text-[#9a3412]',
                    iconBg: 'bg-orange-50',
                    icon: Accessibility,
                  },
                ].map((grp) => {
                  const Icon = grp.icon;
                  return (
                    <div key={grp.label} className="p-5 flex flex-col justify-between hover:bg-slate-50/70 transition-colors">
                      <div className="flex items-center gap-2.5">
                        <span className={`w-8 h-8 rounded-lg ${grp.iconBg} flex items-center justify-center shrink-0`}>
                          <Icon className={`w-4 h-4 ${grp.textColor}`} aria-hidden="true" />
                        </span>
                        <span className="text-xs font-semibold text-slate-600 leading-snug">
                          {grp.label}
                        </span>
                      </div>

                      <div className="mt-3">
                        <div className="flex flex-wrap items-baseline gap-1.5">
                          <span className={`text-2xl font-bold tabular-nums tracking-tight ${grp.textColor}`}>
                            {grp.value.toLocaleString('th-TH')}
                          </span>
                          <span className="text-xs font-semibold text-slate-500 tabular-nums">
                            ({grp.pct}%)
                          </span>
                        </div>
                        <div className="mt-1.5 flex items-center gap-1 text-xs tabular-nums">
                          {grp.up ? (
                            <TrendingUp className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                          ) : (
                            <TrendingDown className="w-3.5 h-3.5 text-rose-700" aria-hidden="true" />
                          )}
                          <span className="font-semibold text-slate-700">{grp.trend}</span>
                          <span className="text-slate-500">เทียบเดือนก่อน</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Group Proportion Bar */}
              <div className="px-5 py-3 bg-slate-50/80 border-t border-[#e0e7eb]">
                <div className="flex items-center justify-between text-[11px] font-medium text-slate-600 mb-1.5">
                  <span>สัดส่วนผู้ได้รับผลกระทบแยกตามกลุ่มเป้าหมาย</span>
                  <span className="tabular-nums font-semibold">
                    เด็ก {childPct}% • ผู้ใหญ่/สูงอายุ {adultPct}% • ผู้พิการ {disabledPct}%
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full overflow-hidden flex bg-slate-200">
                  <div
                    className="h-full bg-sky-600 transition-all duration-500"
                    style={{ width: `${childPct}%` }}
                    title={`เด็ก ${childPct}%`}
                  />
                  <div
                    className="h-full bg-indigo-600 transition-all duration-500"
                    style={{ width: `${adultPct}%` }}
                    title={`ผู้ใหญ่ / ผู้สูงอายุ ${adultPct}%`}
                  />
                  <div
                    className="h-full bg-[#c2410c] transition-all duration-500"
                    style={{ width: `${disabledPct}%` }}
                    title={`ผู้พิการ ${disabledPct}%`}
                  />
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Charts Row 1: Donut + Disaster Progress | Horizontal Region Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Donut + Disaster Progress */}
        <div className="lg:col-span-6 bg-white rounded-xl border border-[#e0e7eb] p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-800">
                สัดส่วนความเสี่ยงผู้ได้รับผลกระทบ & ประเภทภัยพิบัติ
              </h3>
              <p className="text-xs text-slate-500">จำแนกตามระดับความเสี่ยงทางสุขภาพจิต</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {donutData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val) => `${Number(val).toLocaleString('th-TH')} ราย`} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2.5">
              {disasterProgress.map((d) => (
                <div key={d.id}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-slate-700 truncate">{d.label}</span>
                    <span className="tabular-nums font-semibold text-slate-600">
                      {d.val.toLocaleString('th-TH')} ({d.pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${d.pct}%`, backgroundColor: d.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Horizontal Bar Chart: Regions 1-13 */}
        <div className="lg:col-span-6 bg-white rounded-xl border border-[#e0e7eb] p-4 sm:p-5">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-slate-800">
              จำนวนเหตุการณ์และผู้ได้รับผลกระทบแยกตามเขตสุขภาพ 1–13
            </h3>
            <p className="text-xs text-slate-500">ข้อมูลสะสมในระบบ SafePulse รายเขตสุขภาพ</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={regionChartData}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={48} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => `${Number(val).toLocaleString('th-TH')} ราย`} />
                <Bar dataKey="count" name="จำนวนผู้ได้รับผลกระทบ" fill="#08752b" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2: Grouped Bar Chart Age & Gender */}
      <div className="bg-white rounded-xl border border-[#e0e7eb] p-4 sm:p-5">
        <div className="mb-3">
          <h3 className="text-sm font-bold text-slate-800">
            ผู้ได้รับผลกระทบแยกตามช่วงอายุ และเพศ (ชาย / หญิง)
          </h3>
          <p className="text-xs text-slate-500">
            ช่วงอายุ 0–5 ถึง 60+ ปี สำหรับวางแผนทรัพยากรทีม MCATT เฉพาะกลุ่มวัย
          </p>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={ageGenderData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="ageGroup" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(val) => `${Number(val).toLocaleString('th-TH')} ราย`} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="ชาย" fill="#102631" radius={[4, 4, 0, 0]} />
              <Bar dataKey="หญิง" fill="#ff730f" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Trend Line Chart Section (3 Phases) */}
      <div className="bg-white rounded-xl border border-[#e0e7eb] p-4 sm:p-5">
        <div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h4 className="text-sm font-bold text-slate-800">
                    กราฟแนวโน้มสุขภาพจิตผู้ได้รับผลกระทบข้าม 3 ช่วงเวลา
                  </h4>
                  <p className="text-xs text-slate-500">
                    เปรียบเทียบการฟื้นตัวและเคสตกค้างตั้งแต่ 0–2 สัปดาห์ → 2 สัปดาห์–3 เดือน → 3 เดือนขึ้นไป
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <MultiSelectDropdown
                    options={regionShortOptions}
                    value={trendRegions}
                    onChange={setTrendRegions}
                    allLabel="ทุกเขตสุขภาพ (ภาพรวมประเทศ)"
                    unitLabel="เขต"
                    className="w-56"
                  />

                  <div className="inline-flex rounded-lg border border-[#e0e7eb] p-0.5 bg-slate-50">
                    <button
                      type="button"
                      onClick={() => setTrendView('chart')}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1 ${trendView === 'chart' ? 'bg-[#08752b] text-white' : 'text-slate-600'
                        }`}
                    >
                      <LineChartIcon className="w-3.5 h-3.5" />
                      กราฟเส้น
                    </button>
                    <button
                      type="button"
                      onClick={() => setTrendView('table')}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1 ${trendView === 'table' ? 'bg-[#08752b] text-white' : 'text-slate-600'
                        }`}
                    >
                      <Table2 className="w-3.5 h-3.5" />
                      ตาราง
                    </button>
                  </div>
                </div>
              </div>

              {trendView === 'chart' ? (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={phaseTrendData} margin={{ top: 10, right: 24, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="phase" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip formatter={(val) => `${Number(val).toLocaleString('th-TH')} ราย`} />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Line
                        type="monotone"
                        dataKey="เสี่ยงสูง"
                        stroke="#c91c1c"
                        strokeWidth={3}
                        dot={{ r: 5 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="เสี่ยงปานกลาง"
                        stroke="#e27822"
                        strokeWidth={2.5}
                        dot={{ r: 4 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="เสี่ยงต่ำ"
                        stroke="#12ad49"
                        strokeWidth={2.5}
                        dot={{ r: 4 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="ยังไม่ประเมิน"
                        stroke="#64748b"
                        strokeWidth={2}
                        strokeDasharray="6 4"
                        dot={{ r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-[#e0e7eb]">
                      <tr>
                        <th className="py-2.5 px-3 font-semibold">ช่วงระยะเวลาประเมิน</th>
                        <th className="py-2.5 px-3 font-semibold text-[#c91c1c]">เสี่ยงสูง (ราย)</th>
                        <th className="py-2.5 px-3 font-semibold text-[#e27822]">เสี่ยงปานกลาง (ราย)</th>
                        <th className="py-2.5 px-3 font-semibold text-[#12ad49]">เสี่ยงต่ำ (ราย)</th>
                        <th className="py-2.5 px-3 font-semibold text-slate-600">ยังไม่ประเมิน / ตกค้าง</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e0e7eb] tabular-nums">
                      {phaseTrendData.map((row) => (
                        <tr key={row.phase} className="hover:bg-slate-50">
                          <td className="py-2.5 px-3 font-semibold text-slate-800">{row.phase}</td>
                          <td className="py-2.5 px-3 font-bold text-[#c91c1c]">
                            {row.เสี่ยงสูง.toLocaleString('th-TH')}
                          </td>
                          <td className="py-2.5 px-3 font-semibold text-[#e27822]">
                            {row.เสี่ยงปานกลาง.toLocaleString('th-TH')}
                          </td>
                          <td className="py-2.5 px-3 font-semibold text-[#12ad49]">
                            {row.เสี่ยงต่ำ.toLocaleString('th-TH')}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600">
                            {row.ยังไม่ประเมิน.toLocaleString('th-TH')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
        </div>
      </div>

      {/* Export Preview Modal */}
      {showExportModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="export-modal-title"
        >
          <div className="bg-white rounded-xl max-w-md w-full p-6 border border-[#e0e7eb] shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#e0e7eb]">
              <h3 id="export-modal-title" className="text-base font-bold text-slate-900">
                ส่งออกข้อมูล Dashboard (Export Data)
              </h3>
              <button
                type="button"
                onClick={() => setShowExportModal(false)}
                aria-label="ปิดหน้าต่างส่งออกข้อมูล"
                className="p-1 rounded text-slate-500 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 border border-[#e0e7eb] space-y-1">
                <div className="font-bold text-slate-700">สรุปข้อมูลที่จะส่งออก:</div>
                <div>• เหตุการณ์ทั้งหมด: {stats.totalIncidents.toLocaleString('th-TH')} ราย</div>
                <div>• เสี่ยงสูง: {stats.high.toLocaleString('th-TH')} | เสี่ยงปานกลาง: {stats.medium.toLocaleString('th-TH')} | เสี่ยงต่ำ: {stats.low.toLocaleString('th-TH')}</div>
                <div>
                  • ช่วงวันที่: {formatThaiDate(dateFrom)} – {formatThaiDate(dateTo)}
                </div>
                <div>
                  • ขอบเขต:{' '}
                  {regionFilters.length === 0 || regionFilters.length === HEALTH_REGIONS.length
                    ? 'ทุกเขตสุขภาพ 1–13'
                    : `เขตสุขภาพที่ ${[...regionFilters].sort((a, b) => a - b).join(', ')}`}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowExportModal(false);
                    addToast('ส่งออกไฟล์รูปภาพ PNG (Dashboard Summary) สำเร็จ', 'success');
                  }}
                  className="py-2.5 px-3 rounded-lg border border-[#e0e7eb] hover:bg-slate-50 font-semibold text-slate-700 flex items-center justify-center gap-2"
                >
                  <FileImage className="w-4 h-4 text-[#ff730f]" />
                  บันทึกเป็น PNG
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowExportModal(false);
                    addToast('ส่งออกรายงาน PDF มาตรฐานกรมสุขภาพจิตสำเร็จ', 'success');
                  }}
                  className="py-2.5 px-3 rounded-lg bg-[#08752b] hover:bg-[#16a63a] font-semibold text-white flex items-center justify-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  ส่งออก PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

