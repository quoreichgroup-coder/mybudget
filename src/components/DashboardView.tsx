import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Plus,
  Trash2,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { BudgetSettings, CategoryId, Language, Transaction, TransactionType } from '../types';
import {
  TRANSLATIONS,
  formatDateLocalized,
  formatFCFA,
  formatMonthLabel,
  getCategoryById,
  getCategoryLabel,
  getPaymentMethodLabel,
} from '../i18n';
import { CategoryIcon } from './CategoryIcon';
import { ExpenseDonutChart } from './ExpenseDonutChart';

interface DashboardViewProps {
  transactions: Transaction[];
  settings: BudgetSettings;
  isDemo: boolean;
  onQuickAdd: (type: TransactionType) => void;
  onEditTransaction: (tx: Transaction) => void;
  onRequestDelete: (tx: Transaction) => void;
  onViewHistory: () => void;
  onViewExpenses: () => void;
  onOpenSettings: () => void;
  onClearDemo: () => void;
}

export function DashboardView({
  transactions,
  settings,
  isDemo,
  onQuickAdd,
  onEditTransaction,
  onRequestDelete,
  onViewHistory,
  onViewExpenses,
  onOpenSettings,
  onClearDemo,
}: DashboardViewProps) {
  const lang: Language = settings.language;
  const t = TRANSLATIONS[lang];

  // Overall automatic balance calculation
  const totalIncome = transactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalExpense = transactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const availableBalance = totalIncome - totalExpense;

  // Current month stats
  const now = new Date();
  const currentYearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const monthTransactions = transactions.filter((tx) => tx.date.startsWith(currentYearMonth));

  const monthIncome = monthTransactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const monthExpense = monthTransactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const monthNet = monthIncome - monthExpense;
  const savingsRate =
    monthIncome > 0
      ? Math.max(-100, Math.round(((monthIncome - monthExpense) / monthIncome) * 100))
      : 0;

  // Monthly budget progress & alert state
  const limit = settings.monthlyExpenseLimit;
  const rawBudgetPct = limit > 0 ? Math.round((monthExpense / limit) * 100) : 0;
  const budgetPct = Math.min(100, rawBudgetPct);
  const budgetDiff = limit - monthExpense;
  const isOverBudget = limit > 0 && monthExpense > limit;
  const isNearBudget = limit > 0 && !isOverBudget && rawBudgetPct >= 85;

  // Recent transactions sorted by date desc, then createdAt desc
  const recentTransactions = [...transactions]
    .sort((a, b) => (b.date !== a.date ? b.date.localeCompare(a.date) : b.createdAt - a.createdAt))
    .slice(0, 6);

  // Expense distribution by category (current month, fallback to all-time if current month has no expenses)
  const expensePool =
    monthExpense > 0
      ? monthTransactions.filter((tx) => tx.type === 'expense')
      : transactions.filter((tx) => tx.type === 'expense');

  const expensePoolTotal = expensePool.reduce((sum, tx) => sum + tx.amount, 0);

  const categoryTotalsMap = new Map<CategoryId, number>();
  for (const tx of expensePool) {
    categoryTotalsMap.set(tx.category, (categoryTotalsMap.get(tx.category) ?? 0) + tx.amount);
  }

  const topCategories = Array.from(categoryTotalsMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([categoryId, total]) => ({
      category: getCategoryById(categoryId),
      total,
      pct: expensePoolTotal > 0 ? Math.round((total / expensePoolTotal) * 100) : 0,
    }));

  return (
    <div className="space-y-6">
      {/* Visual Budget Warning / Alert System */}
      {(isOverBudget || isNearBudget) && (
        <section
          role={isOverBudget ? 'alert' : 'status'}
          aria-live="polite"
          className={`rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            isOverBudget
              ? 'bg-orange-50 border-orange-300 text-slate-900'
              : 'bg-amber-50/80 border-amber-200 text-slate-900'
          }`}
        >
          <div className="flex items-start gap-3.5 min-w-0">
            <span
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isOverBudget
                  ? 'bg-orange-600 text-white'
                  : 'bg-amber-500 text-white'
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2
                className={`text-sm sm:text-base font-bold ${
                  isOverBudget ? 'text-orange-900' : 'text-amber-950'
                }`}
              >
                {isOverBudget ? t.budgetAlertTitle : t.budgetAlertNearTitle}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <span className="font-mono tabular-nums font-bold text-slate-900">
                  {formatFCFA(monthExpense, lang)}
                </span>{' '}
                / <span className="font-mono tabular-nums">{formatFCFA(limit, lang)}</span>{' '}
                <span className="font-mono tabular-nums font-semibold">({rawBudgetPct}%)</span>
                <span aria-hidden="true" className="mx-1.5">
                  ·
                </span>
                <span
                  className={`font-semibold ${
                    isOverBudget ? 'text-orange-700' : 'text-amber-800'
                  }`}
                >
                  {formatFCFA(Math.abs(budgetDiff), lang)}{' '}
                  {isOverBudget ? t.budgetExceeded : t.budgetRemaining}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onViewExpenses}
              className={`min-h-[40px] px-3.5 py-2 text-xs font-bold rounded-xl transition-colors whitespace-nowrap ${
                isOverBudget
                  ? 'bg-orange-600 hover:bg-orange-700 text-white'
                  : 'bg-amber-600 hover:bg-amber-700 text-white'
              }`}
            >
              {t.budgetAlertViewExpenses}
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              className="min-h-[40px] px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors whitespace-nowrap"
            >
              {t.budgetAlertAdjustLimit}
            </button>
          </div>
        </section>
      )}

      {/* Subtle Demo Hint Bar */}
      {isDemo && transactions.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-white border border-blue-100 rounded-2xl text-sm">
          <p className="text-slate-600">{t.demoBannerText}</p>
          <button
            type="button"
            onClick={onClearDemo}
            className="min-h-[36px] px-3 py-1.5 text-xs font-semibold text-orange-700 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors whitespace-nowrap"
          >
            {t.clearDemoAction}
          </button>
        </div>
      )}

      {/* Hero Row: Dominant Blue Balance Card + Right Quick Actions & Monthly Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Focal Anchor: Available Balance Hero Card */}
        <section className="lg:col-span-7 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B2F75] via-[#0F3D91] to-[#1D4ED8] text-white p-6 sm:p-8 flex flex-col justify-between">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-orange-500/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-sky-400/15 blur-3xl"
          />

          <div className="relative">
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm font-medium text-blue-100">{t.availableBalance}</span>
              <span className="text-xs font-medium text-blue-200">
                {transactions.length}{' '}
                {transactions.length === 1 ? t.transactionSingular : t.transactionsCount}
              </span>
            </div>

            <div className="mt-3">
              <p className="text-3xl sm:text-5xl font-extrabold tracking-tight font-mono tabular-nums break-words">
                {formatFCFA(availableBalance, lang)}
              </p>
              <p className="mt-1.5 text-xs sm:text-sm text-blue-200">{t.allTimeBalance}</p>
            </div>
          </div>

          {/* Automatic Income vs Expense Totals Strip */}
          <div className="relative mt-8 pt-6 border-t border-white/15 grid grid-cols-2 gap-4 sm:gap-6">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-blue-100">
                <ArrowDownLeft className="w-4 h-4 text-sky-300 shrink-0" />
                <span>{t.totalIncome}</span>
              </div>
              <p className="mt-1.5 text-lg sm:text-2xl font-bold font-mono tabular-nums text-white">
                {formatFCFA(totalIncome, lang, '+')}
              </p>
            </div>

            <div className="border-l border-white/15 pl-4 sm:pl-6">
              <div className="flex items-center gap-1.5 text-xs font-medium text-blue-100">
                <ArrowUpRight className="w-4 h-4 text-orange-300 shrink-0" />
                <span>{t.totalExpenses}</span>
              </div>
              <p className="mt-1.5 text-lg sm:text-2xl font-bold font-mono tabular-nums text-orange-200">
                {formatFCFA(totalExpense, lang, '-')}
              </p>
            </div>
          </div>
        </section>

        {/* Right Column: Quick Add Actions + Monthly Budget Progress */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-5">
          {/* Quick Action Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onQuickAdd('income')}
              className="min-h-[60px] px-4 py-3.5 rounded-2xl bg-white border border-slate-200 hover:border-[#1D4ED8] hover:bg-blue-50/50 text-left flex items-center gap-3 transition-all active:scale-[0.98]"
            >
              <span className="w-10 h-10 rounded-xl bg-blue-50 text-[#0F3D91] flex items-center justify-center shrink-0">
                <ArrowDownLeft className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <span className="block text-sm font-bold text-slate-900 truncate">
                  {t.quickIncome}
                </span>
                <span className="block text-xs text-slate-500 truncate">{t.typeIncome}</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onQuickAdd('expense')}
              className="min-h-[60px] px-4 py-3.5 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white text-left flex items-center gap-3 transition-all active:scale-[0.98]"
            >
              <span className="w-10 h-10 rounded-xl bg-white/20 text-white flex items-center justify-center shrink-0">
                <ArrowUpRight className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <span className="block text-sm font-bold text-white truncate">
                  {t.quickExpense}
                </span>
                <span className="block text-xs text-orange-100 truncate">{t.typeExpense}</span>
              </div>
            </button>
          </div>

          {/* Monthly Snapshot & Budget Utilization Card */}
          <section className="flex-1 bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900">
                {formatMonthLabel(currentYearMonth, lang)}
              </h2>
              <span className="text-xs font-medium text-slate-500">{t.thisMonth}</span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <span className="text-xs text-slate-500 block">{t.netThisMonth}</span>
                <p
                  className={`mt-1 text-lg font-bold font-mono tabular-nums ${
                    monthNet >= 0 ? 'text-[#0F3D91]' : 'text-orange-600'
                  }`}
                >
                  {formatFCFA(monthNet, lang, monthNet > 0 ? '+' : monthNet < 0 ? '-' : undefined)}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">{t.savingsRate}</span>
                <p className="mt-1 text-lg font-bold font-mono tabular-nums text-slate-900 flex items-center gap-1.5">
                  {savingsRate >= 0 ? (
                    <TrendingUp className="w-4 h-4 text-[#1D4ED8]" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-orange-600" />
                  )}
                  <span>{savingsRate}%</span>
                </p>
              </div>
            </div>

            {limit > 0 && (
              <div className="mt-5 pt-4 border-t border-slate-100">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-700 inline-flex items-center gap-1.5">
                    {isOverBudget && (
                      <AlertTriangle className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                    )}
                    <span>{t.monthlyBudget}</span>
                  </span>
                  <span
                    className={`font-mono tabular-nums font-bold ${
                      isOverBudget ? 'text-orange-600' : 'text-slate-900'
                    }`}
                  >
                    {rawBudgetPct}% {t.budgetUsed}
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isOverBudget
                        ? 'bg-orange-600'
                        : budgetPct >= 85
                          ? 'bg-amber-500'
                          : 'bg-[#1D4ED8]'
                    }`}
                    style={{ width: `${budgetPct}%` }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-mono tabular-nums">
                    {formatFCFA(monthExpense, lang)} / {formatFCFA(limit, lang)}
                  </span>
                  <span
                    className={`font-semibold truncate ${
                      budgetDiff >= 0 ? 'text-[#0F3D91]' : 'text-orange-600'
                    }`}
                  >
                    {formatFCFA(Math.abs(budgetDiff), lang)}{' '}
                    {budgetDiff >= 0 ? t.budgetRemaining : t.budgetExceeded}
                  </span>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Main Content Split: Expense Distribution Donut + Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recent Transactions */}
        <section className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/80 overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
            <h2 className="text-base font-bold text-slate-900">{t.recentTransactions}</h2>
            <button
              type="button"
              onClick={onViewHistory}
              className="min-h-[36px] inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:text-[#0F3D91] transition-colors whitespace-nowrap"
            >
              <span>{t.seeAll}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center mx-auto mb-3">
                <Wallet className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">{t.noTransactionsTitle}</h3>
              <p className="mt-1 text-xs text-slate-500 max-w-xs mx-auto">{t.noTransactionsDesc}</p>
              <button
                type="button"
                onClick={() => onQuickAdd('income')}
                className="mt-5 min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#0F3D91] hover:bg-[#1D4ED8] rounded-xl transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>{t.addFirstTransaction}</span>
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentTransactions.map((tx) => {
                const isIncome = tx.type === 'income';
                return (
                  <li
                    key={tx.id}
                    className="px-4 sm:px-6 py-3 flex items-center justify-between gap-2 hover:bg-slate-50/80 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onEditTransaction(tx)}
                      className="flex-1 min-w-0 min-h-[48px] flex items-center gap-3 text-left"
                    >
                      <span
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isIncome
                            ? 'bg-blue-50 text-[#0F3D91]'
                            : 'bg-orange-50 text-orange-600'
                        }`}
                      >
                        <CategoryIcon category={tx.category} className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {tx.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 truncate">
                          <span>{getCategoryLabel(tx.category, lang)}</span>
                          <span aria-hidden="true" className="mx-1.5">
                            ·
                          </span>
                          <span>{formatDateLocalized(tx.date, lang)}</span>
                          <span aria-hidden="true" className="mx-1.5 hidden sm:inline">
                            ·
                          </span>
                          <span className="hidden sm:inline">
                            {getPaymentMethodLabel(tx.paymentMethod, lang)}
                          </span>
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditTransaction(tx)}
                        className="text-right py-1"
                      >
                        <span
                          className={`block text-sm font-bold font-mono tabular-nums ${
                            isIncome ? 'text-[#0F3D91]' : 'text-orange-600'
                          }`}
                        >
                          {formatFCFA(tx.amount, lang, isIncome ? '+' : '-')}
                        </span>
                        <span className="block text-[11px] text-slate-400">
                          {isIncome ? t.typeIncome : t.typeExpense}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRequestDelete(tx)}
                        aria-label={t.deleteBtn}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-orange-600 hover:bg-orange-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Expense Breakdown Donut Chart by Category */}
        <section className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-5">
            <h2 className="text-base font-bold text-slate-900">{t.categoryBreakdown}</h2>
            <span className="text-xs font-medium text-slate-500">
              {monthExpense > 0 ? t.thisMonth : t.allPeriods}
            </span>
          </div>

          {topCategories.length === 0 ? (
            <p className="text-xs text-slate-500 py-10 text-center">{t.noDataForChart}</p>
          ) : (
            <ExpenseDonutChart
              slices={topCategories}
              totalAmount={expensePoolTotal}
              centerLabel={t.totalExpenses}
              lang={lang}
              compact
            />
          )}
        </section>
      </div>
    </div>
  );
}
