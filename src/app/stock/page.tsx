"use client";

import { useState, useMemo, useEffect } from "react";
import { Shell } from "@/components/layout/Shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Minus, Calendar, Trash2, User, Download, Search, ImageIcon } from "lucide-react";
import { StockMovement, Product, Employee } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

export default function StockPage() {
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const [bulkEntries, setBulkEntries] = useState<Record<string, { quantity: string, price: string }>>({});
  const [movementDate, setMovementDate] = useState(new Date().toISOString().split('T')[0]);
  const [isBulkLoading, setIsBulkLoading] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [stockSearch, setStockSearch] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("all");

  useEffect(() => {
    const savedMovements = localStorage.getItem("stock_movements");
    const savedProducts = localStorage.getItem("inventory_products");
    const savedEmployees = localStorage.getItem("employees") || localStorage.getItem("partners");
    const savedCategories = localStorage.getItem("inventory_categories");

    if (savedMovements) setMovements(JSON.parse(savedMovements));
    if (savedProducts) setProducts(JSON.parse(savedProducts));
    if (savedEmployees) setEmployees(JSON.parse(savedEmployees));
    if (savedCategories) setCategories(JSON.parse(savedCategories));
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("stock_movements", JSON.stringify(movements));
      localStorage.setItem("inventory_products", JSON.stringify(products));
    }
  }, [movements, products, isLoaded]);

  const handleBulkUpdate = () => {
    const activeEntries = Object.entries(bulkEntries).filter(([_, data]) => parseInt(data.quantity) !== 0 && data.quantity !== "");
    
    if (activeEntries.length === 0) {
      alert("Please enter quantities for at least one product.");
      return;
    }

    setIsBulkLoading(true);

    const newMovements: StockMovement[] = [];
    const updatedProducts = [...products];

    activeEntries.forEach(([productId, data]) => {
      const productIndex = updatedProducts.findIndex(p => p.id === productId);
      if (productIndex === -1) return;

      const product = updatedProducts[productIndex];
      const qty = parseInt(data.quantity);
      const price = parseFloat(data.price) || product.purchaseAmount;
      const type = qty > 0 ? "IN" : "OUT";
      const absQty = Math.abs(qty);

      const movement: StockMovement = {
        id: Math.random().toString(36).substr(2, 9),
        productId: productId,
        productName: product.name,
        type: type,
        quantity: absQty,
        date: movementDate,
        reason: "Bulk Inventory Update",
        totalAmount: price * absQty,
        paidAmount: price * absQty,
        dueAmount: 0,
        payeeName: "System"
      };

      newMovements.push(movement);
      
      updatedProducts[productIndex] = {
        ...product,
        stock: Number(product.stock) + qty
      };
    });

    setMovements(prev => [...newMovements, ...prev]);
    setProducts(updatedProducts);
    setBulkEntries({});
    setIsBulkLoading(false);
    alert(`Successfully updated stock for ${activeEntries.length} products.`);
  };

  const handleEntryChange = (productId: string, field: 'quantity' | 'price', value: string) => {
    setBulkEntries(prev => {
      const current = prev[productId] || { quantity: "", price: "" };
      let newPrice = current.price;
      if (field === 'quantity' && !current.price) {
        const product = products.find(p => p.id === productId);
        if (product) newPrice = product.purchaseAmount.toString();
      }

      return {
        ...prev,
        [productId]: {
          ...current,
          [field]: value,
          price: field === 'price' ? value : newPrice
        }
      };
    });
  };

  const sortedMovements = [...movements].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const totalStockValue = useMemo(() => {
    return products.reduce((acc, curr) => {
      const stock = Number(curr.stock) || 0;
      const price = Number(curr.purchaseAmount) || 0;
      return acc + (stock * price);
    }, 0);
  }, [products]);

  const handleDeleteMovement = (move: StockMovement) => {
    const productIndex = products.findIndex(p => p.id === move.productId);
    if (productIndex !== -1) {
      const updatedProducts = [...products];
      const product = updatedProducts[productIndex];
      updatedProducts[productIndex] = {
        ...product,
        stock: move.type === "IN" ? Number(product.stock) - move.quantity : Number(product.stock) + move.quantity
      };
      setProducts(updatedProducts);
    }
    setMovements(movements.filter(m => m.id !== move.id));
  };

  return (
    <Shell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight font-headline">Stock Management</h2>
            <p className="text-muted-foreground">Adjust inventory levels in bulk and track movements.</p>
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                type="date" 
                value={movementDate} 
                onChange={(e) => setMovementDate(e.target.value)}
                className="pl-10 h-11 w-44"
              />
            </div>
            <Button 
              onClick={handleBulkUpdate} 
              disabled={isBulkLoading}
              className="bg-primary hover:bg-primary/90 font-bold px-6 shadow-md transition-all active:scale-95"
            >
              {isBulkLoading ? "Processing..." : "Update All Stock"}
            </Button>
          </div>
        </div>

        <Tabs defaultValue="bulk" className="w-full">
          <TabsList className="bg-muted/30 p-1 rounded-xl mb-6">
            <TabsTrigger value="bulk" className="rounded-lg px-8 py-2 font-bold transition-all data-[state=active]:bg-white data-[state=active]:shadow-sm">Bulk Entry</TabsTrigger>
            <TabsTrigger value="history" className="rounded-lg px-8 py-2 font-bold transition-all data-[state=active]:bg-white data-[state=active]:shadow-sm">Movement History</TabsTrigger>
          </TabsList>

          <TabsContent value="bulk">
            <Card className="border-none shadow-sm overflow-hidden">
              <CardHeader className="bg-muted/10 border-b py-4">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-sm font-black uppercase tracking-widest text-muted-foreground">Inventory Bulk Adjust</CardTitle>
                  <div className="flex items-center gap-3 w-full max-w-lg">
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger className="w-44 h-9 bg-white">
                        <SelectValue placeholder="All Categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        <SelectItem value="Uncategorized">Uncategorized</SelectItem>
                        {categories.filter(c => c !== "Uncategorized").map(cat => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input 
                        placeholder="Search products..." 
                        className="pl-10 h-9 bg-white"
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-muted/30 border-b">
                        <th className="text-left p-4 font-bold text-muted-foreground uppercase tracking-widest text-[10px]">Product Details</th>
                        <th className="text-center p-4 font-bold text-muted-foreground uppercase tracking-widest text-[10px]">Current Stock</th>
                        <th className="text-center p-4 font-bold text-muted-foreground uppercase tracking-widest text-[10px]">Pcs</th>
                        <th className="text-center p-4 font-bold text-muted-foreground uppercase tracking-widest text-[10px]">Batch Price (Optional)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {products
                        .filter(p => {
                          const matchesSearch = p.name.toLowerCase().includes(productSearch.toLowerCase()) || (p.upcCode && p.upcCode.toLowerCase().includes(productSearch.toLowerCase()));
                          const matchesCategory = selectedCategory === "all" || 
                                                 (selectedCategory === "Uncategorized" ? (!p.category || p.category === "Uncategorized") : p.category === selectedCategory);
                          return matchesSearch && matchesCategory;
                        })
                        .map(product => {
                          const entry = bulkEntries[product.id] || { quantity: "", price: "" };
                          return (
                            <tr key={product.id} className="hover:bg-muted/5 transition-colors">
                              <td className="p-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center overflow-hidden shrink-0 border">
                                    {product.image ? <img src={product.image} className="w-full h-full object-cover" /> : <ImageIcon className="w-4 h-4 text-muted-foreground" />}
                                  </div>
                                  <div>
                                    <p className="font-bold text-foreground leading-tight">{product.name}</p>
                                    <p className="text-[10px] text-muted-foreground font-mono mt-0.5">{product.upcCode}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="p-4 text-center">
                                <Badge variant={product.stock <= product.reorderPoint ? "destructive" : "secondary"} className="font-mono px-3">
                                  {product.stock}
                                </Badge>
                              </td>
                              <td className="p-4 w-44">
                                <Input 
                                  type="number" 
                                  placeholder="0"
                                  className={cn(
                                    "text-center h-10 font-bold",
                                    parseInt(entry.quantity) > 0 ? "bg-green-50 border-green-200 text-green-700" : 
                                    parseInt(entry.quantity) < 0 ? "bg-red-50 border-red-200 text-red-700" : "bg-white"
                                  )}
                                  value={entry.quantity}
                                  onChange={(e) => handleEntryChange(product.id, 'quantity', e.target.value)}
                                />
                              </td>
                              <td className="p-4 w-44">
                                <div className="relative">
                                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs font-bold">₹</span>
                                  <Input 
                                    type="number" 
                                    placeholder={product.purchaseAmount.toString()}
                                    className="pl-7 h-10 text-right font-medium bg-white"
                                    value={entry.price}
                                    onChange={(e) => handleEntryChange(product.id, 'price', e.target.value)}
                                  />
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history">
            <Card className="border-none shadow-sm overflow-hidden">
              <CardHeader className="bg-muted/10 border-b py-4">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-sm font-black uppercase tracking-widest text-muted-foreground">Stock Movement History</CardTitle>
                  <div className="relative w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search history..." 
                      className="pl-10 h-9 bg-white"
                      value={stockSearch}
                      onChange={(e) => setStockSearch(e.target.value)}
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-muted/30 border-b">
                        <th className="text-left p-4 font-bold text-muted-foreground uppercase tracking-widest text-[10px]">Date</th>
                        <th className="text-left p-4 font-bold text-muted-foreground uppercase tracking-widest text-[10px]">Product</th>
                        <th className="text-center p-4 font-bold text-muted-foreground uppercase tracking-widest text-[10px]">Type</th>
                        <th className="text-center p-4 font-bold text-muted-foreground uppercase tracking-widest text-[10px]">Quantity</th>
                        <th className="text-right p-4 font-bold text-muted-foreground uppercase tracking-widest text-[10px]">Amount</th>
                        <th className="text-center p-4 font-bold text-muted-foreground uppercase tracking-widest text-[10px]">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {sortedMovements
                        .filter(m => m.productName.toLowerCase().includes(stockSearch.toLowerCase()))
                        .map(movement => (
                        <tr key={movement.id} className="hover:bg-muted/5 transition-colors">
                          <td className="p-4 font-medium whitespace-nowrap">{movement.date}</td>
                          <td className="p-4 font-bold text-primary">{movement.productName}</td>
                          <td className="p-4 text-center">
                            <Badge className={cn(
                              "font-bold",
                              movement.type === "IN" ? "bg-green-100 text-green-700 hover:bg-green-100" : "bg-red-100 text-red-700 hover:bg-red-100"
                            )}>
                              {movement.type === "IN" ? <><Plus className="w-3 h-3 mr-1" /> IN</> : <><Minus className="w-3 h-3 mr-1" /> OUT</>}
                            </Badge>
                          </td>
                          <td className="p-4 text-center font-black">{movement.quantity}</td>
                          <td className="p-4 text-right font-mono font-bold">₹{(movement.totalAmount || 0).toLocaleString()}</td>
                          <td className="p-4 text-center">
                            <Button variant="ghost" size="icon" onClick={() => handleDeleteMovement(movement)}>
                              <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                      {movements.length === 0 && (
                        <tr>
                          <td colSpan={6} className="p-12 text-center text-muted-foreground italic">No stock movements found.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Shell>
  );
}

