"use client";

import { useState, useEffect } from "react";
import { Sidebar } from "./Sidebar";
import { Toaster } from "@/components/ui/toaster";
import { useRouter, usePathname } from "next/navigation";
import { User, Role } from "@/lib/types";

export function Shell({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
    
    const userStr = localStorage.getItem("current_user");
    if (!userStr) {
      router.push("/login");
      return;
    }

    try {
      const user: User = JSON.parse(userStr);
      
      if (user.roles.includes('Admin Access')) {
        setIsAuthorized(true);
        return;
      }
      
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
        '/reports': 'Reports',
      };
      
      let requiredRole: Role | undefined;
      const paths = Object.keys(routeRoleMap).sort((a, b) => b.length - a.length);
      for (const p of paths) {
        if (pathname === p || (p !== '/' && pathname.startsWith(p + '/'))) {
          requiredRole = routeRoleMap[p];
          break;
        }
      }
      
      if (pathname.startsWith('/settings')) {
         if (user.roles.includes('Admin Access') || user.roles.includes('Settings Access')) {
           setIsAuthorized(true);
         } else {
           if (user.roles.length > 0) {
             const firstRole = user.roles[0];
             const fallbackRoute = Object.keys(routeRoleMap).find(k => routeRoleMap[k] === firstRole) || '/';
             router.push(fallbackRoute);
           } else {
             router.push("/login");
           }
         }
      } else if (requiredRole) {
        if (!user.roles.includes(requiredRole)) {
          if (user.roles.length > 0) {
            const firstRole = user.roles[0];
            const fallbackRoute = Object.keys(routeRoleMap).find(k => routeRoleMap[k] === firstRole) || '/';
            router.push(fallbackRoute);
          } else {
            router.push("/login");
          }
        } else {
          setIsAuthorized(true);
        }
      } else {
        setIsAuthorized(true);
      }
    } catch (e) {
      router.push("/login");
    }
  }, [pathname, router]);

  if (!isAuthorized) {
    return <div className="min-h-screen flex items-center justify-center bg-background text-muted-foreground text-sm font-medium">Authenticating...</div>;
  }

  return (
    <div className="flex min-h-screen">
      <div className="no-print">
        <Sidebar />
      </div>
      <main className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="hidden print:block mb-8 text-center border-b pb-4 print-header">
            <h1 className="text-3xl font-bold font-headline text-black">UPANISHAD</h1>
            <p className="text-muted-foreground italic">Smart Blinkit Solution Report</p>
            <p className="text-xs mt-2 text-muted-foreground">
              Generated on: {mounted ? new Date().toLocaleString() : "Loading..."}
            </p>
          </div>
          {children}
        </div>
      </main>
      <Toaster />
    </div>
  );
}
