
"use client";

import { useState, useEffect } from "react";
import { Shell } from "@/components/layout/Shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Users, 
  Plus, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  Calendar,
  Download,
  Trash2,
  Edit,
  Lock
} from "lucide-react";
import { Employee, EmployeeTransaction, Attendance, AttendanceStatus } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function EmployeesPage() {
  const { toast } = useToast();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [transactions, setTransactions] = useState<EmployeeTransaction[]>([]);
  const [activeEmployeeId, setActiveEmployeeId] = useState<string | null>(null);
  
  const [isAddingEmployee, setIsAddingEmployee] = useState(false);
  const [isAddingTx, setIsAddingTx] = useState(false);

  const [newEmployee, setNewEmployee] = useState({ name: "", mobile: "", monthlySalary: "" });
  const [newTx, setNewTx] = useState({
    amount: "",
    type: "CREDIT" as "CREDIT" | "DEBIT",
    category: "Other" as EmployeeTransaction['category'],
    description: "",
    date: new Date().toISOString().split('T')[0]
  });
  const [isLoaded, setIsLoaded] = useState(false);

  // New states for Edit/Delete protection
  const [isAuthDialogOpen, setIsAuthDialogOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [authAction, setAuthAction] = useState<{ type: 'edit' | 'delete', employeeId: string } | null>(null);
  const [isEditingEmployee, setIsEditingEmployee] = useState(false);
  const [editingEmployeeData, setEditingEmployeeData] = useState<Employee | null>(null);

  // Attendance State
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    const savedEmployees = localStorage.getItem("employees");
    const savedEmployeeTxs = localStorage.getItem("employee_transactions");
    const savedAttendance = localStorage.getItem("employee_attendance");

    if (savedEmployees) setEmployees(JSON.parse(savedEmployees));
    if (savedEmployeeTxs) setTransactions(JSON.parse(savedEmployeeTxs));
    if (savedAttendance) setAttendance(JSON.parse(savedAttendance));
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("employees", JSON.stringify(employees));
      localStorage.setItem("employee_transactions", JSON.stringify(transactions));
      localStorage.setItem("employee_attendance", JSON.stringify(attendance));
    }
  }, [employees, transactions, attendance, isLoaded]);

  const handleAddEmployee = () => {
    if (!newEmployee.name || !newEmployee.mobile) return;
    const p: Employee = {
      id: Math.random().toString(36).substr(2, 9),
      name: newEmployee.name,
      mobile: newEmployee.mobile,
      monthlySalary: parseFloat(newEmployee.monthlySalary) || 0
    };
    setEmployees([...employees, p]);
    setIsAddingEmployee(false);
    setNewEmployee({ name: "", mobile: "", monthlySalary: "" });
    toast({ title: "Employee Added", description: `${p.name} has been registered.` });
  };

  const handleAddTx = () => {
    if (!activeEmployeeId || !newTx.amount || !newTx.description) return;
    const tx: EmployeeTransaction = {
      id: Math.random().toString(36).substr(2, 9),
      employeeId: activeEmployeeId,
      amount: parseFloat(newTx.amount),
      type: newTx.type,
      category: newTx.category,
      description: newTx.description,
      date: newTx.date
    };
    setTransactions([tx, ...transactions]);
    setIsAddingTx(false);
    setNewTx({
      amount: "",
      type: "CREDIT",
      category: "Other",
      description: "",
      date: new Date().toISOString().split('T')[0]
    });
    toast({ title: "Transaction Logged", description: "Ledger updated successfully." });
  };

  const handleAuthSubmit = () => {
    if (password === "Meldi") {
      if (authAction?.type === 'delete') {
        const p = employees.find(p => p.id === authAction.employeeId);
        setEmployees(employees.filter(p => p.id !== authAction.employeeId));
        setTransactions(transactions.filter(t => t.employeeId !== authAction.employeeId));
        if (activeEmployeeId === authAction.employeeId) setActiveEmployeeId(null);
        toast({ title: "Employee Removed", description: `${p?.name} and their ledger have been deleted.` });
      } else if (authAction?.type === 'edit') {
        const p = employees.find(p => p.id === authAction.employeeId);
        if (p) {
          setEditingEmployeeData(p);
          setIsEditingEmployee(true);
        }
      }
      setIsAuthDialogOpen(false);
      setPassword("");
      setAuthAction(null);
    } else {
      toast({ title: "Access Denied", description: "Incorrect password.", variant: "destructive" });
    }
  };

  const handleUpdateEmployee = () => {
    if (!editingEmployeeData?.name || !editingEmployeeData?.mobile) return;
    setEmployees(employees.map(p => p.id === editingEmployeeData.id ? editingEmployeeData : p));
    setIsEditingEmployee(false);
    setEditingEmployeeData(null);
    toast({ title: "Employee Updated", description: "Details have been saved." });
  };

  const handleMarkAttendance = (employeeId: string, status: AttendanceStatus) => {
    const existingIndex = attendance.findIndex(a => a.employeeId === employeeId && a.date === selectedDate);
    let updated = [...attendance];
    
    if (existingIndex > -1) {
      updated[existingIndex] = { ...updated[existingIndex], status };
    } else {
      updated.push({
        id: Math.random().toString(36).substr(2, 9),
        employeeId,
        date: selectedDate,
        status
      });
    }
    setAttendance(updated);
  };

  const getAttendanceForDate = (employeeId: string, date: string) => {
    return attendance.find(a => a.employeeId === employeeId && a.date === date)?.status || null;
  };

  const calculateMonthlyStats = (employeeId: string) => {
    const currentMonth = selectedDate.substring(0, 7); // YYYY-MM
    const monthlyAttendance = attendance.filter(a => a.employeeId === employeeId && a.date.startsWith(currentMonth));
    
    const present = monthlyAttendance.filter(a => a.status === 'Present').length;
    const halfDay = monthlyAttendance.filter(a => a.status === 'Half Day').length;
    const absent = monthlyAttendance.filter(a => a.status === 'Absent').length;
    const leave = monthlyAttendance.filter(a => a.status === 'Leave').length;

    const effectiveDays = present + (halfDay * 0.5);
    
    // Get total days in the selected month
    const year = parseInt(currentMonth.split('-')[0]);
    const month = parseInt(currentMonth.split('-')[1]);
    const daysInMonth = new Date(year, month, 0).getDate();

    const emp = employees.find(e => e.id === employeeId);
    const monthlySalary = emp?.monthlySalary || 0;
    const calculatedSalary = (monthlySalary / daysInMonth) * effectiveDays;

    return { present, halfDay, absent, leave, effectiveDays, daysInMonth, calculatedSalary };
  };

  const activeEmployee = employees.find(p => p.id === activeEmployeeId);
  const employeeTxs = transactions.filter(t => t.employeeId === activeEmployeeId);
  
  const totalInvestment = employeeTxs
    .filter(t => t.type === 'CREDIT')
    .reduce((acc, curr) => acc + curr.amount, 0);
    
  const totalWithdrawal = employeeTxs
    .filter(t => t.type === 'DEBIT')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const netBalance = totalInvestment - totalWithdrawal;

  return (
    <Shell>
      <div className="space-y-6">
        <div className="flex justify-between items-center no-print">
          <div>
            <h2 className="text-2xl font-bold tracking-tight font-headline">Employees & Ledger</h2>
            <p className="text-muted-foreground">Manage business employees and track shared investments.</p>
          </div>
          <Button onClick={() => setIsAddingEmployee(!isAddingEmployee)} className="bg-primary hover:bg-primary/90">
            {isAddingEmployee ? "Cancel" : <><Plus className="w-4 h-4 mr-2" /> Add Employee</>}
          </Button>
        </div>

        {isAddingEmployee && (
          <Card className="border-none shadow-lg bg-accent/5 no-print">
            <CardHeader>
              <CardTitle>Register New Employee</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3 items-end">
                <div className="space-y-2">
                  <Label>Employee Name</Label>
                  <Input value={newEmployee.name} onChange={(e) => setNewEmployee({...newEmployee, name: e.target.value})} placeholder="Full Name" />
                </div>
                <div className="space-y-2">
                  <Label>Mobile Number</Label>
                  <Input value={newEmployee.mobile} onChange={(e) => setNewEmployee({...newEmployee, mobile: e.target.value})} placeholder="+91 ..." />
                </div>
                <div className="space-y-2">
                  <Label>Monthly Salary</Label>
                  <Input 
                    type="number"
                    value={newEmployee.monthlySalary} 
                    onChange={(e) => setNewEmployee({...newEmployee, monthlySalary: e.target.value})} 
                    placeholder="0.00" 
                  />
                </div>
                <Button onClick={handleAddEmployee} className="bg-primary">Register Employee</Button>
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="ledger" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8 bg-muted/50 p-1 rounded-2xl max-w-md">
            <TabsTrigger value="ledger" className="rounded-xl font-bold uppercase tracking-wider text-xs">Ledger & Payments</TabsTrigger>
            <TabsTrigger value="attendance" className="rounded-xl font-bold uppercase tracking-wider text-xs">Attendance & Salary</TabsTrigger>
          </TabsList>

          <TabsContent value="ledger">
            <div className="grid lg:grid-cols-4 gap-6">
              <Card className="lg:col-span-1 border-none shadow-sm h-fit no-print">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Employee List</CardTitle>
                </CardHeader>
                <CardContent className="px-2">
                  <div className="space-y-1">
                    {employees.length > 0 ? (
                      employees.map(p => (
                        <div
                          role="button"
                          tabIndex={0}
                          key={p.id}
                          onClick={() => setActiveEmployeeId(p.id)}
                          className={cn(
                            "w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-all",
                            activeEmployeeId === p.id 
                              ? "bg-primary text-primary-foreground shadow-md scale-[1.02]" 
                              : "hover:bg-muted"
                          )}
                        >
                          <div className="flex items-center justify-between group/item w-full">
                            <div className="flex items-center gap-3">
                              <Users className="w-4 h-4 opacity-70" />
                              <div>
                                <p>{p.name}</p>
                                <p className="text-[10px] opacity-60 font-mono">{p.mobile}</p>
                              </div>
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover/item:opacity-100 transition-opacity">
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-7 w-7 text-muted-foreground hover:text-primary"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setAuthAction({ type: 'edit', employeeId: p.id });
                                  setIsAuthDialogOpen(true);
                                }}
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-7 w-7 text-muted-foreground hover:text-destructive"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setAuthAction({ type: 'delete', employeeId: p.id });
                                  setIsAuthDialogOpen(true);
                                }}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-center py-8 text-muted-foreground">No employees added.</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              <div className="lg:col-span-3 space-y-6">
                {activeEmployee ? (
                  <>
                    <div className="grid md:grid-cols-3 gap-4">
                      <Card className="border-none shadow-sm bg-green-50/50">
                        <CardHeader className="p-4 pb-2">
                          <CardDescription className="text-green-700 font-bold">Total Investment</CardDescription>
                        </CardHeader>
                        <CardContent className="p-4 pt-0">
                          <p className="text-2xl font-black text-green-700">{totalInvestment.toLocaleString()}</p>
                        </CardContent>
                      </Card>
                      <Card className="border-none shadow-sm bg-red-50/50">
                        <CardHeader className="p-4 pb-2">
                          <CardDescription className="text-red-700 font-bold">Total Withdrawal</CardDescription>
                        </CardHeader>
                        <CardContent className="p-4 pt-0">
                          <p className="text-2xl font-black text-red-700">{totalWithdrawal.toLocaleString()}</p>
                        </CardContent>
                      </Card>
                      <Card className="border-none shadow-sm bg-primary/10">
                        <CardHeader className="p-4 pb-2">
                          <CardDescription className="text-primary font-bold">Net Balance</CardDescription>
                        </CardHeader>
                        <CardContent className="p-4 pt-0">
                          <p className="text-2xl font-black">{netBalance.toLocaleString()}</p>
                        </CardContent>
                      </Card>
                    </div>

                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-bold font-headline">Ledger: {activeEmployee.name}</h3>
                      <div className="flex gap-2 no-print">
                        <Button variant="outline" size="sm" onClick={() => window.print()}>
                          <Download className="w-4 h-4 mr-2" /> Download Report
                        </Button>
                        <Button size="sm" onClick={() => setIsAddingTx(!isAddingTx)}>
                          <Plus className="w-4 h-4 mr-2" /> Add Entry
                        </Button>
                      </div>
                    </div>

                    {isAddingTx && (
                      <Card className="border-none shadow-lg animate-in slide-in-from-top-4 duration-300 no-print">
                        <CardHeader>
                          <CardTitle className="text-base">Record Credit/Debit</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="space-y-2">
                              <Label>Type</Label>
                              <Select onValueChange={(v: "CREDIT" | "DEBIT") => setNewTx({...newTx, type: v})} defaultValue={newTx.type}>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="CREDIT">Investment (In)</SelectItem>
                                  <SelectItem value="DEBIT">Withdrawal (Out)</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2">
                              <Label>Category</Label>
                              <Select onValueChange={(v: EmployeeTransaction['category']) => setNewTx({...newTx, category: v})} defaultValue={newTx.category}>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Stock">Stock Purchase</SelectItem>
                                  <SelectItem value="Expense">Business Expense</SelectItem>
                                  <SelectItem value="Blinkit Settlement">Blinkit Payout</SelectItem>
                                  <SelectItem value="Withdrawal">Personal Withdrawal</SelectItem>
                                  <SelectItem value="Salary">Salary Payment</SelectItem>
                                  <SelectItem value="Other">Other</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2">
                              <Label>Amount</Label>
                              <Input type="number" value={newTx.amount} onChange={(e) => setNewTx({...newTx, amount: e.target.value})} placeholder="0.00" />
                            </div>
                            <div className="space-y-2">
                              <Label>Date</Label>
                              <Input type="date" value={newTx.date} onChange={(e) => setNewTx({...newTx, date: e.target.value})} />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label>Description / Note</Label>
                            <Input value={newTx.description} onChange={(e) => setNewTx({...newTx, description: e.target.value})} placeholder="e.g. Paid for RO-123 stock" />
                          </div>
                          <div className="flex justify-end pt-2">
                            <Button onClick={handleAddTx}>Save Entry</Button>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    <div className="space-y-3">
                      {employeeTxs.length > 0 ? (
                        employeeTxs.map(tx => (
                          <Card key={tx.id} className="border-none shadow-sm overflow-hidden group break-inside-avoid">
                            <CardContent className="p-0 flex items-stretch">
                              <div className={cn(
                                "w-1.5",
                                tx.type === 'CREDIT' ? "bg-green-500" : "bg-red-500"
                              )} />
                              <div className="flex-1 p-4 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                  <div className={cn(
                                    "w-10 h-10 rounded-full flex items-center justify-center no-print",
                                    tx.type === 'CREDIT' ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
                                  )}>
                                    {tx.type === 'CREDIT' ? <ArrowUpCircle className="w-5 h-5" /> : <ArrowDownCircle className="w-5 h-5" />}
                                  </div>
                                  <div>
                                    <p className="font-bold text-sm">{tx.description}</p>
                                    <div className="flex items-center gap-3 mt-1">
                                      <Badge variant="outline" className="text-[10px] h-4 uppercase">{tx.category}</Badge>
                                      <span className="text-[10px] text-muted-foreground flex items-center">
                                        <Calendar className="w-3 h-3 mr-1" /> {tx.date}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-6">
                                  <p className={cn(
                                    "font-black text-lg",
                                    tx.type === 'CREDIT' ? "text-green-600" : "text-red-600"
                                  )}>
                                    {tx.type === 'CREDIT' ? "+" : "-"}{tx.amount.toLocaleString()}
                                  </p>
                                  <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    onClick={() => setTransactions(transactions.filter(t => t.id !== tx.id))} 
                                    className="opacity-0 group-hover:opacity-100 transition-opacity no-print"
                                  >
                                    <Trash2 className="w-4 h-4 text-muted-foreground" />
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))
                      ) : (
                        <div className="text-center p-12 border border-dashed rounded-xl text-muted-foreground">
                          No entries found for this employee.
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="h-[400px] flex flex-col items-center justify-center text-muted-foreground bg-muted/20 rounded-xl border border-dashed">
                    <Users className="w-12 h-12 mb-4 opacity-20" />
                    <p className="font-medium">Select a employee to view their ledger</p>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="attendance" className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-card p-6 rounded-2xl border shadow-sm no-print">
              <div className="space-y-1">
                <h3 className="text-lg font-bold">Daily Attendance Mark</h3>
                <p className="text-xs text-muted-foreground uppercase tracking-widest font-black">Marking for: <span className="text-primary">{selectedDate}</span></p>
              </div>
              <Input 
                type="date" 
                value={selectedDate} 
                onChange={(e) => setSelectedDate(e.target.value)} 
                className="w-full md:w-auto h-11 rounded-xl bg-muted/30 border-none font-bold"
              />
            </div>

            <Card className="border-none shadow-sm overflow-hidden">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-muted/50 text-[10px] font-black uppercase tracking-widest text-muted-foreground border-b">
                      <tr>
                        <th className="px-6 py-4">Employee</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Monthly Summary ({selectedDate.substring(0, 7)})</th>
                        <th className="px-6 py-4 text-right">Calculated Salary</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                      {employees.map(emp => {
                        const status = getAttendanceForDate(emp.id, selectedDate);
                        const stats = calculateMonthlyStats(emp.id);
                        return (
                          <tr key={emp.id} className="hover:bg-primary/5 transition-colors">
                            <td className="px-6 py-4">
                              <div className="font-bold">{emp.name}</div>
                              <div className="text-[10px] text-muted-foreground font-mono">{emp.mobile}</div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex gap-1">
                                {(['Present', 'Half Day', 'Absent', 'Leave'] as AttendanceStatus[]).map(s => (
                                  <Button
                                    key={s}
                                    size="sm"
                                    variant={status === s ? "default" : "outline"}
                                    onClick={() => handleMarkAttendance(emp.id, s)}
                                    className={cn(
                                      "h-8 px-2 text-[10px] font-black uppercase tracking-wider",
                                      status === s ? "shadow-md" : "opacity-60"
                                    )}
                                  >
                                    {s}
                                  </Button>
                                ))}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-wrap gap-2">
                                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-100 text-[10px]">P: {stats.present}</Badge>
                                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-100 text-[10px]">H: {stats.halfDay}</Badge>
                                <Badge variant="outline" className="bg-red-50 text-red-700 border-red-100 text-[10px]">A: {stats.absent}</Badge>
                                <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-100 text-[10px]">L: {stats.leave}</Badge>
                                <Badge className="text-[10px] font-black bg-primary/10 text-primary border-none shadow-none">Eff: {stats.effectiveDays}</Badge>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="font-black text-lg text-primary">₹{Math.round(stats.calculatedSalary).toLocaleString()}</div>
                              <div className="text-[10px] text-muted-foreground uppercase font-black">Base: ₹{emp.monthlySalary?.toLocaleString()}</div>
                            </td>
                          </tr>
                        );
                      })}
                      {employees.length === 0 && (
                        <tr>
                          <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                            No employees found. Add employees in Settings to manage attendance.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-6 no-print">
              <Card className="border-none shadow-sm bg-primary/5">
                <CardHeader>
                  <CardTitle className="text-sm uppercase tracking-widest font-black">Salary Guide</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs text-muted-foreground">
                  <p>• Salary is calculated based on effective days in the selected month.</p>
                  <p>• <strong>Effective Days</strong> = Present Days + (Half Days × 0.5).</p>
                  <p>• Calculation: <code>(Monthly Salary / Days In Month) × Effective Days</code>.</p>
                  <p>• Absents and Leaves are deducted from the total payable amount.</p>
                </CardContent>
              </Card>
              <Card className="border-none shadow-sm bg-accent/10">
                <CardHeader>
                  <CardTitle className="text-sm uppercase tracking-widest font-black">Quick Note</CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground">
                  Attendance data is saved automatically. You can switch dates using the date picker above to view or mark attendance for any day.
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Password Auth Dialog */}
        <Dialog open={isAuthDialogOpen} onOpenChange={setIsAuthDialogOpen}>
          <DialogContent className="sm:max-w-[400px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-primary" />
                Authorization Required
              </DialogTitle>
              <DialogDescription>
                Please enter the security password to {authAction?.type} this employee.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <Label htmlFor="password">Security Password</Label>
              <Input 
                id="password" 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAuthSubmit()}
                placeholder="Enter password"
                className="mt-2"
                autoFocus
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAuthDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleAuthSubmit}>Verify Access</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Employee Dialog */}
        <Dialog open={isEditingEmployee} onOpenChange={setIsEditingEmployee}>
          <DialogContent className="sm:max-w-[450px]">
            <DialogHeader>
              <DialogTitle>Edit Employee Details</DialogTitle>
              <DialogDescription>Update the name or contact information for this employee.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Employee Name</Label>
                <Input 
                  id="edit-name" 
                  value={editingEmployeeData?.name || ""} 
                  onChange={(e) => setEditingEmployeeData(prev => prev ? {...prev, name: e.target.value} : null)} 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-mobile">Mobile Number</Label>
                <Input 
                  id="edit-mobile" 
                  value={editingEmployeeData?.mobile || ""} 
                  onChange={(e) => setEditingEmployeeData(prev => prev ? {...prev, mobile: e.target.value} : null)} 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-salary">Monthly Salary</Label>
                <Input 
                  id="edit-salary" 
                  type="number"
                  value={editingEmployeeData?.monthlySalary || 0} 
                  onChange={(e) => setEditingEmployeeData(prev => prev ? {...prev, monthlySalary: parseFloat(e.target.value) || 0} : null)} 
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditingEmployee(false)}>Cancel</Button>
              <Button onClick={handleUpdateEmployee}>Save Changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Shell>
  );
}
