import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

const THAI_MONTHS_FULL = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
];

const THAI_MONTHS_SHORT = [
  'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
  'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.',
];

const THAI_DAYS_SHORT = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];

export function formatThaiDate(isoStr) {
  if (!isoStr || !/^\d{4}-\d{2}-\d{2}$/.test(isoStr)) return 'เลือกวันที่';
  const [y, m, d] = isoStr.split('-').map(Number);
  return `${d} ${THAI_MONTHS_SHORT[m - 1]} ${y + 543}`;
}

function parseIso(isoStr) {
  if (!isoStr || !/^\d{4}-\d{2}-\d{2}$/.test(isoStr)) {
    const now = new Date();
    return { y: now.getFullYear(), m: now.getMonth(), d: now.getDate() };
  }
  const [y, m, d] = isoStr.split('-').map(Number);
  return { y, m: m - 1, d };
}

function toIso(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/**
 * Interactive Thai Buddhist Era (พ.ศ.) DatePicker.
 * `value` and `onChange` use standard ISO YYYY-MM-DD (Gregorian CE).
 */
export default function ThaiDatePicker({
  label,
  value,
  onChange,
  min,
  max,
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const initial = parseIso(value);
  const [viewYear, setViewYear] = useState(initial.y);
  const [viewMonth, setViewMonth] = useState(initial.m);
  const containerRef = useRef(null);

  useEffect(() => {
    const parsed = parseIso(value);
    setViewYear(parsed.y);
    setViewMonth(parsed.m);
  }, [value]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) cells.push(day);
    return cells;
  }, [viewYear, viewMonth]);

  const today = new Date();
  const todayIso = toIso(today.getFullYear(), today.getMonth(), today.getDate());

  const yearOptions = useMemo(() => {
    const arr = [];
    for (let y = 2018; y <= 2035; y++) arr.push(y);
    return arr;
  }, []);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectDay = (day) => {
    const iso = toIso(viewYear, viewMonth, day);
    onChange(iso);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {label && (
        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`w-full min-h-[36px] px-3 py-1.5 text-xs rounded-lg border bg-white flex items-center justify-between gap-2 text-left transition-colors tabular-nums ${
          open
            ? 'border-[#08752b] ring-2 ring-[#08752b]/15'
            : 'border-[#e0e7eb] text-slate-800 hover:border-slate-300'
        }`}
      >
        <span className="truncate font-medium">{formatThaiDate(value)}</span>
        <Calendar className="w-3.5 h-3.5 text-[#08752b] shrink-0" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={`เลือกวันที่ ${label || ''}`}
          className="absolute right-0 sm:left-0 mt-1.5 w-[276px] bg-white rounded-xl border border-[#e0e7eb] shadow-2xl z-50 p-3"
        >
          {/* Header: Prev / Month + Year (พ.ศ.) / Next */}
          <div className="flex items-center justify-between gap-1 mb-3">
            <button
              type="button"
              onClick={prevMonth}
              aria-label="เดือนก่อนหน้า"
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1">
              <select
                value={viewMonth}
                onChange={(e) => setViewMonth(Number(e.target.value))}
                aria-label="เลือกเดือน"
                className="px-1.5 py-1 text-xs font-semibold rounded-md border border-[#e0e7eb] bg-white text-slate-800"
              >
                {THAI_MONTHS_FULL.map((mName, idx) => (
                  <option key={mName} value={idx}>
                    {mName}
                  </option>
                ))}
              </select>
              <select
                value={viewYear}
                onChange={(e) => setViewYear(Number(e.target.value))}
                aria-label="เลือกปี พ.ศ."
                className="px-1.5 py-1 text-xs font-semibold rounded-md border border-[#e0e7eb] bg-white text-slate-800 tabular-nums"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y + 543}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={nextMonth}
              aria-label="เดือนถัดไป"
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-0.5 text-center mb-1">
            {THAI_DAYS_SHORT.map((d) => (
              <div key={d} className="text-[11px] font-semibold text-slate-500 py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-0.5 text-center">
            {calendarCells.map((day, idx) => {
              if (!day) return <div key={`empty-${idx}`} />;
              const cellIso = toIso(viewYear, viewMonth, day);
              const isSelected = cellIso === value;
              const isToday = cellIso === todayIso;
              const isDisabled = (min && cellIso < min) || (max && cellIso > max);

              return (
                <button
                  key={cellIso}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => selectDay(day)}
                  className={`h-8 w-8 mx-auto rounded-lg text-xs tabular-nums transition-colors ${
                    isSelected
                      ? 'bg-[#08752b] text-white font-bold shadow-sm'
                      : isDisabled
                      ? 'text-slate-300 cursor-not-allowed'
                      : isToday
                      ? 'border border-[#ff730f] text-[#9a3412] font-bold hover:bg-orange-50'
                      : 'text-slate-700 hover:bg-emerald-50 hover:text-[#08752b]'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Footer Quick Actions */}
          <div className="mt-3 pt-2 border-t border-[#e0e7eb] flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => {
                const now = new Date();
                setViewYear(now.getFullYear());
                setViewMonth(now.getMonth());
                onChange(todayIso);
                setOpen(false);
              }}
              className="font-semibold text-[#08752b] hover:underline"
            >
              วันนี้ ({formatThaiDate(todayIso)})
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-slate-500 hover:text-slate-700 font-medium"
            >
              ปิด
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
