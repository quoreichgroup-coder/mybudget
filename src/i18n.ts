import { CategoryConfig, CategoryId, Language, PaymentMethod } from './types';

export const CATEGORIES: CategoryConfig[] = [
  // Income
  { id: 'salary', type: 'income', labelFr: 'Salaire', labelEn: 'Salary', color: '#0F3D91' },
  { id: 'freelance', type: 'income', labelFr: 'Freelance', labelEn: 'Freelance', color: '#1D4ED8' },
  { id: 'business', type: 'income', labelFr: 'Commerce', labelEn: 'Business', color: '#0284C7' },
  { id: 'gift', type: 'income', labelFr: 'Cadeau & Aide', labelEn: 'Gift & Bonus', color: '#0EA5E9' },
  { id: 'other_income', type: 'income', labelFr: 'Autre revenu', labelEn: 'Other Income', color: '#3B82F6' },

  // Expenses (7 core categories: alimentation, transport, logement, santé, éducation, loisirs, autres)
  { id: 'food', type: 'expense', labelFr: 'Alimentation', labelEn: 'Food', color: '#F97316' },
  { id: 'transport', type: 'expense', labelFr: 'Transport', labelEn: 'Transport', color: '#FB923C' },
  { id: 'housing', type: 'expense', labelFr: 'Logement', labelEn: 'Housing', color: '#0F3D91' },
  { id: 'health', type: 'expense', labelFr: 'Santé', labelEn: 'Health', color: '#EA580C' },
  { id: 'education', type: 'expense', labelFr: 'Éducation', labelEn: 'Education', color: '#2563EB' },
  { id: 'leisure', type: 'expense', labelFr: 'Loisirs', labelEn: 'Leisure', color: '#0284C7' },
  { id: 'other_expense', type: 'expense', labelFr: 'Autres', labelEn: 'Other', color: '#64748B' },
];

export function getCategoryById(id: CategoryId): CategoryConfig {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];
}

export function getCategoryLabel(id: CategoryId, lang: Language): string {
  const cat = getCategoryById(id);
  return lang === 'fr' ? cat.labelFr : cat.labelEn;
}

export const PAYMENT_METHODS: { id: PaymentMethod; labelFr: string; labelEn: string }[] = [
  { id: 'mobile_money', labelFr: 'Mobile Money', labelEn: 'Mobile Money' },
  { id: 'cash', labelFr: 'Espèces', labelEn: 'Cash' },
  { id: 'card', labelFr: 'Carte bancaire', labelEn: 'Bank Card' },
  { id: 'transfer', labelFr: 'Virement', labelEn: 'Bank Transfer' },
];

export function getPaymentMethodLabel(method: PaymentMethod, lang: Language): string {
  const found = PAYMENT_METHODS.find((m) => m.id === method);
  if (!found) return method;
  return lang === 'fr' ? found.labelFr : found.labelEn;
}

export function formatFCFA(amount: number, lang: Language, showSign?: '+' | '-'): string {
  const absVal = Math.round(Math.abs(amount));
  const locale = lang === 'fr' ? 'fr-FR' : 'en-US';
  const formatted = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 0,
  }).format(absVal);

  const prefix = showSign ? `${showSign} ` : amount < 0 ? '- ' : '';
  return `${prefix}${formatted} FCFA`;
}

export function formatShortFCFA(amount: number, lang: Language): string {
  const absVal = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (absVal >= 1_000_000) {
    const val = (absVal / 1_000_000).toFixed(1).replace(/\.0$/, '');
    return `${sign}${lang === 'fr' ? val.replace('.', ',') : val}M`;
  }
  if (absVal >= 1_000) {
    const val = Math.round(absVal / 1_000);
    return `${sign}${val}k`;
  }
  return `${sign}${Math.round(absVal)}`;
}

