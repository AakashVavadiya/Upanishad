"use client";

import { useState, useEffect } from "react";
import { Shell } from "@/components/layout/Shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Package, Truck, CheckCircle2, Box, Info, MapPin, Search, Car } from "lucide-react";
import { RecommendedOrder, ROItem, Product } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";

export default function ROManagementPage() {
  const { toast } = useToast();
  const [orders, setOrders] = useState<RecommendedOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  
  const [loadingOrderId, setLoadingOrderId] = useState<string | null>(null);
  const [tempVehicleNumber, setTempVehicleNumber] = useState("");

  useEffect(() => {
    const savedOrders = localStorage.getItem("ro_orders");
    const savedProducts = localStorage.getItem("inventory_products");
    if (savedOrders) setOrders(JSON.parse(savedOrders));
    if (savedProducts) setProducts(JSON.parse(savedProducts));
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("ro_orders", JSON.stringify(orders));
    }
  }, [orders, isLoaded]);

  // Filter for Pending orders only
  const pendingOrders = orders.filter(o => o.status === 'Pending');

  // Group by city
  const cities = Array.from(new Set(pendingOrders.map(o => o.shippingCityName)));

  const [itemSearch, setItemSearch] = useState<Record<string, string>>({});

  const updateItemField = (orderId: string, productId: string, field: 'filledQuantity' | 'boxCount', value: string) => {
    const numValue = parseInt(value) || 0;
    setOrders(prev => prev.map(order => {
      if (order.id === orderId) {
        return {
          ...order,
          items: order.items.map(item => {
            if (item.productId === productId) {
              return { ...item, [field]: numValue };
            }
            return item;
          })
        };
      }
      return order;
    }));
  };

  const markAsLoaded = (orderId: string) => {
    setLoadingOrderId(orderId);
    setTempVehicleNumber("");
  };

  const confirmLoad = () => {
    if (!loadingOrderId) return;
    const order = orders.find(o => o.id === loadingOrderId);
    if (!order) return;

    if (!tempVehicleNumber.trim()) {
      toast({
        title: "Vehicle Number Required",
        description: "Please enter the vehicle number to proceed.",
        variant: "destructive",
      });
      return;
    }

    setOrders(orders.map(o => o.id === loadingOrderId ? { 
      ...o, 
      status: 'Loaded' as const,
      vehicleNumber: tempVehicleNumber.trim()
    } : o));

    toast({
      title: "Order Loaded",
      description: `Order ${order.roNumber} has been marked as Loaded for vehicle ${tempVehicleNumber}.`,
    });

    setLoadingOrderId(null);
  };

  return (
    <Shell>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight font-headline">RO Management</h2>
            <p className="text-muted-foreground">Manage fulfillment and loading for pending orders.</p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-primary/5 rounded-xl border border-primary/10">
            <Package className="w-4 h-4 text-primary" />
            <span className="text-xs font-bold text-primary">Pending ROs: {pendingOrders.length}</span>
          </div>
        </div>

        {pendingOrders.length === 0 ? (
          <Card className="border-none shadow-sm bg-muted/20">
            <CardContent className="flex flex-col items-center justify-center p-12 space-y-4">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-muted-foreground" />
              </div>
              <div className="text-center">
                <h3 className="font-bold text-lg">All caught up!</h3>
                <p className="text-muted-foreground">No pending orders require processing at this time.</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Tabs defaultValue={cities[0]} className="w-full space-y-6">
            <div className="flex items-center justify-between no-print overflow-x-auto no-scrollbar">
              <TabsList className="bg-muted/50 p-1 h-auto flex flex-wrap gap-1">
                {cities.map(city => (
                  <TabsTrigger key={city} value={city} className="px-6 py-2 rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                    {city}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>

            {cities.map(city => (
              <TabsContent key={city} value={city} className="space-y-6">
                {pendingOrders.filter(o => o.shippingCityName === city).map(order => {
                  const searchTerm = itemSearch[order.id] || "";
                  const filteredItems = order.items.filter(i => {
                    const product = products.find(p => p.id === i.productId);
                    const effectiveUpc = i.upcCode || product?.upcCode || "";
                    return (
                      i.productName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                      effectiveUpc.toLowerCase().includes(searchTerm.toLowerCase())
                    );
                  });

                  return (
                    <Card key={order.id} className="border-none shadow-lg overflow-hidden transition-all hover:shadow-xl">
                      <CardHeader className="bg-primary/5 border-b py-4">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                          <div>
                            <CardTitle className="text-primary flex items-center gap-2">
                              <Truck className="w-5 h-5" /> {order.roNumber}
                            </CardTitle>
                            <CardDescription className="flex items-center gap-2 mt-1">
                              <MapPin className="w-3 h-3" /> {order.shippingCityName} | Created: {order.roDate}
                            </CardDescription>
                          </div>
                          <div className="flex items-center gap-2 w-full md:w-auto">
                            <div className="relative flex-1 md:w-64">
                              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                              <Input 
                                placeholder="Search Item / UPC..."
                                className="pl-9 h-9 bg-white border-none shadow-sm rounded-lg"
                                value={searchTerm}
                                onChange={(e) => setItemSearch({ ...itemSearch, [order.id]: e.target.value })}
                              />
                            </div>
                            <Button 
                              onClick={() => markAsLoaded(order.id)}
                              className="bg-primary hover:bg-primary/90 font-bold shadow-md whitespace-nowrap"
                            >
                              <Box className="w-4 h-4 mr-2" /> Mark as Loaded
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="p-0">
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm text-left">
                            <thead className="bg-muted/50 text-[10px] font-black uppercase tracking-widest text-muted-foreground border-b">
                              <tr>
                                <th className="px-6 py-3">Product / UPC</th>
                                <th className="px-6 py-3 text-center">Requested</th>
                                <th className="px-6 py-3">Filled Qty</th>
                                <th className="px-6 py-3">Box Count</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y">
                              {filteredItems.map(item => {
                                const product = products.find(p => p.id === item.productId);
                                const upc = item.upcCode || product?.upcCode || "N/A";
                                
                                return (
                                  <tr key={item.productId} className="hover:bg-primary/5 transition-colors group">
                                    <td className="px-6 py-4">
                                      <div className="font-bold text-sm text-foreground">{item.productName}</div>
                                      <div className="text-[10px] text-primary font-black uppercase mt-0.5 tracking-wider">UPC: {upc}</div>
                                    </td>
                                  <td className="px-6 py-4 text-center">
                                    <span className="bg-primary/5 text-primary border border-primary/10 px-3 py-1 rounded-lg font-black inline-block min-w-[70px]">
                                      {item.quantity}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                      <Input 
                                        type="number"
                                        className="w-24 h-9 font-bold bg-white border-muted-foreground/20 focus:border-primary"
                                        placeholder="0"
                                        value={item.filledQuantity || ""}
                                        onChange={(e) => updateItemField(order.id, item.productId, 'filledQuantity', e.target.value)}
                                      />
                                      <span className="text-[9px] font-black text-muted-foreground uppercase">PCS</span>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                      <Input 
                                        type="number"
                                        className="w-24 h-9 font-bold bg-white border-muted-foreground/20 focus:border-primary"
                                        placeholder="0"
                                        value={item.boxCount || ""}
                                        onChange={(e) => updateItemField(order.id, item.productId, 'boxCount', e.target.value)}
                                      />
                                      <span className="text-[9px] font-black text-muted-foreground uppercase">BOX</span>
                                    </div>
                                  </td>
                                  </tr>
                                );
                              })}
                              {filteredItems.length === 0 && (
                                <tr>
                                  <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground italic">
                                    No items match your search term "{searchTerm}"
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      
                      <div className="p-4 bg-muted/20 border-t flex items-center gap-2 text-xs text-muted-foreground">
                        <Info className="w-4 h-4 text-primary" />
                        Enter the actual quantity packed and total boxes used for each item before marking as Loaded.
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </TabsContent>
            ))}
          </Tabs>
        )}

        {/* Vehicle Number Dialog */}
        <Dialog open={!!loadingOrderId} onOpenChange={(open) => !open && setLoadingOrderId(null)}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                <Car className="w-5 h-5 text-primary" /> Vehicle Registration
              </DialogTitle>
              <DialogDescription>
                Please enter the vehicle number for this dispatch. This will be stored for audit and reference.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="vehicle" className="text-xs font-black uppercase tracking-widest text-muted-foreground">Vehicle Number</Label>
                <Input
                  id="vehicle"
                  placeholder="e.g. GJ-05-AB-1234"
                  className="h-12 text-lg font-bold uppercase"
                  value={tempVehicleNumber}
                  onChange={(e) => setTempVehicleNumber(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setLoadingOrderId(null)}>Cancel</Button>
              <Button onClick={confirmLoad} className="bg-primary font-bold">Complete Loading</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Shell>
  );
}
