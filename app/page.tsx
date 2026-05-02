'use client';

import { useEffect, useState } from 'react';
import { initializeData, getEmployees } from '@/lib/storage';
import { Employee } from '@/lib/types';
import StatsCard from '@/components/Dashboard/StatsCard';
import DepartmentChart from '@/components/Dashboard/DepartmentChart';

const deptColors: Record<string, string> = {
  Engineering: 'bg-indigo-500',
  Marketing: 'bg-pink-500',
  HR: 'bg-green-500',
  Sales: 'bg-yellow-500',
};

export default function DashboardPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    initializeData();
    setEmployees(getEmployees());
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    );
  }

  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const newHires = employees.filter((e) => e.joinDate.startsWith(thisMonth)).length;

  const active = employees.filter((e) => e.status === 'active').length;
  const onLeave = employees.filter((e) => e.status === 'on leave').length;
  const terminated = employees.filter((e) => e.status === 'terminated').length;

  const depts = ['Engineering', 'Marketing', 'HR', 'Sales'];
  const deptData = depts.map((d) => ({
    department: d,
    count: employees.filter((e) => e.department === d).length,
    color: deptColors[d],
  }));

  const recentEmployees = [...employees]
    .sort((a, b) => new Date(b.joinDate).getTime() - new Date(a.joinDate).getTime())
    .slice(0, 5);

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-500 mt-1">Welcome back! Here&apos;s what&apos;s happening in your organization.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatsCard title="Total Employees" value={employees.length} icon="👥" color="indigo" subtitle="Across all departments" />
        <StatsCard title="New Hires This Month" value={newHires} icon="🆕" color="blue" subtitle="Joined this month" />
        <StatsCard title="Active Employees" value={active} icon="✅" color="green" subtitle="Currently working" />
        <StatsCard title="On Leave" value={onLeave} icon="🏖️" color="yellow" subtitle="Currently on leave" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <DepartmentChart data={deptData} total={employees.length} />

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Overview</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-green-500 inline-block" />
                <span className="text-sm font-medium text-green-800">Active</span>
              </div>
              <span className="font-bold text-green-800">{active}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-yellow-500 inline-block" />
                <span className="text-sm font-medium text-yellow-800">On Leave</span>
              </div>
              <span className="font-bold text-yellow-800">{onLeave}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500 inline-block" />
                <span className="text-sm font-medium text-red-800">Terminated</span>
              </div>
              <span className="font-bold text-red-800">{terminated}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Employees</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th className="pb-3 font-medium">Name</th>
                <th className="pb-3 font-medium">Department</th>
                <th className="pb-3 font-medium">Position</th>
                <th className="pb-3 font-medium">Join Date</th>
                <th className="pb-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {recentEmployees.map((emp) => (
                <tr key={emp.id} className="hover:bg-gray-50">
                  <td className="py-3 font-medium text-gray-900">{emp.name}</td>
                  <td className="py-3 text-gray-600">{emp.department}</td>
                  <td className="py-3 text-gray-600">{emp.position}</td>
                  <td className="py-3 text-gray-600">{emp.joinDate}</td>
                  <td className="py-3">
                    <StatusBadge status={emp.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const classes: Record<string, string> = {
    active: 'bg-green-100 text-green-800',
    'on leave': 'bg-yellow-100 text-yellow-800',
    terminated: 'bg-red-100 text-red-800',
  };
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${classes[status] || 'bg-gray-100 text-gray-800'}`}>
      {status}
    </span>
  );
}
