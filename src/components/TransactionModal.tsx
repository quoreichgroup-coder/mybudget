import React, { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Trash2, X } from 'lucide-react';
import {
  CategoryId,
  Language,
  PaymentMethod,
  Transaction,
  TransactionType,
} from '../types';
import {
  CATEGORIES,
  PAYMENT_METHODS,
  TRANSLATIONS,
  formatFCFA,
  toISODate,
} from '../i18n';
import { CategoryIcon } from './CategoryIcon';

interface TransactionModalProps {
  open: boolean;
  lang: Language;
  initialType: TransactionType;
  editingTransaction: Transaction | null;
  onClose: () => void;
  onSave: (tx: Omit<Transaction, 'id' | 'createdAt'>, existingId?: string) => void;
  onRequestDelete?: (tx: Transaction) => void;
}

const QUICK_AMOUNTS = [1000, 5000, 10000, 25000, 50000];

export function TransactionModal({
  open,
  lang,
  initialType,
  editingTransaction,
  onClose,
  onSave,
  onRequestDelete,
}: TransactionModalProps) {
  const t = TRANSLATIONS[lang];

  const [type, setType] = useState<TransactionType>(initialType);
  const [amountInput, setAmountInput] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [category, setCategory] = useState<CategoryId>(
    initialType === 'income' ? 'salary' : 'food'
  );
  const [date, setDate] = useState<string>(toISODate(new Date()));
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('mobile_money');
  const [note, setNote] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmountInput(String(editingTransaction.amount));
      setTitle(editingTransaction.title);
      setCategory(editingTransaction.category);
      setDate(editingTransaction.date);
      setPaymentMethod(editingTransaction.paymentMethod);
      setNote(editingTransaction.note ?? '');
    } else {
      setType(initialType);
      setAmountInput('');
      setTitle('');
      setCategory(initialType === 'income' ? 'salary' : 'food');
      setDate(toISODate(new Date()));
      setPaymentMethod('mobile_money');
      setNote('');
    }
  }, [open, editingTransaction, initialType]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const filteredCategories = CATEGORIES.filter((c) => c.type === type);
  const parsedAmount = Number(amountInput.replace(/\D/g, '')) || 0;

  const handleTypeSwitch = (nextType: TransactionType) => {
    setType(nextType);
    const validForType = CATEGORIES.some((c) => c.id === category && c.type === nextType);
    if (!validForType) {
      setCategory(nextType === 'income' ? 'salary' : 'food');
    }
  };

  const handleQuickAdd = (delta: number) => {
    const next = parsedAmount + delta;
    setAmountInput(String(next));
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedAmount <= 0) {
      setError(t.amountError);
      return;
    }
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError(t.titleError);
      return;
    }

    onSave(
      {
        type,
        amount: parsedAmount,
        title: cleanTitle,
        category,
        date: date || toISODate(new Date()),
        paymentMethod,
        note: note.trim() || undefined,
      },
      editingTransaction?.id
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-xs sm:p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden animate-sheet-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-slate-200" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 pt-3 pb-4 border-b border-slate-100">
          <h2 id="tx-modal-title" className="text-lg font-bold text-slate-900">
            {editingTransaction ? t.editTransactionTitle : t.newTransactionTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancelBtn}
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto px-5 sm:px-6 py-5 space-y-5">
          {/* Segmented Type Selector */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => handleTypeSwitch('expense')}
              className={`min-h-[44px] flex items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
                type === 'expense'
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>{t.typeExpense}</span>
            </button>
            <button
              type="button"
              onClick={() => handleTypeSwitch('income')}
              className={`min-h-[44px] flex items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
                type === 'income'
                  ? 'bg-[#0F3D91] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowDownLeft className="w-4 h-4" />
              <span>{t.typeIncome}</span>
            </button>
          </div>

          {/* Amount Input */}
          <div>
            <label htmlFor="tx-amount" className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.amountLabel}
            </label>
            <div className="relative">
              <input
                id="tx-amount"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={
                  parsedAmount > 0
                    ? new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US').format(parsedAmount)
                    : ''
                }
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, '').slice(0, 11);
                  setAmountInput(digits);
                  setError(null);
                }}
                placeholder={t.amountPlaceholder}
                className="w-full h-14 pl-4 pr-20 text-2xl font-bold font-mono tabular-nums text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-500/20 transition-all"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-500 pointer-events-none">
                FCFA
              </span>
            </div>

            {/* Quick FCFA amount buttons */}
            <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-1">
              {QUICK_AMOUNTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleQuickAdd(val)}
                  className="min-h-[36px] px-2.5 py-1 text-xs font-semibold font-mono tabular-nums rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-[#0F3D91] border border-transparent hover:border-blue-200 transition-colors whitespace-nowrap shrink-0"
                >
                  +{new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US').format(val)}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="tx-title" className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.titleLabel}
            </label>
            <input
              id="tx-title"
              type="text"
              maxLength={80}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError(null);
              }}
              placeholder={
                type === 'income' ? t.titlePlaceholderIncome : t.titlePlaceholderExpense
              }
              className="w-full h-12 px-4 text-sm font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-500/20 transition-all"
            />
          </div>

          {/* Category Grid */}
          <div>
            <span className="block text-xs font-semibold text-slate-600 mb-2">
              {t.categoryLabel}
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {filteredCategories.map((cat) => {
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                      isSelected
                        ? type === 'income'
                          ? 'bg-blue-50 border-[#1D4ED8] text-[#0F3D91]'
                          : 'bg-orange-50 border-orange-500 text-orange-800'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected
                          ? type === 'income'
                            ? 'bg-[#0F3D91] text-white'
                            : 'bg-orange-600 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <CategoryIcon category={cat.id} className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-xs font-semibold truncate">
                      {lang === 'fr' ? cat.labelFr : cat.labelEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date & Payment Method */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="tx-date" className="block text-xs font-semibold text-slate-600 mb-1.5">
                {t.dateLabel}
              </label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-12 px-3.5 text-sm font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="tx-method"
                className="block text-xs font-semibold text-slate-600 mb-1.5"
              >
                {t.paymentMethodLabel}
              </label>
              <select
                id="tx-method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full h-12 px-3.5 text-sm font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-500/20"
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm.id} value={pm.id}>
                    {lang === 'fr' ? pm.labelFr : pm.labelEn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Note */}
          <div>
            <label htmlFor="tx-note" className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.noteLabel}
            </label>
            <input
              id="tx-note"
              type="text"
              maxLength={140}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.notePlaceholder}
              className="w-full h-11 px-4 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-semibold text-orange-700 bg-orange-50 border border-orange-200 rounded-xl px-3.5 py-2.5">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="pt-2 pb-safe flex items-center gap-3">
            {editingTransaction && onRequestDelete && (
              <button
                type="button"
                onClick={() => onRequestDelete(editingTransaction)}
                aria-label={t.deleteBtn}
                className="min-h-[48px] min-w-[48px] px-3.5 flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:text-orange-700 hover:border-orange-200 hover:bg-orange-50 transition-colors"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] px-4 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap"
            >
              {t.cancelBtn}
            </button>
            <button
              type="submit"
              className={`flex-1 min-h-[48px] px-5 text-sm font-bold text-white rounded-xl transition-all active:scale-[0.98] whitespace-nowrap ${
                type === 'income'
                  ? 'bg-[#0F3D91] hover:bg-[#1D4ED8]'
                  : 'bg-orange-600 hover:bg-orange-700'
              }`}
            >
              {editingTransaction ? t.updateBtn : t.saveBtn}
              {parsedAmount > 0 ? ` · ${formatFCFA(parsedAmount, lang)}` : ''}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
