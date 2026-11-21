import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { Invoice } from '@/models';
import { logActivity } from '@/services/activity.service';

export async function POST() {
  try {
    await connectToDatabase();
    const now = new Date();

    const overdueInvoices = await Invoice.find({
      status: 'pending',
      dueDate: { $lt: now },
      balance: { $gt: 0 },
    });

    if (overdueInvoices.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'All pending invoices are up to date. No overdue invoices found.',
        updatedCount: 0,
      });
    }

    const ids = overdueInvoices.map((inv) => inv._id);
    await Invoice.updateMany(
      { _id: { $in: ids } },
      { $set: { status: 'overdue' } }
    );

    await logActivity({
      type: 'invoice_generated',
      title: 'Automated Overdue Audit',
      description: `Marked ${overdueInvoices.length} invoice(s) as Overdue past their payment maturity date.`,
    });

    return NextResponse.json({
      success: true,
      message: `Successfully marked ${overdueInvoices.length} invoice(s) as overdue`,
      updatedCount: overdueInvoices.length,
      invoiceNumbers: overdueInvoices.map((i) => i.invoiceNumber),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error auditing overdue invoices';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
