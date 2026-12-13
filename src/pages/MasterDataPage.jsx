import React, { useState } from 'react';
import { Plus, Settings2 } from 'lucide-react';
import { useCms } from '../context/CmsContext';

export default function MasterDataPage() {
  const { masterData, setMasterData, addToast } = useCms();
  const [newImpact, setNewImpact] = useState('');
  const [newIntervention, setNewIntervention] = useState('');

  const handleAddImpact = (e) => {
    e.preventDefault();
    if (!newImpact.trim()) return;
    setMasterData((prev) => ({ ...prev, impacts: [...prev.impacts, newImpact.trim()] }));
    setNewImpact('');
    addToast('เพิ่มข้อมูลลักษณะผลกระทบ (A12) สำเร็จ', 'success');
  };

  const handleAddIntervention = (e) => {
    e.preventDefault();
    if (!newIntervention.trim()) return;
    setMasterData((prev) => ({
      ...prev,
      interventions: [...prev.interventions, newIntervention.trim()],
    }));
    setNewIntervention('');
    addToast('เพิ่มแนวทางการช่วยเหลือ (A20) สำเร็จ', 'success');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* A12 Impacts Master */}
      <div className="bg-white rounded-xl border border-[#e0e7eb] p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
          <Settings2 className="w-4 h-4 text-[#08752b]" />
          ข้อมูลหลัก: ลักษณะผลกระทบ (A12)
        </div>
        <ul className="divide-y divide-[#e0e7eb] text-xs">
          {masterData.impacts.map((item, idx) => (
            <li key={idx} className="py-2.5 flex items-center justify-between">
              <span>{item}</span>
              <span className="text-[11px] font-mono text-slate-400">A12.{idx + 1}</span>
            </li>
          ))}
        </ul>
        <form onSubmit={handleAddImpact} className="flex gap-2">
          <input
            type="text"
            value={newImpact}
            onChange={(e) => setNewImpact(e.target.value)}
            placeholder="เพิ่มลักษณะผลกระทบใหม่..."
            className="flex-1 px-3 py-2 text-xs rounded-lg border border-[#e0e7eb]"
          />
          <button
            type="submit"
            className="px-3.5 py-2 rounded-lg bg-[#08752b] text-white text-xs font-semibold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> เพิ่ม
          </button>
        </form>
      </div>

      {/* A20 Interventions Master */}
      <div className="bg-white rounded-xl border border-[#e0e7eb] p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
          <Settings2 className="w-4 h-4 text-[#ff730f]" />
          ข้อมูลหลัก: แนวทางการช่วยเหลือ (A20)
        </div>
        <ul className="divide-y divide-[#e0e7eb] text-xs">
          {masterData.interventions.map((item, idx) => (
            <li key={idx} className="py-2.5 flex items-center justify-between">
              <span>{item}</span>
              <span className="text-[11px] font-mono text-slate-400">A20.{idx + 1}</span>
            </li>
          ))}
        </ul>
        <form onSubmit={handleAddIntervention} className="flex gap-2">
          <input
            type="text"
            value={newIntervention}
            onChange={(e) => setNewIntervention(e.target.value)}
            placeholder="เพิ่มแนวทางช่วยเหลือใหม่..."
            className="flex-1 px-3 py-2 text-xs rounded-lg border border-[#e0e7eb]"
          />
          <button
            type="submit"
            className="px-3.5 py-2 rounded-lg bg-[#08752b] text-white text-xs font-semibold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> เพิ่ม
          </button>
        </form>
      </div>
    </div>
  );
}

