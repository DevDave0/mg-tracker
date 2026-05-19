'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Pill, Utensils, Activity, BarChart2, Heart } from 'lucide-react';

const NAV = [
  { href: '/', icon: Pill, label: 'Meds' },
  { href: '/food', icon: Utensils, label: 'Food' },
  { href: '/exercise', icon: Activity, label: 'Move' },
  { href: '/symptoms', icon: Heart, label: 'Symptoms' },
  { href: '/week', icon: BarChart2, label: 'Week' },
];

export default function BottomNav() {
  const path = usePathname();
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#e8e8e6] flex" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      {NAV.map(({ href, icon: Icon, label }) => {
        const active = path === href;
        return (
          <Link
            key={href}
            href={href}
            className="flex-1 flex flex-col items-center justify-center py-3 gap-1 transition-colors"
            style={{ color: active ? '#3b82f6' : '#b0b0aa' }}
          >
            <Icon size={24} strokeWidth={active ? 2.2 : 1.6} />
            <span className="text-xs font-medium">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
