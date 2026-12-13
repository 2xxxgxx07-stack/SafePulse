import React, { useState } from 'react';
import {
  Clock,
  AlertTriangle,
  PhoneOff,
  Send,
  ClipboardCheck,
  FileWarning,
  X,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { A13_UNABLE_REASONS, maskCitizenId } from '../data/mockData';
import RiskBadge from '../components/RiskBadge';

export default function AlertsPage() {
  const {
    victims,
    incidents,
    remindVictim,
    saveAssessment,
    setSelectedIncidentId,
    setActivePage,
  } = useCms();

  const [activeTab, setActiveTab] = useState('overdue'); // 'due_soon' | 'overdue' | 'lost_contact'
  const [phaseFilter, setPhaseFilter] = useState('all');
  const [reasonModalVictim, setReasonModalVictim] = useState(null);
  const [selectedReason, setSelectedReason] = useState(A13_UNABLE_REASONS[0]);

  const dueSoonList = victims.filter(
    (v) =>
      (v.daysUntilDue >= 0 && v.daysUntilDue <= 3) ||
      v.phase1 === 'due_soon' ||
      v.phase2 === 'due_soon' ||
      v.phase3 === 'due_soon'
  );

  const overdueList = victims.filter(
    (v) => v.daysOverdue > 0 || v.phase1 === 'overdue' || v.phase2 === 'overdue' || v.phase3 === 'overdue'
  );

  const lostContactList = victims.filter((v) => v.lastContactHoursAgo >= 5);

  const currentList =
    activeTab === 'due_soon'
      ? dueSoonList
      : activeTab === 'overdue'
      ? overdueList
      : lostContactList;

  const filteredList = currentList.filter((v) => {
    if (phaseFilter === 'all') return true;
    return v[phaseFilter] === 'due_soon' || v[phaseFilter] === 'overdue' || v[phaseFilter] === 'pending';
  });

  const handleConfirmUnable = (e) => {
    e.preventDefault();
    if (!reasonModalVictim) return;
    saveAssessment(reasonModalVictim.id, 'phase2', {
      impacts: reasonModalVictim.impacts || [],
      symptoms: reasonModalVictim.symptoms || [],
      interventions: reasonModalVictim.interventions || [],
      unableReason: selectedReason,
      notes: `ระบุเหตุผลไม่ได้ประเมินจากหน้าแจ้งเตือน: ${selectedReason}`,
    });
    setReasonModalVictim(null);
  };

  return (
    <div className="space-y-5">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('due_soon')}
          className={`text-left bg-white rounded-xl border p-4 transition-all ${
            activeTab === 'due_soon'
              ? 'border-[#ff730f] ring-2 ring-[#ff730f]/20'
              : 'border-[#e0e7eb] hover:border-orange-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#9a3412]">1. ใกล้ครบกำหนดประเมิน (ล่วงหน้า 3 วัน)</span>
            <Clock className="w-5 h-5 text-[#c2410c]" aria-hidden="true" />
          </div>
          <div className="text-2xl font-bold text-slate-800 mt-2 tabular-nums">
            {dueSoonList.length} <span className="text-xs font-normal text-slate-500">ราย</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('overdue')}
          className={`text-left bg-white rounded-xl border p-4 transition-all ${
            activeTab === 'overdue'
              ? 'border-[#c91c1c] ring-2 ring-[#c91c1c]/20'
              : 'border-[#e0e7eb] hover:border-red-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#c91c1c]">2. เกินกำหนดประเมิน (Overdue)</span>
            <AlertTriangle className="w-5 h-5 text-[#c91c1c]" />
          </div>
          <div className="text-2xl font-bold text-[#c91c1c] mt-2 tabular-nums">
            {overdueList.length} <span className="text-xs font-normal text-slate-500">ราย</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('lost_contact')}
          className={`text-left bg-white rounded-xl border p-4 transition-all ${
            activeTab === 'lost_contact'
              ? 'border-amber-500 ring-2 ring-amber-500/20'
              : 'border-[#e0e7eb] hover:border-amber-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-700">3. ผู้ประสบภัยขาดการติดต่อ (&ge; 5 ชม. / 24 ชม.)</span>
            <PhoneOff className="w-5 h-5 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-amber-700 mt-2 tabular-nums">
            {lostContactList.length} <span className="text-xs font-normal text-slate-500">ราย</span>
          </div>
        </button>
      </div>

      {/* Filter + List */}
      <div className="bg-white rounded-xl border border-[#e0e7eb] overflow-hidden">
        <div className="p-4 border-b border-[#e0e7eb] flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm font-bold text-slate-800">
            {activeTab === 'due_soon'
              ? 'รายการใกล้ครบกำหนดประเมิน (แจ้งเตือนล่วงหน้า 3 วัน)'
              : activeTab === 'overdue'
              ? 'รายการเกินกำหนดประเมิน (ต้องเร่งดำเนินการ)'
              : 'รายการผู้ประสบภัยขาดการติดต่อ'}
          </div>
          <select
            value={phaseFilter}
            onChange={(e) => setPhaseFilter(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg border border-[#e0e7eb] bg-white"
          >
            <option value="all">ทุกรอบระยะเวลาประเมิน</option>
            <option value="phase1">ระยะ 0–2 สัปดาห์</option>
            <option value="phase2">ระยะ 2 สัปดาห์–3 เดือน</option>
            <option value="phase3">ระยะ 3 เดือนขึ้นไป</option>
          </select>
        </div>

        <div className="divide-y divide-[#e0e7eb]">
          {filteredList.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">
              ไม่มีเคสค้างในหมวดหมู่นี้
            </div>
          ) : (
            filteredList.map((v) => {
              const inc = incidents.find((i) => i.id === v.incidentId);
              return (
                <div
                  key={v.id}
                  className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-800">{v.fullName}</span>
                      <span className="text-xs font-mono text-slate-500 tabular-nums">
                        ({maskCitizenId(v.citizenId)})
                      </span>
                      <RiskBadge status={v.currentRisk} size="xs" />
                      {v.daysOverdue > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-red-100 text-[#c91c1c] text-[11px] font-bold tabular-nums">
                          เกินกำหนด {v.daysOverdue} วัน
                        </span>
                      )}
                      {v.lastContactHoursAgo >= 24 ? (
                        <span className="px-2 py-0.5 rounded-full bg-red-100 text-[#c91c1c] text-[11px] font-bold tabular-nums">
                          ไม่ตอบกลับ {v.lastContactHoursAgo} ชม.
                        </span>
                      ) : v.lastContactHoursAgo >= 5 ? (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold tabular-nums">
                          ขาดการติดต่อ {v.lastContactHoursAgo} ชม.
                        </span>
                      ) : null}
                    </div>
                    <div className="text-xs text-slate-500">
                      เหตุการณ์: <span className="font-medium text-slate-700">{inc?.title}</span> • โทร.{' '}
                      <span className="tabular-nums">{v.phone}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => remindVictim(v.id)}
                      className="px-3 py-1.5 min-h-[36px] rounded-lg border border-[#c2410c] text-[#9a3412] hover:bg-orange-50 text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                      ส่งแจ้งเตือนซ้ำ (Remind Now)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedIncidentId(v.incidentId);
                        setActivePage('incidents');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#08752b] hover:bg-[#16a63a] text-white text-xs font-semibold flex items-center gap-1.5"
                    >
                      <ClipboardCheck className="w-3.5 h-3.5" />
                      บันทึกประเมินทันที
                    </button>
                    <button
                      type="button"
                      onClick={() => setReasonModalVictim(v)}
                      className="px-3 py-1.5 rounded-lg border border-[#e0e7eb] hover:bg-slate-100 text-slate-600 text-xs font-semibold flex items-center gap-1.5"
                    >
                      <FileWarning className="w-3.5 h-3.5" />
                      ระบุเหตุผลไม่ได้ประเมิน
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Modal: Reason Unable to Assess */}
      {reasonModalVictim && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 border border-[#e0e7eb] shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#e0e7eb]">
              <h3 className="text-base font-bold text-slate-800">ระบุเหตุผลที่ไม่ได้ประเมิน (A13)</h3>
              <button type="button" onClick={() => setReasonModalVictim(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleConfirmUnable} className="mt-4 space-y-4 text-xs">
              <div className="font-semibold text-slate-700">
                ผู้ประสบภัย: {reasonModalVictim.fullName}
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1.5">เลือกเหตุผลมาตรฐาน</label>
                <select
                  value={selectedReason}
                  onChange={(e) => setSelectedReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb] bg-white"
                >
                  {A13_UNABLE_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReasonModalVictim(null)}
                  className="px-4 py-2 rounded-lg border border-[#e0e7eb] text-slate-600 font-semibold"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#08752b] text-white font-semibold hover:bg-[#16a63a]"
                >
                  บันทึกเหตุผล
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

