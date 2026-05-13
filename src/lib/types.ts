export type Product = {
  id: string;
  name: string;
  image?: string;
  upcCode: string;
  hsnCode: string;
  purchaseAmount: number;
  stock: number;
  reorderPoint: number;
  mrp?: number;
  sellingPrice?: number;
  category?: string;
};

export type StockMovement = {
  id: string;
  productId: string;
  productName: string;
  type: 'IN' | 'OUT';
  quantity: number;
  date: string;
  reason: string;
  totalAmount?: number;
  paidAmount?: number;
  dueAmount?: number;
  payeeName?: string;
};

export type ROStatus = 'Created' | 'Pending' | 'Loaded' | 'FulFilled' | 'Cancel';

export type ROItem = {
  productId: string;
  productName: string;
  upcCode?: string;
  quantity: number;
  filledQuantity?: number;
  boxCount?: number;
};

export type RecommendedOrder = {
  id: string;
  roNumber: string;
  roDate: string;
  dispatchDate: string;
  items: ROItem[];
  shippingCityId: string;
  shippingCityName: string;
  status: ROStatus;
  vehicleNumber?: string;
};

export type ShippingCity = {
  id: string;
  name: string;
  companyName: string;
  address: string;
  gstin: string;
  state: string;
};

export type Expense = {
  id: string;
  date: string;
  amount: number;
  description: string;
  payeeName: string;
};

export type Payment = {
  id: string;
  amount: number;
  date: string;
  referenceNumber: string;
  status: 'Pending' | 'Received';
  note?: string;
};

export type Employee = {
  id: string;
  name: string;
  mobile: string;
  monthlySalary: number;
};

export type AttendanceStatus = 'Present' | 'Absent' | 'Half Day' | 'Leave';

export type Attendance = {
  id: string;
  employeeId: string;
  date: string;
  status: AttendanceStatus;
  note?: string;
};

export type EmployeeTransaction = {
  id: string;
  employeeId: string;
  amount: number;
  type: 'CREDIT' | 'DEBIT'; // CREDIT = Investment, DEBIT = Withdrawal
  date: string;
  description: string;
  category: 'Stock' | 'Expense' | 'Blinkit Settlement' | 'Withdrawal' | 'Salary' | 'Other';
};

export type DashboardStats = {
  totalStockValue: number;
  lowStockCount: number;
  monthlyExpenses: number;
  salesVolume: number;
};

export type Role = 'Dashboard' | 'Inventory' | 'Stock' | 'RO' | 'Shipping Cities' | 'Expenses' | 'Payments' | 'Employees' | 'Reports' | 'Print Barcode' | 'RO Management' | 'Settings Access' | 'Admin Access';

export type User = {
  id: string;
  loginId: string;
  passwordHash: string;
  roles: Role[];
};
