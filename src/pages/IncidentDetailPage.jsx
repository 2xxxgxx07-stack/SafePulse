import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Building2,
  FileText,
  AlertOctagon,
  ShieldAlert,
  ShieldCheck,
  Clock,
  Phone,
  ClipboardList,
  ClipboardCheck,
  Pencil,
  Trash2,
  History,
  X,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useCms } from '../context/CmsContext';
import {
  DISASTER_TYPES,
  DEFAULT_ATTACHMENTS,
  HEALTH_REGIONS,
  A12_IMPACTS,
  A13_UNABLE_REASONS,
  A14_SYMPTOMS,
  A20_INTERVENTIONS,
  maskCitizenId,
  calculateRiskFromSymptoms,
} from '../data/mockData';
import RiskBadge from '../components/RiskBadge';

export default function IncidentDetailPage() {
  const {
    incidents,
    victims,
    selectedIncidentId,
    setActivePage,
    updateIncident,
    deleteIncident,
    incidentLogs,
    saveAssessment,
    updateVictim,
    deleteVictim,
    isOnline,
    addToast,
  } = useCms();

  // Incident management modals / drawer
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [showEditIncident, setShowEditIncident] = useState(false);
  const [editIncForm, setEditIncForm] = useState(null);
  const [showDeleteIncident, setShowDeleteIncident] = useState(false);

  // Inline Quick MCATT Assessment Drawer state
  const [assessTarget, setAssessTarget] = useState(null);
  const [assessPhase, setAssessPhase] = useState('phase2');
  const [assessForm, setAssessForm] = useState({
    impacts: [],
    unableReason: '',
    symptoms: [],
    interventions: [],
    notes: '',
  });

  // Edit Victim Modal state
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({
    fullName: '',
    age: 30,
    gender: 'หญิง',
    group: 'adult',
    phone: '',
    notes: '',
  });

  // Delete Victim Confirmation Modal state
  const [deleteTarget, setDeleteTarget] = useState(null);

  const toggleItem = (list, item) =>
    list.includes(item) ? list.filter((i) => i !== item) : [...list, item];

  const openAssess = (victim) => {
    setAssessTarget(victim);
    setAssessPhase(
      victim.phase2 === 'pending' || victim.phase2 === 'overdue' || victim.phase2 === 'due_soon'
        ? 'phase2'
        : 'phase3'
    );
    setAssessForm({
      impacts: victim.impacts || [],
      unableReason: victim.unableReason || '',
      symptoms: victim.symptoms || [],
      interventions: victim.interventions || [],
      notes: victim.notes || '',
    });
  };

  const openEdit = (victim) => {
    setEditTarget(victim);
    setEditForm({
      fullName: victim.fullName,
      age: victim.age,
      gender: victim.gender,
      group: victim.group || 'adult',
      phone: victim.phone || '',
      notes: victim.notes || '',
    });
  };

  const previewRisk = calculateRiskFromSymptoms(assessForm.symptoms, assessForm.unableReason);

  const handleSaveAssessment = (e) => {
    e.preventDefault();
    if (!assessTarget) return;
    saveAssessment(assessTarget.id, assessPhase, assessForm);
    setAssessTarget(null);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editTarget) return;
    updateVictim(editTarget.id, { ...editForm, age: Number(editForm.age) });
    setEditTarget(null);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteVictim(deleteTarget.id);
    setDeleteTarget(null);
  };

  const incident = incidents.find((i) => i.id === selectedIncidentId) || incidents[0];
  const incidentVictims = victims.filter((v) => v.incidentId === incident?.id);
  const disasterType = DISASTER_TYPES.find((d) => d.id === incident?.disasterType);
  const region = HEALTH_REGIONS.find((r) => r.id === incident?.regionId);
  const logsForIncident = incidentLogs?.[incident?.id] || [];

  const openEditIncidentModal = () => {
    if (!incident) return;
    setEditIncForm({
      title: incident.title,
      disasterType: incident.disasterType,
      severity: incident.severity,
      province: incident.province,
      district: incident.district || '',
      subdistrict: incident.subdistrict || '',
      postalCode: incident.postalCode || '',
      locationDetail: incident.locationDetail || '',
      description: incident.description || '',
    });
    setShowEditIncident(true);
  };

  const handleSaveIncident = (e) => {
    e.preventDefault();
    if (!incident || !editIncForm) return;
    updateIncident(incident.id, editIncForm);
    setShowEditIncident(false);
  };

  const handleConfirmDeleteIncident = () => {
    if (!incident) return;
    deleteIncident(incident.id);
    setShowDeleteIncident(false);
    setActivePage('incidents');
  };

  const stats = useMemo(() => {
    const total = incidentVictims.length;
    const high = incidentVictims.filter((v) => v.currentRisk === 'high').length;
    const medium = incidentVictims.filter((v) => v.currentRisk === 'medium').length;
    const low = incidentVictims.filter((v) => v.currentRisk === 'low').length;
    const pending = incidentVictims.filter((v) =>
      ['pending', 'unassessed', 'due_soon', 'overdue'].includes(v.currentRisk)
    ).length;
    const overdue = incidentVictims.filter(
      (v) => v.daysOverdue > 0 || v.phase2 === 'overdue' || v.phase3 === 'overdue'
    ).length;
    return { total, high, medium, low, pending, overdue };
  }, [incidentVictims]);

  // Live 3-phase trend data derived from this incident's victims
  const trendData = useMemo(() => {
    const countPhase = (key) => ({
      เสี่ยงสูง: incidentVictims.filter((v) => v[key] === 'high').length,
      เสี่ยงปานกลาง: incidentVictims.filter((v) => v[key] === 'medium').length,
      เสี่ยงต่ำ: incidentVictims.filter((v) => v[key] === 'low').length,
      รอประเมิน: incidentVictims.filter((v) =>
        ['pending', 'due_soon', 'overdue', 'unassessed'].includes(v[key])
      ).length,
    });
    return [
      { phase: '0–2 สัปดาห์', ...countPhase('phase1') },
      { phase: '2 สัปดาห์–3 เดือน', ...countPhase('phase2') },
      { phase: '3 เดือนขึ้นไป', ...countPhase('phase3') },
    ];
  }, [incidentVictims]);

  if (!incident) {
    return (
      <div className="bg-white rounded-xl border border-[#e0e7eb] p-8 text-center text-sm text-slate-500">
        ไม่พบข้อมูลเหตุการณ์ที่เลือก
      </div>
    );
  }

  const totalForPct = Math.max(1, stats.total);
  const highPct = Math.round((stats.high / totalForPct) * 100);
  const medPct = Math.round((stats.medium / totalForPct) * 100);
  const lowPct = Math.round((stats.low / totalForPct) * 100);
  const pendingPct = Math.max(0, 100 - highPct - medPct - lowPct);

  return (
    <div className="space-y-5">
      {/* Top Back Bar & Header */}
      <div className="bg-white rounded-xl border border-[#e0e7eb] p-5 shadow-sm">
        {/* Row 1: Outlined Back Button (Left) + Incident Action Buttons (Right) */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <button
            type="button"
            onClick={() => setActivePage('incidents')}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[38px] rounded-lg border border-[#08752b]/40 bg-white hover:border-[#08752b] hover:bg-emerald-50 text-xs font-semibold text-[#08752b] shadow-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            กลับไปหน้ารายการเหตุการณ์ & MCATT
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHistoryDrawer(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border border-[#e0e7eb] bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <History className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              ดูประวัติการแก้ไข
            </button>
            <button
              type="button"
              onClick={openEditIncidentModal}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border border-[#08752b] bg-white hover:bg-emerald-50 text-xs font-semibold text-[#08752b]"
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              แก้ไขเหตุการณ์
            </button>
            <button
              type="button"
              onClick={() => setShowDeleteIncident(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border border-red-200 bg-white hover:bg-red-50 text-xs font-semibold text-[#b91c1c]"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              ลบเหตุการณ์
            </button>
          </div>
        </div>

        {/* Row 2: Incident Code & Lead Team aligned with Disaster Type + Severity Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-mono font-semibold text-[#08752b]">
            {incident.id} • {incident.leadTeam}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium border border-[#e0e7eb]">
              {disasterType?.label || 'ภัยพิบัติ'}
            </span>
            <RiskBadge
              status={
                incident.severity === 'high'
                  ? 'high'
                  : incident.severity === 'medium'
                  ? 'medium'
                  : 'low'
              }
              size="xs"
            />
          </div>
        </div>

        <h2 className="text-xl lg:text-2xl font-bold text-slate-900 mt-1.5">
          {incident.title}
        </h2>

        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-[#08752b]" aria-hidden="true" />
            วันที่เกิดเหตุ: <strong className="tabular-nums text-slate-800">{incident.occurredThai}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#ff730f]" aria-hidden="true" />
            <span>
              จ.{incident.province} ({region?.name || `เขตสุขภาพที่ ${incident.regionId}`})
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-slate-500" aria-hidden="true" />
            <span>{incident.leadTeam}</span>
          </span>
        </div>
      </div>

      {/* Unified KPI Card for This Incident */}
      <div className="bg-white rounded-xl border border-[#e0e7eb] shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-4 bg-gradient-to-br from-[#08752b] to-[#102631] text-white p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center gap-3 relative z-10">
            <span className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5 text-white" aria-hidden="true" />
            </span>
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-100">
                <span className="w-2 h-2 rounded-full bg-[#ff730f]" />
                สรุปผู้ประสบภัยเหตุการณ์นี้
              </span>
              <h3 className="text-base font-bold mt-0.5">ผู้ประสบภัยทั้งหมด</h3>
            </div>
          </div>

          <div className="mt-4 relative z-10">
            <div className="text-4xl font-bold tabular-nums leading-none">
              {stats.total.toLocaleString('th-TH')}
              <span className="text-sm font-medium text-emerald-100 ml-2">ราย</span>
            </div>
            <div className="mt-2 text-xs text-emerald-100/90 tabular-nums">
              เกินกำหนดติดตาม {stats.overdue} ราย
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 flex flex-col justify-between">
          <div className="grid grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#e0e7eb] flex-1">
            {[
              { label: 'เสี่ยงสูง', value: stats.high, pct: highPct, textColor: 'text-[#b91c1c]', iconBg: 'bg-red-50', icon: AlertOctagon },
              { label: 'เสี่ยงปานกลาง', value: stats.medium, pct: medPct, textColor: 'text-[#9a3412]', iconBg: 'bg-amber-50', icon: ShieldAlert },
              { label: 'เสี่ยงต่ำ', value: stats.low, pct: lowPct, textColor: 'text-[#08752b]', iconBg: 'bg-emerald-50', icon: ShieldCheck },
              { label: 'รอประเมิน', value: stats.pending, pct: pendingPct, textColor: 'text-slate-700', iconBg: 'bg-slate-100', icon: Clock },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="p-5 flex flex-col justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`w-7 h-7 rounded-lg ${item.iconBg} flex items-center justify-center shrink-0`}>
                      <Icon className={`w-4 h-4 ${item.textColor}`} aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold text-slate-600">{item.label}</span>
                  </div>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className={`text-2xl font-bold tabular-nums ${item.textColor}`}>
                      {item.value.toLocaleString('th-TH')}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 tabular-nums">({item.pct}%)</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="px-5 py-3 bg-slate-50/80 border-t border-[#e0e7eb]">
            <div className="w-full h-2.5 rounded-full overflow-hidden flex bg-slate-200">
              <div className="h-full bg-[#b91c1c]" style={{ width: `${highPct}%` }} />
              <div className="h-full bg-[#e27822]" style={{ width: `${medPct}%` }} />
              <div className="h-full bg-[#12ad49]" style={{ width: `${lowPct}%` }} />
              <div className="h-full bg-slate-400" style={{ width: `${pendingPct}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Trend Chart (3 Phases) */}
      <div className="bg-white rounded-xl border border-[#e0e7eb] p-5 shadow-sm">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-slate-900">
            กราฟแนวโน้มสุขภาพจิตผู้ได้รับผลกระทบ (เฉพาะเหตุการณ์ {incident.id})
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            เปรียบเทียบจำนวนผู้ได้รับผลกระทบในแต่ละระดับความเสี่ยงข้าม 3 ช่วงระยะเวลาติดตาม
          </p>
        </div>

        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData} margin={{ top: 10, right: 24, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="phase" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(val) => `${val} ราย`} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Line type="monotone" dataKey="เสี่ยงสูง" stroke="#b91c1c" strokeWidth={3} dot={{ r: 5 }} />
              <Line type="monotone" dataKey="เสี่ยงปานกลาง" stroke="#e27822" strokeWidth={2.5} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="เสี่ยงต่ำ" stroke="#12ad49" strokeWidth={2.5} dot={{ r: 4 }} />
              <Line
                type="monotone"
                dataKey="รอประเมิน"
                stroke="#64748b"
                strokeWidth={2}
                strokeDasharray="6 4"
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Full Details 3-Column Card */}
      <div className="bg-white rounded-xl border border-[#e0e7eb] p-5 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-6 text-xs">
        <div className="md:col-span-5">
          <h3 className="text-sm font-bold text-slate-900 mb-2">รายละเอียดเหตุการณ์</h3>
          <p className="text-slate-600 leading-relaxed whitespace-pre-line">
            {incident.description || 'ไม่มีรายละเอียดเพิ่มเติม'}
          </p>
        </div>

        <div className="md:col-span-4">
          <h3 className="text-sm font-bold text-slate-900 mb-2">สถานที่เกิดเหตุ</h3>
          <div className="text-slate-600 leading-relaxed space-y-1">
            {incident.locationDetail && (
              <div className="font-semibold text-slate-800">{incident.locationDetail}</div>
            )}
            <div>
              ต.{incident.subdistrict || '-'} อ.{incident.district || '-'} จ.{incident.province}{' '}
              {incident.postalCode || ''}
            </div>
            <div className="text-slate-500">
              {region?.name || `เขตสุขภาพที่ ${incident.regionId}`} • {region?.hospital}
            </div>
          </div>
        </div>

        <div className="md:col-span-3">
          <h3 className="text-sm font-bold text-slate-900 mb-2">เอกสารที่แนบ</h3>
          <ul className="space-y-2">
            {(incident.attachments || DEFAULT_ATTACHMENTS).map((docName) => (
              <li key={docName}>
                <button
                  type="button"
                  onClick={() => addToast(`เปิดดูเอกสาร "${docName}" (${incident.id})`, 'info')}
                  className="group inline-flex items-center gap-2 text-slate-700 hover:text-[#9a3412] transition-colors"
                >
                  <FileText className="w-4 h-4 text-[#ff730f] shrink-0" aria-hidden="true" />
                  <span className="group-hover:underline">{docName}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Full Victims Summary Table */}
      <div className="bg-white rounded-xl border border-[#e0e7eb] shadow-sm overflow-hidden">
        <div className="p-4 border-b border-[#e0e7eb] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-[#08752b]" aria-hidden="true" />
            <h3 className="text-sm font-bold text-slate-900">
              รายชื่อผู้ประสบภัยทั้งหมดในเหตุการณ์ ({incidentVictims.length} ราย)
            </h3>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 border-b border-[#e0e7eb]">
              <tr>
                <th className="py-3 px-4 font-semibold">รหัส / ชื่อ-นามสกุล</th>
                <th className="py-3 px-4 font-semibold">บัตร ปชช. (PDPA)</th>
                <th className="py-3 px-4 font-semibold">ติดต่อ</th>
                <th className="py-3 px-4 font-semibold">0–2 สัปดาห์</th>
                <th className="py-3 px-4 font-semibold">2 สัปดาห์–3 เดือน</th>
                <th className="py-3 px-4 font-semibold">3 เดือน+</th>
                <th className="py-3 px-4 font-semibold">หมายเหตุล่าสุด</th>
                <th className="py-3 px-4 font-semibold text-right whitespace-nowrap">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e0e7eb]">
              {incidentVictims.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    ยังไม่มีรายชื่อผู้ประสบภัยในเหตุการณ์นี้
                  </td>
                </tr>
              ) : (
                incidentVictims.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{v.fullName}</div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        {v.id} • อายุ {v.age} ปี ({v.gender})
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600 tabular-nums">
                      {maskCitizenId(v.citizenId)}
                    </td>
                    <td className="py-3 px-4 text-slate-600 tabular-nums whitespace-nowrap">
                      <span className="inline-flex items-center gap-1">
                        <Phone className="w-3 h-3 text-slate-400" aria-hidden="true" />
                        {v.phone || '-'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <RiskBadge status={v.phase1} size="xs" />
                    </td>
                    <td className="py-3 px-4">
                      <RiskBadge status={v.phase2} size="xs" />
                    </td>
                    <td className="py-3 px-4">
                      <RiskBadge status={v.phase3} size="xs" />
                    </td>
                    <td className="py-3 px-4 text-slate-600 max-w-[200px] truncate" title={v.notes}>
                      {v.notes || '-'}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openAssess(v)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#08752b] hover:bg-[#065f23] text-white text-[11px] font-semibold inline-flex items-center gap-1"
                        >
                          <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          ประเมิน
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(v)}
                          title="แก้ไขข้อมูลผู้ประสบภัย"
                          aria-label={`แก้ไขข้อมูล ${v.fullName}`}
                          className="p-1.5 rounded-lg border border-[#e0e7eb] hover:bg-slate-100 text-slate-700"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(v)}
                          title="ลบรายชื่อผู้ประสบภัย"
                          aria-label={`ลบรายชื่อ ${v.fullName}`}
                          className="p-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-[#b91c1c]"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick MCATT Assessment Drawer */}
      {assessTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={`แบบประเมิน MCATT สำหรับ ${assessTarget.fullName}`}
        >
          <div className="bg-white w-full max-w-xl h-full overflow-y-auto p-6 shadow-2xl flex flex-col">
            <div className="flex items-start justify-between pb-4 border-b border-[#e0e7eb]">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-[#08752b]">
                  <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
                  แบบประเมิน MCATT (Quick Assessment)
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-1">{assessTarget.fullName}</h3>
                <div className="text-xs text-slate-600 font-mono tabular-nums">
                  {assessTarget.id} • บัตร ปชช. {maskCitizenId(assessTarget.citizenId)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAssessTarget(null)}
                aria-label="ปิดแบบประเมิน MCATT"
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAssessment} className="flex-1 py-4 space-y-5 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-[#e0e7eb] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">รอบระยะเวลาประเมิน</label>
                  <select
                    value={assessPhase}
                    onChange={(e) => setAssessPhase(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-[#e0e7eb] bg-white font-semibold"
                  >
                    <option value="phase1">ระยะ 1: ตั้งแต่เกิดเหตุ – 2 สัปดาห์</option>
                    <option value="phase2">ระยะ 2: หลังเกิดเหตุ 2 สัปดาห์ – 3 เดือน</option>
                    <option value="phase3">ระยะ 3: หลังเกิดเหตุ 3 เดือนขึ้นไป</option>
                  </select>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-slate-500 mb-1">ผลคำนวณความเสี่ยงอัตโนมัติ</div>
                  <RiskBadge status={previewRisk} />
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 mb-2">A12. ลักษณะผลกระทบที่ได้รับ</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {A12_IMPACTS.map((item) => (
                    <label
                      key={item}
                      className="flex items-start gap-2 p-2 rounded-lg border border-[#e0e7eb] hover:bg-slate-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={assessForm.impacts.includes(item)}
                        onChange={() =>
                          setAssessForm((f) => ({ ...f, impacts: toggleItem(f.impacts, item) }))
                        }
                        className="mt-0.5 rounded text-[#08752b]"
                      />
                      <span>{item}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 mb-2">A14. แบบคัดกรองอาการทางสุขภาพจิต</h4>
                <div className="space-y-1.5">
                  {A14_SYMPTOMS.map((sym) => (
                    <label
                      key={sym.id}
                      className={`flex items-center justify-between p-2.5 rounded-lg border cursor-pointer ${
                        assessForm.symptoms.includes(sym.label)
                          ? sym.weight >= 5
                            ? 'bg-red-50 border-red-300 text-[#b91c1c] font-semibold'
                            : 'bg-emerald-50 border-emerald-300 text-[#08752b]'
                          : 'border-[#e0e7eb] hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={assessForm.symptoms.includes(sym.label)}
                          onChange={() =>
                            setAssessForm((f) => ({
                              ...f,
                              symptoms: toggleItem(f.symptoms, sym.label),
                            }))
                          }
                          className="rounded text-[#08752b]"
                        />
                        <span>{sym.label}</span>
                      </div>
                      <span className="text-[11px] text-slate-500 tabular-nums">+{sym.weight} คะแนน</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 mb-2">A20. การช่วยเหลือและส่งต่อ</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {A20_INTERVENTIONS.map((item) => (
                    <label
                      key={item}
                      className="flex items-start gap-2 p-2 rounded-lg border border-[#e0e7eb] hover:bg-slate-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={assessForm.interventions.includes(item)}
                        onChange={() =>
                          setAssessForm((f) => ({
                            ...f,
                            interventions: toggleItem(f.interventions, item),
                          }))
                        }
                        className="mt-0.5 rounded text-[#08752b]"
                      />
                      <span>{item}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 mb-1.5">A13. เหตุผลกรณีไม่สามารถประเมินได้</h4>
                <select
                  value={assessForm.unableReason}
                  onChange={(e) => setAssessForm({ ...assessForm, unableReason: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb] bg-white"
                >
                  <option value="">-- ประเมินได้ตามปกติ --</option>
                  {A13_UNABLE_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1.5">หมายเหตุเพิ่มเติม</label>
                <textarea
                  rows={2}
                  value={assessForm.notes}
                  onChange={(e) => setAssessForm({ ...assessForm, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb]"
                />
              </div>

              <div className="pt-3 border-t border-[#e0e7eb] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAssessTarget(null)}
                  className="px-4 py-2 rounded-lg border border-[#e0e7eb] text-slate-600 font-semibold"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#08752b] hover:bg-[#065f23] text-white font-semibold flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isOnline ? 'บันทึกผลประเมิน' : 'บันทึกเข้าคิว Offline'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Victim Modal */}
      {editTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="แก้ไขข้อมูลผู้ประสบภัย"
        >
          <div className="bg-white rounded-xl max-w-md w-full p-6 border border-[#e0e7eb] shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#e0e7eb]">
              <h3 className="text-base font-bold text-slate-900">แก้ไขข้อมูลผู้ประสบภัย</h3>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                aria-label="ปิดหน้าต่างแก้ไข"
                className="p-1 rounded hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">ชื่อ-นามสกุล *</label>
                <input
                  type="text"
                  required
                  value={editForm.fullName}
                  onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb]"
                />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">อายุ (ปี)</label>
                  <input
                    type="number"
                    value={editForm.age}
                    onChange={(e) => setEditForm({ ...editForm, age: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">เพศ</label>
                  <select
                    value={editForm.gender}
                    onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb]"
                  >
                    <option>หญิง</option>
                    <option>ชาย</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">กลุ่มเป้าหมาย</label>
                  <select
                    value={editForm.group}
                    onChange={(e) => setEditForm({ ...editForm, group: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb]"
                  >
                    <option value="adult">ผู้ใหญ่</option>
                    <option value="child">เด็ก</option>
                    <option value="elderly">ผู้สูงอายุ</option>
                    <option value="disabled">ผู้พิการ</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">เบอร์โทรศัพท์</label>
                <input
                  type="text"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb] tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">หมายเหตุล่าสุด</label>
                <textarea
                  rows={2}
                  value={editForm.notes}
                  onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb]"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditTarget(null)}
                  className="px-4 py-2 rounded-lg border border-[#e0e7eb] text-slate-600 font-semibold"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#08752b] hover:bg-[#065f23] text-white font-semibold"
                >
                  บันทึกการแก้ไข
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Incident Edit History / Audit Log Drawer */}
      {showHistoryDrawer && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="ประวัติการแก้ไขและกิจกรรมของเหตุการณ์"
        >
          <div className="bg-white w-full max-w-md h-full overflow-y-auto p-6 shadow-2xl flex flex-col">
            <div className="flex items-start justify-between pb-4 border-b border-[#e0e7eb]">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-[#08752b]">
                  <History className="w-4 h-4" aria-hidden="true" />
                  ประวัติการแก้ไข & บันทึกกิจกรรม
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-1">{incident.id}</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowHistoryDrawer(false)}
                aria-label="ปิดประวัติการแก้ไข"
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-3 flex-1">
              {logsForIncident.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  ยังไม่มีประวัติการแก้ไขเพิ่มเติมสำหรับเหตุการณ์นี้
                </div>
              ) : (
                logsForIncident.map((log) => (
                  <div
                    key={log.id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-[#e0e7eb] text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#08752b]">{log.action}</span>
                      <span className="text-[11px] text-slate-500 tabular-nums">{log.at}</span>
                    </div>
                    <div className="text-slate-700 leading-relaxed">{log.detail}</div>
                    <div className="text-[11px] text-slate-500">โดย: {log.actor}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Incident Modal */}
      {showEditIncident && editIncForm && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="แก้ไขข้อมูลเหตุการณ์"
        >
          <div className="bg-white rounded-xl max-w-lg w-full p-6 border border-[#e0e7eb] shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#e0e7eb]">
              <h3 className="text-base font-bold text-slate-900">แก้ไขข้อมูลเหตุการณ์</h3>
              <button
                type="button"
                onClick={() => setShowEditIncident(false)}
                aria-label="ปิดหน้าต่างแก้ไขเหตุการณ์"
                className="p-1 rounded hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveIncident} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">ชื่อเหตุการณ์ *</label>
                <input
                  type="text"
                  required
                  value={editIncForm.title}
                  onChange={(e) => setEditIncForm({ ...editIncForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">ประเภทภัยพิบัติ</label>
                  <select
                    value={editIncForm.disasterType}
                    onChange={(e) =>
                      setEditIncForm({ ...editIncForm, disasterType: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb]"
                  >
                    {DISASTER_TYPES.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">ระดับความรุนแรง</label>
                  <select
                    value={editIncForm.severity}
                    onChange={(e) => setEditIncForm({ ...editIncForm, severity: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb]"
                  >
                    <option value="high">เสี่ยงสูง</option>
                    <option value="medium">เสี่ยงปานกลาง</option>
                    <option value="low">เสี่ยงต่ำ</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">สถานที่เกิดเหตุ</label>
                <input
                  type="text"
                  value={editIncForm.locationDetail}
                  onChange={(e) =>
                    setEditIncForm({ ...editIncForm, locationDetail: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">อำเภอ</label>
                  <input
                    type="text"
                    value={editIncForm.district}
                    onChange={(e) => setEditIncForm({ ...editIncForm, district: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">จังหวัด</label>
                  <input
                    type="text"
                    value={editIncForm.province}
                    onChange={(e) => setEditIncForm({ ...editIncForm, province: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb]"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">รายละเอียดเหตุการณ์</label>
                <textarea
                  rows={3}
                  value={editIncForm.description}
                  onChange={(e) =>
                    setEditIncForm({ ...editIncForm, description: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb]"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowEditIncident(false)}
                  className="px-4 py-2 rounded-lg border border-[#e0e7eb] text-slate-600 font-semibold"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#08752b] hover:bg-[#065f23] text-white font-semibold"
                >
                  บันทึกการแก้ไข
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Incident Confirmation Modal */}
      {showDeleteIncident && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="ยืนยันการลบเหตุการณ์"
        >
          <div className="bg-white rounded-xl max-w-sm w-full p-6 border border-[#e0e7eb] shadow-xl">
            <h3 className="text-base font-bold text-slate-900">ยืนยันการลบเหตุการณ์</h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              ต้องการลบเหตุการณ์ <strong>{incident.title}</strong> ({incident.id}) รวมถึงรายชื่อผู้ประสบภัยที่เกี่ยวข้องใช่หรือไม่?
            </p>
            <div className="mt-5 flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setShowDeleteIncident(false)}
                className="px-4 py-2 rounded-lg border border-[#e0e7eb] text-slate-600 font-semibold"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteIncident}
                className="px-4 py-2 rounded-lg bg-[#b91c1c] hover:bg-red-800 text-white font-semibold"
              >
                ยืนยันลบเหตุการณ์
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="ยืนยันการลบรายชื่อผู้ประสบภัย"
        >
          <div className="bg-white rounded-xl max-w-sm w-full p-6 border border-[#e0e7eb] shadow-xl">
            <h3 className="text-base font-bold text-slate-900">ยืนยันการลบรายชื่อ</h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              ต้องการลบรายชื่อ <strong>{deleteTarget.fullName}</strong> ({deleteTarget.id}) ออกจากเหตุการณ์นี้ใช่หรือไม่?
            </p>
            <div className="mt-5 flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-[#e0e7eb] text-slate-600 font-semibold"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-lg bg-[#b91c1c] hover:bg-red-800 text-white font-semibold"
              >
                ยืนยันลบรายชื่อ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
