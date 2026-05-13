
"use client";

import { useState, useMemo, useEffect } from "react";
import { Shell } from "@/components/layout/Shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  ReceiptText, 
  Plus, 
  Trash2, 
  Calendar as CalendarIcon,
  Filter,
  User,
  Download
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Expense, Employee } from "@/lib/types";
import { isWithinInterval, subDays, startOfDay, endOfDay, parseISO } from "date-fns";

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [filterRange, setFilterRange] = useState<"all" | "day" | "week" | "month" | "year">("all");
  const { toast } = useToast();

  const [newExpense, setNewExpense] = useState({
    description: "",
    amount: "",
    date: new Date().toISOString().split('T')[0],
    payeeName: ""
  });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedExpenses = localStorage.getItem("expenses");
    const savedEmployees = localStorage.getItem("employees") || localStorage.getItem("partners");
    if (savedExpenses) setExpenses(JSON.parse(savedExpenses));
    if (savedEmployees) setEmployees(JSON.parse(savedEmployees));
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("expenses", JSON.stringify(expenses));
    }
  }, [expenses, isLoaded]);

  const filteredExpenses = useMemo(() => {
    if (filterRange === "all") return expenses;
    
    const now = new Date();
    let start: Date;
    let end = endOfDay(now);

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
      default:
        start = new Date(0);
    }

    return expenses.filter(e => {
      try {
        const d = parseISO(e.date);
        return isWithinInterval(d, { start, end });
      } catch (err) {
        return true;
      }
    });
  }, [expenses, filterRange]);

  const handleAddExpense = () => {
    if (!newExpense.description || !newExpense.amount || !newExpense.payeeName) {
      toast({
        title: "Missing fields",
        description: "Please fill in all details including selecting an employee.",
        variant: "destructive"
      });
      return;
    }

    const expenseToAdd: Expense = {
      id: Math.random().toString(36).substr(2, 9),
      description: newExpense.description,
      amount: parseFloat(newExpense.amount) || 0,
      date: newExpense.date,
      payeeName: newExpense.payeeName
    };

    setExpenses([expenseToAdd, ...expenses]);
    setIsAdding(false);
    setNewExpense({
      description: "",
      amount: "",
      date: new Date().toISOString().split('T')[0],
      payeeName: ""
    });
    
    toast({
      title: "Expense saved",
      description: "Transaction has been recorded."
    });
  };

  const deleteExpense = (id: string) => {
    setExpenses(expenses.filter(e => e.id !== id));
  };

  return (
    <Shell>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight font-headline text-foreground">Expenses</h2>
            <p className="text-muted-foreground">Log and track operational costs.</p>
          </div>
          <div className="flex gap-2 no-print">
            <Button variant="outline" onClick={() => window.print()}>
              <Download className="w-4 h-4 mr-2" /> Download Report
            </Button>
            <Button onClick={() => setIsAdding(!isAdding)} className="bg-primary hover:bg-primary/90 font-bold">
              {isAdding ? "Cancel" : <><Plus className="w-4 h-4 mr-2" /> Log Expense</>}
            </Button>
          </div>
        </div>

        <div className="flex gap-2 no-print flex-wrap">
          <Button variant={filterRange === "all" ? "default" : "outline"} size="sm" onClick={() => setFilterRange("all")} className="font-bold">All</Button>
          <Button variant={filterRange === "day" ? "default" : "outline"} size="sm" onClick={() => setFilterRange("day")} className="font-bold">Today</Button>
          <Button variant={filterRange === "week" ? "default" : "outline"} size="sm" onClick={() => setFilterRange("week")} className="font-bold">Past Week</Button>
          <Button variant={filterRange === "month" ? "default" : "outline"} size="sm" onClick={() => setFilterRange("month")} className="font-bold">Past Month</Button>
          <Button variant={filterRange === "year" ? "default" : "outline"} size="sm" onClick={() => setFilterRange("year")} className="font-bold">Past Year</Button>
        </div>

        {isAdding && (
          <Card className="border-none shadow-lg bg-accent/5 animate-in slide-in-from-top duration-300 no-print">
            <CardHeader>
              <CardTitle className="text-lg">Record New Expense</CardTitle>
              <CardDescription>Enter transaction details and select payee from employees.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 items-end">
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input 
                    id="date" 
                    type="date" 
                    value={newExpense.date}
                    onChange={(e) => setNewExpense({...newExpense, date: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount</Label>
                  <Input 
                    id="amount" 
                    type="number" 
                    placeholder="0.00" 
                    value={newExpense.amount}
                    onChange={(e) => setNewExpense({...newExpense, amount: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="payee">Payment Payee (Employee)</Label>
                  <Select onValueChange={(val) => setNewExpense({...newExpense, payeeName: val})} value={newExpense.payeeName}>
                    <SelectTrigger id="payee">
                      <SelectValue placeholder="Select Employee" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees.length > 0 ? (
                        employees.map(p => (
                          <SelectItem key={p.id} value={p.name}>{p.name}</SelectItem>
                        ))
                      ) : (
                        <SelectItem value="_no_employees" disabled>Add Employees First</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Input 
                    id="description" 
                    placeholder="e.g. Monthly maintenance" 
                    value={newExpense.description}
                    onChange={(e) => setNewExpense({...newExpense, description: e.target.value})}
                  />
                </div>
                <div className="lg:col-span-4 flex justify-end pt-4">
                  <Button onClick={handleAddExpense} className="bg-primary font-bold">Save Expense</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4">
          <div className="flex items-center justify-between px-2 no-print">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              {filterRange === 'all' ? 'All Transactions' : `Filter: ${filterRange.toUpperCase()}`}
            </h3>
            <Button variant="ghost" size="sm" className="text-xs h-8">
              <Filter className="w-3 h-3 mr-2" /> Filter
            </Button>
          </div>
          {filteredExpenses.length > 0 ? (
            filteredExpenses.map((expense) => (
              <Card key={expense.id} className="border-none shadow-sm hover:shadow-md transition-shadow break-inside-avoid">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary no-print">
                      <ReceiptText className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-sm">{expense.description}</p>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-xs text-muted-foreground flex items-center">
                          <CalendarIcon className="w-3 h-3 mr-1" />
                          {new Date(expense.date).toLocaleDateString()}
                        </span>
                        <span className="text-xs text-muted-foreground flex items-center">
                          <User className="w-3 h-3 mr-1" />
                          {expense.payeeName}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="font-black text-lg">{expense.amount.toLocaleString()}</p>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => deleteExpense(expense.id)}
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
                No expenses found for this period.
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </Shell>
  );
}
