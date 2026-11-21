'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Users,
  FileText,
  Repeat,
  Package,
  X,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency } from '@/lib/utils';

interface SearchResult {
  customers: Array<{ _id: string; fullName: string; email: string; companyName?: string; currentSpend?: number }>;
  invoices: Array<{ _id: string; invoiceNumber: string; total: number; balance: number; status: string; customerId?: { fullName?: string } }>;
  subscriptions: Array<{ _id: string; subscriptionId: string; amount: number; currency: string; status: string; productId?: { name?: string }; customerId?: { fullName?: string } }>;
  products: Array<{ _id: string; name: string; category: string; status: string }>;
}

export function CommandPalette({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setResults(null);
    }
  }, [isOpen]);

  // Handle global Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          // open command palette
          const event = new CustomEvent('open-command-palette');
          window.dispatchEvent(event);
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!query.trim() || query.trim().length < 2) {
      setResults(null);
      setLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`);
        const json = await res.json();
        if (json.success) {
          setResults(json.data);
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  const navigateTo = (path: string) => {
    onClose();
    router.push(path);
  };

  const hasResults =
    results &&
    (results.customers.length > 0 ||
      results.invoices.length > 0 ||
      results.subscriptions.length > 0 ||
      results.products.length > 0);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-100 dark:border-slate-800">
          <Search className="w-5 h-5 text-slate-400 mr-3 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customers, invoices, subscriptions, products..."
            className="w-full bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          {loading && <Loader2 className="w-4 h-4 text-indigo-500 animate-spin mr-2 shrink-0" />}
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results Body */}
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-4">
          {!query.trim() ? (
            <div className="py-8 text-center">
              <p className="text-xs text-slate-400 font-medium">
                Type 2 or more characters to search across Billora resources
              </p>
              <div className="flex justify-center gap-2 mt-3">
                <span className="px-2 py-1 text-[11px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded">
                  Customers
                </span>
                <span className="px-2 py-1 text-[11px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded">
                  Invoices
                </span>
                <span className="px-2 py-1 text-[11px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded">
                  Subscriptions
                </span>
                <span className="px-2 py-1 text-[11px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded">
                  Products
                </span>
              </div>
            </div>
          ) : !hasResults && !loading ? (
            <div className="py-8 text-center">
              <p className="text-xs text-slate-500 font-medium">No results found for &ldquo;{query}&rdquo;</p>
            </div>
          ) : (
            <>
              {/* Customers Group */}
              {results?.customers && results.customers.length > 0 && (
                <div>
                  <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-indigo-500" />
                    Customers
                  </h4>
                  <div className="space-y-1">
                    {results.customers.map((c) => (
                      <button
                        key={c._id}
                        onClick={() => navigateTo(`/customers/${c._id}`)}
                        className="w-full flex items-center justify-between p-2.5 rounded-lg text-left hover:bg-indigo-50/60 dark:hover:bg-slate-800/80 transition-colors group"
                      >
                        <div>
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600">
                            {c.fullName}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {c.email} {c.companyName && `• ${c.companyName}`}
                          </p>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-indigo-500" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Invoices Group */}
              {results?.invoices && results.invoices.length > 0 && (
                <div>
                  <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-emerald-500" />
                    Invoices
                  </h4>
                  <div className="space-y-1">
                    {results.invoices.map((inv) => (
                      <button
                        key={inv._id}
                        onClick={() => navigateTo(`/invoices/${inv._id}`)}
                        className="w-full flex items-center justify-between p-2.5 rounded-lg text-left hover:bg-emerald-50/60 dark:hover:bg-slate-800/80 transition-colors group"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-emerald-600">
                            {inv.invoiceNumber}
                          </span>
                          <Badge status={inv.status} />
                          {inv.customerId?.fullName && (
                            <span className="text-[11px] text-slate-400">({inv.customerId.fullName})</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            {formatCurrency(inv.total)}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-emerald-500" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Subscriptions Group */}
              {results?.subscriptions && results.subscriptions.length > 0 && (
                <div>
                  <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Repeat className="w-3.5 h-3.5 text-purple-500" />
                    Subscriptions
                  </h4>
                  <div className="space-y-1">
                    {results.subscriptions.map((sub) => (
                      <button
                        key={sub._id}
                        onClick={() => navigateTo(`/subscriptions/${sub._id}`)}
                        className="w-full flex items-center justify-between p-2.5 rounded-lg text-left hover:bg-purple-50/60 dark:hover:bg-slate-800/80 transition-colors group"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-purple-600">
                            {sub.subscriptionId}
                          </span>
                          <Badge status={sub.status} />
                          {sub.productId?.name && (
                            <span className="text-[11px] text-slate-400">({sub.productId.name})</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            {formatCurrency(sub.amount, sub.currency)}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-purple-500" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Products Group */}
              {results?.products && results.products.length > 0 && (
                <div>
                  <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5 text-blue-500" />
                    Products
                  </h4>
                  <div className="space-y-1">
                    {results.products.map((p) => (
                      <button
                        key={p._id}
                        onClick={() => navigateTo(`/products`)}
                        className="w-full flex items-center justify-between p-2.5 rounded-lg text-left hover:bg-blue-50/60 dark:hover:bg-slate-800/80 transition-colors group"
                      >
                        <div>
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-blue-600">
                            {p.name}
                          </p>
                          <p className="text-[11px] text-slate-400 capitalize">{p.category}</p>
                        </div>
                        <Badge status={p.status} />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Shortcut Bar */}
        <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <span>Navigate with mouse or enter</span>
          <div className="flex items-center gap-2">
            <kbd className="px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[10px] font-mono">
              ESC
            </kbd>
            <span>to close</span>
          </div>
        </div>
      </div>
    </div>
  );
}

