import { useEffect, useState } from 'react';
import {
  BarChart3,
  Clock,
  Home,
  Plus,
  SlidersHorizontal,
} from 'lucide-react';
import { BudgetSettings, Language, TabView, Transaction, TransactionType } from './types';
import { TRANSLATIONS } from './i18n';
import {
  buildSampleTransactions,
  loadInitialTransactions,
  loadSettings,
  saveSettings,
  saveTransactions,
  setDemoFlag,
} from './utils/storage';
import { DashboardView } from './components/DashboardView';
import { HistoryView } from './components/HistoryView';
import { AnalyticsView } from './components/AnalyticsView';
import { SettingsView } from './components/SettingsView';
import { TransactionModal } from './components/TransactionModal';
import { ConfirmDialog } from './components/ConfirmDialog';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

export default function App() {
  const [initialData] = useState(() => loadInitialTransactions());
  const [transactions, setTransactions] = useState<Transaction[]>(initialData.transactions);
  const [isDemo, setIsDemo] = useState<boolean>(initialData.isDemo);
  const [settings, setSettings] = useState<BudgetSettings>(() => loadSettings());
  const [activeTab, setActiveTab] = useState<TabView>('dashboard');
  const [historyInitialType, setHistoryInitialType] = useState<'all' | TransactionType>('all');

  // Transaction Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [modalInitialType, setModalInitialType] = useState<TransactionType>('expense');
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  // Confirmation Dialog State
  const [deleteTarget, setDeleteTarget] = useState<Transaction | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  // Subtle Toast Notification
  const [toast, setToast] = useState<string | null>(null);

  const lang = settings.language;
  const t = TRANSLATIONS[lang];

  const notify = (message: string) => {
    setToast(message);
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Keep <html lang> synced with selected language
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Keep localStorage synced across multiple browser tabs
  useEffect(() => {
    const onStorage = () => {
      const latest = loadInitialTransactions();
      setTransactions(latest.transactions);
      setIsDemo(latest.isDemo);
      setSettings(loadSettings());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const persistTransactions = (next: Transaction[], markNonDemo = true) => {
    setTransactions(next);
    saveTransactions(next, markNonDemo);
    if (markNonDemo) {
      setIsDemo(false);
    }
  };

  const handleChangeLanguage = (nextLang: Language) => {
    const nextSettings: BudgetSettings = { ...settings, language: nextLang };
    setSettings(nextSettings);
    saveSettings(nextSettings);
  };

  const handleUpdateMonthlyLimit = (limit: number) => {
    const nextSettings: BudgetSettings = { ...settings, monthlyExpenseLimit: limit };
    setSettings(nextSettings);
    saveSettings(nextSettings);
  };

  const openAddModal = (type: TransactionType = 'expense') => {
    setEditingTx(null);
    setModalInitialType(type);
    setModalOpen(true);
  };

  const openEditModal = (tx: Transaction) => {
    setEditingTx(tx);
    setModalInitialType(tx.type);
    setModalOpen(true);
  };

  const handleSaveTransaction = (
    payload: Omit<Transaction, 'id' | 'createdAt'>,
    existingId?: string
  ) => {
    if (existingId) {
      const next = transactions.map((tx) =>
        tx.id === existingId ? { ...tx, ...payload } : tx
      );
      persistTransactions(next, true);
      notify(t.toastUpdated);
    } else {
      const created: Transaction = {
        ...payload,
        id:
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `tx-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        createdAt: Date.now(),
      };
      persistTransactions([created, ...transactions], true);
      notify(t.toastAdded);
    }
    setModalOpen(false);
    setEditingTx(null);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const next = transactions.filter((tx) => tx.id !== deleteTarget.id);
    persistTransactions(next, true);
    setDeleteTarget(null);
    setModalOpen(false);
    setEditingTx(null);
    notify(t.toastDeleted);
  };

  const handleConfirmResetAll = () => {
    persistTransactions([], true);
    setResetConfirmOpen(false);
    notify(t.toastCleared);
  };

  const handleClearDemo = () => {
    persistTransactions([], true);
    notify(t.toastCleared);
  };

  const handleLoadSampleData = () => {
    const sample = buildSampleTransactions();
    setTransactions(sample);
    saveTransactions(sample, false);
    setDemoFlag(true);
    setIsDemo(true);
    notify(t.toastSampleLoaded);
  };

  const handleImportTransactions = (imported: Transaction[]) => {
    persistTransactions(imported, true);
  };

  const navItems: { id: TabView; label: string }[] = [
    { id: 'dashboard', label: t.navDashboard },
    { id: 'history', label: t.navHistory },
    { id: 'analytics', label: t.navAnalytics },
    { id: 'settings', label: t.navSettings },
  ];

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-slate-900 flex flex-col">
      <OfflineIndicator lang={lang} />

      {/* Desktop Top Bar (Strict 3-Zone Contract: Brand — 4 Single-Line Links — 1 Primary CTA) */}
      <header className="hidden md:block bg-white border-b border-slate-200/80 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="text-xl font-extrabold tracking-tight text-[#0F3D91] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded-lg"
          >
            My<span className="text-orange-600">Budget</span>
          </button>

          <nav className="flex items-center gap-8" aria-label="Primary">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'text-[#0F3D91]' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 bottom-0 h-0.5 bg-orange-600 rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => openAddModal('expense')}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            <span>{t.addTransactionBtn}</span>
          </button>
        </div>
      </header>

      {/* Mobile Compact Header (non-sticky so sticky height stays strictly under 15% cap) */}
      <header className="md:hidden bg-white border-b border-slate-200/80 px-4 h-14 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('dashboard')}
          className="text-lg font-extrabold tracking-tight text-[#0F3D91] whitespace-nowrap shrink-0"
        >
          My<span className="text-orange-600">Budget</span>
        </button>

        {/* Mobile Quick Actions: Install PWA + FR / EN Switcher */}
        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton
            lang={lang}
            variant="compact"
            onInstalled={() =>
              notify(
                lang === 'fr'
                  ? 'MyBudget installé sur votre appareil.'
                  : 'MyBudget installed on your device.'
              )
            }
          />
          <div
            className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg"
            role="group"
            aria-label="Language"
          >
            <button
              type="button"
              onClick={() => handleChangeLanguage('fr')}
              className={`min-h-[34px] min-w-[38px] px-2.5 text-xs font-bold rounded-md transition-colors ${
                lang === 'fr' ? 'bg-[#0F3D91] text-white' : 'text-slate-600'
              }`}
            >
              FR
            </button>
            <button
              type="button"
              onClick={() => handleChangeLanguage('en')}
              className={`min-h-[34px] min-w-[38px] px-2.5 text-xs font-bold rounded-md transition-colors ${
                lang === 'en' ? 'bg-[#0F3D91] text-white' : 'text-slate-600'
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-28 md:pb-12">
        {/* Desktop Inline Workspace Bar */}
        <div className="hidden md:flex items-center justify-between gap-4 mb-5">
          <p className="text-xs font-medium text-slate-500">
            {lang === 'fr'
              ? 'Devise : FCFA · Sauvegarde locale automatique · Mode hors connexion actif'
              : 'Currency: FCFA · Automatic local storage · Offline mode ready'}
          </p>
          <div className="flex items-center gap-3">
            <PWAInstallButton
              lang={lang}
              variant="compact"
              onInstalled={() =>
                notify(
                  lang === 'fr'
                    ? 'MyBudget installé sur votre appareil.'
                    : 'MyBudget installed on your device.'
                )
              }
            />
            <div
              className="inline-flex items-center p-0.5 bg-slate-200/70 rounded-lg"
              role="group"
              aria-label="Language"
            >
            <button
              type="button"
              onClick={() => handleChangeLanguage('fr')}
              className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors ${
                lang === 'fr' ? 'bg-white text-[#0F3D91] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Français
            </button>
            <button
              type="button"
              onClick={() => handleChangeLanguage('en')}
              className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors ${
                lang === 'en' ? 'bg-white text-[#0F3D91] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              English
            </button>
          </div>
          </div>
        </div>

        {activeTab === 'dashboard' && (
          <DashboardView
            transactions={transactions}
            settings={settings}
            isDemo={isDemo}
            onQuickAdd={openAddModal}
            onEditTransaction={openEditModal}
            onRequestDelete={(tx) => setDeleteTarget(tx)}
            onViewHistory={() => {
              setHistoryInitialType('all');
              setActiveTab('history');
            }}
            onViewExpenses={() => {
              setHistoryInitialType('expense');
              setActiveTab('history');
            }}
            onOpenSettings={() => setActiveTab('settings')}
            onClearDemo={handleClearDemo}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            transactions={transactions}
            lang={lang}
            initialTypeFilter={historyInitialType}
            onAddNew={openAddModal}
            onEdit={openEditModal}
            onRequestDelete={(tx) => setDeleteTarget(tx)}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView transactions={transactions} lang={lang} />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            transactions={transactions}
            settings={settings}
            onChangeLanguage={handleChangeLanguage}
            onUpdateMonthlyLimit={handleUpdateMonthlyLimit}
            onImportTransactions={handleImportTransactions}
            onRequestResetAll={() => setResetConfirmOpen(true)}
            onLoadSampleData={handleLoadSampleData}
            onNotify={notify}
          />
        )}
      </main>

      {/* Mobile Fixed Thumb-Zone Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
      >
        <div className="grid grid-cols-5 items-center h-16 px-1">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              activeTab === 'dashboard' ? 'text-[#0F3D91]' : 'text-slate-500'
            }`}
          >
            <Home className="w-5 h-5" strokeWidth={activeTab === 'dashboard' ? 2.4 : 1.9} />
            <span className="text-[10px] font-semibold tracking-tight">{t.navDashboard}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              activeTab === 'history' ? 'text-[#0F3D91]' : 'text-slate-500'
            }`}
          >
            <Clock className="w-5 h-5" strokeWidth={activeTab === 'history' ? 2.4 : 1.9} />
            <span className="text-[10px] font-semibold tracking-tight">{t.navHistory}</span>
          </button>

          {/* Central Thumb-Zone Primary Action */}
          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => openAddModal('expense')}
              aria-label={t.newTransactionTitle}
              className="w-12 h-12 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white flex items-center justify-center shadow-md shadow-orange-600/25 active:scale-95 transition-transform"
            >
              <Plus className="w-6 h-6" strokeWidth={2.5} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('analytics')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              activeTab === 'analytics' ? 'text-[#0F3D91]' : 'text-slate-500'
            }`}
          >
            <BarChart3 className="w-5 h-5" strokeWidth={activeTab === 'analytics' ? 2.4 : 1.9} />
            <span className="text-[10px] font-semibold tracking-tight">{t.navAnalytics}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              activeTab === 'settings' ? 'text-[#0F3D91]' : 'text-slate-500'
            }`}
          >
            <SlidersHorizontal
              className="w-5 h-5"
              strokeWidth={activeTab === 'settings' ? 2.4 : 1.9}
            />
            <span className="text-[10px] font-semibold tracking-tight">{t.navSettings}</span>
          </button>
        </div>
      </nav>

      {/* Add / Edit Transaction Modal & Bottom Sheet */}
      <TransactionModal
        open={modalOpen}
        lang={lang}
        initialType={modalInitialType}
        editingTransaction={editingTx}
        onClose={() => {
          setModalOpen(false);
          setEditingTx(null);
        }}
        onSave={handleSaveTransaction}
        onRequestDelete={(tx) => setDeleteTarget(tx)}
      />

      {/* Delete Single Transaction Confirmation */}
      <ConfirmDialog
        open={deleteTarget !== null}
        title={t.confirmDeleteTitle}
        description={t.confirmDeleteDesc}
        confirmLabel={t.deleteBtn}
        cancelLabel={t.cancelBtn}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Reset All Data Confirmation */}
      <ConfirmDialog
        open={resetConfirmOpen}
        title={t.confirmResetTitle}
        description={t.confirmResetDesc}
        confirmLabel={t.confirmBtn}
        cancelLabel={t.cancelBtn}
        onConfirm={handleConfirmResetAll}
        onCancel={() => setResetConfirmOpen(false)}
      />

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#0F3D91] text-white text-xs font-semibold shadow-lg animate-fade-in whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
