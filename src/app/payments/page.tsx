
"use client";

import { useState, useEffect } from "react";
import { Shell } from "@/components/layout/Shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Wallet, Calendar as CalendarIcon, Trash2, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Payment } from "@/lib/types";

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newPayment, setNewPayment] = useState({
    amount: "",
    date: new Date().toISOString().split('T')[0],
    referenceNumber: "",
    status: "Received" as const,
    note: ""
  });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedPayments = localStorage.getItem("payments");
    if (savedPayments) setPayments(JSON.parse(savedPayments));
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("payments", JSON.stringify(payments));
    }
  }, [payments, isLoaded]);

  const handleAddPayment = () => {
    if (!newPayment.amount || !newPayment.referenceNumber) return;

    const paymentToAdd: Payment = {
      id: Math.random().toString(36).substr(2, 9),
      amount: parseFloat(newPayment.amount),
      date: newPayment.date,
      referenceNumber: newPayment.referenceNumber,
      status: newPayment.status,
      note: newPayment.note
    };

    setPayments([paymentToAdd, ...payments]);
    setIsAdding(false);
    setNewPayment({
      amount: "",
      date: new Date().toISOString().split('T')[0],
      referenceNumber: "",
      status: "Received",
      note: ""
    });
  };

  const deletePayment = (id: string) => {
    setPayments(payments.filter(p => p.id !== id));
  };

  return (
    <Shell>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight font-headline text-foreground">Blinkit Payments</h2>
            <p className="text-muted-foreground">Track payments received from the platform.</p>
          </div>
          <div className="flex gap-2 no-print">
            <Button variant="outline" onClick={() => window.print()}>
              <Download className="w-4 h-4 mr-2" /> Download Report
            </Button>
            <Button onClick={() => setIsAdding(!isAdding)} className="bg-primary hover:bg-primary/90">
              {isAdding ? "Cancel" : <><Plus className="w-4 h-4 mr-2" /> Add Payment</>}
            </Button>
          </div>
        </div>

        {isAdding && (
          <Card className="border-none shadow-lg bg-accent/5 animate-in slide-in-from-top duration-300 no-print">
            <CardHeader>
              <CardTitle className="text-lg">Log Blinkit Settlement</CardTitle>
              <CardDescription>Enter details of the payment received from Blinkit.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 items-end">
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount Received</Label>
                  <Input 
                    id="amount" 
                    type="number" 
                    placeholder="0.00" 
                    value={newPayment.amount}
                    onChange={(e) => setNewPayment({...newPayment, amount: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date">Settlement Date</Label>
                  <Input 
                    id="date" 
                    type="date" 
                    value={newPayment.date}
                    onChange={(e) => setNewPayment({...newPayment, date: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ref">Reference / Transaction ID</Label>
                  <Input 
                    id="ref" 
                    placeholder="e.g. BLKT-123456" 
                    value={newPayment.referenceNumber}
                    onChange={(e) => setNewPayment({...newPayment, referenceNumber: e.target.value})}
                  />
                </div>
                <div className="lg:col-span-3 flex justify-end pt-4">
                  <Button onClick={handleAddPayment} className="bg-primary">Save Payment Record</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground px-2 no-print">Payment History</h3>
          {payments.length > 0 ? (
            payments.map((payment) => (
              <Card key={payment.id} className="border-none shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary no-print">
                      <Wallet className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Ref: {payment.referenceNumber}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-muted-foreground flex items-center">
                          <CalendarIcon className="w-3 h-3 mr-1" />
                          {new Date(payment.date).toLocaleDateString()}
                        </span>
                        <Badge variant="outline" className="text-[10px] uppercase font-bold tracking-tight h-5 px-1.5 border-accent/30 text-accent-foreground bg-accent/5">
                          {payment.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="font-bold text-base">{payment.amount.toLocaleString()}</p>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => deletePayment(payment.id)}
                      className="text-muted-foreground hover:text-destructive transition-colors no-print"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="border-none shadow-sm">
              <CardContent className="p-12 text-center text-muted-foreground">
                No payment settlements recorded yet.
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </Shell>
  );
}
