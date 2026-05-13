"use client";

import { useState, useEffect } from "react";
import { Shell } from "@/components/layout/Shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Printer, ScanBarcode, MapPin, Phone, Mail, Hash, Layers } from "lucide-react";
import { Product } from "@/lib/types";
import { format, subMonths } from "date-fns";
import Barcode from "react-barcode";

export default function PrintBarcodePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [roNumber, setRoNumber] = useState("");
  const [quantity, setQuantity] = useState("");
  const [activeTab, setActiveTab] = useState("product");
  
  const [barcodeSettings, setBarcodeSettings] = useState({
    logo: "",
    marketedBy: "Upanishad, 3 Floor, 329 - City Heart Complex,\nSayan Road, Kosad, Amroli, Surat - 394107",
    customerCareMobile: "+91 96019 28049",
    customerCareEmail: "upanishadofficial@gmail.com",
    labelWidth: "101.6",
    labelHeight: "50.8"
  });

  useEffect(() => {
    const savedProducts = localStorage.getItem("inventory_products");
    if (savedProducts) setProducts(JSON.parse(savedProducts));

    const savedSettings = localStorage.getItem("barcode_settings");
    if (savedSettings) setBarcodeSettings(JSON.parse(savedSettings));

    const handleBeforePrint = () => {
      document.title = " ";
    };
    const handleAfterPrint = () => {
      document.title = "UPANISHAD | Inventory Management";
    };

    window.addEventListener("beforeprint", handleBeforePrint);
    window.addEventListener("afterprint", handleAfterPrint);

    return () => {
      window.removeEventListener("beforeprint", handleBeforePrint);
      window.removeEventListener("afterprint", handleAfterPrint);
    };
  }, []);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.upcCode.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const mfgDate = format(subMonths(new Date(), 2), "MMMM yyyy");

  const handlePrint = () => {
    window.print();
  };

  return (
    <Shell>
      <div className="space-y-8">
        <div className="no-print flex justify-between items-end">
          <div>
            <h2 className="text-3xl font-black tracking-tight font-headline text-primary">Print Center</h2>
            <p className="text-muted-foreground font-medium">Professional 4" x 2" Thermal Label Printing.</p>
          </div>
        </div>

        <Tabs defaultValue="product" className="w-full space-y-6" onValueChange={setActiveTab} value={activeTab}>
          <div className="no-print bg-card/50 backdrop-blur-sm border rounded-2xl p-1.5 flex gap-1 overflow-x-auto no-scrollbar shadow-sm max-w-2xl">
            <TabsList className="flex h-11 bg-transparent p-0 gap-1">
              <TabsTrigger value="product" className="rounded-xl px-6 text-xs font-bold uppercase tracking-wider data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all">
                <ScanBarcode className="w-4 h-4 mr-2" />
                Product Barcode
              </TabsTrigger>
              <TabsTrigger value="ro" className="rounded-xl px-6 text-xs font-bold uppercase tracking-wider data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all">
                <Hash className="w-4 h-4 mr-2" />
                RO Number
              </TabsTrigger>
              <TabsTrigger value="quantity" className="rounded-xl px-6 text-xs font-bold uppercase tracking-wider data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all">
                <Layers className="w-4 h-4 mr-2" />
                Quantity Label
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Control Panel */}
            <div className="lg:col-span-1 no-print space-y-6">
              <TabsContent value="product" className="m-0 space-y-4">
                <Card className="border-none shadow-sm overflow-hidden">
                  <div className="h-1.5 bg-primary w-full" />
                  <CardHeader>
                    <CardTitle className="text-lg">Select Product</CardTitle>
                    <CardDescription>Search for a product to print its barcode.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="search"
                        placeholder="Name or UPC..."
                        className="pl-10 h-11 rounded-xl bg-muted/30 border-none"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                    <div className="max-h-[400px] overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                      {filteredProducts.map(product => (
                        <div
                          key={product.id}
                          onClick={() => setSelectedProduct(product)}
                          className={`p-3 rounded-xl border-2 transition-all ${
                            selectedProduct?.id === product.id 
                              ? "bg-primary/5 border-primary shadow-sm" 
                              : "hover:bg-muted border-transparent bg-muted/20"
                          }`}
                        >
                          <p className="font-bold text-sm leading-tight">{product.name}</p>
                          <div className="flex justify-between items-center mt-2">
                            <span className="text-[10px] font-mono text-muted-foreground">{product.upcCode}</span>
                            <span className="text-[10px] font-black text-primary">₹{product.mrp}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="ro" className="m-0 space-y-4">
                <Card className="border-none shadow-sm overflow-hidden">
                  <div className="h-1.5 bg-primary w-full" />
                  <CardHeader>
                    <CardTitle className="text-lg">RO Details</CardTitle>
                    <CardDescription>Enter the RO Number to print on the label.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">RO Number</Label>
                      <Input 
                        placeholder="e.g. RO-2026-001"
                        className="h-12 text-lg font-bold rounded-xl bg-muted/30 border-none"
                        value={roNumber}
                        onChange={e => setRoNumber(e.target.value)}
                      />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="quantity" className="m-0 space-y-4">
                <Card className="border-none shadow-sm overflow-hidden">
                  <div className="h-1.5 bg-primary w-full" />
                  <CardHeader>
                    <CardTitle className="text-lg">Quantity Details</CardTitle>
                    <CardDescription>Set the quantity text for the label.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Quantity Value</Label>
                      <Input 
                        type="text"
                        placeholder="e.g. 20 Quantity"
                        className="h-12 text-lg font-bold rounded-xl bg-muted/30 border-none"
                        value={quantity}
                        onChange={e => setQuantity(e.target.value)}
                      />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <Button 
                onClick={handlePrint}
                className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-lg"
                disabled={activeTab === 'product' ? !selectedProduct : activeTab === 'ro' ? !roNumber : !quantity}
              >
                <Printer className="w-5 h-5 mr-2" />
                Print Selected Label
              </Button>
            </div>

            {/* Preview Panel */}
            <div className="lg:col-span-2 flex flex-col items-center justify-center p-8 bg-muted/10 rounded-3xl border-2 border-dashed border-muted relative min-h-[500px]">
              <div className="absolute top-4 left-6 no-print">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50">Live Preview</span>
              </div>
              
              {/* Common Label Wrapper for Print */}
              <div 
                id="barcode-print-container"
                className="bg-white border-[2.5px] border-black p-4 relative text-black font-sans shadow-2xl print:shadow-none print:m-0 print:border-[2px] overflow-hidden"
                style={{ 
                  width: '4in', 
                  height: '2in',
                  boxSizing: 'border-box',
                  borderRadius: '25px' 
                }}
              >
                <TabsContent value="product" className="m-0 h-full w-full">
                  {selectedProduct ? (
                    <div className="h-full flex flex-col">
                      {/* Section 1: Logo & Barcode */}
                      <div className="h-[33.33%] flex justify-between items-center overflow-hidden pb-1">
                        <div className="h-full flex items-center pr-2 max-w-[45%]">
                          {barcodeSettings.logo ? (
                            <img src={barcodeSettings.logo} className="max-h-full w-auto object-contain" alt="Logo" />
                          ) : (
                            <div className="font-black text-lg tracking-tighter">UPANISHAD</div>
                          )}
                        </div>
                        <div className="h-full flex flex-col justify-center items-end scale-90 origin-right">
                          <Barcode value={selectedProduct.upcCode} format="CODE128" width={1.4} height={28} displayValue={true} fontSize={11} margin={0} font="monospace" />
                        </div>
                      </div>
                      <div className="border-t-[1.5px] border-black" />
                      {/* Section 2: Name, MRP, Mfg */}
                      <div className="h-[33.33%] flex flex-col justify-center py-1 overflow-hidden px-1">
                        <div className="flex gap-2 items-start">
                          <div className="w-1.5 h-1.5 rounded-full bg-black mt-1 shrink-0" />
                          <h3 className="text-[10px] font-black uppercase leading-tight line-clamp-2 tracking-tight">{selectedProduct.name}</h3>
                        </div>
                        <div className="flex gap-2 items-center mt-1">
                          <div className="w-1.5 h-1.5 rounded-full bg-black shrink-0" />
                          <div className="flex items-center gap-1.5 overflow-hidden">
                            <p className="text-[10px] font-black whitespace-nowrap">M.R.P.: ₹{selectedProduct.mrp}/-</p>
                            <span className="text-[7px] font-medium opacity-70">(Incl. Taxes)</span>
                            <div className="h-3 w-[1.5px] bg-black mx-1" />
                            <p className="text-[10px] font-black whitespace-nowrap">Mfg. Date: {mfgDate}</p>
                          </div>
                        </div>
                      </div>
                      <div className="border-t-[1.5px] border-black" />
                      {/* Section 3: Footer */}
                      <div className="h-[33.33%] grid grid-cols-2 pt-1 overflow-hidden">
                        <div className="border-r-[1.5px] border-black pr-2 flex flex-col w-full">
                          <p className="text-[7px] font-black uppercase text-center border-b border-dashed border-black mb-0.5 leading-none pb-0.5">Marketed / Mfg By</p>
                          <div className="flex gap-1 items-start mt-0.5">
                            <MapPin className="w-2 h-2 shrink-0 mt-0.5" />
                            <p className="text-[7px] font-bold leading-[1] line-clamp-3">{barcodeSettings.marketedBy}</p>
                          </div>
                        </div>
                        <div className="pl-2 flex flex-col w-full">
                          <p className="text-[7px] font-black uppercase text-center border-b border-dashed border-black mb-0.5 leading-none pb-0.5">Customer Care</p>
                          <div className="space-y-0.5 mt-0.5">
                            <div className="flex items-center gap-1"><Phone className="w-2 h-2 shrink-0 text-green-600" /><p className="text-[7px] font-bold truncate">Mobile: {barcodeSettings.customerCareMobile}</p></div>
                            <div className="flex items-center gap-1"><Mail className="w-2 h-2 shrink-0" /><p className="text-[7px] font-bold truncate">Email: {barcodeSettings.customerCareEmail}</p></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : <div className="h-full flex items-center justify-center text-muted-foreground text-sm font-medium italic">Select a product to preview...</div>}
                </TabsContent>

                <TabsContent value="ro" className="m-0 h-full w-full">
                  <div className="h-full flex flex-col items-center justify-center">
                    <div className="h-[30%] flex items-center justify-center w-full">
                      {barcodeSettings.logo ? (
                        <img src={barcodeSettings.logo} className="max-h-full w-auto object-contain" alt="Logo" />
                      ) : (
                        <div className="font-black text-2xl tracking-tighter">UPANISHAD</div>
                      )}
                    </div>
                    <div className="h-[70%] w-full border-t-[4px] border-black flex items-center justify-center text-center px-4">
                      <h1 className="text-4xl font-black tracking-tighter leading-none whitespace-nowrap overflow-hidden text-ellipsis w-full">
                        {roNumber || "RO-XXXX"}
                      </h1>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="quantity" className="m-0 h-full w-full">
                  <div className="h-full flex flex-col items-center justify-center">
                    <div className="h-[30%] flex items-center justify-center w-full">
                      {barcodeSettings.logo ? (
                        <img src={barcodeSettings.logo} className="max-h-full w-auto object-contain" alt="Logo" />
                      ) : (
                        <div className="font-black text-2xl tracking-tighter">UPANISHAD</div>
                      )}
                    </div>
                    <div className="h-[70%] w-full border-t-[4px] border-black flex items-center justify-center text-center">
                      <h1 className="text-6xl font-black tracking-tighter leading-none">{quantity ? `${quantity} Quantity` : "00 Quantity"}</h1>
                    </div>
                  </div>
                </TabsContent>
              </div>
              
              {!selectedProduct && activeTab === 'product' && (
                <div className="mt-8 no-print text-center">
                  <p className="text-muted-foreground text-sm font-medium">Select a product from the list to enable preview</p>
                </div>
              )}
            </div>
          </div>
        </Tabs>
      </div>

      <style jsx global>{`
        @page {
          margin: 0 !important;
          size: 4in 2in !important;
        }
        @media print {
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            height: 2in !important;
            width: 4in !important;
            overflow: hidden !important;
          }
          
          .no-print, 
          header, 
          nav, 
          aside, 
          footer,
          .Toaster,
          [class*="Shell_main"] > div > div:first-child { 
            display: none !important; 
          }

          #barcode-print-container {
            display: flex !important;
            flex-direction: column !important;
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            width: 4in !important;
            height: 2in !important;
            margin: 0 !important;
            padding: 4mm !important;
            border: 2px solid black !important;
            border-radius: 5mm !important;
            background: white !important;
            box-sizing: border-box !important;
            z-index: 9999999 !important;
          }
        }
      `}</style>
    </Shell>
  );
}
