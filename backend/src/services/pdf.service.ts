import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { formatCurrency } from "@field-gear/shared";
import type { IQuotation } from "../models/Quotation";

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length > maxChars) {
      if (current) lines.push(current.trim());
      current = word;
    } else {
      current = (current + " " + word).trim();
    }
  }
  if (current) lines.push(current.trim());
  return lines;
}

export async function generateQuotationPdf(
  quotation: IQuotation
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]);
  const { width, height } = page.getSize();

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const fgBlack = rgb(0.043, 0.043, 0.047);
  const fgOrange = rgb(1.0, 0.294, 0.122);
  const fgNavy = rgb(0.043, 0.122, 0.227);
  const fgGrey = rgb(0.949, 0.949, 0.941);
  const fgMuted = rgb(0.35, 0.37, 0.4);
  const white = rgb(1, 1, 1);

  page.drawRectangle({ x: 0, y: height - 110, width, height: 110, color: fgBlack });
  page.drawRectangle({ x: 0, y: height - 114, width, height: 4, color: fgOrange });

  page.drawText("FIELD GEAR", {
    x: 44,
    y: height - 52,
    size: 24,
    font: fontBold,
    color: white,
  });
  page.drawText("CUSTOM SPORTSWEAR & TEAMWEAR QUOTATION", {
    x: 44,
    y: height - 74,
    size: 9,
    font: fontBold,
    color: fgOrange,
  });
  page.drawText(
    quotation.businessInfoSnapshot?.legalName || "Field Gear Sportswear",
    { x: 44, y: height - 92, size: 9, font: fontRegular, color: rgb(0.8, 0.8, 0.8) }
  );

  page.drawText("QUOTATION", {
    x: width - 190,
    y: height - 46,
    size: 16,
    font: fontBold,
    color: white,
  });
  page.drawText(`Ref: ${quotation.quotationReference}`, {
    x: width - 190,
    y: height - 66,
    size: 10,
    font: fontBold,
    color: fgOrange,
  });

  const issuedStr = new Date(quotation.createdAt || Date.now()).toLocaleDateString("en-GB");
  const validStr = new Date(quotation.validityDate).toLocaleDateString("en-GB");

  page.drawText(`Issued: ${issuedStr}`, {
    x: width - 190,
    y: height - 82,
    size: 9,
    font: fontRegular,
    color: white,
  });
  page.drawText(`Valid Until: ${validStr}`, {
    x: width - 190,
    y: height - 96,
    size: 9,
    font: fontRegular,
    color: white,
  });

  let y = height - 150;
  page.drawText("PREPARED FOR", { x: 44, y, size: 8.5, font: fontBold, color: fgOrange });
  page.drawText("SUPPLIER DETAILS", { x: 320, y, size: 8.5, font: fontBold, color: fgOrange });
  y -= 18;

  const custLines = [
    quotation.customerSnapshot.companyOrTeamName,
    quotation.customerSnapshot.fullName,
    quotation.customerSnapshot.email,
    quotation.customerSnapshot.phone,
    quotation.customerSnapshot.country,
  ].filter(Boolean);

  const bizLines = [
    quotation.businessInfoSnapshot?.legalName || "Field Gear Sportswear",
    quotation.businessInfoSnapshot?.email || "",
    quotation.businessInfoSnapshot?.phone || "",
    quotation.businessInfoSnapshot?.address || "",
    quotation.businessInfoSnapshot?.vatOrTaxId
      ? `Tax/VAT: ${quotation.businessInfoSnapshot.vatOrTaxId}`
      : "",
  ].filter(Boolean);

  const maxInfoRows = Math.max(custLines.length, bizLines.length);
  for (let i = 0; i < maxInfoRows; i++) {
    if (custLines[i]) {
      page.drawText(custLines[i], {
        x: 44,
        y,
        size: 9.5,
        font: i === 0 ? fontBold : fontRegular,
        color: fgBlack,
      });
    }
    if (bizLines[i]) {
      page.drawText(bizLines[i].slice(0, 44), {
        x: 320,
        y,
        size: 9.5,
        font: i === 0 ? fontBold : fontRegular,
        color: fgBlack,
      });
    }
    y -= 14;
  }

  y -= 16;
  page.drawRectangle({ x: 44, y: y - 6, width: width - 88, height: 24, color: fgNavy });
  page.drawText("PRODUCT / SPECIFICATION", { x: 52, y: y + 2, size: 8.5, font: fontBold, color: white });
  page.drawText("QTY", { x: 330, y: y + 2, size: 8.5, font: fontBold, color: white });
  page.drawText("UNIT", { x: 385, y: y + 2, size: 8.5, font: fontBold, color: white });
  page.drawText("TOTAL", { x: 475, y: y + 2, size: 8.5, font: fontBold, color: white });
  y -= 26;

  for (let idx = 0; idx < quotation.lineItems.length; idx++) {
    const item = quotation.lineItems[idx];
    if (idx % 2 === 1) {
      page.drawRectangle({ x: 44, y: y - 20, width: width - 88, height: 36, color: fgGrey });
    }
    page.drawText(item.productName.slice(0, 44), { x: 52, y, size: 9.5, font: fontBold, color: fgBlack });
    page.drawText(String(item.quantity), { x: 330, y, size: 9.5, font: fontRegular, color: fgBlack });
    page.drawText(formatCurrency(item.unitPrice, quotation.currency), { x: 385, y, size: 9.5, font: fontRegular, color: fgBlack });
    page.drawText(formatCurrency(item.lineTotal, quotation.currency), { x: 475, y, size: 9.5, font: fontBold, color: fgBlack });

    const subDetail = [item.description, item.sizeBreakdown].filter(Boolean).join(" | ");
    if (subDetail) {
      page.drawText(subDetail.slice(0, 62), { x: 52, y: y - 13, size: 8, font: fontRegular, color: fgMuted });
    }
    y -= 40;
    if (y < 180) break;
  }

  y -= 8;
  const totalsX = 340;
  const drawSummaryRow = (label: string, value: string, bold = false) => {
    page.drawText(label, { x: totalsX, y, size: 9.5, font: bold ? fontBold : fontRegular, color: fgBlack });
    page.drawText(value, { x: 475, y, size: 9.5, font: bold ? fontBold : fontRegular, color: fgBlack });
    y -= 16;
  };

  drawSummaryRow("Subtotal", formatCurrency(quotation.subtotal, quotation.currency));
  for (const charge of quotation.additionalCharges || []) {
    drawSummaryRow(charge.label.slice(0, 20), formatCurrency(charge.amount, quotation.currency));
  }
  if (quotation.shippingCharge > 0) drawSummaryRow("Shipping", formatCurrency(quotation.shippingCharge, quotation.currency));
  if (quotation.discountAmount > 0) drawSummaryRow("Discount", `-${formatCurrency(quotation.discountAmount, quotation.currency)}`);
  if (quotation.taxAmount > 0) drawSummaryRow(`Tax (${quotation.taxRate}%)`, formatCurrency(quotation.taxAmount, quotation.currency));

  y -= 4;
  page.drawRectangle({ x: totalsX - 10, y: y - 8, width: width - 44 - (totalsX - 10), height: 26, color: fgOrange });
  page.drawText("TOTAL AMOUNT", { x: totalsX, y: y + 1, size: 10, font: fontBold, color: white });
  page.drawText(formatCurrency(quotation.totalAmount, quotation.currency), { x: 475, y: y + 1, size: 10.5, font: fontBold, color: white });

  y -= 42;
  if (quotation.notes && y > 90) {
    page.drawText("NOTES", { x: 44, y, size: 8.5, font: fontBold, color: fgOrange });
    y -= 14;
    for (const line of wrapText(quotation.notes, 85).slice(0, 4)) {
      page.drawText(line, { x: 44, y, size: 8.5, font: fontRegular, color: fgMuted });
      y -= 12;
    }
    y -= 8;
  }

  if (quotation.terms && y > 60) {
    page.drawText("TERMS & CONDITIONS", { x: 44, y, size: 8.5, font: fontBold, color: fgOrange });
    y -= 14;
    for (const line of wrapText(quotation.terms, 85).slice(0, 3)) {
      page.drawText(line, { x: 44, y, size: 8.5, font: fontRegular, color: fgMuted });
      y -= 12;
    }
  }

  page.drawText(
    "Field Gear is an enquiry & custom quotation platform. No automated online payment is processed.",
    { x: 44, y: 28, size: 8, font: fontRegular, color: fgMuted }
  );

  return pdfDoc.save();
}
