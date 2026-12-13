import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, X } from 'lucide-react';

/**
 * Accessible multi-select dropdown with checkboxes, Select All / Clear,
 * click-outside & Escape close.
 *
 * value: array of selected option values (empty array = "all" / allLabel)
 */
export default function MultiSelectDropdown({
  label,
  options = [],
  value = [],
  onChange,
  allLabel = 'ทั้งหมด',
  unitLabel = 'รายการ',
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const toggleOption = (optVal) => {
    if (value.includes(optVal)) {
      onChange(value.filter((v) => v !== optVal));
    } else {
      onChange([...value, optVal]);
    }
  };

  const handleSelectAll = () => {
    if (value.length === options.length) {
      onChange([]);
    } else {
      onChange(options.map((o) => o.value));
    }
  };

  const displayText = () => {
    if (value.length === 0 || value.length === options.length) {
      return allLabel;
    }
    if (value.length === 1) {
      const found = options.find((o) => o.value === value[0]);
      return found ? found.label : allLabel;
    }
    return `เลือกแล้ว ${value.length} ${unitLabel}`;
  };

  const hasSelection = value.length > 0 && value.length < options.length;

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
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`w-full min-h-[36px] px-3 py-1.5 text-xs rounded-lg border bg-white flex items-center justify-between gap-2 text-left transition-colors ${
          open
            ? 'border-[#08752b] ring-2 ring-[#08752b]/15'
            : hasSelection
            ? 'border-[#08752b] bg-emerald-50/40 text-[#08752b] font-semibold'
            : 'border-[#e0e7eb] text-slate-700 hover:border-slate-300'
        }`}
      >
        <span className="truncate flex items-center gap-1.5">
          {hasSelection && (
            <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#08752b] text-white text-[10px] font-bold tabular-nums shrink-0">
              {value.length}
            </span>
          )}
          <span className="truncate">{displayText()}</span>
        </span>
        <span className="flex items-center gap-1 shrink-0">
          {hasSelection && (
            <span
              role="button"
              tabIndex={0}
              aria-label={`ล้างตัวกรอง ${label || ''}`}
              onClick={(e) => {
                e.stopPropagation();
                onChange([]);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.stopPropagation();
                  onChange([]);
                }
              }}
              className="p-0.5 rounded hover:bg-emerald-100 text-slate-500 hover:text-[#08752b]"
            >
              <X className="w-3 h-3" />
            </span>
          )}
          <ChevronDown
            className={`w-3.5 h-3.5 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </span>
      </button>

      {open && (
        <div
          role="listbox"
          aria-multiselectable="true"
          aria-label={label || 'เลือกหลายรายการ'}
          className="absolute left-0 right-0 mt-1.5 min-w-[230px] bg-white rounded-xl border border-[#e0e7eb] shadow-xl z-40 overflow-hidden"
        >
          {/* Select All / Clear header */}
          <div className="px-3 py-2 bg-slate-50 border-b border-[#e0e7eb] flex items-center justify-between text-[11px]">
            <button
              type="button"
              onClick={handleSelectAll}
              className="font-semibold text-[#08752b] hover:underline"
            >
              {value.length === options.length ? 'ยกเลิกทั้งหมด' : 'เลือกทั้งหมด'}
            </button>
            <button
              type="button"
              onClick={() => onChange([])}
              className="font-medium text-slate-500 hover:text-slate-700"
            >
              ล้างค่า
            </button>
          </div>

          <div className="max-h-60 overflow-y-auto p-1.5 space-y-0.5">
            {options.map((opt) => {
              const checked = value.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={checked}
                  onClick={() => toggleOption(opt.value)}
                  className={`w-full px-2.5 py-2 rounded-lg text-xs text-left flex items-center gap-2.5 transition-colors ${
                    checked
                      ? 'bg-emerald-50 text-[#08752b] font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                      checked
                        ? 'bg-[#08752b] border-[#08752b] text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {checked && <Check className="w-3 h-3" strokeWidth={3} />}
                  </span>
                  <span className="truncate">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
