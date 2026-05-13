"use client";

import { RecommendedOrder, ROItem, Product, ShippingCity } from "@/lib/types";
import { format } from "date-fns";

interface InvoiceProps {
  ro: RecommendedOrder;
  items: (ROItem & { product?: Product })[];
  shippingCity?: ShippingCity;
}

export function Invoice({ ro, items, shippingCity }: InvoiceProps) {
  const ourDetails = {
    name: "VAVDIYA AKASH MANSUKHBHAI",
    address: "B-29, JALARAM SOCIETY, NANA VARACHHA ROAD, SURAT, GUJARAT - 395006",
    gst: "24BTYPV0418H1Z8",
    pan: "BTYPV0418H"
  };

  const totalQty = items.reduce((sum, item) => sum + (item.filledQuantity || 0), 0);
  const totalBoxCount = items.reduce((sum, item) => sum + (item.boxCount || 0), 0);

  const calculatedItems = items.map(item => {
    const rateInclTax = item.product?.sellingPrice || 0;
    const pricePerQty = rateInclTax / 1.18;
    const grossAmount = pricePerQty * (item.filledQuantity || 0);
    const taxAmount = grossAmount * 0.18;
    const netAmount = grossAmount + taxAmount;
    
    return {
      ...item,
      pricePerQty,
      rateInclTax,
      grossAmount,
      taxAmount,
      netAmount
    };
  });

  const totalGrossAmount = calculatedItems.reduce((sum, item) => sum + item.grossAmount, 0);
  const totalTaxAmount = calculatedItems.reduce((sum, item) => sum + item.taxAmount, 0);
  const totalNetAmount = Math.round(totalGrossAmount + totalTaxAmount);

  return (
    <div className="invoice-print-container bg-white text-black font-sans p-8 print:p-0 mx-auto" style={{ width: '297mm', minHeight: '210mm' }}>
      <style jsx global>{`
        @media print {
          @page {
            size: A4 landscape;
            margin: 15mm;
          }
          body {
            margin: 0;
            padding: 0;
            -webkit-print-color-adjust: exact;
          }
          .invoice-print-container {
            width: 100% !important;
            max-width: 100% !important;
            padding: 5mm !important;
            margin: 0 !important;
            box-sizing: border-box;
          }
          .no-print {
            display: none !important;
          }
        }
        .invoice-table th, .invoice-table td {
          border: 1px solid black;
          padding: 4px 8px;
          font-size: 10px;
        }
        .invoice-table th {
          background-color: #f8f9fa;
          font-weight: bold;
          text-transform: uppercase;
        }
      `}</style>

      {/* Main Border Wrapper */}
      <div className="border border-black flex flex-col h-full bg-white">
        {/* Header Row */}
        <div className="grid grid-cols-2 border-b border-black">
          {/* Left Column: From & Details */}
          <div className="p-4 border-r border-black space-y-4">
            <div>
              <p className="text-[10px] font-bold">From :</p>
              <p className="text-sm font-black">{ourDetails.name}</p>
              <p className="text-[10px] uppercase">{ourDetails.address}</p>
              <p className="text-[10px] font-bold">GST # {ourDetails.gst}</p>
              <p className="text-[10px] font-bold">PAN# {ourDetails.pan}</p>
            </div>

            <div className="space-y-1 pt-2">
              <p className="text-[10px] font-bold">R.O. Number-{ro.roNumber}</p>
              <p className="text-[10px] font-bold">Date : {ro.dispatchDate ? format(new Date(ro.dispatchDate), 'dd/MM/yyyy') : format(new Date(), 'dd/MM/yyyy')}</p>
              <p className="text-[10px] font-bold">Document no : 2026-27/IR/{ro.id.slice(-2)}</p>
              <p className="text-[10px] font-bold">Total Box : {totalBoxCount} BOX</p>
              <p className="text-[10px] font-bold">Place of Supply : {shippingCity?.state || 'Maharashtra'}</p>
            </div>
          </div>

          {/* Right Column: Ship To */}
          <div className="p-4 flex flex-col justify-between">
            <div>
              <p className="text-[10px] font-bold">Ship From:</p>
              <p className="text-sm font-black">{ourDetails.name}</p>
              <p className="text-[10px] uppercase leading-tight">{ourDetails.address}</p>
            </div>

            <div className="pt-4 border-t border-black mt-4">
              <p className="text-[10px] font-bold">Ship To:</p>
              <p className="text-sm font-black uppercase">{shippingCity?.name || 'BLINK COMMERCE PRIVATE LIMITED'}</p>
              <p className="text-[10px] uppercase leading-tight whitespace-pre-wrap">{shippingCity?.address || 'N/A'}</p>
              <p className="text-[10px] font-bold mt-1">GSTIN : {shippingCity?.gstin || 'N/A'}</p>
            </div>
          </div>
        </div>

        {/* Center Label */}
        <div className="border-b border-black text-center py-1 bg-gray-50">
          <p className="text-[10px] font-black tracking-[0.2em] uppercase">Tax Invoice</p>
        </div>

        {/* Product Table */}
        <div className="flex-1 overflow-hidden">
          <table className="w-full border-collapse invoice-table">
            <thead>
              <tr>
                <th className="w-10">S.No</th>
                <th className="w-24">Product UPC</th>
                <th className="w-20">HSN Code</th>
                <th>Product Description</th>
                <th className="w-16">Quantity</th>
                <th className="w-24">Price per Qty</th>
                <th className="w-24">RATE(Incl. of tax)</th>
                <th className="w-24">Gross Amount</th>
                <th className="w-16">Tax Rate (GST)</th>
                <th className="w-24">IGST Tax Amount</th>
                <th className="w-32 text-right">Net Amount</th>
              </tr>
            </thead>
            <tbody>
              {calculatedItems.map((item, index) => (
                <tr key={item.productId || index}>
                  <td className="text-center">{index + 1}</td>
                  <td className="font-mono text-center">{item.product?.upcCode}</td>
                  <td className="text-center">{item.product?.hsnCode}</td>
                  <td className="font-bold">{item.product?.name}</td>
                  <td className="text-center">{item.filledQuantity || 0}</td>
                  <td className="text-right">{item.pricePerQty.toFixed(2)}</td>
                  <td className="text-right">{item.rateInclTax.toFixed(2)}</td>
                  <td className="text-right">{item.grossAmount.toFixed(2)}</td>
                  <td className="text-center">18</td>
                  <td className="text-right">{item.taxAmount.toFixed(2)}</td>
                  <td className="text-right font-bold">{item.netAmount.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}</td>
                </tr>
              ))}
              {/* Empty Rows to fill space */}
              {Array.from({ length: Math.max(0, 10 - items.length) }).map((_, i) => (
                <tr key={`empty-${i}`}>
                  <td className="h-6"></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-gray-50 font-black">
                <td colSpan={4} className="text-center py-2 uppercase tracking-widest">Total</td>
                <td className="text-center">{totalQty}</td>
                <td></td>
                <td></td>
                <td className="text-right">{totalGrossAmount.toFixed(2)}</td>
                <td></td>
                <td className="text-right">{totalTaxAmount.toFixed(2)}</td>
                <td className="text-right">{totalNetAmount.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Footer Row */}
        <div className="grid grid-cols-2 border-t border-black min-h-[100px]">
          <div className="p-4 border-r border-black flex flex-col justify-between">
            <div>
              <p className="text-[10px] font-bold">Subtotal for GST : <span className="ml-4 font-black">{totalTaxAmount.toFixed(2)}</span></p>
            </div>
            <div className="mt-4">
              <p className="text-[10px] font-bold underline">Terms and Conditions :</p>
              <p className="text-[9px] italic leading-tight">I/We Acknowledge that we have verified the shipment and its contents and found them to be as per Invoice.</p>
              <p className="text-[9px] font-bold">E&OE</p>
            </div>
          </div>
          <div className="p-4 flex flex-col justify-between items-end">
            <p className="text-[10px] font-bold">For Seller Name:</p>
            <div className="text-center">
              <div className="w-32 border-b border-black/20 h-8 mb-1"></div>
              <p className="text-[10px] font-bold uppercase tracking-tighter">Authorized Signatory</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
