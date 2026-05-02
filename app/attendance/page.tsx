'use client';

import { useEffect, useState } from 'react';
import { Employee, AttendanceRecord } from '@/lib/types';
import { initializeData, getEmployees, getAttendance } from '@/lib/storage';

function StatusBadge({ status }: { status: string }) {
  const classes: Record<string, string> = {
    present: 'bg-green-100 text-green-800',
    late: 'bg-yellow-100 text-yellow-800',
    absent: 'bg-red-100 text-red-800',
  };
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${classes[status] || 'bg-gray-100 text-gray-800'}`}>
      {status}
    </span>
  );
}

export default function AttendancePage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string>('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    initializeData();
    const emps = getEmployees();
    const att = getAttendance();
    setEmployees(emps);
    setAttendance(att);
    if (emps.length > 0) setSelectedEmployee(emps[0].id);
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    );
  }

  const employeeRecords = attendance.filter((a) => a.employeeId === selectedEmployee);
  const sorted = [...employeeRecords].sort((a, b) => b.date.localeCompare(a.date));

  const present = employeeRecords.filter((r) => r.status === 'present').length;
  const late = employeeRecords.filter((r) => r.status === 'late').length;
  const absent = employeeRecords.filter((r) => r.status === 'absent').length;
  const avgHours =
    employeeRecords.filter((r) => r.hoursWorked > 0).reduce((sum, r) => sum + r.hoursWorked, 0) /
    (present + late || 1);

  const selectedEmp = employees.find((e) => e.id === selectedEmployee);

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Attendance</h2>
        <p className="text-gray-500 mt-1">Last 30 days attendance records</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100 mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Select Employee</label>
        <select
          value={selectedEmployee}
          onChange={(e) => setSelectedEmployee(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full max-w-sm focus:ring-2 focus:ring-indigo-500"
        >
          {employees.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {emp.name} — {emp.department}
            </option>
          ))}
        </select>
      </div>

      {selectedEmp && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100 text-center">
              <p className="text-2xl font-bold text-green-600">{present}</p>
              <p className="text-xs text-gray-500 mt-1">Present</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100 text-center">
              <p className="text-2xl font-bold text-yellow-600">{late}</p>
              <p className="text-xs text-gray-500 mt-1">Late</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100 text-center">
              <p className="text-2xl font-bold text-red-600">{absent}</p>
              <p className="text-xs text-gray-500 mt-1">Absent</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100 text-center">
              <p className="text-2xl font-bold text-indigo-600">{avgHours.toFixed(1)}h</p>
              <p className="text-xs text-gray-500 mt-1">Avg Hours/Day</p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
            <div className="p-4 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900">
                Attendance Records — {selectedEmp.name}
              </h3>
            </div>
            {sorted.length === 0 ? (
              <div className="text-center py-12 text-gray-500">No records found</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr className="text-left text-gray-500">
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Check In</th>
                    <th className="px-4 py-3 font-medium">Check Out</th>
                    <th className="px-4 py-3 font-medium">Hours Worked</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {sorted.map((record) => (
                    <tr key={record.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-900">{record.date}</td>
                      <td className="px-4 py-3 text-gray-600">{record.checkIn || '—'}</td>
                      <td className="px-4 py-3 text-gray-600">{record.checkOut || '—'}</td>
                      <td className="px-4 py-3 text-gray-600">
                        {record.hoursWorked > 0 ? `${record.hoursWorked}h` : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={record.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}
