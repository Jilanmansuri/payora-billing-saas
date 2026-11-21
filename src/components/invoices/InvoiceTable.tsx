'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatCurrency, formatDate } from '@/lib/utils';
import { exportToCSV } from '@/lib/exportCsv';
import { IInvoice } from '@/types';
import {
  Search,
  Plus,
  FileText,
  Download,
  Eye,
  Trash2,
  Calendar,
  CreditCard,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import { toast } from 'sonner';
import { generateInvoicePDF } from './InvoicePDF';
import { RecordPaymentModal } from '@/components/payments/RecordPaymentModal';

export function InvoiceTable() {
  const [invoices, setInvoices] = useState<IInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Payment recording modal
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [activePaymentInvoice, setActivePaymentInvoice] = useState<IInvoice | null>(null);

  // Overdue audit loading
  const [isAuditing, setIsAuditing] = useState(false);

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        search: search.trim(),
        status,
      });

      const res = await fetch(`/api/invoices?${params}`);
      const json = await res.json();
      if (json.success) {
        setInvoices(json.data);
        setTotalPages(json.pagination.totalPages);
        setTotalItems(json.pagination.total);
      }
    } catch {
      toast.error('Failed to load invoices');
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchInvoices();
  };

  const handleDelete = async (id: string, number: string) => {
    if (!confirm(`Are you sure you want to delete invoice ${number}?`)) return;
    try {
      const res = await fetch(`/api/invoices/${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        toast.success('Invoice deleted');
        fetchInvoices();
      } else {
        toast.error(json.error || 'Failed to delete');
      }
    } catch {
      toast.error('Error deleting invoice');
    }
  };

  const handleExportCSV = () => {
    if (invoices.length === 0) {
      toast.info('No invoice records to export');
      return;
    }

    const rows = invoices.map((inv) => {
      const cust = inv.customerId as unknown as { fullName?: string; email?: string; companyName?: string };
      return {
        'Invoice Number': inv.invoiceNumber,
        'Customer Name': cust?.fullName || 'N/A',
        'Customer Email': cust?.email || '',
        'Company': cust?.companyName || '',
        'Issue Date': formatDate(inv.issueDate),
        'Due Date': formatDate(inv.dueDate),
        'Subtotal': inv.subtotal,
        'Discount': inv.discountAmount,
        'Tax': inv.taxAmount,
        'Total Amount': inv.totalAmount,
        'Paid Amount': inv.paidAmount,
        'Balance Due': inv.balance,
        'Status': inv.status.toUpperCase(),
        'Currency': inv.currency,
      };
    });

    exportToCSV('billora-invoices', rows);
    toast.success('Invoices exported to CSV successfully');
  };

  const handleQuickStatusChange = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/invoices/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Invoice updated to ${newStatus}`);
        fetchInvoices();
      } else {
        toast.error(data.error || 'Update failed');
      }
    } catch {
      toast.error('Failed to update invoice status');
    }
  };

  const handleAuditOverdue = async () => {
    setIsAuditing(true);
    toast.info('Scanning for overdue invoices...');
    try {
      const res = await fetch('/api/invoices/scan-overdue', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message);
        fetchInvoices();
      } else {
        toast.error(data.error || 'Scan failed');
      }
    } catch {
      toast.error('Overdue scan failed');
    } finally {
      setIsAuditing(false);
    }
  };

  const handleOpenPayment = (inv: IInvoice) => {
    setActivePaymentInvoice(inv);
    setPaymentModalOpen(true);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search invoice # or customer..."
              className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </form>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="text-xs h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Statuses</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="overdue">Overdue</option>
            <option value="draft">Draft</option>
          </select>

          {/* Export CSV Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            className="text-xs"
            title="Export to CSV spreadsheet"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 mr-1 text-emerald-600" />
            Export CSV
          </Button>

          {/* Audit Overdue Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleAuditOverdue}
            isLoading={isAuditing}
            className="text-xs hidden md:inline-flex"
            title="Audit past due invoices"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1 text-amber-500" />
            Audit Overdue
          </Button>
        </div>

        <Link href="/invoices/new">
          <Button variant="primary" size="sm">
            <Plus className="w-4 h-4 mr-1.5" />
            Create Invoice
          </Button>
        </Link>
      </div>

      {/* Main Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-8 space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-10 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
            ))}
          </div>
        ) : invoices.length === 0 ? (
          <EmptyState
            icon={<FileText className="w-6 h-6 text-indigo-500" />}
            title="No Invoices Found"
            description="Create custom invoices or generate renewals from active subscriptions."
            actionLabel="Create Invoice"
            onAction={() => window.location.assign('/invoices/new')}
          />
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice #</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Issue Date</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Total Amount</TableHead>
                  <TableHead>Paid</TableHead>
                  <TableHead>Balance Due</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.map((inv) => {
                  const cust = inv.customerId as unknown as { _id?: string; fullName?: string; email?: string };

                  return (
                    <TableRow key={inv._id}>
                      <TableCell>
                        <Link
                          href={`/invoices/${inv._id}`}
                          className="font-mono font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                        >
                          {inv.invoiceNumber}
                        </Link>
                      </TableCell>

                      <TableCell>
                        {cust ? (
                          <Link
                            href={`/customers/${cust._id}`}
                            className="text-slate-900 dark:text-slate-100 hover:text-indigo-600 font-medium text-xs block"
                          >
                            <span>{cust.fullName}</span>
                            <span className="block text-[11px] text-slate-400">{cust.email}</span>
                          </Link>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </TableCell>

                      <TableCell className="text-xs text-slate-600 dark:text-slate-400">
                        {formatDate(inv.issueDate)}
                      </TableCell>

                      <TableCell className="text-xs text-slate-600 dark:text-slate-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          {formatDate(inv.dueDate)}
                        </span>
                      </TableCell>

                      <TableCell className="font-bold text-xs text-slate-900 dark:text-slate-100">
                        {formatCurrency(inv.totalAmount, inv.currency)}
                      </TableCell>

                      <TableCell className="text-xs text-emerald-600 font-medium">
                        {formatCurrency(inv.paidAmount, inv.currency)}
                      </TableCell>

                      <TableCell>
                        {inv.balance > 0 ? (
                          <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                            {formatCurrency(inv.balance, inv.currency)}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">$0.00</span>
                        )}
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <Badge status={inv.status} />
                          {inv.status !== 'paid' && (
                            <button
                              onClick={() => handleQuickStatusChange(inv._id, 'paid')}
                              title="Quick-mark as Paid"
                              className="p-1 rounded text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </TableCell>

                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {/* Record Payment Button if balance exists */}
                          {inv.balance > 0 && (
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Record Payment"
                              onClick={() => handleOpenPayment(inv)}
                              className="text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                            >
                              <CreditCard className="w-4 h-4" />
                            </Button>
                          )}

                          <Link href={`/invoices/${inv._id}`}>
                            <Button variant="ghost" size="icon" title="View Details">
                              <Eye className="w-4 h-4 text-slate-500" />
                            </Button>
                          </Link>

                          {/* Client-side Vector PDF Download */}
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Download PDF (Vector Client)"
                            onClick={() => generateInvoicePDF(inv)}
                          >
                            <Download className="w-4 h-4 text-slate-500" />
                          </Button>

                          {/* Direct Server-side PDF Link */}
                          <a
                            href={`/api/invoices/${inv._id}/pdf?download=true`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Download Server-generated PDF"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>

                          {inv.status === 'draft' && (
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Delete Draft"
                              onClick={() => handleDelete(inv._id, inv.invoiceNumber)}
                            >
                              <Trash2 className="w-4 h-4 text-rose-500" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            <Pagination
              currentPage={page}
              totalPages={totalPages}
              totalItems={totalItems}
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      {/* Record Payment Modal */}
      {paymentModalOpen && activePaymentInvoice && (
        <RecordPaymentModal
          isOpen={paymentModalOpen}
          onClose={() => {
            setPaymentModalOpen(false);
            setActivePaymentInvoice(null);
          }}
          defaultInvoiceId={activePaymentInvoice._id}
          invoiceBalance={activePaymentInvoice.balance}
          invoiceNumber={activePaymentInvoice.invoiceNumber}
          onSaved={() => {
            setPaymentModalOpen(false);
            setActivePaymentInvoice(null);
            fetchInvoices();
          }}
        />
      )}
    </div>
  );
}
