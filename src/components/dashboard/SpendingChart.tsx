import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card } from '@/components/ui/Card';
import { formatCurrency } from '@/lib/formatters';
import type { Transaction, Category } from '@/types';

interface SpendingChartProps {
  transactions: Transaction[];
  categories: Category[];
  currency?: string;
}

/**
 * Donut chart showing expense breakdown by category for the current month.
 */
export function SpendingChart({ transactions, categories, currency = 'IDR' }: SpendingChartProps) {
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  // Aggregate expenses by category for current month
  const spendingMap: Record<string, { name: string; value: number; color: string }> = {};

  transactions
    .filter((t) => {
      const d = new Date(t.transaction_date);
      return t.type === 'expense' && d.getMonth() + 1 === currentMonth && d.getFullYear() === currentYear;
    })
    .forEach((t) => {
      if (!t.category_id) return;
      const cat = categories.find((c) => c.id === t.category_id);
      if (!cat) return;
      if (!spendingMap[cat.id]) {
        spendingMap[cat.id] = { name: cat.name, value: 0, color: cat.color_hex };
      }
      spendingMap[cat.id].value += t.amount;
    });

  const data = Object.values(spendingMap).sort((a, b) => b.value - a.value);

  if (data.length === 0) {
    return (
      <Card padding="md">
        <p className="text-sm font-semibold text-slate-700 mb-4">Pengeluaran Bulan Ini</p>
        <p className="text-center text-slate-400 text-sm py-8">Belum ada data pengeluaran bulan ini</p>
      </Card>
    );
  }

  return (
    <Card padding="md">
      <p className="text-sm font-semibold text-slate-700 mb-4">Pengeluaran Bulan Ini</p>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={85}
            paddingAngle={3}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            formatter={(value: any) => [
              formatCurrency(typeof value === 'number' ? value : 0, currency),
              'Pengeluaran',
            ]}
            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            formatter={(value) => <span className="text-xs text-slate-600">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </Card>
  );
}
