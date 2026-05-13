
"use client";

import { useState, useEffect, useMemo } from "react";
import { Shell } from "@/components/layout/Shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  CreditCard, 
  Package, 
  AlertTriangle,
  Truck,
  Wallet,
  Calendar as CalendarIcon,
  Filter
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  isWithinInterval, 
  subDays, 
  startOfDay, 
  endOfDay, 
  parseISO, 
  startOfToday 
} from "date-fns";
import { Product, Expense, Payment, RecommendedOrder } from "@/lib/types";

export default function Dashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [orders, setOrders] = useState<RecommendedOrder[]>([]);
  const [filterRange, setFilterRange] = useState<"day" | "week" | "month" | "year" | "custom" | "all">("all");
  const [customRange, setCustomRange] = useState({
    start: new Date().toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    const savedProducts = localStorage.getItem("inventory_products");
    const savedExpenses = localStorage.getItem("expenses");
    const savedPayments = localStorage.getItem("payments");
    const savedOrders = localStorage.getItem("ro_orders");

    if (savedProducts) setProducts(JSON.parse(savedProducts));
    if (savedExpenses) setExpenses(JSON.parse(savedExpenses));
    if (savedPayments) setPayments(JSON.parse(savedPayments));
    if (savedOrders) setOrders(JSON.parse(savedOrders));
  }, []);

  const dateFilter = useMemo(() => {
    const now = new Date();
    let start: Date;
    let end = endOfDay(now);

    if (filterRange === "all") return null;

    switch (filterRange) {
      case "day":
        start = startOfDay(now);
        break;
      case "week":
        start = startOfDay(subDays(now, 7));
        break;
      case "month":
        start = startOfDay(subDays(now, 30));
        break;
      case "year":
        start = startOfDay(subDays(now, 365));
        break;
      case "custom":
        start = startOfDay(parseISO(customRange.start));
        end = endOfDay(parseISO(customRange.end));
        break;
      default:
        return null;
    }

    return { start, end };
  }, [filterRange, customRange]);

  const filteredData = useMemo(() => {
    if (!dateFilter) return { expenses, payments, orders };

    const filterFn = (dateStr: string) => {
      try {
        const d = parseISO(dateStr);
        return isWithinInterval(d, { start: dateFilter.start, end: dateFilter.end });
      } catch {
        return false;
      }
    };

    return {
      expenses: expenses.filter(e => filterFn(e.date)),
      payments: payments.filter(p => filterFn(p.date)),
      orders: orders.filter(o => filterFn(o.roDate))
    };
  }, [dateFilter, expenses, payments, orders]);

  const stats = useMemo(() => {
    const totalPayments = filteredData.payments.reduce((acc, curr) => acc + curr.amount, 0);
    const totalExpenses = filteredData.expenses.reduce((acc, curr) => acc + curr.amount, 0);
    const totalInventoryItems = products.reduce((acc, curr) => acc + curr.stock, 0);
    const lowStockCount = products.filter(p => p.stock <= p.reorderPoint).length;
    const roCount = filteredData.orders.length;

    return {
      totalPayments,
      totalExpenses,
      totalInventoryItems,
      lowStockCount,
      roCount
    };
  }, [filteredData, products]);

  const lowStockProducts = products.filter(p => p.stock <= p.reorderPoint);

  return (
    <Shell>
      <div className="space-y-8">
        <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
          <div>
            <h2 className="text-3xl font-bold tracking-tight font-headline text-foreground">Business Dashboard</h2>
            <p className="text-muted-foreground">Blinkit Solution | Insights & Performance</p>
          </div>
          
          <div className="flex flex-wrap gap-2 items-center bg-muted/30 p-2 rounded-lg">
            <Button 
              variant={filterRange === "all" ? "default" : "ghost"} 
              size="sm" 
              onClick={() => setFilterRange("all")}
              className="text-xs font-bold"
            >
              All
            </Button>
            <Button 
              variant={filterRange === "day" ? "default" : "ghost"} 
              size="sm" 
              onClick={() => setFilterRange("day")}
              className="text-xs font-bold"
            >
              Today
            </Button>
            <Button 
              variant={filterRange === "week" ? "default" : "ghost"} 
              size="sm" 
              onClick={() => setFilterRange("week")}
              className="text-xs font-bold"
            >
              Week
            </Button>
            <Button 
              variant={filterRange === "month" ? "default" : "ghost"} 
              size="sm" 
              onClick={() => setFilterRange("month")}
              className="text-xs font-bold"
            >
              Month
            </Button>
            <Button 
              variant={filterRange === "custom" ? "default" : "ghost"} 
              size="sm" 
              onClick={() => setFilterRange("custom")}
              className="text-xs font-bold"
            >
              Custom
            </Button>
            
            {filterRange === "custom" && (
              <div className="flex items-center gap-2 ml-2 border-l pl-2 animate-in fade-in slide-in-from-left-2">
                <Input 
                  type="date" 
                  className="h-8 text-xs w-32" 
                  value={customRange.start}
                  onChange={(e) => setCustomRange({...customRange, start: e.target.value})}
                />
                <span className="text-xs">to</span>
                <Input 
                  type="date" 
                  className="h-8 text-xs w-32" 
                  value={customRange.end}
                  onChange={(e) => setCustomRange({...customRange, end: e.target.value})}
                />
              </div>
            )}
          </div>
        </header>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border-none shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Inventory Units</CardTitle>
              <Package className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalInventoryItems.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">Total stock across all items</p>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Payments</CardTitle>
              <Wallet className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalPayments.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">Blinkit settlements received</p>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">RO Created</CardTitle>
              <Truck className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.roCount}</div>
              <p className="text-xs text-muted-foreground mt-1">Recommended Orders dispatched</p>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Expenses</CardTitle>
              <CreditCard className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalExpenses.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">Operational costs logged</p>
            </CardContent>
          </Card>
        </div>

      </div>
    </Shell>
  );
}
