import { NextRequest, NextResponse } from 'next/server';
import { getInvoiceById } from '@/services/invoice.service';
import { getSettings } from '@/services/settings.service';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const invoice = await getInvoiceById(id);
    if (!invoice) {
      return NextResponse.json({ success: false, error: 'Invoice not found' }, { status: 404 });
    }

    const settings = await getSettings();

    // Check query param for download vs view inline
    const url = new URL(req.url);
    const asDownload = url.searchParams.get('download') === 'true';

    // Create PDF document using pdf-lib
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595.28, 841.89]); // A4
    const { width, height } = page.getSize();

    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const fontReg = await pdfDoc.embedFont(StandardFonts.Helvetica);

    // Color Palette
    const primaryIndigo = rgb(0.31, 0.27, 0.90); // #4f46e5
    const textDark = rgb(0.12, 0.16, 0.23);     // slate-900
    const textMuted = rgb(0.39, 0.45, 0.55);    // slate-500
    const borderLight = rgb(0.89, 0.91, 0.94);  // slate-200
    const bgHeader = rgb(0.96, 0.97, 0.99);     // slate-50

    // Top Header Banner
    page.drawRectangle({
      x: 0,
      y: height - 88,
      width,
      height: 88,
      color: primaryIndigo,
    });

    // Geometric Brand Emblem on Banner
    page.drawRectangle({
      x: 40,
      y: height - 62,
      width: 34,
      height: 34,
      color: rgb(1, 1, 1),
    });
    page.drawText('B', {
      x: 50,
      y: height - 53,
      size: 20,
      font: fontBold,
      color: primaryIndigo,
    });
    page.drawCircle({
      x: 70,
      y: height - 32,
      size: 3.2,
      color: rgb(0.65, 0.95, 0.99),
    });

    // Branding
    const brandName = settings.businessName || 'Billora Cloud Inc.';
    page.drawText(brandName.toUpperCase(), {
      x: 86,
      y: height - 42,
      size: 20,
      font: fontBold,
      color: rgb(1, 1, 1),
    });

    page.drawText('Smart Billing. Simple Business.', {
      x: 86,
      y: height - 59,
      size: 9.5,
      font: fontReg,
      color: rgb(0.88, 0.91, 1),
    });

    // Invoice Label on banner right
    page.drawText('INVOICE', {
      x: width - 150,
      y: height - 40,
      size: 20,
      font: fontBold,
      color: rgb(1, 1, 1),
    });

    page.drawText(invoice.invoiceNumber, {
      x: width - 150,
      y: height - 60,
      size: 11,
      font: fontReg,
      color: rgb(0.88, 0.91, 1),
    });

    // Sender details & Bill-To Section
    let y = height - 120;
    const col2 = width - 210;

    // Left: Business details
    page.drawText('ISSUED BY:', { x: 40, y, size: 8.5, font: fontBold, color: primaryIndigo });
    y -= 14;
    page.drawText(brandName, { x: 40, y, size: 10, font: fontBold, color: textDark });
    y -= 12;
    page.drawText(`${settings.businessAddress}, ${settings.city}, ${settings.state} ${settings.postalCode}`, {
      x: 40,
      y,
      size: 8.5,
      font: fontReg,
      color: textMuted,
    });
    y -= 12;
    page.drawText(`${settings.businessEmail}  |  ${settings.businessPhone}`, {
      x: 40,
      y,
      size: 8.5,
      font: fontReg,
      color: textMuted,
    });

    // Right: Invoice Meta Details
    let metaY = height - 120;
    page.drawText('INVOICE DETAILS:', { x: col2, y: metaY, size: 8.5, font: fontBold, color: primaryIndigo });
    metaY -= 14;
    page.drawText(`Issue Date: ${new Date(invoice.issueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}`, {
      x: col2,
      y: metaY,
      size: 8.5,
      font: fontReg,
      color: textDark,
    });
    metaY -= 12;
    page.drawText(`Due Date:   ${new Date(invoice.dueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}`, {
      x: col2,
      y: metaY,
      size: 8.5,
      font: fontReg,
      color: textDark,
    });
    metaY -= 12;
    page.drawText(`Status:       ${invoice.status.toUpperCase()}`, {
      x: col2,
      y: metaY,
      size: 8.5,
      font: fontBold,
      color: invoice.status === 'paid' ? rgb(0.06, 0.62, 0.38) : invoice.status === 'overdue' ? rgb(0.88, 0.15, 0.15) : textDark,
    });

    // Separator line
    y -= 16;
    page.drawLine({
      start: { x: 40, y },
      end: { x: width - 40, y },
      thickness: 0.5,
      color: borderLight,
    });

    // Bill To Customer Details
    y -= 16;
    const cust = invoice.customerId as unknown as {
      fullName?: string;
      email?: string;
      companyName?: string;
      billingAddress?: string;
      city?: string;
      state?: string;
      postalCode?: string;
      country?: string;
    };

    page.drawText('BILLED TO:', { x: 40, y, size: 8.5, font: fontBold, color: primaryIndigo });
    y -= 14;
    page.drawText(cust?.fullName || 'Valued Customer', { x: 40, y, size: 10.5, font: fontBold, color: textDark });
    if (cust?.companyName) {
      y -= 12;
      page.drawText(cust.companyName, { x: 40, y, size: 8.5, font: fontReg, color: textMuted });
    }
    y -= 12;
    page.drawText(cust?.email || '', { x: 40, y, size: 8.5, font: fontReg, color: textMuted });
    if (cust?.billingAddress) {
      y -= 12;
      page.drawText(`${cust.billingAddress}, ${cust.city || ''} ${cust.state || ''} ${cust.postalCode || ''}`, {
        x: 40,
        y,
        size: 8.5,
        font: fontReg,
        color: textMuted,
      });
    }

    // Line items table
    y -= 22;
    page.drawRectangle({
      x: 40,
      y: y - 4,
      width: width - 80,
      height: 20,
      color: bgHeader,
    });

    page.drawText('Item Description', { x: 48, y, size: 8.5, font: fontBold, color: textDark });
    page.drawText('Qty', { x: 340, y, size: 8.5, font: fontBold, color: textDark });
    page.drawText('Unit Price', { x: 395, y, size: 8.5, font: fontBold, color: textDark });
    page.drawText('Amount', { x: 480, y, size: 8.5, font: fontBold, color: textDark });

    y -= 20;

    for (const item of invoice.lineItems) {
      const desc = (item.description || 'Service/Product').slice(0, 48);
      page.drawText(desc, { x: 48, y, size: 8.5, font: fontReg, color: textDark });
      page.drawText(String(item.quantity), { x: 345, y, size: 8.5, font: fontReg, color: textDark });
      page.drawText(`$${Number(item.unitPrice).toFixed(2)}`, { x: 395, y, size: 8.5, font: fontReg, color: textDark });
      page.drawText(`$${Number(item.amount).toFixed(2)}`, { x: 480, y, size: 8.5, font: fontBold, color: textDark });

      y -= 18;
      page.drawLine({
        start: { x: 40, y: y + 8 },
        end: { x: width - 40, y: y + 8 },
        thickness: 0.3,
        color: borderLight,
      });
    }

    // Calculation Summary Box
    y -= 12;
    const totLabelX = 350;
    const totValX = 480;

    const printTot = (label: string, val: string, bold = false) => {
      page.drawText(label, { x: totLabelX, y, size: 8.5, font: bold ? fontBold : fontReg, color: bold ? textDark : textMuted });
      page.drawText(val, { x: totValX, y, size: 8.5, font: bold ? fontBold : fontReg, color: bold ? primaryIndigo : textDark });
      y -= 14;
    };

    printTot('Subtotal:', `$${Number(invoice.subtotal).toFixed(2)}`);
    if (invoice.discountAmount > 0) {
      printTot(`Discount (${invoice.discountType === 'percentage' ? `${invoice.discountValue}%` : 'fixed'}):`, `-$${Number(invoice.discountAmount).toFixed(2)}`);
    }
    if (invoice.taxAmount > 0) {
      printTot(`Tax (${invoice.taxRate}%):`, `+$${Number(invoice.taxAmount).toFixed(2)}`);
    }

    page.drawLine({
      start: { x: totLabelX, y: y + 6 },
      end: { x: width - 40, y: y + 6 },
      thickness: 0.6,
      color: textDark,
    });
    y -= 2;

    printTot('TOTAL DUE:', `$${Number(invoice.totalAmount).toFixed(2)}`, true);

    if (invoice.paidAmount > 0) {
      printTot('Amount Paid:', `-$${Number(invoice.paidAmount).toFixed(2)}`);
    }

    page.drawRectangle({
      x: totLabelX - 6,
      y: y - 4,
      width: width - totLabelX - 34,
      height: 18,
      color: invoice.balance === 0 ? rgb(0.92, 0.98, 0.94) : rgb(0.99, 0.95, 0.95),
    });

    page.drawText('Remaining Balance:', {
      x: totLabelX,
      y: y + 1,
      size: 9,
      font: fontBold,
      color: invoice.balance === 0 ? rgb(0.06, 0.62, 0.38) : rgb(0.88, 0.15, 0.15),
    });
    page.drawText(`$${Number(invoice.balance).toFixed(2)}`, {
      x: totValX,
      y: y + 1,
      size: 9,
      font: fontBold,
      color: invoice.balance === 0 ? rgb(0.06, 0.62, 0.38) : rgb(0.88, 0.15, 0.15),
    });
    y -= 24;

    // Notes
    if (invoice.notes) {
      page.drawText('Notes / Terms:', { x: 40, y, size: 8.5, font: fontBold, color: textDark });
      y -= 12;
      page.drawText(invoice.notes.slice(0, 100), { x: 40, y, size: 8, font: fontReg, color: textMuted });
    }

    // Bottom Footer
    page.drawLine({
      start: { x: 40, y: 46 },
      end: { x: width - 40, y: 46 },
      thickness: 0.4,
      color: borderLight,
    });

    page.drawText(
      `Thank you for choosing ${brandName}. All simulated payments settled via Billora Engine.`,
      { x: 40, y: 32, size: 7.5, font: fontReg, color: textMuted }
    );

    const pdfBytes = await pdfDoc.save();

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `${asDownload ? 'attachment' : 'inline'}; filename="${invoice.invoiceNumber}.pdf"`,
      },
    });
  } catch (error: unknown) {
    console.error('PDF generation error:', error);
    const message = error instanceof Error ? error.message : 'Error generating PDF';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
