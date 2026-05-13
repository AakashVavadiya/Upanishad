
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { User } from "@/lib/types";

function LogoIcon({ className }: { className?: string }) {
  return (
    <img src="/logo.png" alt="Upanishad Logo" className={className} />
  );
}

export default function LoginPage() {
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const savedUsers = localStorage.getItem("users");
    if (!savedUsers || JSON.parse(savedUsers).length === 0) {
      const defaultUser: User = {
        id: "1",
        loginId: "Upanishad",
        passwordHash: "Aakash@123",
        roles: ["Admin Access"]
      };
      localStorage.setItem("users", JSON.stringify([defaultUser]));
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const savedUsers = localStorage.getItem("users");
    const users: User[] = savedUsers ? JSON.parse(savedUsers) : [];

    const user = users.find(u => u.loginId === loginId && u.passwordHash === password);

    if (user) {
      localStorage.setItem("current_user", JSON.stringify(user));
      setTimeout(() => {
        router.push("/");
      }, 500);
    } else {
      setError("Invalid Login ID or Password. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-24 h-24 flex items-center justify-center mb-4">
            <LogoIcon className="w-24 h-24 object-contain" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight font-headline text-foreground">Upanishad</h1>
          <p className="text-primary font-black uppercase tracking-[0.2em] text-sm">Blinkit Solution</p>
        </div>

        <Card className="border-none shadow-2xl">
          <CardHeader>
            <CardTitle>Security Login</CardTitle>
            <CardDescription>Enter your credentials to manage your store.</CardDescription>
          </CardHeader>
          <form onSubmit={handleLogin}>
            <CardContent className="space-y-4">
              {error && (
                <Alert variant="destructive" className="py-2">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription className="text-xs">{error}</AlertDescription>
                </Alert>
              )}
              <div className="space-y-2">
                <Label htmlFor="loginId">Login ID</Label>
                <Input 
                  id="loginId" 
                  placeholder="Enter your ID" 
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button 
                type="submit" 
                className="w-full h-11 text-base font-bold bg-primary hover:bg-primary/90 transition-all"
                disabled={isLoading}
              >
                {isLoading ? "Validating..." : "Sign In"}
              </Button>
            </CardFooter>
          </form>
        </Card>
        
        <p className="text-center text-xs text-muted-foreground opacity-50">
          &copy; {new Date().getFullYear()} Upanishad Systems. All rights reserved.
        </p>
      </div>
    </div>
  );
}
