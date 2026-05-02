import { Employee, AttendanceRecord, LeaveBalance, LeaveRequest } from './types';
import { generateEmployees, generateAttendance, generateLeaveBalances, generateLeaveRequests } from './data';

const KEYS = {
  EMPLOYEES: 'ems_employees',
  ATTENDANCE: 'ems_attendance',
  LEAVE_BALANCES: 'ems_leave_balances',
  LEAVE_REQUESTS: 'ems_leave_requests',
  INITIALIZED: 'ems_initialized',
};

function isClient(): boolean {
  return typeof window !== 'undefined';
}

export function initializeData(): void {
  if (!isClient()) return;
  if (localStorage.getItem(KEYS.INITIALIZED)) return;

  const employees = generateEmployees();
  const attendance = generateAttendance(employees);
  const leaveBalances = generateLeaveBalances(employees);
  const leaveRequests = generateLeaveRequests(employees);

  localStorage.setItem(KEYS.EMPLOYEES, JSON.stringify(employees));
  localStorage.setItem(KEYS.ATTENDANCE, JSON.stringify(attendance));
  localStorage.setItem(KEYS.LEAVE_BALANCES, JSON.stringify(leaveBalances));
  localStorage.setItem(KEYS.LEAVE_REQUESTS, JSON.stringify(leaveRequests));
  localStorage.setItem(KEYS.INITIALIZED, 'true');
}

export function getEmployees(): Employee[] {
  if (!isClient()) return [];
  const data = localStorage.getItem(KEYS.EMPLOYEES);
  return data ? JSON.parse(data) : [];
}

export function saveEmployee(employee: Employee): void {
  const employees = getEmployees();
  const index = employees.findIndex((e) => e.id === employee.id);
  if (index >= 0) {
    employees[index] = employee;
  } else {
    employees.push(employee);
  }
  localStorage.setItem(KEYS.EMPLOYEES, JSON.stringify(employees));
}

export function deleteEmployee(id: string): void {
  const employees = getEmployees().filter((e) => e.id !== id);
  localStorage.setItem(KEYS.EMPLOYEES, JSON.stringify(employees));
}

export function getAttendance(): AttendanceRecord[] {
  if (!isClient()) return [];
  const data = localStorage.getItem(KEYS.ATTENDANCE);
  return data ? JSON.parse(data) : [];
}

export function getAttendanceByEmployee(employeeId: string): AttendanceRecord[] {
  return getAttendance().filter((a) => a.employeeId === employeeId);
}

export function getLeaveBalances(): LeaveBalance[] {
  if (!isClient()) return [];
  const data = localStorage.getItem(KEYS.LEAVE_BALANCES);
  return data ? JSON.parse(data) : [];
}

export function getLeaveBalance(employeeId: string): LeaveBalance | undefined {
  return getLeaveBalances().find((b) => b.employeeId === employeeId);
}

export function getLeaveRequests(): LeaveRequest[] {
  if (!isClient()) return [];
  const data = localStorage.getItem(KEYS.LEAVE_REQUESTS);
  return data ? JSON.parse(data) : [];
}

export function saveLeaveRequest(request: LeaveRequest): void {
  const requests = getLeaveRequests();
  const index = requests.findIndex((r) => r.id === request.id);
  if (index >= 0) {
    requests[index] = request;
  } else {
    requests.push(request);
  }
  localStorage.setItem(KEYS.LEAVE_REQUESTS, JSON.stringify(requests));
}

export function updateLeaveRequestStatus(
  id: string,
  status: 'approved' | 'rejected',
  reviewedBy: string
): void {
  const requests = getLeaveRequests();
  const index = requests.findIndex((r) => r.id === id);
  if (index >= 0) {
    requests[index] = {
      ...requests[index],
      status,
      reviewedBy,
      reviewedAt: new Date().toISOString(),
    };
    localStorage.setItem(KEYS.LEAVE_REQUESTS, JSON.stringify(requests));
  }
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}
