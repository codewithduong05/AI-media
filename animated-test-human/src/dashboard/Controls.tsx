import React from 'react';
import { s } from './styles';

export const Panel: React.FC<{ title: string; children: React.ReactNode; hint?: string }> = ({ title, children, hint }) => (
  <section style={s.panel}>
    <h3 style={s.panelTitle}>{title}</h3>
    {children}
    {hint && <div style={s.note}>{hint}</div>}
  </section>
);

export const OptionGrid: React.FC<{
  items: { id: string; label: string }[];
  value: string;
  onSelect: (id: string) => void;
  wide?: boolean;
  prefix: string;
}> = ({ items, value, onSelect, wide, prefix }) => (
  <div style={wide ? s.gridWide : s.grid}>
    {items.map((item) => (
      <button
        key={item.id}
        type="button"
        data-testid={`${prefix}-${item.id}`}
        style={item.id === value ? s.buttonActive : s.button}
        onClick={() => onSelect(item.id)}
        title={item.label}
      >
        {item.label}
      </button>
    ))}
  </div>
);
