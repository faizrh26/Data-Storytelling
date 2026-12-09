import React from 'react';

const VARIANT = {
  default: 'bg-card text-ink border-border',
  blue: 'bg-primary text-white border-primary',
  stone: 'bg-canvas text-ink border-border',
};

export default function BentoCard({ variant = 'default', className = '', children, ...rest }) {
  const base = 'rounded-2xl border p-5 tabular-nums font-sans shadow-[0_1px_3px_rgba(16,24,40,0.04)]';
  return (
    <section className={`${base} ${VARIANT[variant] || VARIANT.default} ${className}`} {...rest}>
      {children}
    </section>
  );
}
