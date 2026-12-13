import React, { useState } from 'react';
import {
  BarChart3,
  Table2,
  FileText,
  FileSpreadsheet,
  FileImage,
  CheckCircle2,
  TrendingDown,
  ShieldCheck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useCms } from '../context/CmsContext';
import { A12_IMPACTS } from '../data/mockData';

const A14_REPORT_ROWS = A12_IMPACTS.map((impact, idx) => ({
  code: `A14.${idx + 1}`,
  impact,
  total: [1420, 3890, 960, 2150, 2480, 1425][idx] || 500,
  highRisk: [480, 620, 310, 540, 290, 180][idx] || 120,
  recovered: [810, 2910, 520, 1410, 1980, 1120][idx] || 300,
}));

export default function ReportsPage() {
  const { victims, addToast } = useCms();
  const [mode, setMode] = useState('visual'); // 'visual' | 'table'

  const onTimeCount = victims.filter((v) => v.daysOverdue === 0).length;
  const onTimePct = Math.round((onTimeCount / Math.max(1, victims.length)) * 100);
  const lowRiskCount = victims.filter((v) => v.currentRisk === 'low').length;
  const lowRiskPct = Math.round((lowRiskCount / Math.max(1, victims.length)) * 100);
  const reducedPct = 68; // Simulated longitudinal improvement metric

  const handleExport = (format) => {
    addToast(`ส่งออกรายงานมาตรฐานกรมสุขภาพจิต (${format}) สำเร็จ`, 'success');
  };

  return (
    <div className="space-y-5">
      {/* Top Bar: Mode Switch + Export Buttons */}
      <div className="bg-white rounded-xl border border-[#e0e7eb] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-[#e0e7eb] p-1 bg-slate-50">
          <button
            type="button"
            onClick={() => setMode('visual')}
            className={`px-3.5 py-2 rounded-md text-xs font-semibold flex items-center gap-1.5 ${
              mode === 'visual' ? 'bg-[#08752b] text-white' : 'text-slate-600'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            ข้อมูลโดยรวม (Visual Analytics)
          </button>
          <button
            type="button"
            onClick={() => setMode('table')}
            className={`px-3.5 py-2 rounded-md text-xs font-semibold flex items-center gap-1.5 ${
              mode === 'table' ? 'bg-[#08752b] text-white' : 'text-slate-600'
            }`}
          >
            <Table2 className="w-4 h-4" />
            ข้อมูลตารางมาตรฐานกรมสุขภาพจิต
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleExport('PDF')}
            className="px-3 py-2 rounded-lg bg-[#08752b] hover:bg-[#16a63a] text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <FileText className="w-3.5 h-3.5" />
            Export PDF
          </button>
          <button
            type="button"
            onClick={() => handleExport('Excel')}
            className="px-3 py-2 rounded-lg border border-[#e0e7eb] hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
            Excel (.xlsx)
          </button>
          <button
            type="button"
            onClick={() => handleExport('PNG')}
            className="px-3 py-2 rounded-lg border border-[#e0e7eb] hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5"
          >
            <FileImage className="w-3.5 h-3.5 text-[#ff730f]" />
            รูปภาพ
          </button>
        </div>
      </div>

      {/* A16 Quality KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-[#e0e7eb] p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <span className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4 text-[#08752b]" aria-hidden="true" />
            </span>
            <span>A16.1 การติดตามในเวลาที่กำหนด</span>
          </div>
          <div className="text-3xl font-bold text-[#08752b] mt-2 tabular-nums">{onTimePct}%</div>
          <div className="text-[11px] text-slate-500 mt-1">เป้าหมายกรมสุขภาพจิต &ge; 80%</div>
        </div>

        <div className="bg-white rounded-xl border border-[#e0e7eb] p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <span className="w-7 h-7 rounded-lg bg-orange-50 flex items-center justify-center shrink-0">
              <TrendingDown className="w-4 h-4 text-[#c2410c]" aria-hidden="true" />
            </span>
            <span>A16.2 ร้อยละผู้มีระดับความเสี่ยงลดลง</span>
          </div>
          <div className="text-3xl font-bold text-[#c2410c] mt-2 tabular-nums">{reducedPct}%</div>
          <div className="text-[11px] text-slate-500 mt-1">เปรียบเทียบระยะ 0–2 สัปดาห์ กับ 3 เดือน</div>
        </div>

        <div className="bg-white rounded-xl border border-[#e0e7eb] p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <span className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4 text-[#08752b]" aria-hidden="true" />
            </span>
            <span>A16.3 ร้อยละความเสี่ยงอยู่ในระดับต่ำ</span>
          </div>
          <div className="text-3xl font-bold text-[#08752b] mt-2 tabular-nums">{lowRiskPct}%</div>
          <div className="text-[11px] text-slate-500 mt-1">จากจำนวนเคสที่ติดตามทั้งหมดในระบบ</div>
        </div>
      </div>

      {/* Mode Content */}
      {mode === 'visual' ? (
        <div className="bg-white rounded-xl border border-[#e0e7eb] p-5">
          <h3 className="text-sm font-bold text-slate-800 mb-1">
            กราฟวิเคราะห์ลักษณะผลกระทบ (A14) เทียบกับจำนวนผู้ฟื้นตัว
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            แสดงผลรวมผู้ได้รับผลกระทบ แยกตามกลุ่มเสี่ยงสูงและผู้ที่ฟื้นตัวแล้ว
          </p>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={A14_REPORT_ROWS} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="code" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => `${Number(val).toLocaleString('th-TH')} ราย`} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="total" name="ผู้ได้รับผลกระทบทั้งหมด" fill="#102631" radius={[4, 4, 0, 0]} />
                <Bar dataKey="highRisk" name="เสี่ยงสูง" fill="#c91c1c" radius={[4, 4, 0, 0]} />
                <Bar dataKey="recovered" name="ฟื้นตัวแล้ว" fill="#12ad49" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#e0e7eb] overflow-hidden">
          <div className="p-4 border-b border-[#e0e7eb]">
            <h3 className="text-sm font-bold text-slate-800">
              ตารางรายงานมาตรฐานกรมสุขภาพจิต: สรุปลักษณะผลกระทบ (A14)
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 border-b border-[#e0e7eb]">
                <tr>
                  <th className="py-3 px-4 font-semibold">รหัสตัวชี้วัด</th>
                  <th className="py-3 px-4 font-semibold">ลักษณะผลกระทบ (A14)</th>
                  <th className="py-3 px-4 font-semibold text-right">ผู้ได้รับผลกระทบ (ราย)</th>
                  <th className="py-3 px-4 font-semibold text-right text-[#c91c1c]">เสี่ยงสูง (ราย)</th>
                  <th className="py-3 px-4 font-semibold text-right text-[#12ad49]">ฟื้นตัวแล้ว (ราย)</th>
                  <th className="py-3 px-4 font-semibold text-right">อัตราฟื้นตัว</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e0e7eb] tabular-nums">
                {A14_REPORT_ROWS.map((row) => {
                  const pct = Math.round((row.recovered / row.total) * 100);
                  return (
                    <tr key={row.code} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono font-semibold text-slate-600">{row.code}</td>
                      <td className="py-3 px-4 font-medium text-slate-800">{row.impact}</td>
                      <td className="py-3 px-4 text-right font-semibold">
                        {row.total.toLocaleString('th-TH')}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-[#c91c1c]">
                        {row.highRisk.toLocaleString('th-TH')}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-[#12ad49]">
                        {row.recovered.toLocaleString('th-TH')}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-[#08752b]">{pct}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