export function formatDateLocalized(dateStr: string, lang: Language): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return dateStr;
  const date = new Date(year, month - 1, day);
  const locale = lang === 'fr' ? 'fr-FR' : 'en-US';
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateGroupHeader(dateStr: string, lang: Language): string {
  const today = new Date();
  const todayStr = toISODate(today);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = toISODate(yesterday);

  if (dateStr === todayStr) {
    return lang === 'fr' ? "Aujourd'hui" : 'Today';
  }
  if (dateStr === yesterdayStr) {
    return lang === 'fr' ? 'Hier' : 'Yesterday';
  }

  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return dateStr;
  const date = new Date(year, month - 1, day);
  const locale = lang === 'fr' ? 'fr-FR' : 'en-US';
  const formatted = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function formatMonthLabel(yearMonth: string, lang: Language): string {
  const [year, month] = yearMonth.split('-').map(Number);
  if (!year || !month) return yearMonth;
  const date = new Date(year, month - 1, 1);
  const locale = lang === 'fr' ? 'fr-FR' : 'en-US';
  const str = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(date);
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function formatShortMonth(yearMonth: string, lang: Language): string {
  const [year, month] = yearMonth.split('-').map(Number);
  if (!year || !month) return yearMonth;
  const date = new Date(year, month - 1, 1);
  const locale = lang === 'fr' ? 'fr-FR' : 'en-US';
  const str = new Intl.DateTimeFormat(locale, { month: 'short' }).format(date);
  return str.replace('.', '').charAt(0).toUpperCase() + str.replace('.', '').slice(1);
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const TRANSLATIONS = {
  fr: {
    appName: 'MyBudget',
    navDashboard: 'Accueil',
    navHistory: 'Historique',
    navAnalytics: 'Analyses',
    navSettings: 'Données',
    addTransactionBtn: 'Ajouter',
    newTransactionTitle: 'Nouvelle transaction',
    editTransactionTitle: 'Modifier la transaction',
    availableBalance: 'Solde disponible',
    allTimeBalance: 'Calcul automatique du solde global',
    totalIncome: 'Revenus',
    totalExpenses: 'Dépenses',
    thisMonth: 'Ce mois',
    allPeriods: 'Toutes périodes',
    addIncome: 'Ajouter un revenu',
    addExpense: 'Ajouter une dépense',
    quickIncome: '+ Revenu',
    quickExpense: '+ Dépense',
    monthlyBudget: 'Objectif mensuel de dépenses',
    budgetRemaining: 'restant sur votre budget mensuel',
    budgetExceeded: 'au-dessus de votre budget mensuel',
    budgetUsed: 'utilisé',
    budgetAlertTitle: 'Alerte : plafond mensuel de dépenses dépassé',
    budgetAlertNearTitle: 'Attention : plafond mensuel bientôt atteint',
    budgetAlertViewExpenses: 'Voir les dépenses',
    budgetAlertAdjustLimit: 'Ajuster le plafond',
    recentTransactions: 'Transactions récentes',
    seeAll: 'Tout voir',
    topSpendingCategories: 'Principales dépenses',
    savingsRate: "Taux d'épargne",
    netThisMonth: 'Solde net du mois',
    transactionsCount: 'opérations',
    transactionSingular: 'opération',

    // Form
    typeExpense: 'Dépense',
    typeIncome: 'Revenu',
    amountLabel: 'Montant (FCFA)',
    amountPlaceholder: 'Ex: 15 000',
    quickAmounts: 'Montants rapides',
    titleLabel: 'Libellé',
    titlePlaceholderExpense: 'Ex: Courses au marché, Carburant...',
    titlePlaceholderIncome: 'Ex: Salaire mensuel, Prestation...',
    categoryLabel: 'Catégorie',
    dateLabel: 'Date',
    paymentMethodLabel: 'Moyen de paiement',
    noteLabel: 'Note (optionnel)',
    notePlaceholder: 'Détail supplémentaire...',
    saveBtn: 'Enregistrer',
    updateBtn: 'Mettre à jour',
    cancelBtn: 'Annuler',
    deleteBtn: 'Supprimer',
    amountError: 'Veuillez saisir un montant supérieur à 0 FCFA.',
    titleError: 'Veuillez saisir un libellé.',

    // History
    historyTitle: 'Historique des transactions',
    historySubtitle: 'Recherchez, filtrez et gérez vos revenus et dépenses',
    searchPlaceholder: 'Rechercher par description, catégorie ou note...',
    searchLabel: 'Rechercher une transaction',
    categoryFilterLabel: 'Filtrer par catégorie',
    resultsFound: 'transactions trouvées',
    resultFoundSingular: 'transaction trouvée',
    filterAll: 'Tout',
    filterIncome: 'Revenus',
    filterExpense: 'Dépenses',
    allCategories: 'Toutes les catégories',
    allMonths: 'Tous les mois',
    filteredTotal: 'Solde filtré',
    noTransactionsTitle: 'Aucune transaction enregistrée',
    noTransactionsDesc: 'Commencez par ajouter un revenu ou une dépense pour suivre votre solde en FCFA.',
    noResultsTitle: 'Aucun résultat trouvé',
    noResultsDesc: 'Essayez de modifier vos filtres ou votre recherche.',
    resetFilters: 'Réinitialiser les filtres',
    addFirstTransaction: 'Ajouter une transaction',

    // Analytics
    analyticsTitle: 'Analyses financières',
    analyticsSubtitle: 'Visualisez vos flux en FCFA mois par mois et par catégorie',
    cashflow6Months: 'Évolution sur 6 mois',
    categoryBreakdown: 'Répartition par catégorie',
    monthlySummary: 'Bilan du mois',
    averageExpense: 'Dépense moyenne',
    largestExpense: 'Plus grosse dépense',
    noDataForChart: 'Ajoutez des transactions pour afficher vos graphiques.',

    // Settings
    settingsTitle: 'Préférences & Données locales',
    settingsSubtitle: 'Sauvegarde 100 % locale sur cet appareil, sans création de compte',
    languageSection: 'Langue de l’interface',
    languageDesc: 'Basculez instantanément entre le français et l’anglais.',
    budgetLimitSection: 'Plafond mensuel de dépenses',
    budgetLimitDesc: 'Définissez une limite mensuelle en FCFA pour suivre votre consommation sur l’accueil.',
    budgetLimitPlaceholder: 'Ex: 200 000',
    saveLimitBtn: 'Appliquer',
    limitSaved: 'Plafond mensuel mis à jour.',
    storageSection: 'Sauvegarde locale',
    storageInfo: 'Vos transactions sont stockées uniquement dans votre navigateur (localStorage). Aucune donnée n’est envoyée sur un serveur externe.',
    storedRecords: 'Opérations enregistrées',
    exportCsvBtn: 'Exporter en CSV',
    exportJsonBtn: 'Sauvegarder (JSON)',
    importJsonBtn: 'Importer (JSON)',
    clearDemoHint: 'Réinitialisation',
    resetAllBtn: 'Tout effacer',
    loadSampleBtn: 'Charger des exemples',
    importSuccess: 'Sauvegarde importée avec succès.',
    importError: 'Fichier JSON invalide.',
    exportCsvSuccess: 'Fichier CSV téléchargé.',
    exportJsonSuccess: 'Sauvegarde JSON téléchargée.',

    // Dialogs & Toasts
    confirmDeleteTitle: 'Supprimer cette transaction ?',
    confirmDeleteDesc: 'Cette action retirera définitivement cette opération de votre historique et recalculera votre solde.',
    confirmResetTitle: 'Effacer toutes les données ?',
    confirmResetDesc: 'Toutes vos transactions locales seront supprimées et votre solde reviendra à 0 FCFA.',
    confirmBtn: 'Confirmer',
    toastAdded: 'Transaction enregistrée.',
    toastUpdated: 'Transaction mise à jour.',
    toastDeleted: 'Transaction supprimée.',
    toastCleared: 'Toutes les transactions ont été effacées.',
    toastSampleLoaded: 'Exemples chargés avec succès.',
    demoBannerText: 'Données d’exemple chargées pour démarrer rapidement.',
    clearDemoAction: 'Partir de zéro',
  },
  en: {
    appName: 'MyBudget',
    navDashboard: 'Home',
    navHistory: 'History',
    navAnalytics: 'Insights',
    navSettings: 'Data',
    addTransactionBtn: 'Add',
    newTransactionTitle: 'New Transaction',
    editTransactionTitle: 'Edit Transaction',
    availableBalance: 'Available Balance',
    allTimeBalance: 'Auto-calculated overall balance',
    totalIncome: 'Income',
    totalExpenses: 'Expenses',
    thisMonth: 'This month',
    allPeriods: 'All time',
    addIncome: 'Add Income',
    addExpense: 'Add Expense',
    quickIncome: '+ Income',
    quickExpense: '+ Expense',
    monthlyBudget: 'Monthly Expense Budget',
    budgetRemaining: 'left in your monthly budget',
    budgetExceeded: 'over your monthly budget',
    budgetUsed: 'used',
    budgetAlertTitle: 'Alert: Monthly expense limit exceeded',
    budgetAlertNearTitle: 'Heads up: Approaching monthly expense limit',
    budgetAlertViewExpenses: 'View Expenses',
    budgetAlertAdjustLimit: 'Adjust Limit',
    recentTransactions: 'Recent Transactions',
    seeAll: 'View all',
    topSpendingCategories: 'Top Spending',
    savingsRate: 'Savings Rate',
    netThisMonth: 'Monthly Net',
    transactionsCount: 'entries',
    transactionSingular: 'entry',

    // Form
    typeExpense: 'Expense',
    typeIncome: 'Income',
    amountLabel: 'Amount (FCFA)',
    amountPlaceholder: 'e.g. 15,000',
    quickAmounts: 'Quick amounts',
    titleLabel: 'Description',
    titlePlaceholderExpense: 'e.g. Market groceries, Fuel...',
    titlePlaceholderIncome: 'e.g. Monthly salary, Client project...',
    categoryLabel: 'Category',
    dateLabel: 'Date',
    paymentMethodLabel: 'Payment Method',
    noteLabel: 'Note (optional)',
    notePlaceholder: 'Additional detail...',
    saveBtn: 'Save',
    updateBtn: 'Update',
    cancelBtn: 'Cancel',
    deleteBtn: 'Delete',
    amountError: 'Please enter an amount greater than 0 FCFA.',
    titleError: 'Please enter a description.',

    // History
    historyTitle: 'Transaction History',
    historySubtitle: 'Search, filter, and manage your income and expenses',
    searchPlaceholder: 'Search by description, category, or note...',
    searchLabel: 'Search transactions',
    categoryFilterLabel: 'Filter by category',
    resultsFound: 'matching transactions',
    resultFoundSingular: 'matching transaction',
    filterAll: 'All',
    filterIncome: 'Income',
    filterExpense: 'Expenses',
    allCategories: 'All categories',
    allMonths: 'All months',
    filteredTotal: 'Filtered Net',
    noTransactionsTitle: 'No transactions yet',
    noTransactionsDesc: 'Start by adding an income or expense to track your balance in FCFA.',
    noResultsTitle: 'No matching transactions',
    noResultsDesc: 'Try adjusting your filters or search query.',
    resetFilters: 'Reset filters',
    addFirstTransaction: 'Add Transaction',

    // Analytics
    analyticsTitle: 'Financial Insights',
    analyticsSubtitle: 'Track your FCFA cashflow month by month and by category',
    cashflow6Months: '6-Month Cashflow',
    categoryBreakdown: 'Category Breakdown',
    monthlySummary: 'Monthly Summary',
    averageExpense: 'Average Expense',
    largestExpense: 'Largest Expense',
    noDataForChart: 'Add transactions to view your charts.',

    // Settings
    settingsTitle: 'Preferences & Local Data',
    settingsSubtitle: '100% local storage on this device, no account required',
    languageSection: 'Interface Language',
    languageDesc: 'Switch instantly between French and English.',
    budgetLimitSection: 'Monthly Expense Target',
    budgetLimitDesc: 'Set a monthly FCFA limit to track budget usage on the home dashboard.',
    budgetLimitPlaceholder: 'e.g. 200,000',
    saveLimitBtn: 'Apply',
    limitSaved: 'Monthly target updated.',
    storageSection: 'Local Storage',
    storageInfo: 'Your transactions are stored strictly in your browser (localStorage). Nothing is uploaded to an external server.',
    storedRecords: 'Saved records',
    exportCsvBtn: 'Export CSV',
    exportJsonBtn: 'Backup (JSON)',
    importJsonBtn: 'Import (JSON)',
    clearDemoHint: 'Reset Data',
    resetAllBtn: 'Clear All',
    loadSampleBtn: 'Load Sample Data',
    importSuccess: 'Backup imported successfully.',
    importError: 'Invalid JSON backup file.',
    exportCsvSuccess: 'CSV file downloaded.',
    exportJsonSuccess: 'JSON backup downloaded.',

    // Dialogs & Toasts
    confirmDeleteTitle: 'Delete this transaction?',
    confirmDeleteDesc: 'This will permanently remove the entry from your history and recalculate your balance.',
    confirmResetTitle: 'Erase all local data?',
    confirmResetDesc: 'All locally saved transactions will be permanently removed and your balance will reset to 0 FCFA.',
    confirmBtn: 'Confirm',
    toastAdded: 'Transaction saved.',
    toastUpdated: 'Transaction updated.',
    toastDeleted: 'Transaction deleted.',
    toastCleared: 'All transactions cleared.',
    toastSampleLoaded: 'Sample transactions loaded.',
    demoBannerText: 'Starter sample data loaded so you can explore immediately.',
    clearDemoAction: 'Start from zero',
  },
} as const;
