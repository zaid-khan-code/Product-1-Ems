'use client';

import { useEffect, useState, useCallback } from 'react';
import { Employee, LeaveRequest, LeaveBalance } from '@/lib/types';
import {
  initializeData,
  getEmployees,
  getLeaveRequests,
  getLeaveBalances,
  saveLeaveRequest,
  updateLeaveRequestStatus,
  generateId,
} from '@/lib/storage';

function StatusBadge({ status }: { status: string }) {
  const classes: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
  };
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${classes[status] || 'bg-gray-100 text-gray-800'}`}>
      {status}
    </span>
  );
}

export default function LeavePage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string>('');
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'requests' | 'balances' | 'calendar'>('requests');
  const [role, setRole] = useState<'admin' | 'manager'>('admin');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [mounted, setMounted] = useState(false);

  const [form, setForm] = useState({
    employeeId: '',
    leaveType: 'annual' as 'annual' | 'sick' | 'personal',
    startDate: '',
    endDate: '',
    reason: '',
  });

  const loadData = useCallback(() => {
    const emps = getEmployees();
    setEmployees(emps);
    setRequests(getLeaveRequests());
    setBalances(getLeaveBalances());
    if (emps.length > 0 && !selectedEmployee) setSelectedEmployee(emps[0].id);
  }, [selectedEmployee]);

  useEffect(() => {
    initializeData();
    loadData();
    setMounted(true);
  }, [loadData]);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    );
  }

  const handleSubmitLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.employeeId || !form.startDate || !form.endDate || !form.reason) return;

    const emp = employees.find((e) => e.id === form.employeeId);
    if (!emp) return;

    const start = new Date(form.startDate);
    const end = new Date(form.endDate);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    const request: LeaveRequest = {
      id: generateId('leave'),
      employeeId: form.employeeId,
      employeeName: emp.name,
      department: emp.department,
      leaveType: form.leaveType,
      startDate: form.startDate,
      endDate: form.endDate,
      days,
      reason: form.reason,
      status: 'pending',
      submittedAt: new Date().toISOString(),
    };

    saveLeaveRequest(request);
    loadData();
    setShowForm(false);
    setForm({ employeeId: '', leaveType: 'annual', startDate: '', endDate: '', reason: '' });
  };

  const handleReview = (id: string, status: 'approved' | 'rejected') => {
    updateLeaveRequestStatus(id, status, 'Admin');
    loadData();
  };

  const filteredRequests = requests.filter((r) =>
    statusFilter === 'all' ? true : r.status === statusFilter
  );

  const approvedLeaves = requests.filter((r) => r.status === 'approved');
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDay = new Date(currentYear, currentMonth, 1).getDay();

  const leaveDates = new Set<string>();
  approvedLeaves.forEach((r) => {
    const start = new Date(r.startDate);
    const end = new Date(r.endDate);
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        leaveDates.add(d.getDate().toString());
      }
    }
  });

  const tabs = [
    { key: 'requests', label: 'Leave Requests' },
    { key: 'balances', label: 'Leave Balances' },
    { key: 'calendar', label: 'Calendar' },
  ] as const;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Leave Management</h2>
          <p className="text-gray-500 mt-1">Manage employee leave requests and balances</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setRole(role === 'admin' ? 'manager' : 'admin')}
            className={`px-3 py-1.5 text-xs font-medium rounded-full border ${
              role === 'admin'
                ? 'bg-indigo-100 text-indigo-800 border-indigo-200'
                : 'bg-gray-100 text-gray-700 border-gray-200'
            }`}
          >
            Role: {role === 'admin' ? '👑 Admin' : '👤 Manager'}
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700"
          >
            + Request Leave
          </button>
        </div>
      </div>

      <div className="flex border-b border-gray-200 mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${
              activeTab === tab.key
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'requests' && (
        <div>
          <div className="flex gap-3 mb-4">
            {['all', 'pending', 'approved', 'rejected'].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 text-xs font-medium rounded-full ${
                  statusFilter === s
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
            {filteredRequests.length === 0 ? (
              <div className="text-center py-12 text-gray-500">No leave requests found</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr className="text-left text-gray-500">
                    <th className="px-4 py-3 font-medium">Employee</th>
                    <th className="px-4 py-3 font-medium">Department</th>
                    <th className="px-4 py-3 font-medium">Type</th>
                    <th className="px-4 py-3 font-medium">Dates</th>
                    <th className="px-4 py-3 font-medium">Days</th>
                    <th className="px-4 py-3 font-medium">Reason</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    {role === 'admin' && <th className="px-4 py-3 font-medium">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-900">{req.employeeName}</td>
                      <td className="px-4 py-3 text-gray-600">{req.department}</td>
                      <td className="px-4 py-3 text-gray-600 capitalize">{req.leaveType}</td>
                      <td className="px-4 py-3 text-gray-600 text-xs">
                        {req.startDate} → {req.endDate}
                      </td>
                      <td className="px-4 py-3 text-gray-600">{req.days}</td>
                      <td className="px-4 py-3 text-gray-600 max-w-xs truncate">{req.reason}</td>
                      <td className="px-4 py-3"><StatusBadge status={req.status} /></td>
                      {role === 'admin' && (
                        <td className="px-4 py-3">
                          {req.status === 'pending' && (
                            <div className="flex gap-1">
                              <button
                                onClick={() => handleReview(req.id, 'approved')}
                                className="text-green-600 hover:text-green-800 text-xs font-medium px-2 py-1 rounded hover:bg-green-50"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleReview(req.id, 'rejected')}
                                className="text-red-500 hover:text-red-700 text-xs font-medium px-2 py-1 rounded hover:bg-red-50"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {activeTab === 'balances' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr className="text-left text-gray-500">
                <th className="px-4 py-3 font-medium">Employee</th>
                <th className="px-4 py-3 font-medium">Department</th>
                <th className="px-4 py-3 font-medium">Annual Leave</th>
                <th className="px-4 py-3 font-medium">Sick Leave</th>
                <th className="px-4 py-3 font-medium">Personal Leave</th>
                <th className="px-4 py-3 font-medium">Used</th>
                <th className="px-4 py-3 font-medium">Total Available</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {balances.map((balance) => {
                const emp = employees.find((e) => e.id === balance.employeeId);
                if (!emp) return null;
                const total = balance.annual + balance.sick + balance.personal - balance.used;
                return (
                  <tr key={balance.employeeId} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{emp.name}</td>
                    <td className="px-4 py-3 text-gray-600">{emp.department}</td>
                    <td className="px-4 py-3 text-gray-600">{balance.annual} days</td>
                    <td className="px-4 py-3 text-gray-600">{balance.sick} days</td>
                    <td className="px-4 py-3 text-gray-600">{balance.personal} days</td>
                    <td className="px-4 py-3 text-red-600">{balance.used} days</td>
                    <td className="px-4 py-3 font-semibold text-indigo-600">{total} days</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'calendar' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {new Date(currentYear, currentMonth).toLocaleString('default', { month: 'long', year: 'numeric' })}
          </h3>
          <p className="text-sm text-gray-500 mb-4">Highlighted dates have approved leaves</p>
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-gray-500 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-2">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const hasLeave = leaveDates.has(day.toString());
              const isToday = day === now.getDate();
              return (
                <div
                  key={day}
                  className={`py-2 px-1 rounded-lg text-sm font-medium text-center ${
                    hasLeave
                      ? 'bg-indigo-100 text-indigo-800'
                      : isToday
                      ? 'bg-gray-900 text-white'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {day}
                </div>
              );
            })}
          </div>
          <div className="flex gap-4 mt-4 text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-indigo-100" />
              <span>Has approved leaves</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-gray-900" />
              <span>Today</span>
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-semibold text-gray-900">Request Leave</h2>
            </div>
            <form onSubmit={handleSubmitLeave} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Employee</label>
                <select
                  value={form.employeeId}
                  onChange={(e) => setForm((f) => ({ ...f, employeeId: e.target.value }))}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Select employee...</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>{emp.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type</label>
                <select
                  value={form.leaveType}
                  onChange={(e) => setForm((f) => ({ ...f, leaveType: e.target.value as 'annual' | 'sick' | 'personal' }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="annual">Annual</option>
                  <option value="sick">Sick</option>
                  <option value="personal">Personal</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                    required
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                  <input
                    type="date"
                    value={form.endDate}
                    onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
                    required
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                <textarea
                  value={form.reason}
                  onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
                  required
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500"
                  placeholder="Brief reason for leave..."
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
