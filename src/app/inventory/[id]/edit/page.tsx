"use client";

import { useState, useEffect, use } from "react";
import { Shell } from "@/components/layout/Shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Save, ImageIcon, Barcode, Hash, IndianRupee, TrendingUp, Info } from "lucide-react";
import { Product } from "@/lib/types";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function EditProductPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { toast } = useToast();
  const [product, setProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("inventory_products");
    if (saved) {
      const products: Product[] = JSON.parse(saved);
      const found = products.find(p => p.id === resolvedParams.id);
      if (found) setProduct({ ...found, category: found.category || "Uncategorized" });
    }
    const savedCats = localStorage.getItem("inventory_categories");
    if (savedCats) {
      setCategories(JSON.parse(savedCats));
    } else {
      setCategories(["Uncategorized"]);
    }
    setIsLoaded(true);
  }, [resolvedParams.id]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && product) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProduct({ ...product, image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!product) return;
    const saved = localStorage.getItem("inventory_products");
    if (saved) {
      const products: Product[] = JSON.parse(saved);
      const updated = products.map(p => p.id === product.id ? product : p);
      localStorage.setItem("inventory_products", JSON.stringify(updated));
      toast({
        title: "Success",
        description: "Product details updated successfully.",
      });
      router.push(`/inventory/${product.id}`);
    }
  };

  if (!isLoaded) return null;
  if (!product) return (
    <Shell>
      <div className="flex flex-col items-center justify-center p-12">
        <p className="text-destructive font-bold">Product not found</p>
        <Button onClick={() => router.push("/inventory")} className="mt-4">Go Back</Button>
      </div>
    </Shell>
  );

  return (
    <Shell>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => router.back()} className="rounded-xl shadow-sm">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Edit Product</h2>
            <p className="text-muted-foreground">Modify product specifications and pricing.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Sidebar / Image */}
          <div className="md:col-span-1 space-y-6">
            <Card className="border-none shadow-lg overflow-hidden">
              <CardHeader className="bg-primary/5 py-4 border-b">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" /> Product Media
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="aspect-square relative group">
                  <img src={product.image} className="w-full h-full object-cover" alt="Current" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer">
                    <Label htmlFor="image-upload" className="cursor-pointer text-white font-bold text-xs uppercase bg-white/20 px-4 py-2 rounded-lg border border-white/40">
                      Change Image
                    </Label>
                    <input id="image-upload" type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-muted/20">
              <CardContent className="p-4 flex items-start gap-3">
                <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Changes made here will immediately reflect in the inventory and stock management reports.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Main Form */}
          <div className="md:col-span-2 space-y-6">
            <Card className="border-none shadow-lg">
              <CardHeader className="border-b bg-muted/10 py-4">
                <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Product Name</Label>
                  <Input 
                    id="name"
                    value={product.name}
                    onChange={(e) => setProduct({...product, name: e.target.value})}
                    className="h-12 font-bold text-lg"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Category</Label>
                  <Select 
                    value={product.category || "Uncategorized"} 
                    onValueChange={(val) => setProduct({...product, category: val})}
                  >
                    <SelectTrigger className="h-10 bg-muted/30">
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                      {categories.length === 0 && !categories.includes("Uncategorized") && (
                        <SelectItem value="Uncategorized">Uncategorized</SelectItem>
                      )}
                      {!categories.includes("Uncategorized") && categories.length > 0 && (
                        <SelectItem value="Uncategorized">Uncategorized</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="upc" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">UPC / Barcode</Label>
                    <div className="relative">
                      <Barcode className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input 
                        id="upc"
                        value={product.upcCode}
                        onChange={(e) => setProduct({...product, upcCode: e.target.value})}
                        className="pl-10 h-10 font-mono font-bold"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hsn" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">HSN Code</Label>
                    <div className="relative">
                      <Hash className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input 
                        id="hsn"
                        value={product.hsnCode}
                        onChange={(e) => setProduct({...product, hsnCode: e.target.value})}
                        className="pl-10 h-10 font-bold"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-lg">
              <CardHeader className="border-b bg-green-50/50 py-4">
                <CardTitle className="text-sm font-bold uppercase tracking-widest text-green-600">Financial Details</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="purchase" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Purchase Cost (₹)</Label>
                    <div className="relative">
                      <IndianRupee className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                      <Input 
                        id="purchase"
                        type="number"
                        value={product.purchaseAmount}
                        onChange={(e) => setProduct({...product, purchaseAmount: parseFloat(e.target.value) || 0})}
                        className="pl-10 h-12 text-xl font-black bg-muted/20"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="selling" className="text-[10px] font-black uppercase tracking-widest text-green-600">Sell Price (₹)</Label>
                    <div className="relative">
                      <TrendingUp className="absolute left-3 top-3.5 h-4 w-4 text-green-600" />
                      <Input 
                        id="selling"
                        type="number"
                        value={product.sellingPrice || ""}
                        placeholder="0.00"
                        onChange={(e) => setProduct({...product, sellingPrice: parseFloat(e.target.value) || 0})}
                        className="pl-10 h-12 text-xl font-black bg-green-50 border-green-200 text-green-700"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="mrp" className="text-[10px] font-black uppercase tracking-widest text-blue-600">MRP (₹)</Label>
                    <div className="relative">
                      <IndianRupee className="absolute left-3 top-3.5 h-4 w-4 text-blue-600" />
                      <Input 
                        id="mrp"
                        type="number"
                        value={product.mrp || ""}
                        placeholder="0.00"
                        onChange={(e) => setProduct({...product, mrp: parseFloat(e.target.value) || 0})}
                        className="pl-10 h-12 text-xl font-black bg-blue-50 border-blue-200 text-blue-700"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="bg-muted/10 p-4 flex justify-between gap-4">
                <Button variant="ghost" onClick={() => router.back()}>Discard Changes</Button>
                <Button onClick={handleSave} className="bg-primary font-bold px-12 shadow-md">
                  <Save className="w-4 h-4 mr-2" /> Save Updates
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </Shell>
  );
}
