import React from 'react';
import { RISK_CONFIG } from '../data/mockData';

export default function RiskBadge({ status, size = 'sm', suffix = '' }) {
  const cfg = RISK_CONFIG[status] || RISK_CONFIG.pending;
  const sizeCls = size === 'xs' ? 'text-[11px] px-2 py-0.5' : 'text-xs px-2.5 py-1';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border whitespace-nowrap ${cfg.bg} ${cfg.text} ${cfg.border} ${sizeCls}`}
    >
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: cfg.color }}
      />
      {cfg.label}
      {suffix ? <span className="tabular-nums font-semibold">{suffix}</span> : null}
    </span>
  );
}

