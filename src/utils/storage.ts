import { BudgetSettings, Language, Transaction } from '../types';
import { getCategoryLabel, getPaymentMethodLabel, toISODate } from '../i18n';

const TRANSACTIONS_KEY = 'mybudget_transactions_v1';
const SETTINGS_KEY = 'mybudget_settings_v1';
const DEMO_FLAG_KEY = 'mybudget_is_demo_v1';

export function buildSampleTransactions(): Transaction[] {
  const now = new Date();
  const makeDate = (daysAgo: number) => {
    const d = new Date(now.getFullYear(), now.getMonth(), Math.max(1, now.getDate() - daysAgo));
    return toISODate(d);
  };
  const makePrevMonthDate = (monthsAgo: number, day: number) => {
    const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, day);
    return toISODate(d);
  };

  return [
    {
      id: 'sample-1',
      type: 'income',
      amount: 350000,
      title: 'Salaire mensuel / Monthly Salary',
      category: 'salary',
      date: makeDate(Math.min(now.getDate() - 1, 20)),
      paymentMethod: 'transfer',
      note: 'Virement principal',
      createdAt: Date.now() - 86400000 * 10,
    },
    {
      id: 'sample-2',
      type: 'expense',
      amount: 95000,
      title: 'Loyer appartement / Rent',
      category: 'housing',
      date: makeDate(Math.min(now.getDate() - 1, 18)),
      paymentMethod: 'mobile_money',
      note: 'Paiement mensuel',
      createdAt: Date.now() - 86400000 * 9,
    },
    {
      id: 'sample-3',
      type: 'income',
      amount: 85000,
      title: 'Prestation design / Freelance',
      category: 'freelance',
      date: makeDate(Math.min(now.getDate() - 1, 12)),
      paymentMethod: 'mobile_money',
      createdAt: Date.now() - 86400000 * 6,
    },
    {
      id: 'sample-4',
      type: 'expense',
      amount: 32500,
      title: 'Courses & Marché / Groceries',
      category: 'food',
      date: makeDate(Math.min(now.getDate() - 1, 7)),
      paymentMethod: 'cash',
      createdAt: Date.now() - 86400000 * 4,
    },
    {
      id: 'sample-5',
      type: 'expense',
      amount: 18500,
      title: 'Pharmacie & Soins / Pharmacy',
      category: 'health',
      date: makeDate(Math.min(now.getDate() - 1, 5)),
      paymentMethod: 'mobile_money',
      createdAt: Date.now() - 86400000 * 4,
    },
    {
      id: 'sample-6',
      type: 'expense',
      amount: 25000,
      title: 'Formation en ligne / Online Course',
      category: 'education',
      date: makeDate(Math.min(now.getDate() - 1, 3)),
      paymentMethod: 'card',
      createdAt: Date.now() - 86400000 * 3,
    },
    {
      id: 'sample-7',
      type: 'expense',
      amount: 15000,
      title: 'Carburant & Transport / Fuel',
      category: 'transport',
      date: makeDate(1),
      paymentMethod: 'cash',
      createdAt: Date.now() - 86400000 * 1,
    },
    {
      id: 'sample-8',
      type: 'expense',
      amount: 12000,
      title: 'Cinéma & Sortie / Cinema',
      category: 'leisure',
      date: makeDate(0),
      paymentMethod: 'mobile_money',
      createdAt: Date.now() - 3600000 * 2,
    },
    // Previous months for rich 6-month chart history
    {
      id: 'sample-prev-1',
      type: 'income',
      amount: 350000,
      title: 'Salaire mensuel / Salary',
      category: 'salary',
      date: makePrevMonthDate(1, 2),
      paymentMethod: 'transfer',
      createdAt: Date.now() - 86400000 * 35,
    },
    {
      id: 'sample-prev-2',
      type: 'expense',
      amount: 245000,
      title: 'Dépenses du mois / Monthly Expenses',
      category: 'housing',
      date: makePrevMonthDate(1, 14),
      paymentMethod: 'mobile_money',
      createdAt: Date.now() - 86400000 * 30,
    },
    {
      id: 'sample-prev-3',
      type: 'income',
      amount: 390000,
      title: 'Salaire & Prime / Salary & Bonus',
      category: 'salary',
      date: makePrevMonthDate(2, 3),
      paymentMethod: 'transfer',
      createdAt: Date.now() - 86400000 * 65,
    },
    {
      id: 'sample-prev-4',
      type: 'expense',
      amount: 270000,
      title: 'Charges & Alimentation / Living Costs',
      category: 'food',
      date: makePrevMonthDate(2, 18),
      paymentMethod: 'cash',
      createdAt: Date.now() - 86400000 * 60,
    },
  ];
}

