'use client';

import { useState, useEffect } from 'react';
import { Employee } from '@/lib/types';
import { generateId } from '@/lib/storage';

interface EmployeeModalProps {
  employee?: Employee | null;
  onClose: () => void;
  onSave: (employee: Employee) => void;
}

const emptyEmployee: Omit<Employee, 'id'> = {
  name: '',
  position: '',
  department: 'Engineering',
  email: '',
  phone: '',
  salary: 0,
  joinDate: new Date().toISOString().split('T')[0],
  status: 'active',
  manager: '',
};

export default function EmployeeModal({ employee, onClose, onSave }: EmployeeModalProps) {
  const [form, setForm] = useState<Omit<Employee, 'id'>>(emptyEmployee);
  const [errors, setErrors] = useState<Partial<Record<keyof Employee, string>>>({});

  useEffect(() => {
    if (employee) {
      const { id: _, ...rest } = employee;
      void _;
      setForm(rest);
    } else {
      setForm(emptyEmployee);
    }
  }, [employee]);

  const validate = () => {
    const newErrors: Partial<Record<keyof Employee, string>> = {};
    if (!form.name.trim()) newErrors.name = 'Name is required';
    if (!form.email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) newErrors.email = 'Invalid email';
    if (!form.position.trim()) newErrors.position = 'Position is required';
    if (!form.phone.trim()) newErrors.phone = 'Phone is required';
    if (form.salary <= 0) newErrors.salary = 'Salary must be positive';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const id = employee?.id || generateId('emp');
    onSave({ ...form, id });
  };

  const field = (
    key: keyof typeof form,
    label: string,
    type = 'text',
    options?: string[]
  ) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {options ? (
        <select
          value={form[key] as string}
          onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        >
          {options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          value={form[key] as string | number}
          onChange={(e) =>
            setForm((f) => ({
              ...f,
              [key]: type === 'number' ? Number(e.target.value) : e.target.value,
            }))
          }
          className={`w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
            errors[key] ? 'border-red-400' : 'border-gray-300'
          }`}
        />
      )}
      {errors[key] && <p className="text-red-500 text-xs mt-1">{errors[key]}</p>}
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900">
            {employee ? 'Edit Employee' : 'Add New Employee'}
          </h2>
        </div>
        <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {field('name', 'Full Name')}
          {field('email', 'Email', 'email')}
          {field('phone', 'Phone')}
          {field('position', 'Position')}
          {field('department', 'Department', 'text', ['Engineering', 'Marketing', 'HR', 'Sales'])}
          {field('status', 'Status', 'text', ['active', 'on leave', 'terminated'])}
          {field('salary', 'Salary', 'number')}
          {field('joinDate', 'Join Date', 'date')}
          {field('manager', 'Manager')}

          <div className="sm:col-span-2 flex justify-end gap-3 mt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
            >
              {employee ? 'Save Changes' : 'Add Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
