"use client";

import { useState, useEffect, use } from "react";
import { Shell } from "@/components/layout/Shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Printer, Search, MapPin, Calendar, Truck, Package, Layers, Info, CheckCircle2, Box, Receipt, Car } from "lucide-react";
import { RecommendedOrder, ROItem, Product, ShippingCity } from "@/lib/types";
import { useRouter } from "next/navigation";
import { Invoice } from "@/components/inventory/Invoice";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function RODetailsPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [order, setOrder] = useState<RecommendedOrder | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [shippingCity, setShippingCity] = useState<ShippingCity | undefined>(undefined);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Load Order
    const savedOrders = localStorage.getItem("ro_orders");
    let foundOrder: RecommendedOrder | null = null;
    if (savedOrders) {
      const orders: RecommendedOrder[] = JSON.parse(savedOrders);
      foundOrder = orders.find(o => o.id === resolvedParams.id) || null;
      setOrder(foundOrder);
    }

    // Load Products for enrichment
    const savedProducts = localStorage.getItem("inventory_products");
    if (savedProducts) setProducts(JSON.parse(savedProducts));

    // Load Shipping Cities for enrichment
    if (foundOrder) {
      const savedCities = localStorage.getItem("shipping_cities");
      if (savedCities) {
        const cities: ShippingCity[] = JSON.parse(savedCities);
        setShippingCity(cities.find(c => c.id === foundOrder?.shippingCityId));
      }
    }
    
    setIsLoaded(true);
  }, [resolvedParams.id]);

  if (!isLoaded) return null;
  if (!order) {
    return (
      <Shell>
        <div className="flex flex-col items-center justify-center p-12 space-y-4">
          <div className="text-destructive font-bold text-xl">Order Not Found</div>
          <Button onClick={() => router.push("/ro")}>Go Back</Button>
        </div>
      </Shell>
    );
  }

  const enrichedItems = order.items.map(item => ({
    ...item,
    product: products.find(p => p.id === item.productId)
  }));

  const filteredItems = order.items.filter(item => 
    item.productName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.upcCode?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalRequested = order.items.reduce((acc, i) => acc + i.quantity, 0);
  const totalFilled = order.items.reduce((acc, i) => acc + (i.filledQuantity || 0), 0);
  const totalBoxes = order.items.reduce((acc, i) => acc + (i.boxCount || 0), 0);

  const handlePrintReport = () => {
    const style = document.createElement('style');
    style.innerHTML = `
      @media print {
        @page { size: portrait; }
        .invoice-only { display: none !important; }
      }
    `;
    document.head.appendChild(style);
    window.print();
    document.head.removeChild(style);
  };

  const handlePrintInvoice = () => {
    const style = document.createElement('style');
    style.innerHTML = `
      @media print {
        @page { size: landscape; margin: 0; }
        .standard-view { display: none !important; }
        .print-header { display: none !important; }
        .invoice-only { display: block !important; }
      }
    `;
    document.head.appendChild(style);
    window.print();
    document.head.removeChild(style);
  };

  return (
    <Shell>
      <div className="standard-view space-y-6">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 no-print">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => router.push("/ro")} className="rounded-xl shadow-sm">
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-bold tracking-tight">{order.roNumber}</h2>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border border-primary/20 bg-primary/5 text-primary uppercase tracking-widest`}>
                  {order.status}
                </span>
              </div>
              <p className="text-muted-foreground flex items-center gap-2 mt-1">
                <MapPin className="w-3 h-3" /> {order.shippingCityName} | Created: {order.roDate}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              onClick={handlePrintInvoice}
              className="font-bold shadow-sm border-green-200 bg-green-600 hover:bg-green-700 text-white"
            >
              <Receipt className="w-4 h-4 mr-2" /> Generate Invoice
            </Button>
            <Button onClick={handlePrintReport} className="bg-primary hover:bg-primary/90 font-bold shadow-md">
              <Printer className="w-4 h-4 mr-2" /> Print Report
            </Button>
          </div>
        </div>


        {/* Vehicle Visibility Bar */}
        {order.vehicleNumber && (
          <div className="bg-[#FEF9C3] px-6 py-4 rounded-2xl shadow-sm border border-yellow-200 flex flex-col md:flex-row justify-between items-center gap-4 no-print">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-yellow-200 flex items-center justify-center">
                <Truck className="w-7 h-7 text-black" />
              </div>
              <div>
                <p className="text-[10px] font-black text-black/60 uppercase tracking-[0.2em]">Assigned Vehicle Number</p>
                <h3 className="text-3xl font-black text-black tracking-tighter uppercase leading-none mt-1">
                  {order.vehicleNumber}
                </h3>
              </div>
            </div>
            <div className="bg-white/50 px-4 py-2 rounded-xl border border-yellow-300">
              <p className="text-[10px] font-black text-black/80 uppercase tracking-widest text-center">Loading Status</p>
              <div className="flex items-center gap-2 mt-1">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                <span className="text-black font-bold">Successfully Dispatched</span>
              </div>
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border-none shadow-sm bg-primary/5 border border-primary/10">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Package className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Requested</p>
                <p className="text-xl font-black">{totalRequested} <span className="text-xs opacity-50">PCS</span></p>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-none shadow-sm bg-green-50 border border-green-100">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-[10px] font-black text-green-600 uppercase tracking-widest">Filled</p>
                <p className="text-xl font-black text-green-700">{totalFilled} <span className="text-xs opacity-50">PCS</span></p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-purple-50 border border-purple-100">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                <Box className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-[10px] font-black text-purple-600 uppercase tracking-widest">Total Boxes</p>
                <p className="text-xl font-black text-purple-700">{totalBoxes} <span className="text-xs opacity-50">BOX</span></p>
              </div>
            </CardContent>
          </Card>

          <Card className={`border-none shadow-sm ${totalRequested - totalFilled > 0 ? 'bg-red-50 border-red-100' : 'bg-muted/30 border-muted'}`}>
            <CardContent className="p-4 flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${totalRequested - totalFilled > 0 ? 'bg-red-100' : 'bg-muted'}`}>
                <Layers className={`w-5 h-5 ${totalRequested - totalFilled > 0 ? 'text-red-600' : 'text-muted-foreground'}`} />
              </div>
              <div>
                <p className={`text-[10px] font-black uppercase tracking-widest ${totalRequested - totalFilled > 0 ? 'text-red-600' : 'text-muted-foreground'}`}>Due Balance</p>
                <p className={`text-xl font-black ${totalRequested - totalFilled > 0 ? 'text-red-700' : 'text-muted-foreground'}`}>
                  {totalRequested - totalFilled} <span className="text-xs opacity-50">PCS</span>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search Bar */}
        <div className="no-print relative">
          <Search className="absolute left-4 top-3.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search within this RO (Product Name / UPC)..." 
            className="h-12 pl-12 bg-card shadow-sm border-none rounded-2xl"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Items Table */}
        <Card className="border-none shadow-lg overflow-hidden">
          <CardHeader className="bg-primary/5 py-4 border-b">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Layers className="w-4 h-4 text-primary" /> Product Breakdown
              </CardTitle>
              <div className="no-print">
                <span className="text-[10px] font-bold bg-white px-2 py-1 rounded-lg border shadow-sm">
                  {filteredItems.length} Items Listed
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted/50 text-[10px] font-black uppercase tracking-widest text-muted-foreground border-b">
                  <tr>
                    <th className="px-6 py-4">Product Details</th>
                    <th className="px-6 py-4 text-center">Requested</th>
                    <th className="px-6 py-4 text-center">Actual Filled</th>
                    <th className="px-6 py-4 text-center text-red-600">Shortage (Due)</th>
                    <th className="px-6 py-4 text-center">Boxes</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filteredItems.length > 0 ? (
                    filteredItems.map((item, idx) => {
                      const due = item.quantity - (item.filledQuantity || 0);
                      return (
                        <tr key={idx} className="hover:bg-primary/5 transition-colors group">
                          <td className="px-6 py-4">
                            <div className="font-bold text-sm text-foreground">{item.productName}</div>
                            <div className="text-[10px] text-primary font-black uppercase mt-0.5 tracking-wider">UPC: {item.upcCode || 'N/A'}</div>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className="bg-muted px-3 py-1 rounded-lg font-bold min-w-[60px] inline-block">
                              {item.quantity}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-lg font-black min-w-[60px] inline-block">
                              {item.filledQuantity || 0}
                            </span>
                          </td>
                          <td className={`px-6 py-4 text-center font-black ${due > 0 ? 'text-red-600 bg-red-50/50' : 'text-muted-foreground'}`}>
                            {due > 0 ? due : "-"}
                          </td>
                          <td className="px-6 py-4 text-center font-black text-purple-600">
                            {item.boxCount || 0}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground italic">
                        No products found matching "{searchTerm}"
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            
            <div className="p-4 bg-muted/20 flex items-center gap-3 text-xs text-muted-foreground border-t">
              <Info className="w-4 h-4 text-primary shrink-0" />
              <p>This report shows real-time loading data synchronized with the RO Management system.</p>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Hidden Invoice for Printing */}
      <div className="invoice-only hidden print:block">
        <Invoice ro={order} items={enrichedItems} shippingCity={shippingCity} />
      </div>

      <style jsx global>{`
        @media print {
          .no-print { display: none !important; }
          .standard-view { display: none !important; }
          .Shell_main, main, .max-w-7xl { 
            max-width: none !important; 
            width: 100% !important; 
            margin: 0 !important; 
            padding: 0 !important; 
          }
          body { margin: 0 !important; }
          .shadow-lg, .shadow-sm { box-shadow: none !important; border: 1px solid #e2e8f0 !important; }
        }
      `}</style>
    </Shell>
  );
}
