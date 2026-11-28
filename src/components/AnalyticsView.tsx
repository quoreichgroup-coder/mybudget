import { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, BarChart3 } from 'lucide-react';
import { CategoryId, Language, Transaction, TransactionType } from '../types';
import {
  TRANSLATIONS,
  formatFCFA,
  formatMonthLabel,
  formatShortFCFA,
  formatShortMonth,
  getCategoryById,
} from '../i18n';
import { ExpenseDonutChart } from './ExpenseDonutChart';

interface AnalyticsViewProps {
  transactions: Transaction[];
  lang: Language;
}

export function AnalyticsView({ transactions, lang }: AnalyticsViewProps) {
  const t = TRANSLATIONS[lang];
  const [breakdownType, setBreakdownType] = useState<TransactionType>('expense');
  const [periodMode, setPeriodMode] = useState<'month' | 'all'>('month');
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  const now = new Date();
  const currentYearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  // Build last 6 months keys
  const last6Months = useMemo(() => {
    const months: { ym: string; income: number; expense: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const monthTx = transactions.filter((tx) => tx.date.startsWith(ym));
      const income = monthTx
        .filter((tx) => tx.type === 'income')
        .reduce((s, tx) => s + tx.amount, 0);
      const expense = monthTx
        .filter((tx) => tx.type === 'expense')
        .reduce((s, tx) => s + tx.amount, 0);
      months.push({ ym, income, expense });
    }
    return months;
  }, [transactions, now.getFullYear(), now.getMonth()]);

  const maxMonthlyValue = useMemo(() => {
    const peak = Math.max(...last6Months.map((m) => Math.max(m.income, m.expense)), 1);
    return peak;
  }, [last6Months]);

  // Period-filtered transactions for KPIs & donut
  const periodTx = useMemo(() => {
    if (periodMode === 'month') {
      const filtered = transactions.filter((tx) => tx.date.startsWith(currentYearMonth));
      return filtered;
    }
    return transactions;
  }, [transactions, periodMode, currentYearMonth]);

  const periodIncome = periodTx
    .filter((tx) => tx.type === 'income')
    .reduce((s, tx) => s + tx.amount, 0);
  const periodExpenses = periodTx.filter((tx) => tx.type === 'expense');
  const periodExpenseTotal = periodExpenses.reduce((s, tx) => s + tx.amount, 0);

  const avgExpense =
    periodExpenses.length > 0 ? Math.round(periodExpenseTotal / periodExpenses.length) : 0;
  const largestExpense = periodExpenses.reduce<Transaction | null>(
    (best, tx) => (!best || tx.amount > best.amount ? tx : best),
    null
  );

  // Category slices
  const breakdownPool = periodTx.filter((tx) => tx.type === breakdownType);
  const breakdownTotal = breakdownPool.reduce((s, tx) => s + tx.amount, 0);

  const categorySlices = useMemo(() => {
    const map = new Map<CategoryId, number>();
    for (const tx of breakdownPool) {
      map.set(tx.category, (map.get(tx.category) ?? 0) + tx.amount);
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([id, total]) => ({
        category: getCategoryById(id),
        total,
        pct: breakdownTotal > 0 ? Math.round((total / breakdownTotal) * 100) : 0,
      }));
  }, [breakdownPool, breakdownTotal]);

  const activeMonthInfo = hoveredMonth
    ? last6Months.find((m) => m.ym === hoveredMonth)
    : last6Months[last6Months.length - 1];

  return (
    <div className="space-y-6">
      {/* Header + Period Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            {t.analyticsTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{t.analyticsSubtitle}</p>
        </div>

        <div className="inline-grid grid-cols-2 gap-1 p-1 bg-slate-200/70 rounded-xl self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setPeriodMode('month')}
            className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
              periodMode === 'month'
                ? 'bg-[#0F3D91] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.thisMonth}
          </button>
          <button
            type="button"
            onClick={() => setPeriodMode('all')}
            className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
              periodMode === 'all'
                ? 'bg-[#0F3D91] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.allPeriods}
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5">
          <span className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
            <ArrowDownLeft className="w-3.5 h-3.5 text-[#1D4ED8]" />
            {t.totalIncome}
          </span>
          <p className="mt-2 text-lg sm:text-xl font-extrabold font-mono tabular-nums text-[#0F3D91]">
            {formatFCFA(periodIncome, lang)}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5">
          <span className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
            <ArrowUpRight className="w-3.5 h-3.5 text-orange-600" />
            {t.totalExpenses}
          </span>
          <p className="mt-2 text-lg sm:text-xl font-extrabold font-mono tabular-nums text-orange-600">
            {formatFCFA(periodExpenseTotal, lang)}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5">
          <span className="text-xs font-medium text-slate-500 block">{t.averageExpense}</span>
          <p className="mt-2 text-lg sm:text-xl font-extrabold font-mono tabular-nums text-slate-900">
            {formatFCFA(avgExpense, lang)}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5">
          <span className="text-xs font-medium text-slate-500 block">{t.largestExpense}</span>
          <p className="mt-2 text-lg sm:text-xl font-extrabold font-mono tabular-nums text-slate-900">
            {largestExpense ? formatFCFA(largestExpense.amount, lang) : '0 FCFA'}
          </p>
          {largestExpense && (
            <p className="mt-0.5 text-xs text-slate-500 truncate">{largestExpense.title}</p>
          )}
        </div>
      </div>

      {/* Category Distribution Donut Chart Section */}
      <section className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-base font-bold text-slate-900">{t.categoryBreakdown}</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {periodMode === 'month' ? formatMonthLabel(currentYearMonth, lang) : t.allPeriods}
            </p>
          </div>

          <div className="inline-grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setBreakdownType('expense')}
              className={`min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                breakdownType === 'expense'
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.totalExpenses}
            </button>
            <button
              type="button"
              onClick={() => setBreakdownType('income')}
              className={`min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                breakdownType === 'income'
                  ? 'bg-[#0F3D91] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.totalIncome}
            </button>
          </div>
        </div>

        {categorySlices.length === 0 ? (
          <div className="py-12 text-center">
            <BarChart3 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm text-slate-500">{t.noDataForChart}</p>
          </div>
        ) : (
          <ExpenseDonutChart
            slices={categorySlices}
            totalAmount={breakdownTotal}
            centerLabel={breakdownType === 'expense' ? t.totalExpenses : t.totalIncome}
            lang={lang}
          />
        )}
      </section>

      {/* 6-Month Cashflow Bar Chart */}
      <section className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-base font-bold text-slate-900">{t.cashflow6Months}</h2>
            {activeMonthInfo && (
              <p className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
                {formatMonthLabel(activeMonthInfo.ym, lang)} ·{' '}
                <span className="text-[#0F3D91] font-semibold">
                  {formatFCFA(activeMonthInfo.income, lang, '+')}
                </span>{' '}
                /{' '}
                <span className="text-orange-600 font-semibold">
                  {formatFCFA(activeMonthInfo.expense, lang, '-')}
                </span>
              </p>
            )}
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[#1D4ED8]" />
              {t.totalIncome}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-orange-500" />
              {t.totalExpenses}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-6 gap-2 sm:gap-4 items-end h-52 pt-4">
          {last6Months.map((item) => {
            const incHeight = Math.round((item.income / maxMonthlyValue) * 100);
            const expHeight = Math.round((item.expense / maxMonthlyValue) * 100);
            const isSelected = activeMonthInfo?.ym === item.ym;

            return (
              <button
                key={item.ym}
                type="button"
                onMouseEnter={() => setHoveredMonth(item.ym)}
                onFocus={() => setHoveredMonth(item.ym)}
                onClick={() => setHoveredMonth(item.ym)}
                className={`h-full flex flex-col items-center justify-end gap-2 rounded-xl px-1 py-2 transition-colors ${
                  isSelected ? 'bg-slate-50' : 'hover:bg-slate-50/60'
                }`}
              >
                <div className="w-full flex-1 flex items-end justify-center gap-1 sm:gap-2">
                  {/* Income bar */}
                  <div className="w-3.5 sm:w-5 h-full flex flex-col justify-end">
                    <div
                      className="w-full rounded-t-md bg-[#1D4ED8] transition-all duration-300"
                      style={{ height: `${item.income > 0 ? Math.max(incHeight, 6) : 2}%` }}
                      title={`${t.totalIncome}: ${formatFCFA(item.income, lang)}`}
                    />
                  </div>
                  {/* Expense bar */}
                  <div className="w-3.5 sm:w-5 h-full flex flex-col justify-end">
                    <div
                      className="w-full rounded-t-md bg-orange-500 transition-all duration-300"
                      style={{ height: `${item.expense > 0 ? Math.max(expHeight, 6) : 2}%` }}
                      title={`${t.totalExpenses}: ${formatFCFA(item.expense, lang)}`}
                    />
                  </div>
                </div>

                <div className="text-center">
                  <span
                    className={`block text-[11px] sm:text-xs font-semibold ${
                      isSelected ? 'text-[#0F3D91]' : 'text-slate-500'
                    }`}
                  >
                    {formatShortMonth(item.ym, lang)}
                  </span>
                  <span className="hidden sm:block text-[10px] font-mono tabular-nums text-slate-400">
                    {formatShortFCFA(item.income - item.expense, lang)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
