import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { Customer, Invoice, Subscription, Product } from '@/models';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get('q') || '').trim();

    if (!q || q.length < 2) {
      return NextResponse.json({
        success: true,
        data: { customers: [], invoices: [], subscriptions: [], products: [] },
      });
    }

    const regex = new RegExp(q, 'i');

    const [customers, invoices, subscriptions, products] = await Promise.all([
      Customer.find({
        isArchived: false,
        $or: [{ fullName: regex }, { email: regex }, { companyName: regex }],
      })
        .limit(5)
        .select('_id fullName email companyName currentSpend')
        .lean(),

      Invoice.find({
        $or: [{ invoiceNumber: regex }, { status: regex }],
      })
        .populate('customerId', 'fullName email')
        .limit(5)
        .select('_id invoiceNumber total balance status issueDate dueDate customerId')
        .lean(),

      Subscription.find({
        $or: [{ subscriptionId: regex }, { status: regex }, { billingInterval: regex }],
      })
        .populate('customerId', 'fullName email')
        .populate('productId', 'name')
        .limit(5)
        .select('_id subscriptionId amount currency billingInterval status customerId productId')
        .lean(),

      Product.find({
        isArchived: false,
        $or: [{ name: regex }, { description: regex }, { category: regex }],
      })
        .limit(5)
        .select('_id name category status')
        .lean(),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        customers,
        invoices,
        subscriptions,
        products,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Global search error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
