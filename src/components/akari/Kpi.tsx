import React from 'react';

/** 項目名・値・横棒のひと組 */
export const Kpi: React.FC<{ label: string; value: string; percent: number; thick?: boolean }> = ({
  label,
  value,
  percent,
  thick
}) => (
  <div className="ak-kpi">
    <div>
      <span>{label}</span>
      <b>{value}</b>
    </div>
    <span className="ak-bar" style={thick ? { height: 20 } : undefined}>
      <i style={{ width: `${Math.max(0, Math.min(100, percent))}%` }} />
    </span>
  </div>
);
