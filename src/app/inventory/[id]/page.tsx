"use client";

import { useState, useEffect, use } from "react";
import { Shell } from "@/components/layout/Shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Edit, Package, Layers, Info, CheckCircle2, TrendingUp, IndianRupee, Barcode, Hash } from "lucide-react";
import { Product } from "@/lib/types";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ProductDetailsPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("inventory_products");
    if (saved) {
      const products: Product[] = JSON.parse(saved);
      const found = products.find(p => p.id === resolvedParams.id);
      if (found) setProduct(found);
    }
    setIsLoaded(true);
  }, [resolvedParams.id]);

  if (!isLoaded) return null;
  if (!product) {
    return (
      <Shell>
        <div className="flex flex-col items-center justify-center p-12 space-y-4">
          <div className="text-destructive font-bold text-xl">Product Not Found</div>
          <Button onClick={() => router.push("/inventory")}>Go Back</Button>
        </div>
      </Shell>
    );
  }

  const shippingExpense = 50;
  const margin = product.sellingPrice ? (product.sellingPrice - product.purchaseAmount - shippingExpense) : 0;
  const marginPercentage = product.purchaseAmount > 0 ? (margin / (product.purchaseAmount + shippingExpense)) * 100 : 0;

  return (
    <Shell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => router.push("/inventory")} className="rounded-xl shadow-sm">
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h2 className="text-2xl font-bold tracking-tight">{product.name}</h2>
              <p className="text-muted-foreground flex items-center gap-2 mt-1">
                <Barcode className="w-3 h-3" /> UPC: {product.upcCode} | HSN: {product.hsnCode || "N/A"}
              </p>
            </div>
          </div>
          <Link href={`/inventory/${product.id}/edit`}>
            <Button className="bg-primary hover:bg-primary/90 font-bold shadow-md">
              <Edit className="w-4 h-4 mr-2" /> Edit Product
            </Button>
          </Link>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Product Image & Key Stats */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="overflow-hidden border-none shadow-lg">
              <div className="aspect-square bg-muted">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
              </div>
              <CardContent className="p-6">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-xs font-black uppercase text-muted-foreground tracking-widest">Stock Level</p>
                    <p className={`text-3xl font-black mt-1 ${product.stock <= product.reorderPoint ? 'text-destructive' : 'text-primary'}`}>
                      {product.stock} <span className="text-sm font-medium opacity-70 italic">units</span>
                    </p>
                  </div>
                  {product.stock <= product.reorderPoint && (
                    <div className="bg-destructive/10 text-destructive px-3 py-1 rounded-full text-[10px] font-black uppercase border border-destructive/20">
                      Low Stock Alert
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

          </div>


          {/* Pricing & Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Pricing Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="border-none shadow-sm bg-muted/30">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-sm">
                      <Package className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <p className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Purchase Cost</p>
                  </div>
                  <p className="text-2xl font-black">{product.purchaseAmount.toLocaleString()}</p>
                </CardContent>
              </Card>

              <Card className="border-none shadow-sm bg-green-50 border border-green-100">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center shadow-sm">
                      <TrendingUp className="w-4 h-4 text-green-600" />
                    </div>
                    <p className="text-[10px] font-black uppercase text-green-600 tracking-wider">Selling Price</p>
                  </div>
                  <p className="text-2xl font-black text-green-700">{product.sellingPrice?.toLocaleString() || "0"}</p>
                </CardContent>
              </Card>

              <Card className="border-none shadow-sm bg-blue-50 border border-blue-100">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center shadow-sm">
                      <Info className="w-4 h-4 text-blue-600" />
                    </div>
                    <p className="text-[10px] font-black uppercase text-blue-600 tracking-wider">M.R.P.</p>
                  </div>
                  <p className="text-2xl font-black text-blue-700">{product.mrp?.toLocaleString() || "0"}</p>
                </CardContent>
              </Card>
            </div>

            {/* Margin Analysis */}
            <Card className="border-none shadow-sm bg-white overflow-hidden">
              <CardHeader className="bg-muted/20 py-4 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-bold flex items-center gap-2 uppercase tracking-widest text-muted-foreground">
                  Profit Analysis
                </CardTitle>
                <Badge variant="outline" className="bg-white/50 text-[10px] font-black text-muted-foreground">Incl. 50 Shipping</Badge>
              </CardHeader>
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                  <div className="text-center md:text-left">
                    <p className="text-xs font-bold text-muted-foreground uppercase">Net Profit / Unit</p>
                    <p className={`text-4xl font-black mt-1 ${margin > 0 ? 'text-green-600' : 'text-destructive'}`}>
                      {margin.toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-24 h-24 rounded-full border-8 border-green-500/20 border-t-green-500 flex items-center justify-center relative">
                       <span className="text-xl font-black text-green-700">{Math.round(marginPercentage)}%</span>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase text-muted-foreground">Net Margin</p>
                      <p className="text-sm font-bold text-green-600">{margin > 0 ? 'Healthy Profit' : 'Loss / Break-even'}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Technical Specifications */}
            <Card className="border-none shadow-sm bg-white overflow-hidden">
              <CardHeader className="bg-muted/20 py-4 border-b">
                <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  <Layers className="w-4 h-4" /> Technical Details
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-muted/30">
                  <div className="grid grid-cols-2 p-4">
                    <span className="text-xs font-bold text-muted-foreground uppercase">UPC / Barcode</span>
                    <span className="text-sm font-mono font-bold text-right">{product.upcCode}</span>
                  </div>
                  <div className="grid grid-cols-2 p-4">
                    <span className="text-xs font-bold text-muted-foreground uppercase">HSN Code</span>
                    <span className="text-sm font-bold text-right">{product.hsnCode || "Not Specified"}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Shell>
  );
}