export function loadInitialTransactions(): { transactions: Transaction[]; isDemo: boolean } {
  try {
    const raw = localStorage.getItem(TRANSACTIONS_KEY);
    if (raw === null) {
      const seeded = buildSampleTransactions();
      localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(seeded));
      localStorage.setItem(DEMO_FLAG_KEY, 'true');
      return { transactions: seeded, isDemo: true };
    }
    const parsed = JSON.parse(raw);
    const isDemo = localStorage.getItem(DEMO_FLAG_KEY) === 'true';
    if (Array.isArray(parsed)) {
      return { transactions: parsed, isDemo };
    }
    return { transactions: [], isDemo: false };
  } catch {
    return { transactions: [], isDemo: false };
  }
}

export function saveTransactions(transactions: Transaction[], markNonDemo = false): void {
  try {
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
    if (markNonDemo) {
      localStorage.setItem(DEMO_FLAG_KEY, 'false');
    }
  } catch {
    // Ignore quota errors gracefully
  }
}

export function setDemoFlag(isDemo: boolean): void {
  try {
    localStorage.setItem(DEMO_FLAG_KEY, isDemo ? 'true' : 'false');
  } catch {
    // Ignore storage errors
  }
}

export function loadSettings(): BudgetSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      return { language: 'fr', monthlyExpenseLimit: 250000 };
    }
    const parsed = JSON.parse(raw);
    return {
      language: parsed.language === 'en' ? 'en' : 'fr',
      monthlyExpenseLimit:
        typeof parsed.monthlyExpenseLimit === 'number' && parsed.monthlyExpenseLimit >= 0
          ? parsed.monthlyExpenseLimit
          : 250000,
    };
  } catch {
    return { language: 'fr', monthlyExpenseLimit: 250000 };
  }
}

export function saveSettings(settings: BudgetSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

export function exportTransactionsToCSV(transactions: Transaction[], lang: Language): void {
  const headers =
    lang === 'fr'
      ? ['Date', 'Type', 'Libellé', 'Catégorie', 'Moyen de paiement', 'Montant (FCFA)', 'Note']
      : ['Date', 'Type', 'Description', 'Category', 'Payment Method', 'Amount (FCFA)', 'Note'];

  const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;

  const rows = transactions.map((tx) => {
    const typeLabel =
      tx.type === 'income'
        ? lang === 'fr'
          ? 'Revenu'
          : 'Income'
        : lang === 'fr'
          ? 'Dépense'
          : 'Expense';
    const signedAmount = tx.type === 'income' ? tx.amount : -tx.amount;
    return [
      tx.date,
      typeLabel,
      escapeCsv(tx.title),
      escapeCsv(getCategoryLabel(tx.category, lang)),
      escapeCsv(getPaymentMethodLabel(tx.paymentMethod, lang)),
      String(signedAmount),
      escapeCsv(tx.note ?? ''),
    ].join(',');
  });

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `mybudget-${toISODate(new Date())}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportTransactionsToJSON(transactions: Transaction[], settings: BudgetSettings): void {
  const payload = {
    app: 'MyBudget',
    exportedAt: new Date().toISOString(),
    settings,
    transactions,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `mybudget-backup-${toISODate(new Date())}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseImportedJSON(text: string): Transaction[] | null {
  try {
    const parsed = JSON.parse(text);
    const list = Array.isArray(parsed) ? parsed : parsed?.transactions;
    if (!Array.isArray(list)) return null;
    const valid: Transaction[] = [];
    for (const item of list) {
      if (
        item &&
        (item.type === 'income' || item.type === 'expense') &&
        typeof item.amount === 'number' &&
        item.amount > 0 &&
        typeof item.title === 'string' &&
        typeof item.date === 'string'
      ) {
        valid.push({
          id: typeof item.id === 'string' ? item.id : crypto.randomUUID(),
          type: item.type,
          amount: Math.round(item.amount),
          title: item.title.trim(),
          category: item.category || (item.type === 'income' ? 'other_income' : 'other_expense'),
          date: item.date,
          paymentMethod: item.paymentMethod || 'cash',
          note: typeof item.note === 'string' ? item.note : undefined,
          createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
        });
      }
    }
    return valid;
  } catch {
    return null;
  }
}
