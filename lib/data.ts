import { Employee, AttendanceRecord, LeaveBalance, LeaveRequest } from './types';

const firstNames = ['James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda', 'William', 'Barbara',
  'David', 'Susan', 'Richard', 'Jessica', 'Joseph', 'Sarah', 'Thomas', 'Karen', 'Charles', 'Lisa',
  'Christopher', 'Nancy', 'Daniel', 'Betty', 'Matthew', 'Margaret', 'Anthony', 'Sandra', 'Mark', 'Ashley',
  'Donald', 'Dorothy', 'Steven', 'Kimberly', 'Paul', 'Emily', 'Andrew', 'Donna', 'Joshua', 'Michelle',
  'Kenneth', 'Carol', 'Kevin', 'Amanda', 'Brian', 'Melissa', 'George', 'Deborah', 'Timothy', 'Stephanie'];

const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
  'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
  'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson',
  'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
  'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell', 'Carter', 'Roberts'];

const departmentPositions: Record<string, string[]> = {
  Engineering: ['Software Engineer', 'Senior Engineer', 'Lead Engineer', 'Engineering Manager'],
  Marketing: ['Marketing Specialist', 'Marketing Manager', 'Content Creator', 'SEO Specialist'],
  HR: ['HR Specialist', 'HR Manager', 'Recruiter', 'Training Coordinator'],
  Sales: ['Sales Representative', 'Senior Sales Rep', 'Account Manager', 'Sales Manager'],
};

const departments = ['Engineering', 'Marketing', 'HR', 'Sales'] as const;
const statuses = ['active', 'active', 'active', 'active', 'on leave', 'terminated'] as const;

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomItem<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateJoinDate(index: number): string {
  const now = new Date();
  const daysAgo = index < 5 ? randomBetween(1, 28) : randomBetween(30, 1095);
  const date = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
  return date.toISOString().split('T')[0];
}

function salaryForPosition(position: string): number {
  const salaries: Record<string, [number, number]> = {
    'Software Engineer': [80000, 110000],
    'Senior Engineer': [110000, 150000],
    'Lead Engineer': [140000, 180000],
    'Engineering Manager': [160000, 200000],
    'Marketing Specialist': [55000, 75000],
    'Marketing Manager': [80000, 110000],
    'Content Creator': [50000, 70000],
    'SEO Specialist': [55000, 75000],
    'HR Specialist': [50000, 70000],
    'HR Manager': [75000, 100000],
    'Recruiter': [55000, 80000],
    'Training Coordinator': [50000, 68000],
    'Sales Representative': [50000, 70000],
    'Senior Sales Rep': [70000, 95000],
    'Account Manager': [80000, 110000],
    'Sales Manager': [100000, 140000],
  };
  const range = salaries[position] || [50000, 80000];
  return randomBetween(range[0], range[1]);
}

export function generateEmployees(): Employee[] {
  const managers: Record<string, string> = {
    Engineering: 'Alex Thompson',
    Marketing: 'Sarah Johnson',
    HR: 'Michael Chen',
    Sales: 'Emily Rodriguez',
  };

  const employees: Employee[] = [];
  for (let i = 0; i < 50; i++) {
    const firstName = firstNames[i];
    const lastName = lastNames[i];
    const name = `${firstName} ${lastName}`;
    const department = departments[Math.floor(i / 12.5)] as typeof departments[number];
    const positions = departmentPositions[department];
    const position = positions[i % positions.length];
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@company.com`;
    const phone = `+1 (${randomBetween(200, 999)}) ${randomBetween(200, 999)}-${randomBetween(1000, 9999)}`;
    const salary = salaryForPosition(position);
    const joinDate = generateJoinDate(i);
    const status = statuses[randomBetween(0, statuses.length - 1)] as 'active' | 'on leave' | 'terminated';
    const manager = managers[department];

    employees.push({
      id: `emp-${String(i + 1).padStart(3, '0')}`,
      name,
      position,
      department,
      email,
      phone,
      salary,
      joinDate,
      status,
      manager,
    });
  }
  return employees;
}

export function generateAttendance(employees: Employee[]): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  const now = new Date();

  employees.forEach((emp) => {
    for (let d = 0; d < 30; d++) {
      const date = new Date(now.getTime() - d * 24 * 60 * 60 * 1000);
      const dayOfWeek = date.getDay();
      if (dayOfWeek === 0 || dayOfWeek === 6) continue;

      const dateStr = date.toISOString().split('T')[0];
      const absent = Math.random() < 0.05;
      const late = !absent && Math.random() < 0.1;

      if (absent) {
        records.push({
          id: `att-${emp.id}-${dateStr}`,
          employeeId: emp.id,
          date: dateStr,
          checkIn: '',
          checkOut: '',
          hoursWorked: 0,
          status: 'absent',
        });
      } else {
        const checkInHour = late ? randomBetween(9, 10) : randomBetween(8, 9);
        const checkInMin = randomBetween(0, 59);
        const checkOutHour = randomBetween(17, 19);
        const checkOutMin = randomBetween(0, 59);
        const hoursWorked = checkOutHour - checkInHour + (checkOutMin - checkInMin) / 60;

        records.push({
          id: `att-${emp.id}-${dateStr}`,
          employeeId: emp.id,
          date: dateStr,
          checkIn: `${String(checkInHour).padStart(2, '0')}:${String(checkInMin).padStart(2, '0')}`,
          checkOut: `${String(checkOutHour).padStart(2, '0')}:${String(checkOutMin).padStart(2, '0')}`,
          hoursWorked: Math.round(hoursWorked * 10) / 10,
          status: late ? 'late' : 'present',
        });
      }
    }
  });
  return records;
}

export function generateLeaveBalances(employees: Employee[]): LeaveBalance[] {
  return employees.map((emp) => ({
    employeeId: emp.id,
    annual: randomBetween(10, 20),
    sick: randomBetween(5, 10),
    personal: randomBetween(2, 5),
    used: randomBetween(0, 8),
  }));
}

export function generateLeaveRequests(employees: Employee[]): LeaveRequest[] {
  const requests: LeaveRequest[] = [];
  const leaveTypes = ['annual', 'sick', 'personal'] as const;
  const statuses = ['pending', 'approved', 'rejected'] as const;
  const reasons = [
    'Family vacation', 'Medical appointment', 'Personal errands', 'Home repair',
    'Sick leave', 'Mental health day', 'Family emergency', 'Wedding', 'Moving', 'Travel'
  ];

  const now = new Date();
  let reqCount = 0;

  employees.slice(0, 30).forEach((emp) => {
    const numRequests = randomBetween(1, 3);
    for (let r = 0; r < numRequests; r++) {
      const daysAgo = randomBetween(-10, 60);
      const startDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      const days = randomBetween(1, 5);
      const endDate = new Date(startDate.getTime() + days * 24 * 60 * 60 * 1000);
      const status = statuses[randomBetween(0, 2)];

      requests.push({
        id: `leave-${String(++reqCount).padStart(3, '0')}`,
        employeeId: emp.id,
        employeeName: emp.name,
        department: emp.department,
        leaveType: randomItem(leaveTypes),
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
        days,
        reason: randomItem(reasons),
        status,
        submittedAt: new Date(startDate.getTime() - randomBetween(1, 7) * 24 * 60 * 60 * 1000).toISOString(),
        reviewedBy: status !== 'pending' ? 'Admin' : undefined,
        reviewedAt: status !== 'pending' ? new Date().toISOString() : undefined,
      });
    }
  });
  return requests;
}
