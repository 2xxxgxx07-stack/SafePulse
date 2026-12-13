import React, { useState } from 'react';
import {
  Plus,
  Search,
  MapPin,
  Calendar,
  ShieldAlert,
  UserPlus,
  X,
  CheckCircle2,
  WifiOff,
  ClipboardCheck,
  FileText,
  ExternalLink,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';
import {
  HEALTH_REGIONS,
  DISASTER_TYPES,
  A12_IMPACTS,
  A13_UNABLE_REASONS,
  A14_SYMPTOMS,
  A20_INTERVENTIONS,
  DEFAULT_ATTACHMENTS,
  maskCitizenId,
  calculateRiskFromSymptoms,
} from '../data/mockData';
import RiskBadge from '../components/RiskBadge';
import MultiSelectDropdown from '../components/MultiSelectDropdown';
import ThaiDatePicker from '../components/ThaiDatePicker';

export default function IncidentsPage() {
  const {
    incidents,
    victims,
    selectedIncidentId,
    setSelectedIncidentId,
    addIncident,
    addVictim,
    saveAssessment,
    isOnline,
    syncQueue,
    addToast,
    setActivePage,
  } = useCms();

  const [regionFilters, setRegionFilters] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const regionOptions = HEALTH_REGIONS.map((r) => ({ value: r.id, label: r.name }));

  // Create Incident Modal
  const [showNewIncident, setShowNewIncident] = useState(false);
  const [incForm, setIncForm] = useState({
    title: '',
    disasterType: 'flood',
    regionId: 12,
    province: 'สงขลา',
    district: 'หาดใหญ่',
    subdistrict: 'คอหงส์',
    occurredAt: '2026-12-11',
    leadTeam: 'ทีม MCATT รพ.จิตเวชสงขลาราชนครินทร์',
    severity: 'high',
    description: '',
  });

  // Add Victim Modal
  const [showNewVictim, setShowNewVictim] = useState(false);
  const [vicForm, setVicForm] = useState({
    fullName: '',
    citizenId: '',
    age: 35,
    gender: 'หญิง',
    group: 'adult',
    phone: '',
    symptoms: [],
  });

  // Quick MCATT Assessment Drawer
  const [assessTarget, setAssessTarget] = useState(null);
  const [assessPhase, setAssessPhase] = useState('phase2');
  const [assessForm, setAssessForm] = useState({
    impacts: [],
    unableReason: '',
    symptoms: [],
    interventions: [],
    notes: '',
  });

  const filteredIncidents = incidents.filter((inc) => {
    const matchRegion =
      regionFilters.length === 0 ||
      regionFilters.length === HEALTH_REGIONS.length ||
      regionFilters.includes(inc.regionId);
    const matchSearch =
      !searchQuery ||
      inc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inc.province.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inc.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchFrom = !dateFrom || !inc.occurredAt || inc.occurredAt >= dateFrom;
    const matchTo = !dateTo || !inc.occurredAt || inc.occurredAt <= dateTo;
    return matchRegion && matchSearch && matchFrom && matchTo;
  });

  const selectedIncident =
    incidents.find((i) => i.id === selectedIncidentId) || filteredIncidents[0] || incidents[0];

  const incidentVictims = victims.filter((v) => v.incidentId === selectedIncident?.id);

  const openAssessmentDrawer = (victim) => {
    setAssessTarget(victim);
    setAssessPhase(victim.phase2 === 'pending' || victim.phase2 === 'overdue' || victim.phase2 === 'due_soon' ? 'phase2' : 'phase3');
    setAssessForm({
      impacts: victim.impacts || [],
      unableReason: victim.unableReason || '',
      symptoms: victim.symptoms || [],
      interventions: victim.interventions || [],
      notes: victim.notes || '',
    });
  };

  const toggleItem = (list, item) =>
    list.includes(item) ? list.filter((i) => i !== item) : [...list, item];

  const previewRisk = calculateRiskFromSymptoms(assessForm.symptoms, assessForm.unableReason);

  const handleCreateIncident = (e) => {
    e.preventDefault();
    addIncident(incForm);
    setShowNewIncident(false);
    setIncForm({
      title: '',
      disasterType: 'flood',
      regionId: 12,
      province: 'สงขลา',
      district: 'หาดใหญ่',
      subdistrict: 'คอหงส์',
      occurredAt: '2026-12-11',
      leadTeam: 'ทีม MCATT รพ.จิตเวชสงขลาราชนครินทร์',
      severity: 'high',
      description: '',
    });
  };

  const handleCreateVictim = (e) => {
    e.preventDefault();
    addVictim({
      ...vicForm,
      age: Number(vicForm.age),
      incidentId: selectedIncident.id,
    });
    setShowNewVictim(false);
    setVicForm({
      fullName: '',
      citizenId: '',
      age: 35,
      gender: 'หญิง',
      group: 'adult',
      phone: '',
      symptoms: [],
    });
  };

  const handleSaveAssessment = (e) => {
    e.preventDefault();
    if (!assessTarget) return;
    saveAssessment(assessTarget.id, assessPhase, assessForm);
    setAssessTarget(null);
  };

  return (
    <div className="space-y-5">
      {/* Offline Banner */}
      {!isOnline && (
        <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-xl px-4 py-3 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 font-semibold">
            <WifiOff className="w-4 h-4 text-amber-700" />
            <span>
              คุณกำลังทำงานในโหมด Offline — การสร้างเหตุการณ์ เพิ่มผู้ประสบภัย และบันทึกแบบประเมิน MCATT จะถูกเก็บลงคิวรอ Sync ({syncQueue.length} รายการ)
            </span>
          </div>
        </div>
      )}

      {/* Top Controls */}
      <div className="bg-white rounded-xl border border-[#e0e7eb] p-4 flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-end gap-2.5 flex-1">
          <div className="relative min-w-[210px] flex-1 max-w-xs">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              ค้นหาเหตุการณ์
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ชื่อเหตุการณ์ / รหัส / จังหวัด..."
                className="w-full min-h-[36px] pl-9 pr-3 py-1.5 text-xs rounded-lg border border-[#e0e7eb]"
              />
            </div>
          </div>
          <MultiSelectDropdown
            label="เขตสุขภาพ"
            options={regionOptions}
            value={regionFilters}
            onChange={setRegionFilters}
            allLabel="ทุกเขตสุขภาพ"
            unitLabel="เขต"
            className="w-44"
          />
          <ThaiDatePicker
            label="ตั้งแต่วันที่ (พ.ศ.)"
            value={dateFrom}
            onChange={setDateFrom}
            max={dateTo || undefined}
            className="w-40"
          />
          <ThaiDatePicker
            label="ถึงวันที่ (พ.ศ.)"
            value={dateTo}
            onChange={setDateTo}
            min={dateFrom || undefined}
            className="w-40"
          />
          {(dateFrom || dateTo) && (
            <button
              type="button"
              onClick={() => {
                setDateFrom('');
                setDateTo('');
              }}
              className="min-h-[36px] px-2.5 py-1.5 rounded-lg border border-[#e0e7eb] hover:bg-slate-50 text-xs font-medium text-slate-600 flex items-center gap-1"
              title="ล้างตัวกรองวันที่"
            >
              <X className="w-3.5 h-3.5" />
              ล้างวันที่
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowNewIncident(true)}
          className="min-h-[36px] px-4 py-2 rounded-lg bg-[#08752b] hover:bg-[#065f23] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm shrink-0"
        >
          <Plus className="w-4 h-4" />
          สร้างเหตุการณ์ใหม่
        </button>
      </div>

      {/* Incident List & Selected Incident Victims */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Incident Cards */}
        <div className="lg:col-span-5 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">
            รายการเหตุการณ์วิกฤต ({filteredIncidents.length})
          </h3>
          {filteredIncidents.map((inc) => {
            const isSelected = inc.id === selectedIncident?.id;
            const dType = DISASTER_TYPES.find((d) => d.id === inc.disasterType);
            const barColor =
              inc.severity === 'high'
                ? 'border-l-[#c91c1c]'
                : inc.severity === 'medium'
                ? 'border-l-[#e27822]'
                : 'border-l-[#12ad49]';

            // Calculate live 3-phase assessment completion %
            const incVics = victims.filter((v) => v.incidentId === inc.id);
            const totalSlots = incVics.length * 3;
            const doneStatuses = ['high', 'medium', 'low'];
            const doneSlots = incVics.reduce((acc, v) => {
              return (
                acc +
                (doneStatuses.includes(v.phase1) ? 1 : 0) +
                (doneStatuses.includes(v.phase2) ? 1 : 0) +
                (doneStatuses.includes(v.phase3) ? 1 : 0)
              );
            }, 0);
            const pct = totalSlots > 0 ? Math.round((doneSlots / totalSlots) * 100) : 0;
            const isComplete = totalSlots > 0 && doneSlots === totalSlots;
            const fillColor = isComplete
              ? 'bg-[#12ad49]'
              : pct >= 50
              ? 'bg-[#08752b]'
              : pct > 0
              ? 'bg-[#e27822]'
              : 'bg-slate-300';

            return (
              <div
                key={inc.id}
                onClick={() => setSelectedIncidentId(inc.id)}
                className={`bg-white rounded-xl border border-[#e0e7eb] p-4 cursor-pointer transition-all ${
                  isSelected ? 'ring-2 ring-[#08752b]/40 border-[#08752b]/40 shadow-md' : 'hover:shadow-sm'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <span className="text-[11px] font-mono font-semibold text-slate-500 tabular-nums flex items-center gap-1.5">
                    {inc.id}
                    {isComplete && (
                      <CheckCircle2
                        className="w-3.5 h-3.5 text-[#12ad49] shrink-0"
                        aria-label="ประเมินครบแล้ว"
                      />
                    )}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
                    {dType?.label}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-800 mb-2">{inc.title}</h4>
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#ff730f]" />
                    จ.{inc.province} (เขต {inc.regionId})
                  </span>
                  <span className="flex items-center gap-1 tabular-nums">
                    <Calendar className="w-3.5 h-3.5" />
                    {inc.occurredThai}
                  </span>
                </div>

                {/* Assessment Progress Footer */}
                <div className="mt-3 pt-2.5 border-t border-slate-100">
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className="flex items-center gap-1 font-medium text-slate-600">
                      {isComplete ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#12ad49]" aria-hidden="true" />
                          <span className="text-[#08752b] font-semibold">ประเมินครบแล้ว</span>
                        </>
                      ) : (
                        <span>
                          การประเมิน {totalSlots > 0 ? `(${doneSlots}/${totalSlots} ระยะ)` : '(ยังไม่มีรายชื่อ)'}
                        </span>
                      )}
                    </span>
                    <span
                      className={`font-bold tabular-nums ${
                        isComplete ? 'text-[#08752b]' : pct >= 50 ? 'text-slate-700' : 'text-[#9a3412]'
                      }`}
                    >
                      {pct}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${fillColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Selected Incident Details & Victims Table */}
        <div className="lg:col-span-7 space-y-4">
          {selectedIncident && (
            <div className="bg-white rounded-xl border border-[#e0e7eb] p-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#e0e7eb]">
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-mono text-[#08752b] font-semibold">
                    {selectedIncident.id} • {selectedIncident.leadTeam}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-1 leading-snug">
                    {selectedIncident.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2 shrink-0 sm:ml-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedIncidentId(selectedIncident.id);
                      setActivePage('incident-detail');
                    }}
                    className="px-3.5 py-2 min-h-[38px] rounded-lg border border-[#08752b] text-[#08752b] hover:bg-emerald-50 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    ดูรายละเอียดเพิ่ม
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowNewVictim(true)}
                    className="px-3.5 py-2 min-h-[38px] rounded-lg bg-[#c2410c] hover:bg-[#9a3412] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm whitespace-nowrap"
                  >
                    <UserPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    เพิ่มผู้ประสบภัย
                  </button>
                </div>
              </div>

              {/* 3-Column Incident Details: รายละเอียด / สถานที่ / เอกสารที่แนบ */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 py-4 border-b border-[#e0e7eb] text-xs">
                <div className="md:col-span-5">
                  <div className="font-bold text-slate-800 mb-1.5">รายละเอียด:</div>
                  <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                    {selectedIncident.description || 'ไม่มีรายละเอียดเพิ่มเติม'}
                  </p>
                </div>

                <div className="md:col-span-4">
                  <div className="font-bold text-slate-800 mb-1.5">สถานที่:</div>
                  <div className="text-slate-600 leading-relaxed space-y-0.5">
                    {selectedIncident.locationDetail && (
                      <div className="font-medium text-slate-700">{selectedIncident.locationDetail}</div>
                    )}
                    <div>
                      ต.{selectedIncident.subdistrict || '-'} อ.{selectedIncident.district || '-'}{' '}
                      จ.{selectedIncident.province} {selectedIncident.postalCode || ''}
                    </div>
                  </div>
                </div>

                <div className="md:col-span-3">
                  <div className="font-bold text-slate-800 mb-1.5">เอกสารที่แนบ:</div>
                  <ul className="space-y-1.5">
                    {(selectedIncident.attachments || DEFAULT_ATTACHMENTS).map((docName) => (
                      <li key={docName}>
                        <button
                          type="button"
                          onClick={() =>
                            addToast(`เปิดดูเอกสาร "${docName}" (${selectedIncident.id})`, 'info')
                          }
                          className="group inline-flex items-center gap-2 text-slate-600 hover:text-[#9a3412] transition-colors text-left"
                        >
                          <FileText
                            className="w-3.5 h-3.5 text-[#ff730f] shrink-0 group-hover:scale-110 transition-transform"
                            aria-hidden="true"
                          />
                          <span className="group-hover:underline">{docName}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-bold text-slate-700">
                    รายชื่อผู้ประสบภัยและสถานะการประเมิน MCATT 3 ระยะ ({incidentVictims.length} ราย)
                  </h4>
                  <span className="text-[11px] text-slate-400">
                    คลิกที่แถวเพื่อเปิดแบบประเมิน MCATT
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600 border-b border-[#e0e7eb]">
                      <tr>
                        <th className="py-2.5 px-3 font-semibold">ผู้ประสบภัย</th>
                        <th className="py-2.5 px-3 font-semibold">บัตรประชาชน (PDPA)</th>
                        <th className="py-2.5 px-3 font-semibold">0–2 สัปดาห์</th>
                        <th className="py-2.5 px-3 font-semibold">2 สัปดาห์–3 เดือน</th>
                        <th className="py-2.5 px-3 font-semibold">3 เดือน+</th>
                        <th className="py-2.5 px-3 font-semibold text-right">ประเมิน</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e0e7eb]">
                      {incidentVictims.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-slate-400">
                            ยังไม่มีรายชื่อผู้ประสบภัยในเหตุการณ์นี้ — กดปุ่ม &quot;เพิ่มผู้ประสบภัย&quot; ด้านบน
                          </td>
                        </tr>
                      ) : (
                        incidentVictims.map((v) => (
                          <tr
                            key={v.id}
                            onClick={() => openAssessmentDrawer(v)}
                            className="hover:bg-emerald-50/40 cursor-pointer"
                          >
                            <td className="py-2.5 px-3">
                              <div className="font-semibold text-slate-800">{v.fullName}</div>
                              <div className="text-[11px] text-slate-500 tabular-nums">
                                อายุ {v.age} ปี • {v.gender}
                              </div>
                            </td>
                            <td className="py-2.5 px-3 font-mono text-slate-600 tabular-nums">
                              {maskCitizenId(v.citizenId)}
                            </td>
                            <td className="py-2.5 px-3">
                              <RiskBadge status={v.phase1} size="xs" />
                            </td>
                            <td className="py-2.5 px-3">
                              <RiskBadge status={v.phase2} size="xs" />
                            </td>
                            <td className="py-2.5 px-3">
                              <RiskBadge status={v.phase3} size="xs" />
                            </td>
                            <td className="py-2.5 px-3 text-right">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openAssessmentDrawer(v);
                                }}
                                className="px-2.5 py-1 rounded-md bg-[#08752b] text-white text-[11px] font-semibold hover:bg-[#16a63a]"
                              >
                                แบบประเมิน
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Incident Modal */}
      {showNewIncident && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 border border-[#e0e7eb] shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#e0e7eb]">
              <h3 className="text-base font-bold text-slate-800">สร้างเหตุการณ์วิกฤตใหม่</h3>
              <button type="button" onClick={() => setShowNewIncident(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleCreateIncident} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">ชื่อเหตุการณ์ *</label>
                <input
                  type="text"
                  required
                  value={incForm.title}
                  onChange={(e) => setIncForm({ ...incForm, title: e.target.value })}
                  placeholder="เช่น เหตุน้ำท่วมฉับพลัน อ.เมือง"
                  className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">ประเภทภัยพิบัติ</label>
                  <select
                    value={incForm.disasterType}
                    onChange={(e) => setIncForm({ ...incForm, disasterType: e.target.value })}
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
                  <label className="block font-semibold text-slate-700 mb-1">เขตสุขภาพ</label>
                  <select
                    value={incForm.regionId}
                    onChange={(e) => setIncForm({ ...incForm, regionId: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb]"
                  >
                    {HEALTH_REGIONS.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">จังหวัด</label>
                  <input
                    type="text"
                    value={incForm.province}
                    onChange={(e) => setIncForm({ ...incForm, province: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">อำเภอ</label>
                  <input
                    type="text"
                    value={incForm.district}
                    onChange={(e) => setIncForm({ ...incForm, district: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">ความรุนแรง</label>
                  <select
                    value={incForm.severity}
                    onChange={(e) => setIncForm({ ...incForm, severity: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb]"
                  >
                    <option value="high">สูง (วิกฤต)</option>
                    <option value="medium">ปานกลาง</option>
                    <option value="low">ต่ำ</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">รายละเอียดเบื้องต้น</label>
                <textarea
                  rows={2}
                  value={incForm.description}
                  onChange={(e) => setIncForm({ ...incForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb]"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewIncident(false)}
                  className="px-4 py-2 rounded-lg border border-[#e0e7eb] text-slate-600 font-semibold"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#08752b] text-white font-semibold hover:bg-[#16a63a]"
                >
                  {isOnline ? 'บันทึกเหตุการณ์' : 'บันทึกลงคิว Offline'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Victim Modal */}
      {showNewVictim && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 border border-[#e0e7eb] shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#e0e7eb]">
              <h3 className="text-base font-bold text-slate-800">เพิ่มรายชื่อผู้ประสบภัย</h3>
              <button type="button" onClick={() => setShowNewVictim(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleCreateVictim} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">ชื่อ-นามสกุล *</label>
                <input
                  type="text"
                  required
                  value={vicForm.fullName}
                  onChange={(e) => setVicForm({ ...vicForm, fullName: e.target.value })}
                  placeholder="เช่น นายสมศักดิ์ ดีมาก"
                  className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb]"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">เลขบัตรประชาชน 13 หลัก *</label>
                <input
                  type="text"
                  required
                  maxLength={13}
                  value={vicForm.citizenId}
                  onChange={(e) => setVicForm({ ...vicForm, citizenId: e.target.value.replace(/\D/g, '') })}
                  placeholder="1xxxxxxxxxxxx"
                  className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb] tabular-nums"
                />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">อายุ (ปี)</label>
                  <input
                    type="number"
                    value={vicForm.age}
                    onChange={(e) => setVicForm({ ...vicForm, age: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">เพศ</label>
                  <select
                    value={vicForm.gender}
                    onChange={(e) => setVicForm({ ...vicForm, gender: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb]"
                  >
                    <option>หญิง</option>
                    <option>ชาย</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">กลุ่มเปราะบาง</label>
                  <select
                    value={vicForm.group}
                    onChange={(e) => setVicForm({ ...vicForm, group: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb]"
                  >
                    <option value="adult">ผู้ใหญ่</option>
                    <option value="child">เด็ก</option>
                    <option value="elderly">ผู้สูงอายุ</option>
                    <option value="disabled">ผู้พิการ</option>
                  </select>
                </div>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewVictim(false)}
                  className="px-4 py-2 rounded-lg border border-[#e0e7eb] text-slate-600 font-semibold"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#08752b] text-white font-semibold hover:bg-[#16a63a]"
                >
                  {isOnline ? 'บันทึกผู้ประสบภัย' : 'บันทึกลงคิว Offline'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
              {/* Phase selector & Live calculated risk */}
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

              {/* A12 Impacts */}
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

              {/* A14 Symptoms Checklist */}
              <div>
                <h4 className="font-bold text-slate-800 mb-2">
                  A14. แบบคัดกรองอาการทางสุขภาพจิต (Symptoms Checklist)
                </h4>
                <div className="space-y-1.5">
                  {A14_SYMPTOMS.map((sym) => (
                    <label
                      key={sym.id}
                      className={`flex items-center justify-between p-2.5 rounded-lg border cursor-pointer ${
                        assessForm.symptoms.includes(sym.label)
                          ? sym.weight >= 5
                            ? 'bg-red-50 border-red-300 text-[#c91c1c] font-semibold'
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
                      <span className="text-[11px] text-slate-400 tabular-nums">+{sym.weight} คะแนน</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* A20 Interventions */}
              <div>
                <h4 className="font-bold text-slate-800 mb-2">A20. การช่วยเหลือและส่งต่อ (PFA / Counseling)</h4>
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

              {/* A13 Unable to assess reason */}
              <div>
                <h4 className="font-bold text-slate-800 mb-1.5">
                  A13. เหตุผลกรณีไม่สามารถติดตาม/ประเมินได้ (ถ้ามี)
                </h4>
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

              {/* Notes */}
              <div>
                <label className="block font-bold text-slate-800 mb-1.5">บันทึกเพิ่มเติมของทีม MCATT</label>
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
                  className="px-5 py-2 rounded-lg bg-[#08752b] hover:bg-[#16a63a] text-white font-semibold flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isOnline ? 'บันทึกผลประเมิน' : 'บันทึกเข้าคิว Offline'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

