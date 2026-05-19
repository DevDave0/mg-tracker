import { getWeeklyData, getMedications } from '@/lib/actions';
import { format, startOfWeek, addDays } from 'date-fns';
import DeleteModal from '@/components/DeleteModal';

export const dynamic = 'force-dynamic';

function Cell({ val, type }: { val: boolean | number; type: 'check' | 'count' | 'score' }) {
  if (type === 'check') {
    return val
      ? <span className="text-[#40916c] font-bold text-base">✓</span>
      : <span className="text-[#d8d8d4]">–</span>;
  }
  if (type === 'count') {
    const n = Number(val);
    return n > 0
      ? <span className="text-[#3b82f6] font-semibold text-sm">{n}</span>
      : <span className="text-[#d8d8d4]">–</span>;
  }
  // score 1-5
  const n = Number(val);
  if (!n) return <span className="text-[#d8d8d4]">–</span>;
  const color = n <= 2 ? '#40916c' : n === 3 ? '#f59e0b' : '#ef4444';
  return <span className="font-semibold text-sm" style={{ color }}>{n}</span>;
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <tr>
      <td colSpan={8} className="pt-4 pb-1.5 px-1">
        <span className="text-[10px] font-bold text-[#b0b0aa] uppercase tracking-widest">{children}</span>
      </td>
    </tr>
  );
}

export default async function WeekPage() {
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const startStr = format(weekStart, 'yyyy-MM-dd');
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const [data, meds] = await Promise.all([getWeeklyData(startStr), getMedications()]);

  const toDateKey = (ts: string) => ts.split('T')[0].split(' ')[0];

  const medByDay = new Map<string, Set<number>>();
  (data.medLogs as any[]).forEach(l => {
    const d = toDateKey(l.taken_at);
    if (!medByDay.has(d)) medByDay.set(d, new Set());
    medByDay.get(d)!.add(l.medication_id);
  });

  const foodByDay = new Map<string, number>();
  (data.foodLogs as any[]).forEach(l => {
    const d = toDateKey(l.logged_at);
    foodByDay.set(d, (foodByDay.get(d) ?? 0) + 1);
  });

  const exByDay = new Map<string, number>();
  (data.exerciseLogs as any[]).forEach(l => {
    const d = toDateKey(l.logged_at);
    exByDay.set(d, (exByDay.get(d) ?? 0) + 1);
  });

  const symByDay = new Map<string, any>();
  (data.symptomLogs as any[]).forEach(l => {
    symByDay.set(toDateKey(l.logged_at), l);
  });

  const dayHeaders = days.map(d => ({
    key: format(d, 'yyyy-MM-dd'),
    short: format(d, 'EEE'),
    num: format(d, 'd'),
    isToday: format(d, 'yyyy-MM-dd') === todayStr,
  }));

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-[#9a9a96] uppercase tracking-wide mb-1">Overview</p>
          <h1 className="text-3xl font-bold text-[#1e1e1e] leading-tight">This Week</h1>
          <p className="text-sm text-[#9a9a96] mt-1">
            {format(weekStart, 'MMM d')} – {format(addDays(weekStart, 6), 'MMM d, yyyy')}
          </p>
        </div>
        <DeleteModal weekStart={startStr} todayStr={todayStr} />
      </div>

      {/* Table card */}
      <div className="bg-white rounded-2xl border border-[#e8e8e6] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-separate border-spacing-0">
            <thead>
              <tr className="border-b border-[#f0efed]">
                <th className="text-left py-3 px-4 text-[#b0b0aa] font-medium text-xs w-24 whitespace-nowrap">
                  Category
                </th>
                {dayHeaders.map(d => (
                  <th key={d.key} className="text-center py-3 px-1">
                    <span className="block text-[10px] font-medium text-[#b0b0aa] uppercase">{d.short}</span>
                    <span
                      className={`block text-base font-bold mt-0.5 ${
                        d.isToday ? 'text-[#3b82f6]' : 'text-[#2e2e2e]'
                      }`}
                    >
                      {d.num}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Medications */}
              <SectionLabel>Medications</SectionLabel>
              {(meds as any[]).map((med, i) => (
                <tr
                  key={med.id}
                  className={i % 2 === 0 ? 'bg-white' : 'bg-[#fafaf9]'}
                >
                  <td className="py-2.5 px-4 text-[#4a4a4a] text-xs font-medium whitespace-nowrap border-r border-[#f0efed]">
                    {med.name}
                    {med.dosage && (
                      <span className="block text-[10px] text-[#b0b0aa] font-normal">{med.dosage}</span>
                    )}
                  </td>
                  {dayHeaders.map(d => (
                    <td key={d.key} className="text-center py-2.5 px-1">
                      <Cell val={medByDay.get(d.key)?.has(med.id) ?? false} type="check" />
                    </td>
                  ))}
                </tr>
              ))}

              {/* Food & Activity */}
              <SectionLabel>Food &amp; Activity</SectionLabel>
              <tr className="bg-white">
                <td className="py-2.5 px-4 text-[#4a4a4a] text-xs font-medium border-r border-[#f0efed]">Meals logged</td>
                {dayHeaders.map(d => (
                  <td key={d.key} className="text-center py-2.5 px-1">
                    <Cell val={foodByDay.get(d.key) ?? 0} type="count" />
                  </td>
                ))}
              </tr>
              <tr className="bg-[#fafaf9]">
                <td className="py-2.5 px-4 text-[#4a4a4a] text-xs font-medium border-r border-[#f0efed]">Activities</td>
                {dayHeaders.map(d => (
                  <td key={d.key} className="text-center py-2.5 px-1">
                    <Cell val={exByDay.get(d.key) ?? 0} type="count" />
                  </td>
                ))}
              </tr>

              {/* Symptoms */}
              <SectionLabel>Symptoms <span className="normal-case font-normal text-[#b0b0aa]">(1=none, 5=severe)</span></SectionLabel>
              {(['energy', 'weakness', 'vision', 'breathing'] as const).map((key, i) => (
                <tr key={key} className={i % 2 === 0 ? 'bg-white' : 'bg-[#fafaf9]'}>
                  <td className="py-2.5 px-4 text-[#4a4a4a] text-xs font-medium capitalize border-r border-[#f0efed]">
                    {key === 'weakness' ? 'Weakness' : key.charAt(0).toUpperCase() + key.slice(1)}
                  </td>
                  {dayHeaders.map(d => (
                    <td key={d.key} className="text-center py-2.5 px-1">
                      <Cell val={symByDay.get(d.key)?.[key] ?? 0} type="score" />
                    </td>
                  ))}
                </tr>
              ))}
              <tr><td colSpan={8} className="py-2" /></tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-[#9a9a96] px-1">
        <span className="flex items-center gap-1.5"><span className="text-[#40916c] font-bold">✓</span> Taken / done</span>
        <span className="flex items-center gap-1.5"><span className="text-[#40916c] font-semibold">1–2</span> Mild</span>
        <span className="flex items-center gap-1.5"><span className="text-[#f59e0b] font-semibold">3</span> Moderate</span>
        <span className="flex items-center gap-1.5"><span className="text-[#ef4444] font-semibold">4–5</span> Severe</span>
      </div>
    </div>
  );
}
