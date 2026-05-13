"use client";

import { useState, useEffect } from "react";
import { Shell } from "@/components/layout/Shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Truck, Plus, Calendar, MapPin, Trash2, Package, Download, Printer, Building2, Layers, Search, Filter, Eye, Info } from "lucide-react";
import { RecommendedOrder, ROItem, ShippingCity, Product } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";

export default function ROPage() {
  const { toast } = useToast();
  const [orders, setOrders] = useState<RecommendedOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [shippingCities, setShippingCities] = useState<ShippingCity[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [cityFilter, setCityFilter] = useState("all");
  const [selectedDetailsOrder, setSelectedDetailsOrder] = useState<RecommendedOrder | null>(null);
  
  const [newOrder, setNewOrder] = useState({
    roNumber: "",
    roDate: new Date().toISOString().split('T')[0],
    dispatchDate: new Date().toISOString().split('T')[0],
    shippingCityId: "",
  });

  const [currentItems, setCurrentItems] = useState<ROItem[]>([]);
  const [tempItem, setTempItem] = useState({ productId: "", quantity: "" });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedOrders = localStorage.getItem("ro_orders");
    const savedProducts = localStorage.getItem("inventory_products");
    const savedCities = localStorage.getItem("shipping_cities");

    if (savedOrders) setOrders(JSON.parse(savedOrders));
    if (savedProducts) setProducts(JSON.parse(savedProducts));
    if (savedCities) setShippingCities(JSON.parse(savedCities));
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("ro_orders", JSON.stringify(orders));
    }
  }, [orders, isLoaded]);

  const addTempItem = () => {
    if (!tempItem.productId || !tempItem.quantity) return;
    const product = products.find(p => p.id === tempItem.productId);
    setCurrentItems([...currentItems, { 
      productId: tempItem.productId, 
      productName: product?.name || "Unknown",
      upcCode: product?.upcCode || "N/A",
      quantity: parseInt(tempItem.quantity) 
    }]);
    setTempItem({ productId: "", quantity: "" });
  };

  const handleCreateRO = () => {
    if (!newOrder.roNumber || !newOrder.shippingCityId || currentItems.length === 0) {
      toast({
        title: "Missing Details",
        description: "Fill RO Number, select a Shipping City, and add at least one item.",
        variant: "destructive"
      });
      return;
    }

    const city = shippingCities.find(s => s.id === newOrder.shippingCityId);

    const ro: RecommendedOrder = {
      id: Math.random().toString(36).substr(2, 9),
      roNumber: newOrder.roNumber,
      roDate: newOrder.roDate,
      dispatchDate: newOrder.dispatchDate,
      shippingCityId: newOrder.shippingCityId,
      shippingCityName: city?.name || "Unknown",
      items: currentItems,
      status: 'Created'
    };

    setOrders([ro, ...orders]);
    setIsAdding(false);
    setNewOrder({
      roNumber: "",
      roDate: new Date().toISOString().split('T')[0],
      dispatchDate: new Date().toISOString().split('T')[0],
      shippingCityId: "",
    });
    setCurrentItems([]);
    toast({ title: "RO Created", description: `Order ${ro.roNumber} has been saved.` });
  };

  const updateStatus = (orderId: string, newStatus: any) => {
    setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    toast({ title: "Status Updated", description: `Order status changed to ${newStatus}.` });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Created': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'Loaded': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'FulFilled': return 'bg-green-100 text-green-700 border-green-200';
      case 'Cancel': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <Shell>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight font-headline">Recommended Orders (RO)</h2>
            <p className="text-muted-foreground">Dispatch products to warehouse cities.</p>
          </div>
          <div className="flex gap-2 no-print">
            <Button variant="outline" onClick={() => window.print()}>
              <Download className="w-4 h-4 mr-2" /> Download List
            </Button>
            <Button onClick={() => setIsAdding(!isAdding)} className="bg-primary hover:bg-primary/90 font-bold">
              {isAdding ? "Cancel" : <><Plus className="w-4 h-4 mr-2" /> Create RO</>}
            </Button>
          </div>
        </div>

        {isAdding && (
          <Card className="border-none shadow-lg bg-accent/5 no-print">
            <CardHeader>
              <CardTitle>New Recommended Order</CardTitle>
              <CardDescription>Select destination city and add items to dispatch.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-2">
                  <Label>RO Number</Label>
                  <Input value={newOrder.roNumber} onChange={(e) => setNewOrder({...newOrder, roNumber: e.target.value})} placeholder="RO-12345" />
                </div>
                <div className="space-y-2">
                  <Label>Destination City</Label>
                  <Select onValueChange={(val) => setNewOrder({...newOrder, shippingCityId: val})} value={newOrder.shippingCityId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Warehouse City" />
                    </SelectTrigger>
                    <SelectContent>
                      {shippingCities.length > 0 ? (
                        shippingCities.map(s => (
                          <SelectItem key={s.id} value={s.id}>{s.name} ({s.companyName})</SelectItem>
                        ))
                      ) : (
                        <SelectItem value="none" disabled>Add Shipping Cities first</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>RO Date</Label>
                  <Input type="date" value={newOrder.roDate} onChange={(e) => setNewOrder({...newOrder, roDate: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Dispatch Date</Label>
                  <Input type="date" value={newOrder.dispatchDate} onChange={(e) => setNewOrder({...newOrder, dispatchDate: e.target.value})} />
                </div>
              </div>

              <div className="p-4 border rounded-lg bg-white space-y-4">
                <Label className="text-sm font-bold">Add Products to RO</Label>
                <div className="flex flex-wrap gap-4 items-end">
                  <div className="w-64 space-y-2">
                    <Label className="text-xs">Product</Label>
                    <Select onValueChange={(val) => setTempItem({...tempItem, productId: val})} value={tempItem.productId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Product" />
                      </SelectTrigger>
                      <SelectContent>
                        {products.length > 0 ? products.map(p => (
                          <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                        )) : <SelectItem value="no_prod" disabled>Add Inventory First</SelectItem>}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="w-32 space-y-2">
                    <Label className="text-xs">Quantity</Label>
                    <Input type="number" value={tempItem.quantity} onChange={(e) => setTempItem({...tempItem, quantity: e.target.value})} />
                  </div>
                  <Button variant="secondary" onClick={addTempItem}>Add Item</Button>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div className="bg-primary/5 rounded-xl p-4 border border-primary/10 flex flex-col items-center justify-center">
                    <span className="text-[10px] font-black uppercase tracking-widest text-primary mb-1">Total Unique Items</span>
                    <span className="text-2xl font-black">{currentItems.length}</span>
                  </div>
                  <div className="bg-primary/5 rounded-xl p-4 border border-primary/10 flex flex-col items-center justify-center">
                    <span className="text-[10px] font-black uppercase tracking-widest text-primary mb-1">Total Quantity (PCS)</span>
                    <span className="text-2xl font-black">
                      {currentItems.reduce((acc, item) => acc + item.quantity, 0)}
                    </span>
                  </div>
                </div>
                
                {currentItems.length > 0 && (
                  <div className="mt-4 max-h-32 overflow-y-auto space-y-2 border-t pt-4 no-scrollbar">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase">Recently Added Items:</p>
                    <div className="flex flex-wrap gap-2">
                      {currentItems.slice(-5).map((item, idx) => (
                        <div key={idx} className="bg-muted px-2 py-1 rounded text-[10px] font-medium flex items-center gap-2">
                          {item.productName} <span className="font-black text-primary">x{item.quantity}</span>
                        </div>
                      ))}
                      {currentItems.length > 5 && <span className="text-[10px] text-muted-foreground flex items-center">+{currentItems.length - 5} more...</span>}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-4">
                <Button onClick={handleCreateRO} className="bg-primary font-bold">Create Recommended Order</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Search and Filter Bar */}
        <div className="no-print bg-card border rounded-2xl p-4 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search RO Number..." 
                className="pl-10 h-11 bg-muted/20 border-none rounded-xl"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="w-full md:w-64 relative">
              <Filter className="absolute left-3 top-3 h-4 w-4 text-muted-foreground z-10" />
              <Select value={cityFilter} onValueChange={setCityFilter}>
                <SelectTrigger className="pl-10 h-11 bg-muted/20 border-none rounded-xl">
                  <SelectValue placeholder="Filter by City" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Cities</SelectItem>
                  {shippingCities.map(city => (
                    <SelectItem key={city.id} value={city.name}>{city.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="grid gap-4">
          <div className="flex justify-between items-center no-print">
            <h3 className="text-sm font-black uppercase tracking-wider text-muted-foreground">Order History</h3>
            <span className="text-[10px] font-bold bg-primary/5 text-primary px-3 py-1 rounded-full border border-primary/10">
              Showing {orders.filter(o => 
                (searchTerm === "" || o.roNumber.toLowerCase().includes(searchTerm.toLowerCase())) &&
                (cityFilter === "all" || o.shippingCityName === cityFilter)
              ).length} Orders
            </span>
          </div>

          {orders
            .filter(o => 
              (searchTerm === "" || o.roNumber.toLowerCase().includes(searchTerm.toLowerCase())) &&
              (cityFilter === "all" || o.shippingCityName === cityFilter)
            )
            .length > 0 ? (
            orders
              .filter(o => 
                (searchTerm === "" || o.roNumber.toLowerCase().includes(searchTerm.toLowerCase())) &&
                (cityFilter === "all" || o.shippingCityName === cityFilter)
              )
              .map((order) => (
              <Card key={order.id} className="border-none shadow-sm overflow-hidden break-inside-avoid transition-all hover:shadow-md">
                <div className="bg-primary/5 px-4 py-2 border-b flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold uppercase tracking-widest text-primary">{order.roNumber}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <MapPin className="w-3 h-3" /> {order.shippingCityName}
                    </div>
                    <div className="flex gap-2 no-print">
                      <Select value={order.status} onValueChange={(val) => updateStatus(order.id, val)}>
                        <SelectTrigger className="h-7 text-[10px] font-bold w-28 bg-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Created">Created</SelectItem>
                          <SelectItem value="Pending">Pending</SelectItem>
                          <SelectItem value="Loaded">Loaded</SelectItem>
                          <SelectItem value="FulFilled">FulFilled</SelectItem>
                          <SelectItem value="Cancel">Cancel</SelectItem>
                        </SelectContent>
                      </Select>
                      
                      <Link href={`/ro/${order.id}`}>
                        <Button variant="secondary" size="sm" className="font-bold text-[10px] uppercase tracking-wider h-7 rounded-lg">
                          View More Details
                        </Button>
                      </Link>

                      <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => setOrders(orders.filter(o => o.id !== order.id))}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
                <CardContent className="p-4">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">RO Date:</span>
                        <span className="font-medium">{order.roDate}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Truck className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Dispatch:</span>
                        <span className="font-medium">{order.dispatchDate}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Building2 className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">To City:</span>
                        <span className="font-medium">{order.shippingCityName}</span>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-muted/30 rounded-xl p-3 border flex flex-col items-center justify-center text-center">
                          <Package className="w-4 h-4 text-primary mb-1" />
                          <span className="text-[10px] font-bold text-muted-foreground uppercase leading-none">Total Items</span>
                          <span className="text-lg font-black mt-1 leading-none">{order.items.length}</span>
                        </div>
                        <div className="bg-muted/30 rounded-xl p-3 border flex flex-col items-center justify-center text-center">
                          <Layers className="w-4 h-4 text-primary mb-1" />
                          <span className="text-[10px] font-bold text-muted-foreground uppercase leading-none">Total PCS</span>
                          <span className="text-lg font-black mt-1 leading-none">
                            {order.items.reduce((acc, item) => acc + item.quantity, 0)}
                          </span>
                        </div>
                      </div>

                      {(order.status === 'Loaded' || order.status === 'FulFilled') && (
                        <div className="bg-primary/5 rounded-xl p-3 border border-primary/10 space-y-2">
                          <p className="text-[10px] font-black text-primary uppercase tracking-widest text-center border-b border-primary/10 pb-1">Fulfillment Summary</p>
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-muted-foreground">Filled PCS:</span>
                            <span className="font-black text-primary">
                              {order.items.reduce((acc, item) => acc + (item.filledQuantity || 0), 0)} PCS
                            </span>
                          </div>
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-muted-foreground">Total Boxes:</span>
                            <span className="font-black text-primary">
                              {order.items.reduce((acc, item) => acc + (item.boxCount || 0), 0)} Boxes
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center p-12 bg-muted/20 rounded-xl border border-dashed text-muted-foreground">
              {searchTerm || cityFilter !== 'all' ? "No orders match your filters." : "No recommended orders created yet."}
            </div>
          )}
        </div>
      </div>
    </Shell>
  );
}
