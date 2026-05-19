'use client';

interface Props {
  label: string;
  value: number;
  onChange: (v: number) => void;
}

const COLORS = ['', '#4ade80', '#a3e635', '#fbbf24', '#fb923c', '#f87171'];

export default function ScaleInput({ label, value, onChange }: Props) {
  return (
    <div className="space-y-2.5">
      <div className="flex justify-between items-center">
        <span className="text-base font-medium text-[#2e2e2e]">{label}</span>
        <span className="text-sm text-[#9a9a96] font-medium">{value} / 5</span>
      </div>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map(n => (
          <button
            key={n}
            onClick={() => onChange(n)}
            className="flex-1 h-13 rounded-xl text-base font-semibold transition-all border"
            style={{
              background: value === n ? COLORS[n] : '#f5f4f2',
              borderColor: value === n ? COLORS[n] : '#e8e8e6',
              color: value === n ? '#1a1a1a' : '#9a9a96',
            }}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="flex justify-between text-xs text-[#b0b0aa] px-1">
        <span>No issue</span>
        <span>Severe</span>
      </div>
    </div>
  );
}
