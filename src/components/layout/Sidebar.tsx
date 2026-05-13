"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Box,
  ReceiptText,
  BarChart3,
  Settings,
  LogOut,
  Wallet,
  Truck,
  ArrowUpDown,
  Users,
  MapPin,
  Barcode,
  Settings2
} from "lucide-react";
import { useEffect, useState } from "react";
import { User, Role } from "@/lib/types";

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Inventory", href: "/inventory", icon: Box },
  { name: "Stock", href: "/stock", icon: ArrowUpDown },
  { name: "RO", href: "/ro", icon: Truck },
  { name: "RO Management", href: "/ro-management", icon: Settings2 },
  { name: "Print Barcode", href: "/print-barcode", icon: Barcode },
  { name: "Shipping Cities", href: "/shipping-states", icon: MapPin },
  { name: "Expenses", href: "/expenses", icon: ReceiptText },
  { name: "Payments", href: "/payments", icon: Wallet },
  { name: "Employees", href: "/employees", icon: Users },
];

function LogoIcon({ className }: { className?: string }) {
  return (
    <img src="/logo.png" alt="Upanishad Logo" className={cn("object-contain", className)} />
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    const userStr = localStorage.getItem("current_user");
    if (userStr) {
      setCurrentUser(JSON.parse(userStr));
    }
  }, []);

  const routeRoleMap: Record<string, Role> = {
    '/': 'Dashboard',
    '/inventory': 'Inventory',
    '/stock': 'Stock',
    '/ro': 'RO',
    '/ro-management': 'RO Management',
    '/print-barcode': 'Print Barcode',
    '/shipping-states': 'Shipping Cities',
    '/expenses': 'Expenses',
    '/payments': 'Payments',
    '/employees': 'Employees',
  };

  const filteredNavItems = navItems.filter(item => {
    if (!currentUser) return false;
    if (currentUser.roles.includes('Admin Access')) return true;
    const reqRole = routeRoleMap[item.href];
    if (reqRole && currentUser.roles.includes(reqRole)) return true;
    return false;
  });

  return (
    <div className="w-64 border-r bg-sidebar h-screen sticky top-0 flex flex-col transition-all duration-75">
      <div className="p-6 flex items-center gap-3">
        <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center shadow-lg">
          <LogoIcon className="w-10 h-10" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-sidebar-foreground">Upanishad</h1>
          <p className="text-[10px] uppercase font-black tracking-widest text-primary">Blinkit Solution</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        {filteredNavItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold transition-all duration-75",
                isActive
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t mt-auto space-y-1">
        {(currentUser?.roles.includes('Admin Access') || currentUser?.roles.includes('Settings Access')) && (
          <Link
            href="/settings"
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-bold transition-all duration-75",
              pathname === "/settings" ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-sidebar-accent"
            )}
          >
            <Settings className="w-5 h-5" />
            Settings
          </Link>
        )}
        <Link
          href="/login"
          onClick={() => localStorage.removeItem("current_user")}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-bold text-destructive hover:bg-destructive/10 transition-all duration-75"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </Link>
      </div>
    </div>
  );
}
