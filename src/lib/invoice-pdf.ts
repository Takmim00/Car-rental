"use client";

import { format } from "date-fns";
import { jsPDF } from "jspdf";
import { formatCurrency, parsePrice } from "@/lib/format";
import type { Booking } from "@/types";

export function downloadBookingInvoicePdf(booking: Booking) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const code = booking.bookingCode || `CRL-${booking._id.slice(-6).toUpperCase()}`;

  doc.setFillColor(12, 13, 16);
  doc.rect(0, 0, 595, 96, "F");

  doc.setTextColor(244, 242, 238);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("CAROLA", 48, 46);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(180, 184, 192);
  doc.text("ATELIER NOCTURNE · CHAUFFEUR & GRAND TOURING FLEET", 48, 64);

  doc.setTextColor(244, 242, 238);
  doc.setFontSize(11);
  doc.text(`INVOICE ${code}`, 547, 46, { align: "right" });
  doc.setFontSize(9);
  doc.text(`Issued ${format(new Date(), "MMM d, yyyy")}`, 547, 64, {
    align: "right",
  });

  let y = 136;
  doc.setTextColor(20, 22, 26);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(booking.carModel, 48, y);

  y += 22;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(90, 95, 105);
  doc.text(`Client: ${booking.driverDetails?.fullName || booking.userEmail}`, 48, y);
  doc.text(`Email: ${booking.userEmail}`, 320, y);

  y += 18;
  const pickupLabel = booking.pickupAt || booking.startDate || "";
  const returnLabel = booking.returnAt || booking.endDate || "";
  doc.text(
    `Pickup: ${
      pickupLabel ? format(new Date(pickupLabel), "MMM d, yyyy HH:mm") : "Scheduled"
    }`,
    48,
    y
  );
  doc.text(
    `Return: ${
      returnLabel ? format(new Date(returnLabel), "MMM d, yyyy HH:mm") : "Scheduled"
    }`,
    320,
    y
  );

  y += 18;
  doc.text(
    `Pickup Hub: ${booking.pickupLocation || "Dhaka Flagship"}`,
    48,
    y
  );
  doc.text(
    `Payment: ${
      booking.paymentMethod === "stripe" ? "Stripe Card" : "Cash on Pickup"
    } (${String(booking.paymentStatus || "unpaid").toUpperCase()})`,
    320,
    y
  );

  y += 32;
  doc.setDrawColor(210, 214, 220);
  doc.line(48, y, 547, y);
  y += 22;

  doc.setFont("helvetica", "bold");
  doc.setTextColor(20, 22, 26);
  doc.text("ITEMIZED LEDGER", 48, y);
  doc.text("AMOUNT (USD)", 547, y, { align: "right" });

  y += 12;
  doc.line(48, y, 547, y);
  y += 22;

  doc.setFont("helvetica", "normal");
  const pricing = booking.pricing;

  const rows: [string, string][] = [];
  if (pricing) {
    rows.push([
      `Vehicle Rental (${pricing.days} ${pricing.days === 1 ? "day" : "days"} x ${formatCurrency(
        pricing.dailyRate
      )})`,
      formatCurrency(pricing.baseAmount, { decimals: 2 }),
    ]);
    if (pricing.driverAmount > 0) {
      rows.push([
        "Private Chauffeur Service",
        formatCurrency(pricing.driverAmount, { decimals: 2 }),
      ]);
    }
    for (const addon of pricing.addons || []) {
      rows.push([addon.name, formatCurrency(addon.amount, { decimals: 2 })]);
    }
    if (pricing.discountAmount > 0) {
      rows.push([
        `Promo Discount (${pricing.discountCode || "CODE"})`,
        `-${formatCurrency(pricing.discountAmount, { decimals: 2 })}`,
      ]);
    }
    rows.push([
      "Taxes & Fleet Levies (8%)",
      formatCurrency(pricing.taxAmount, { decimals: 2 }),
    ]);
  } else {
    const rate = parsePrice(booking.dailyRentalPrice);
    rows.push([
      `Vehicle Daily Rate (${booking.carModel})`,
      formatCurrency(rate, { decimals: 2 }),
    ]);
  }

  for (const [label, val] of rows) {
    doc.text(label, 48, y);
    doc.text(val, 547, y, { align: "right" });
    y += 20;
  }

  y += 6;
  doc.line(48, y, 547, y);
  y += 24;

  const grandTotal = pricing
    ? pricing.totalAmount
    : parsePrice(booking.dailyRentalPrice);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("TOTAL DUE / SETTLED", 48, y);
  doc.text(formatCurrency(grandTotal, { decimals: 2 }), 547, y, {
    align: "right",
  });

  if (pricing?.depositAmount) {
    y += 20;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 105, 115);
    doc.text(
      `Refundable Security Deposit Hold at Handover: ${formatCurrency(
        pricing.depositAmount,
        { decimals: 2 }
      )}`,
      48,
      y
    );
  }

  doc.setFontSize(8.5);
  doc.setTextColor(120, 125, 135);
  doc.text(
    "Carola Atelier Nocturne · Zero hidden fees · Free cancellation up to 24h before pickup.",
    48,
    780
  );

  doc.save(`carola-invoice-${code.toLowerCase()}.pdf`);
}
