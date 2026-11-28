import React, { useRef, useState } from 'react';
import {
  Check,
  Database,
  Download,
  FileSpreadsheet,
  Globe,
  RotateCcw,
  Smartphone,
  Target,
  Trash2,
  Upload,
} from 'lucide-react';
import { BudgetSettings, Language, Transaction } from '../types';
import { TRANSLATIONS, formatFCFA } from '../i18n';
import {
  exportTransactionsToCSV,
  exportTransactionsToJSON,
  parseImportedJSON,
} from '../utils/storage';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsViewProps {
  transactions: Transaction[];
  settings: BudgetSettings;
  onChangeLanguage: (lang: Language) => void;
  onUpdateMonthlyLimit: (limit: number) => void;
  onImportTransactions: (imported: Transaction[]) => void;
  onRequestResetAll: () => void;
  onLoadSampleData: () => void;
  onNotify: (message: string) => void;
}

export function SettingsView({
  transactions,
  settings,
  onChangeLanguage,
  onUpdateMonthlyLimit,
  onImportTransactions,
  onRequestResetAll,
  onLoadSampleData,
  onNotify,
}: SettingsViewProps) {
  const lang = settings.language;
  const t = TRANSLATIONS[lang];

  const [limitInput, setLimitInput] = useState<string>(
    settings.monthlyExpenseLimit > 0 ? String(settings.monthlyExpenseLimit) : ''
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const parsedLimit = Number(limitInput.replace(/\D/g, '')) || 0;

  const handleSaveLimit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateMonthlyLimit(parsedLimit);
    onNotify(t.limitSaved);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const imported = parseImportedJSON(content);
      if (!imported) {
        onNotify(t.importError);
      } else {
        onImportTransactions(imported);
        onNotify(t.importSuccess);
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          {t.settingsTitle}
        </h1>
        <p className="mt-1 text-sm text-slate-500">{t.settingsSubtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Language Selection */}
        <section className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-blue-50 text-[#0F3D91] flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">{t.languageSection}</h2>
              <p className="mt-0.5 text-xs text-slate-500">{t.languageDesc}</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onChangeLanguage('fr')}
              className={`min-h-[52px] px-4 py-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                lang === 'fr'
                  ? 'bg-blue-50 border-[#1D4ED8] text-[#0F3D91]'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div>
                <span className="block text-sm font-bold">Français</span>
                <span className="block text-xs opacity-75">FCFA (XOF / XAF)</span>
              </div>
              {lang === 'fr' && <Check className="w-4 h-4 shrink-0" />}
            </button>

            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              className={`min-h-[52px] px-4 py-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                lang === 'en'
                  ? 'bg-blue-50 border-[#1D4ED8] text-[#0F3D91]'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div>
                <span className="block text-sm font-bold">English</span>
                <span className="block text-xs opacity-75">FCFA (XOF / XAF)</span>
              </div>
              {lang === 'en' && <Check className="w-4 h-4 shrink-0" />}
            </button>
          </div>
        </section>

        {/* Monthly Expense Limit */}
        <section className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <Target className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">{t.budgetLimitSection}</h2>
              <p className="mt-0.5 text-xs text-slate-500">{t.budgetLimitDesc}</p>
            </div>
          </div>

          <form onSubmit={handleSaveLimit} className="mt-5 flex items-center gap-2.5">
            <div className="relative flex-1">
              <input
                type="text"
                inputMode="numeric"
                value={
                  parsedLimit > 0
                    ? new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US').format(parsedLimit)
                    : ''
                }
                onChange={(e) => setLimitInput(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder={t.budgetLimitPlaceholder}
                className="w-full h-12 pl-4 pr-16 text-sm font-bold font-mono tabular-nums text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#1D4ED8]"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                FCFA
              </span>
            </div>
            <button
              type="submit"
              className="min-h-[48px] px-5 text-sm font-bold text-white bg-[#0F3D91] hover:bg-[#1D4ED8] rounded-xl transition-colors whitespace-nowrap"
            >
              {t.saveLimitBtn}
            </button>
          </form>
          {settings.monthlyExpenseLimit > 0 && (
            <p className="mt-2.5 text-xs text-slate-500 font-mono tabular-nums">
              {formatFCFA(settings.monthlyExpenseLimit, lang)}
            </p>
          )}
        </section>

        {/* Installable PWA & Offline Support */}
        <section className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {lang === 'fr'
                    ? 'Installation sur smartphone (PWA)'
                    : 'Smartphone Installation (PWA)'}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 max-w-xl leading-relaxed">
                  {lang === 'fr'
                    ? 'Installez MyBudget sur votre écran d’accueil pour un affichage autonome plein écran et un accès complet hors connexion.'
                    : 'Install MyBudget on your home screen for a standalone app experience and full offline access.'}
                </p>
              </div>
            </div>

            <div className="shrink-0">
              <PWAInstallButton
                lang={lang}
                variant="card"
                onInstalled={() =>
                  onNotify(
                    lang === 'fr'
                      ? 'MyBudget installé sur votre appareil.'
                      : 'MyBudget installed on your device.'
                  )
                }
              />
            </div>
          </div>
        </section>

        {/* Local Storage Backup & Export */}
        <section className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-xl bg-blue-50 text-[#0F3D91] flex items-center justify-center shrink-0">
                <Database className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-base font-bold text-slate-900">{t.storageSection}</h2>
                <p className="mt-0.5 text-xs text-slate-500 max-w-xl leading-relaxed">
                  {t.storageInfo}
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right shrink-0">
              <span className="text-xs text-slate-500 block">{t.storedRecords}</span>
              <span className="text-xl font-extrabold font-mono tabular-nums text-[#0F3D91]">
                {transactions.length}
              </span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => {
                exportTransactionsToCSV(transactions, lang);
                onNotify(t.exportCsvSuccess);
              }}
              className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-200 hover:border-[#1D4ED8] hover:bg-blue-50/50 text-sm font-semibold text-slate-800 flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#0F3D91]" />
              <span>{t.exportCsvBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                exportTransactionsToJSON(transactions, settings);
                onNotify(t.exportJsonSuccess);
              }}
              className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-200 hover:border-[#1D4ED8] hover:bg-blue-50/50 text-sm font-semibold text-slate-800 flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4 text-[#0F3D91]" />
              <span>{t.exportJsonBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-200 hover:border-[#1D4ED8] hover:bg-blue-50/50 text-sm font-semibold text-slate-800 flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Upload className="w-4 h-4 text-[#0F3D91]" />
              <span>{t.importJsonBtn}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={onLoadSampleData}
              className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-sm font-semibold text-slate-700 flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4 text-slate-500" />
              <span>{t.loadSampleBtn}</span>
            </button>
          </div>

          <div className="mt-5 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium text-slate-500">{t.clearDemoHint}</span>
            <button
              type="button"
              onClick={onRequestResetAll}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-4 h-4" />
              <span>{t.resetAllBtn}</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
