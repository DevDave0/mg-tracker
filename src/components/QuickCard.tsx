'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';

interface Props {
  label: string;
  sublabel?: string;
  done?: boolean;
  onTap: () => Promise<void>;
}

export default function QuickCard({ label, sublabel, done, onTap }: Props) {
  const [loading, setLoading] = useState(false);
  const [tapped, setTapped] = useState(done ?? false);

  async function handleTap() {
    if (tapped || loading) return;
    setLoading(true);
    await onTap();
    setTapped(true);
    setLoading(false);
  }

  return (
    <button
      onClick={handleTap}
      disabled={tapped || loading}
      className={`
        w-full flex items-center justify-between px-5 py-4 rounded-2xl border transition-all touch-manipulation text-left
        ${tapped
          ? 'bg-[#f0faf4] border-[#b7e4c7] shadow-none'
          : 'bg-white border-[#e8e8e6] shadow-sm hover:shadow-md hover:border-[#d0d0cc] active:scale-[0.98]'}
        ${loading ? 'opacity-50' : ''}
      `}
    >
      <span>
        <span className={`block text-lg font-medium leading-snug ${tapped ? 'text-[#2d6a4f]' : 'text-[#2e2e2e]'}`}>
          {label}
        </span>
        {sublabel && (
          <span className={`block text-sm mt-0.5 ${tapped ? 'text-[#52b788]' : 'text-[#9a9a96]'}`}>
            {sublabel}
          </span>
        )}
      </span>
      {tapped && (
        <span className="flex items-center gap-1.5 shrink-0 text-[#40916c] text-sm font-medium">
          <Check size={18} strokeWidth={2.5} />
          Done
        </span>
      )}
    </button>
  );
}
