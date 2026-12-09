import React from 'react';

const VARIANT = {
  default: 'bg-card text-ivory',
  blue: 'bg-accent-blue text-ivory',
  stone: 'bg-accent-stone text-canvas',
};

export default function BentoCard({ variant = 'default', className = '', children, ...rest }) {
  const base = 'rounded-md p-4 tabular-nums shadow-none font-sans';
  return (
    <section className={`${base} ${VARIANT[variant] || VARIANT.default} ${className}`} {...rest}>
      {children}
    </section>
  );
}
