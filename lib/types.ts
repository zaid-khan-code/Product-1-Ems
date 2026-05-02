export interface Employee {
  id: string;
  name: string;
  position: string;
  department: 'Engineering' | 'Marketing' | 'HR' | 'Sales';
  email: string;
  phone: string;
  salary: number;
  joinDate: string;
  status: 'active' | 'on leave' | 'terminated';
  manager: string;
  avatar?: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string;
  checkIn: string;
  checkOut: string;
  hoursWorked: number;
  status: 'present' | 'absent' | 'late';
}

export interface LeaveBalance {
  employeeId: string;
  annual: number;
  sick: number;
  personal: number;
  used: number;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  leaveType: 'annual' | 'sick' | 'personal';
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export type Department = 'Engineering' | 'Marketing' | 'HR' | 'Sales';
export type UserRole = 'admin' | 'manager';
