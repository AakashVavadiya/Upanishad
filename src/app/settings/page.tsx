
"use client";

import { Shell } from "@/components/layout/Shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Settings as SettingsIcon, Save, User as UserIcon, Users, Bell, Shield, Plus, Trash2, Database, Download, Upload, ScanBarcode, FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { User, Role, Employee } from "@/lib/types";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [newUser, setNewUser] = useState<Partial<User>>({ roles: [] });
  const [barcodeSettings, setBarcodeSettings] = useState({
    logo: "",
    marketedBy: "Upanishad, 3 Floor, 329 - City Heart Complex,\nSayan Road, Kosad, Amroli, Surat - 394107",
    customerCareMobile: "+91 96019 28049",
    customerCareEmail: "upanishadofficial@gmail.com",
    labelWidth: "100",
    labelHeight: "50"
  });
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [newEmployee, setNewEmployee] = useState({ name: "", mobile: "", monthlySalary: "" });
  const { toast } = useToast();

  const [backupSelection, setBackupSelection] = useState<Record<string, boolean>>({
    inventory_products: true,
    stock_movements: true,
    ro_orders: true,
    shipping_cities: true,
    expenses: true,
    employees: true,
    employee_transactions: true,
    employee_attendance: true,
    payments: true,
    users: true,
    barcode_settings: true,
    inventory_categories: true,
  });

  const [restoreSelection, setRestoreSelection] = useState<Record<string, boolean>>({
    inventory_products: true,
    stock_movements: true,
    ro_orders: true,
    shipping_cities: true,
    expenses: true,
    employees: true,
    employee_transactions: true,
    employee_attendance: true,
    payments: true,
    users: true,
    barcode_settings: true,
    inventory_categories: true,
  });

  const [backupFileContent, setBackupFileContent] = useState<any>(null);

  useEffect(() => {
    const userStr = localStorage.getItem("current_user");
    if (userStr) setCurrentUser(JSON.parse(userStr));
    
    const usersStr = localStorage.getItem("users");
    if (usersStr) setUsers(JSON.parse(usersStr));

    const savedBarcode = localStorage.getItem("barcode_settings");
    if (savedBarcode) setBarcodeSettings(JSON.parse(savedBarcode));

    const savedEmployees = localStorage.getItem("employees") || localStorage.getItem("partners");
    if (savedEmployees) setEmployees(JSON.parse(savedEmployees));
  }, []);

  const saveBarcodeSettings = () => {
    localStorage.setItem("barcode_settings", JSON.stringify(barcodeSettings));
    alert("Barcode settings saved successfully!");
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBarcodeSettings(prev => ({...prev, logo: reader.result as string}));
      };
      reader.readAsDataURL(file);
    }
  };

  const isAdmin = currentUser?.roles.includes("Admin Access");
  const hasSettingsAccess = isAdmin || currentUser?.roles.includes("Settings Access");
  const FULL_ROLES: Role[] = ['Dashboard', 'Inventory', 'Stock', 'RO', 'Shipping Cities', 'Expenses', 'Payments', 'Employees', 'Reports', 'Print Barcode', 'RO Management', 'Settings Access', 'Admin Access'];
  
  const assignableRoles = isAdmin ? FULL_ROLES : FULL_ROLES.filter(r => r !== 'Admin Access' && r !== 'Settings Access');

  const handleAddUser = () => {
    if (!newUser.loginId || !newUser.passwordHash) return;
    
    const userToAdd: User = {
      id: Date.now().toString(),
      loginId: newUser.loginId,
      passwordHash: newUser.passwordHash,
      roles: newUser.roles as Role[] || []
    };
    
    const updatedUsers = [...users, userToAdd];
    setUsers(updatedUsers);
    localStorage.setItem("users", JSON.stringify(updatedUsers));
    setNewUser({ roles: [] });
  };

  const handleDeleteUser = (id: string) => {
    if (id === currentUser?.id) return;
    const updatedUsers = users.filter(u => u.id !== id);
    setUsers(updatedUsers);
    localStorage.setItem("users", JSON.stringify(updatedUsers));
  };

  const handleAddEmployee = () => {
    if (!newEmployee.name || !newEmployee.mobile) return;
    const emp: Employee = {
      id: Math.random().toString(36).substr(2, 9),
      name: newEmployee.name,
      mobile: newEmployee.mobile,
      monthlySalary: parseFloat(newEmployee.monthlySalary) || 0
    };
    const updated = [...employees, emp];
    setEmployees(updated);
    localStorage.setItem("employees", JSON.stringify(updated));
    setNewEmployee({ name: "", mobile: "", monthlySalary: "" });
  };

  const handleDeleteEmployee = (id: string) => {
    const updated = employees.filter(e => e.id !== id);
    setEmployees(updated);
    localStorage.setItem("employees", JSON.stringify(updated));
  };

  const handleBackup = () => {
    const data: Record<string, any> = {};
    Object.keys(backupSelection).forEach(key => {
      if (backupSelection[key]) {
        const val = localStorage.getItem(key);
        if (key === 'employees') {
          data['employees'] = localStorage.getItem('employees');
          data['partners'] = localStorage.getItem('partners');
        } else if (key === 'employee_transactions') {
          data['employee_transactions'] = localStorage.getItem('employee_transactions');
          data['partner_transactions'] = localStorage.getItem('partner_transactions');
        } else {
          data[key] = val;
        }
      }
    });

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `upanishad_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ title: "Backup Successful", description: "Your data has been exported." });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const content = JSON.parse(event.target?.result as string);
          setBackupFileContent(content);
          toast({ title: "Backup Loaded", description: "Choose which data to restore." });
        } catch (err) {
          toast({ title: "Invalid File", description: "Please upload a valid JSON backup.", variant: "destructive" });
        }
      };
      reader.readAsText(file);
    }
  };

  const handleRestore = () => {
    if (!backupFileContent) return;
    
    let count = 0;
    Object.keys(restoreSelection).forEach(key => {
      if (restoreSelection[key] && (backupFileContent[key] !== undefined || (key === 'employees' && (backupFileContent['employees'] || backupFileContent['partners'])))) {
        if (key === 'employees') {
          if (backupFileContent['employees']) localStorage.setItem('employees', backupFileContent['employees']);
          if (backupFileContent['partners']) localStorage.setItem('partners', backupFileContent['partners']);
        } else if (key === 'employee_transactions') {
          if (backupFileContent['employee_transactions']) localStorage.setItem('employee_transactions', backupFileContent['employee_transactions']);
          if (backupFileContent['partner_transactions']) localStorage.setItem('partner_transactions', backupFileContent['partner_transactions']);
        } else {
          localStorage.setItem(key, backupFileContent[key]);
        }
        count++;
      }
    });

    toast({ title: "Restore Complete", description: `Successfully restored ${count} modules. Please refresh the page.` });
    setBackupFileContent(null);
  };

  return (
    <Shell>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight font-headline">Settings</h2>
          <p className="text-muted-foreground">Manage your account preferences and business profile.</p>
        </div>

        <Tabs defaultValue="profile" className="w-full max-w-5xl space-y-8">
          <div className="bg-card/50 backdrop-blur-sm border rounded-2xl p-1.5 flex gap-1 overflow-x-auto no-scrollbar shadow-sm">
            <TabsList className="flex h-11 bg-transparent p-0 gap-1">
              <TabsTrigger value="profile" className="rounded-xl px-5 text-xs font-bold uppercase tracking-wider data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all">Business Profile</TabsTrigger>
              {hasSettingsAccess && <TabsTrigger value="users" className="rounded-xl px-5 text-xs font-bold uppercase tracking-wider data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all">Users</TabsTrigger>}
              <TabsTrigger value="employees" className="rounded-xl px-5 text-xs font-bold uppercase tracking-wider data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all">Employees</TabsTrigger>
              <TabsTrigger value="barcode-setting" className="rounded-xl px-5 text-xs font-bold uppercase tracking-wider data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all">Barcode</TabsTrigger>
              <TabsTrigger value="invoice-setting" className="rounded-xl px-5 text-xs font-bold uppercase tracking-wider data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all">Invoice</TabsTrigger>
              <TabsTrigger value="backup" className="rounded-xl px-5 text-xs font-bold uppercase tracking-wider data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all">Backup</TabsTrigger>
              <TabsTrigger value="security" className="rounded-xl px-5 text-xs font-bold uppercase tracking-wider data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all">Security</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="profile" className="space-y-6">
          <Card className="border-none shadow-sm">
            <CardHeader>
              <div className="flex items-center gap-2">
                <UserIcon className="w-5 h-5 text-primary" />
                <CardTitle className="text-lg">Business Profile</CardTitle>
              </div>
              <CardDescription>Update your store details and contact information.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="storeName">Store Name</Label>
                  <Input id="storeName" defaultValue="Upanishad Systems" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gstin">GSTIN</Label>
                  <Input id="gstin" placeholder="Enter GST Number" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address">Business Address</Label>
                  <Input id="address" placeholder="Enter full address" />
                </div>
              </div>
              <Button className="bg-primary">
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </Button>
            </CardContent>
          </Card>
          </TabsContent>

          <TabsContent value="security" className="space-y-6">
          <Card className="border-none shadow-sm">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                <CardTitle className="text-lg">Security</CardTitle>
              </div>
              <CardDescription>Manage your password and authentication settings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="currPass">Current Password</Label>
                  <Input id="currPass" type="password" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPass">New Password</Label>
                  <Input id="newPass" type="password" />
                </div>
              </div>
              <Button variant="outline">Update Password</Button>
            </CardContent>
          </Card>
          </TabsContent>

          {hasSettingsAccess && (
            <TabsContent value="users" className="space-y-6">
            <Card className="border-none shadow-sm md:col-span-2">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <UserIcon className="w-5 h-5 text-primary" />
                  <CardTitle className="text-lg">User Management</CardTitle>
                </div>
                <CardDescription>Add or remove users and manage their access roles.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="border rounded-lg p-4 bg-muted/30 space-y-4">
                  <h3 className="text-sm font-bold">Add New User</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Login ID</Label>
                      <Input 
                        value={newUser.loginId || ''} 
                        onChange={e => setNewUser({...newUser, loginId: e.target.value})} 
                        placeholder="Username" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Password</Label>
                      <Input 
                        type="password" 
                        value={newUser.passwordHash || ''} 
                        onChange={e => setNewUser({...newUser, passwordHash: e.target.value})} 
                        placeholder="Password" 
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Roles</Label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {assignableRoles.map(role => (
                        <div key={role} className="flex items-center space-x-2">
                          <Checkbox 
                            id={`role-${role}`} 
                            checked={(newUser.roles || []).includes(role)}
                            onCheckedChange={(checked) => {
                              const roles = newUser.roles || [];
                              if (checked) {
                                setNewUser({...newUser, roles: [...roles, role]});
                              } else {
                                setNewUser({...newUser, roles: roles.filter(r => r !== role)});
                              }
                            }}
                          />
                          <label htmlFor={`role-${role}`} className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                            {role}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                  <Button onClick={handleAddUser} className="w-full md:w-auto">
                    <Plus className="w-4 h-4 mr-2" /> Add User
                  </Button>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-bold">Existing Users</h3>
                  <div className="space-y-3">
                    {users.map(u => (
                      <div key={u.id} className="flex flex-col md:flex-row items-start md:items-center justify-between p-3 border rounded-lg bg-card gap-4">
                        <div>
                          <div className="font-bold text-sm flex items-center gap-2">
                            {u.loginId}
                            {u.id === currentUser?.id && <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded uppercase font-black tracking-wider">You</span>}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1 flex flex-wrap gap-1">
                            {u.roles.map(r => (
                              <span key={r} className="bg-muted px-1.5 py-0.5 rounded">{r}</span>
                            ))}
                          </div>
                        </div>
                        {isAdmin && u.id !== currentUser?.id && (
                          <Button variant="ghost" size="sm" onClick={() => handleDeleteUser(u.id)} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
            </TabsContent>
          )}

          <TabsContent value="employees" className="space-y-6">
            <Card className="border-none shadow-sm">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" />
                  <CardTitle className="text-lg">Employee Management</CardTitle>
                </div>
                <CardDescription>Add or remove employees from the system.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="border rounded-lg p-4 bg-muted/30 space-y-4">
                  <h3 className="text-sm font-bold">Add New Employee</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Employee Name</Label>
                      <Input 
                        value={newEmployee.name} 
                        onChange={e => setNewEmployee({...newEmployee, name: e.target.value})} 
                        placeholder="Full Name" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Mobile Number</Label>
                      <Input 
                        value={newEmployee.mobile} 
                        onChange={e => setNewEmployee({...newEmployee, mobile: e.target.value})} 
                        placeholder="+91 ..." 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Monthly Salary</Label>
                      <Input 
                        type="number"
                        value={newEmployee.monthlySalary} 
                        onChange={e => setNewEmployee({...newEmployee, monthlySalary: e.target.value})} 
                        placeholder="0.00" 
                      />
                    </div>
                  </div>
                  <Button onClick={handleAddEmployee} className="w-full md:w-auto">
                    <Plus className="w-4 h-4 mr-2" /> Add Employee
                  </Button>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-bold">Existing Employees</h3>
                  <div className="space-y-3">
                    {employees.map(emp => (
                      <div key={emp.id} className="flex items-center justify-between p-3 border rounded-lg bg-card">
                        <div className="flex items-center gap-3">
                          <Users className="w-4 h-4 text-muted-foreground" />
                          <div>
                            <div className="font-bold text-sm">{emp.name}</div>
                            <div className="text-xs text-muted-foreground flex gap-2">
                              <span>{emp.mobile}</span>
                              <span className="text-primary font-bold">₹{emp.monthlySalary?.toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteEmployee(emp.id)} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    {employees.length === 0 && (
                      <p className="text-xs text-center py-8 text-muted-foreground italic">No employees found. Add one above.</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="barcode-setting" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="md:col-span-1 border-none shadow-sm bg-primary/5">
                <CardHeader>
                  <CardTitle className="text-lg">Barcode Setup</CardTitle>
                  <CardDescription>Configure your identity and physical label dimensions.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary">Brand Identity</Label>
                    <div className="aspect-square rounded-2xl border-2 border-dashed border-primary/30 flex flex-col items-center justify-center bg-white/50 overflow-hidden relative group cursor-pointer hover:border-primary transition-all shadow-inner">
                      {barcodeSettings.logo ? (
                        <img src={barcodeSettings.logo} className="w-full h-full object-contain p-4" alt="Logo" />
                      ) : (
                        <div className="flex flex-col items-center text-center p-4">
                          <Plus className="w-8 h-8 text-primary mb-2 opacity-50" />
                          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Logo</span>
                        </div>
                      )}
                      <input type="file" accept="image/*" onChange={handleLogoUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                    </div>
                  </div>
                  
                  <div className="space-y-4 pt-4 border-t border-primary/10">
                    <div className="flex items-center gap-2 text-primary">
                      <Save className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase tracking-wider">Save Configuration</span>
                    </div>
                    <Button onClick={saveBarcodeSettings} className="w-full bg-primary hover:bg-primary/90 shadow-lg">
                      Apply All Settings
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <div className="md:col-span-2 space-y-6">
                <Card className="border-none shadow-sm overflow-hidden">
                  <div className="h-1 bg-primary/20 w-full" />
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <UserIcon className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-base">1. Company Details</CardTitle>
                        <CardDescription className="text-xs">This information appears at the bottom of each label.</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-0">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold text-muted-foreground">Marketed By / Manufactured By</Label>
                      <textarea 
                        className="flex min-h-[100px] w-full rounded-xl border border-input bg-muted/30 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 transition-all"
                        value={barcodeSettings.marketedBy}
                        onChange={e => setBarcodeSettings({...barcodeSettings, marketedBy: e.target.value})}
                        placeholder="Company Name and Full Address..."
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-muted-foreground">Customer Care Mobile</Label>
                        <Input 
                          value={barcodeSettings.customerCareMobile}
                          onChange={e => setBarcodeSettings({...barcodeSettings, customerCareMobile: e.target.value})}
                          className="rounded-xl bg-muted/30 border-none h-10"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-muted-foreground">Customer Care Email</Label>
                        <Input 
                          value={barcodeSettings.customerCareEmail}
                          onChange={e => setBarcodeSettings({...barcodeSettings, customerCareEmail: e.target.value})}
                          className="rounded-xl bg-muted/30 border-none h-10"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-none shadow-sm overflow-hidden">
                  <div className="h-1 bg-primary/20 w-full" />
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <ScanBarcode className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-base">2. Page Setup</CardTitle>
                        <CardDescription className="text-xs">Define the physical dimensions of your thermal labels.</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-6 pt-0">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold text-muted-foreground">Label Width (mm)</Label>
                      <div className="flex items-center gap-3">
                        <Input 
                          type="number"
                          value={barcodeSettings.labelWidth}
                          onChange={e => setBarcodeSettings({...barcodeSettings, labelWidth: e.target.value})}
                          className="rounded-xl bg-muted/30 border-none h-11 text-lg font-bold"
                        />
                        <span className="text-xs font-bold text-muted-foreground">mm</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold text-muted-foreground">Label Height (mm)</Label>
                      <div className="flex items-center gap-3">
                        <Input 
                          type="number"
                          value={barcodeSettings.labelHeight}
                          onChange={e => setBarcodeSettings({...barcodeSettings, labelHeight: e.target.value})}
                          className="rounded-xl bg-muted/30 border-none h-11 text-lg font-bold"
                        />
                        <span className="text-xs font-bold text-muted-foreground">mm</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="invoice-setting" className="space-y-6">
            <Card className="border-none shadow-sm">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  <CardTitle className="text-lg">Invoice Formatting</CardTitle>
                </div>
                <CardDescription>Customize invoice prefixes, terms, and templates.</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Invoice customization options will appear here.</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="backup" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="border-none shadow-sm">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Download className="w-5 h-5 text-primary" />
                    <CardTitle className="text-lg">Export Backup</CardTitle>
                  </div>
                  <CardDescription>Select data modules to include in your backup file.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {Object.keys(backupSelection).map(key => (
                      <div key={key} className="flex items-center space-x-2 border p-2 rounded-lg bg-muted/20">
                        <Checkbox 
                          id={`backup-${key}`} 
                          checked={backupSelection[key]} 
                          onCheckedChange={(checked) => setBackupSelection({...backupSelection, [key]: !!checked})} 
                        />
                        <label htmlFor={`backup-${key}`} className="text-xs font-bold uppercase tracking-wider cursor-pointer">
                          {key.replace(/_/g, ' ')}
                        </label>
                      </div>
                    ))}
                  </div>
                  <Button onClick={handleBackup} className="w-full bg-primary font-bold">
                    <Download className="w-4 h-4 mr-2" /> Download JSON Backup
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-none shadow-sm">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Upload className="w-5 h-5 text-primary" />
                    <CardTitle className="text-lg">Restore Backup</CardTitle>
                  </div>
                  <CardDescription>Upload a backup file and select which data to recover.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {!backupFileContent ? (
                    <div className="border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center space-y-4 bg-muted/10 group hover:border-primary/50 transition-all cursor-pointer relative">
                      <Upload className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors" />
                      <div>
                        <p className="text-sm font-bold">Click to Upload Backup</p>
                        <p className="text-xs text-muted-foreground mt-1">Accepts .json files exported from this app.</p>
                      </div>
                      <input type="file" accept=".json" onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-pointer" />
                    </div>
                  ) : (
                    <div className="space-y-6 animate-in fade-in zoom-in duration-300">
                      <div className="bg-primary/5 p-4 rounded-xl border border-primary/20">
                        <p className="text-xs font-bold text-primary uppercase tracking-widest mb-4">Select Data to Recover</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {Object.keys(restoreSelection).map(key => (
                            <div key={key} className="flex items-center space-x-2 border p-2 rounded-lg bg-white/50">
                              <Checkbox 
                                id={`restore-${key}`} 
                                checked={restoreSelection[key]} 
                                onCheckedChange={(checked) => setRestoreSelection({...restoreSelection, [key]: !!checked})} 
                                disabled={backupFileContent[key] === undefined && (key !== 'employees' || (!backupFileContent['employees'] && !backupFileContent['partners']))}
                              />
                              <label htmlFor={`restore-${key}`} className={cn(
                                "text-xs font-bold uppercase tracking-wider cursor-pointer",
                                backupFileContent[key] === undefined && (key !== 'employees' || (!backupFileContent['employees'] && !backupFileContent['partners'])) ? "opacity-30" : ""
                              )}>
                                {key.replace(/_/g, ' ')}
                                {backupFileContent[key] === undefined && (key !== 'employees' || (!backupFileContent['employees'] && !backupFileContent['partners'])) && " (Empty)"}
                              </label>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <Button variant="outline" onClick={() => setBackupFileContent(null)} className="flex-1">Cancel</Button>
                        <Button onClick={handleRestore} className="flex-1 bg-primary font-bold">Confirm Restore</Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

        </Tabs>
      </div>
    </Shell>
  );
}
