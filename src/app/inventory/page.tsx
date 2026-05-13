"use client";

import { useState, useEffect } from "react";
import { Shell } from "@/components/layout/Shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Trash2,
  Settings as SettingsIcon,
  Database,
  Plus,
  Search,
  ArrowUpDown,
  ImageIcon,
  Download,
  Eye,
  Edit,
  MoreHorizontal
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Product } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";

export default function InventoryPage() {
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [categories, setCategories] = useState<string[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  
  const [newProduct, setNewProduct] = useState({
    name: "",
    image: "",
    upcCode: "",
    hsnCode: "",
    purchaseAmount: "",
    mrp: "",
    sellingPrice: "",
    category: "Uncategorized"
  });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("inventory_products");
    if (saved) setProducts(JSON.parse(saved));
    
    const savedCategories = localStorage.getItem("inventory_categories");
    if (savedCategories) {
      setCategories(JSON.parse(savedCategories));
    } else {
      // Initialize with Uncategorized if no categories exist
      const initial = ["Uncategorized"];
      setCategories(initial);
      localStorage.setItem("inventory_categories", JSON.stringify(initial));
    }
    
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("inventory_products", JSON.stringify(products));
    }
  }, [products, isLoaded]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewProduct(prev => ({...prev, image: reader.result as string}));
      };
      reader.readAsDataURL(file);
    }
  };

  const deleteProduct = (id: string) => {
    setProducts(products.filter(p => p.id !== id));
  };

  const handleAddProduct = () => {
    if (!newProduct.name || !newProduct.upcCode) return;

    const productToAdd: Product = {
      id: Math.random().toString(36).substr(2, 9),
      name: newProduct.name,
      image: newProduct.image || "https://picsum.photos/seed/placeholder/400/400",
      upcCode: newProduct.upcCode,
      hsnCode: newProduct.hsnCode,
      purchaseAmount: parseFloat(newProduct.purchaseAmount) || 0,
      stock: 0,
      reorderPoint: 5,
      mrp: parseFloat(newProduct.mrp) || 0,
      sellingPrice: parseFloat(newProduct.sellingPrice) || 0,
      category: newProduct.category || "Uncategorized"
    };

    setProducts([productToAdd, ...products]);
    setIsModalOpen(false);
    setNewProduct({
      name: "",
      image: "",
      upcCode: "",
      hsnCode: "",
      purchaseAmount: "",
      mrp: "",
      sellingPrice: "",
      category: "Uncategorized"
    });
  };

  const handleAddCategory = () => {
    if (!newCategory.trim()) return;
    if (categories.includes(newCategory.trim())) {
      toast({ title: "Category Exists", description: "This category already exists.", variant: "destructive" });
      return;
    }
    const updated = [...categories, newCategory.trim()];
    setCategories(updated);
    localStorage.setItem("inventory_categories", JSON.stringify(updated));
    setNewCategory("");
    toast({ title: "Category Added", description: "Inventory category has been saved." });
  };

  const handleDeleteCategory = (cat: string) => {
    const productsInCategory = products.filter(p => p.category === cat);
    if (productsInCategory.length > 0) {
      toast({ 
        title: "Cannot Delete Category", 
        description: `There are ${productsInCategory.length} products assigned to this category. Please reassign or delete them first.`, 
        variant: "destructive" 
      });
      return;
    }

    const updated = categories.filter(c => c !== cat);
    setCategories(updated);
    localStorage.setItem("inventory_categories", JSON.stringify(updated));
    if (selectedCategory === cat) setSelectedCategory("all");
    toast({ title: "Category Removed", description: "Inventory category has been deleted." });
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         p.upcCode.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === "all" || 
                           (selectedCategory === "Uncategorized" 
                             ? (!p.category || p.category === "Uncategorized") 
                             : p.category === selectedCategory);
                             
    return matchesSearch && matchesCategory;
  });

  const handleDownloadReport = () => {
    if (filteredProducts.length === 0) {
      toast({ title: "No Data", description: "There are no products to export.", variant: "destructive" });
      return;
    }

    const headers = ["Product Name", "Category", "UPC Code", "HSN Code", "Purchase Price", "Sell Price", "MRP", "Current Stock"];
    const csvRows = [
      headers.join(","),
      ...filteredProducts.map(p => [
        `"${p.name.replace(/"/g, '""')}"`,
        `"${(p.category || "Uncategorized").replace(/"/g, '""')}"`,
        `"${p.upcCode}"`,
        `"${p.hsnCode || ""}"`,
        p.purchaseAmount,
        p.sellingPrice || 0,
        p.mrp || 0,
        p.stock || 0
      ].join(","))
    ];

    const csvContent = csvRows.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `inventory_report_${selectedCategory}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({ title: "Report Downloaded", description: "The inventory report has been saved as a CSV file (Excel compatible)." });
  };

  return (
    <Shell>
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left Side: Category Management */}
        <div className="w-full lg:w-72 shrink-0 space-y-6 no-print">
          <Card className="border-none shadow-sm overflow-hidden bg-muted/20">
            <CardHeader className="pb-4 border-b bg-white/50">
              <div className="flex items-center gap-2">
                <SettingsIcon className="w-4 h-4 text-primary" />
                <CardTitle className="text-sm font-bold uppercase tracking-widest">Categories</CardTitle>
              </div>
              <CardDescription className="text-[10px]">Filter and organize items.</CardDescription>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              {/* Category Search/Filter List */}
              <div className="space-y-1">
                <Button 
                  variant={selectedCategory === "all" ? "default" : "ghost"} 
                  className={cn(
                    "w-full justify-between text-xs font-bold h-9 rounded-lg px-3",
                    selectedCategory === "all" ? "bg-primary text-primary-foreground shadow-md" : "hover:bg-primary/5 hover:text-primary"
                  )}
                  onClick={() => setSelectedCategory("all")}
                >
                  <span className="flex items-center gap-2">
                    <Database className="w-3.5 h-3.5" />
                    All Products
                  </span>
                  <Badge variant="outline" className="bg-white/20 border-none text-[10px] h-4 min-w-[20px] flex items-center justify-center p-0">
                    {products.length}
                  </Badge>
                </Button>

                <Button 
                  variant={selectedCategory === "Uncategorized" ? "default" : "ghost"} 
                  className={cn(
                    "w-full justify-between text-xs font-bold h-9 rounded-lg px-3",
                    selectedCategory === "Uncategorized" ? "bg-primary text-primary-foreground shadow-md" : "hover:bg-primary/5 hover:text-primary"
                  )}
                  onClick={() => setSelectedCategory("Uncategorized")}
                >
                  <span className="flex items-center gap-2">
                    <Database className="w-3.5 h-3.5 opacity-50" />
                    Uncategorized
                  </span>
                  <Badge variant="outline" className={cn(
                    "border-none text-[10px] h-4 min-w-[20px] flex items-center justify-center p-0",
                    selectedCategory === "Uncategorized" ? "bg-white/20" : "bg-muted text-muted-foreground"
                  )}>
                    {products.filter(p => !p.category || p.category === "Uncategorized").length}
                  </Badge>
                </Button>

                {categories.filter(c => c !== "Uncategorized").map(cat => (
                  <div key={cat} className="group flex items-center gap-1">
                    <Button 
                      variant={selectedCategory === cat ? "default" : "ghost"} 
                      className={cn(
                        "flex-1 justify-between text-xs font-bold h-9 rounded-lg px-3",
                        selectedCategory === cat ? "bg-primary text-primary-foreground shadow-md" : "hover:bg-primary/5 hover:text-primary"
                      )}
                      onClick={() => setSelectedCategory(cat)}
                    >
                      <span className="flex items-center gap-2">
                        <Plus className="w-3.5 h-3.5 rotate-45 opacity-0 group-hover:opacity-100 transition-opacity" />
                        {cat}
                      </span>
                      <Badge variant="outline" className={cn(
                        "border-none text-[10px] h-4 min-w-[20px] flex items-center justify-center p-0",
                        selectedCategory === cat ? "bg-white/20" : "bg-muted text-muted-foreground"
                      )}>
                        {products.filter(p => p.category === cat).length}
                      </Badge>
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => handleDeleteCategory(cat)}
                      className="h-9 w-9 opacity-0 group-hover:opacity-100 text-destructive hover:text-destructive hover:bg-destructive/10 transition-opacity rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                ))}
              </div>

              {/* Add New Category Input */}
              <div className="pt-4 border-t border-border/50">
                <div className="flex gap-2">
                  <Input 
                    placeholder="New category..." 
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="h-9 text-xs bg-white/50"
                    onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
                  />
                  <Button size="icon" onClick={handleAddCategory} className="h-9 w-9 shrink-0">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-primary/5 p-4">
            <p className="text-[10px] font-bold text-primary uppercase tracking-widest mb-1">Inventory Tip</p>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Use categories to group similar items. This makes reports and stock audits much faster.
            </p>
          </Card>
        </div>

        {/* Right Side: Product List */}
        <div className="flex-1 space-y-6 min-w-0">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight font-headline">Product Catalog</h2>
              <p className="text-muted-foreground">
                {selectedCategory === "all" ? "Manage your entire inventory." : `Viewing ${selectedCategory} products.`}
              </p>
            </div>
            
            <div className="flex gap-2 no-print">
              <Button variant="outline" onClick={handleDownloadReport}>
                <Download className="w-4 h-4 mr-2" />
                Download Report
              </Button>
              <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary hover:bg-primary/90 font-bold">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Product
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[700px] p-0 overflow-hidden border-none shadow-2xl">
                  <div className="p-6 bg-primary/5 border-b relative">
                    <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
                    <DialogTitle className="text-2xl font-bold font-headline text-foreground">Add New Product</DialogTitle>
                    <DialogDescription className="mt-1">
                      Create a new inventory item. Fill in all the necessary details below.
                    </DialogDescription>
                  </div>
                  
                  <div className="p-6 grid gap-8">
                    <div className="flex flex-col md:flex-row gap-6 items-start">
                      <div className="w-full md:w-40 space-y-3 shrink-0">
                        <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Product Image</Label>
                        <div className="w-full h-40 rounded-xl border-2 border-dashed border-primary/30 flex flex-col items-center justify-center bg-accent/30 overflow-hidden relative group cursor-pointer hover:bg-accent/50 hover:border-primary transition-all">
                          {newProduct.image ? (
                            <>
                              <img src={newProduct.image} className="w-full h-full object-cover transition-transform group-hover:scale-105" alt="Preview" />
                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className="text-white text-xs font-medium">Change Image</span>
                              </div>
                            </>
                          ) : (
                            <div className="flex flex-col items-center justify-center text-center p-4">
                              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                                <ImageIcon className="w-5 h-5 text-primary" />
                              </div>
                              <span className="text-xs font-medium text-foreground">Click to upload</span>
                              <span className="text-[10px] text-muted-foreground mt-1">PNG, JPG</span>
                            </div>
                          )}
                          <input type="file" accept="image/*" onChange={handleImageUpload} className="absolute inset-0 opacity-0 cursor-pointer" title="Upload Image" />
                        </div>
                      </div>
                      
                      <div className="flex-1 space-y-5 w-full">
                        <div className="space-y-2">
                          <Label htmlFor="name" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Product Name <span className="text-destructive">*</span></Label>
                          <Input 
                            id="name" 
                            placeholder="e.g. Premium Basmati Rice 5kg" 
                            value={newProduct.name} 
                            onChange={(e) => setNewProduct({...newProduct, name: e.target.value})} 
                            className="h-11 font-medium bg-muted/30 focus-visible:bg-transparent" 
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="upc" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">UPC / Barcode <span className="text-destructive">*</span></Label>
                            <Input 
                              id="upc" 
                              placeholder="e.g. 890123456789" 
                              value={newProduct.upcCode} 
                              onChange={(e) => setNewProduct({...newProduct, upcCode: e.target.value})} 
                              className="bg-muted/30 focus-visible:bg-transparent font-mono text-sm" 
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="hsn" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">HSN Code</Label>
                            <Input 
                              id="hsn" 
                              placeholder="e.g. 1006" 
                              value={newProduct.hsnCode} 
                              onChange={(e) => setNewProduct({...newProduct, hsnCode: e.target.value})} 
                              className="bg-muted/30 focus-visible:bg-transparent font-mono text-sm" 
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 bg-muted/20 p-5 rounded-xl border border-border/50">
                      <div className="space-y-2">
                        <Label htmlFor="purchase" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Purchase</Label>
                        <Input 
                          id="purchase" 
                          type="number" 
                          placeholder="0.00" 
                          value={newProduct.purchaseAmount} 
                          onChange={(e) => setNewProduct({...newProduct, purchaseAmount: e.target.value})} 
                          className="bg-white h-11 text-lg font-semibold" 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="selling" className="text-xs font-bold uppercase tracking-wider text-green-600">Sell Price</Label>
                        <Input 
                          id="selling" 
                          type="number" 
                          placeholder="0.00" 
                          value={newProduct.sellingPrice} 
                          onChange={(e) => setNewProduct({...newProduct, sellingPrice: e.target.value})} 
                          className="bg-green-50 h-11 text-lg font-semibold text-green-700 border-green-200" 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="mrp" className="text-xs font-bold uppercase tracking-wider text-blue-600">M.R.P.</Label>
                        <Input 
                          id="mrp" 
                          type="number" 
                          placeholder="0.00" 
                          value={newProduct.mrp} 
                          onChange={(e) => setNewProduct({...newProduct, mrp: e.target.value})} 
                          className="bg-blue-50 h-11 text-lg font-semibold text-blue-700 border-blue-200" 
                        />
                      </div>
                    </div>

                    <div className="space-y-2 px-6 pb-6">
                      <Label htmlFor="category" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Category</Label>
                      <Select 
                        value={newProduct.category} 
                        onValueChange={(val) => setNewProduct({...newProduct, category: val})}
                      >
                        <SelectTrigger className="h-11 bg-muted/30">
                          <SelectValue placeholder="Select Category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map(cat => (
                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                          ))}
                          {categories.length === 0 && (
                            <SelectItem value="none" disabled>No categories defined</SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <DialogFooter className="p-4 bg-muted/20 border-t flex flex-row justify-end items-center gap-3">
                    <Button variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                    <Button onClick={handleAddProduct} className="bg-primary hover:bg-primary/90 font-bold px-8 shadow-md transition-all active:scale-95">
                      Save Product
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <div className="flex items-center gap-2 no-print">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search products..."
                className="pl-9 bg-white/50 h-10 shadow-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button variant="outline" size="icon" className="h-10 w-10">
              <ArrowUpDown className="h-4 w-4" />
            </Button>
          </div>

          <div className="rounded-xl border bg-white overflow-hidden shadow-sm">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className="no-print w-[80px]">Image</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>UPC / HSN</TableHead>
                <TableHead className="text-right">Purchase</TableHead>
                <TableHead className="text-right text-green-600">Sell Price</TableHead>
                <TableHead className="text-center">Stock</TableHead>
                <TableHead className="text-right no-print">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => (
                  <TableRow key={product.id} className="hover:bg-muted/10 transition-colors group">
                    <TableCell className="no-print">
                      <div className="w-12 h-12 rounded-lg bg-muted overflow-hidden shadow-sm">
                        {product.image && <img src={product.image} alt={product.name} className="w-full h-full object-cover" />}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      <div className="flex flex-col">
                        <span className="font-bold text-foreground">{product.name}</span>
                        {product.category && (
                          <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold mt-0.5">{product.category}</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-xs space-y-0.5">
                        <p className="font-mono text-muted-foreground">UPC: {product.upcCode}</p>
                        <p className="text-muted-foreground/60">HSN: {product.hsnCode}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-medium">{product.purchaseAmount.toLocaleString()}</TableCell>
                    <TableCell className="text-right font-black text-green-700 bg-green-50/30">{product.sellingPrice?.toLocaleString() || "0"}</TableCell>
                    <TableCell className="text-center">
                      <div className="flex flex-col items-center gap-1">
                        <span className="font-bold text-lg leading-none">{product.stock}</span>
                        {product.stock <= product.reorderPoint && (
                          <Badge variant="destructive" className="h-4 px-1 text-[8px] font-black uppercase">Low</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right no-print">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuLabel className="text-xs text-muted-foreground uppercase tracking-widest font-black">Control Panel</DropdownMenuLabel>
                          <DropdownMenuItem asChild className="cursor-pointer">
                            <Link href={`/inventory/${product.id}`} className="flex items-center">
                              <Eye className="w-4 h-4 mr-2 text-primary" /> View More Details
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild className="cursor-pointer">
                            <Link href={`/inventory/${product.id}/edit`} className="flex items-center">
                              <Edit className="w-4 h-4 mr-2 text-blue-600" /> Edit Product
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            className="cursor-pointer text-destructive focus:bg-destructive focus:text-destructive-foreground"
                            onClick={() => deleteProduct(product.id)}
                          >
                            <Trash2 className="w-4 h-4 mr-2" /> Delete Product
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                    No products found. Start by adding a new product.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        </div>
      </div>
    </Shell>
  );
}
