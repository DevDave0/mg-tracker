import { getFoods, logFood, addFood } from '@/lib/actions';
import QuickCard from '@/components/QuickCard';
import AddItemForm from '@/components/AddItemForm';

export const dynamic = 'force-dynamic';

export default async function FoodPage() {
  const foods = await getFoods();

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-medium text-[#9a9a96] uppercase tracking-wide mb-1">Today</p>
        <h1 className="text-3xl font-bold text-[#1e1e1e] leading-tight">Food Log</h1>
        <p className="text-sm text-[#9a9a96] mt-1">Tap to log a meal or snack</p>
      </div>

      <div className="bg-white rounded-2xl border border-[#e8e8e6] shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-[#f0efed]">
          <span className="text-xs font-semibold text-[#b0b0aa] uppercase tracking-widest">Common Foods</span>
        </div>
        <div className="p-3 space-y-2">
          {(foods as any[]).map(food => (
            <QuickCard
              key={food.id}
              label={food.name}
              onTap={async () => {
                'use server';
                await logFood(food.id);
              }}
            />
          ))}
        </div>
        <div className="px-3 pb-3">
          <AddItemForm
            placeholder="Food name (e.g. Scrambled eggs)"
            onAdd={async (val: string) => {
              'use server';
              await addFood(val);
              await logFood(null, val);
            }}
          />
        </div>
      </div>
    </div>
  );
}
