'use client';

interface DepartmentData {
  department: string;
  count: number;
  color: string;
}

interface DepartmentChartProps {
  data: DepartmentData[];
  total: number;
}

export default function DepartmentChart({ data, total }: DepartmentChartProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Department Headcount</h3>
      <div className="space-y-4">
        {data.map((dept) => (
          <div key={dept.department}>
            <div className="flex justify-between text-sm mb-1">
              <span className="font-medium text-gray-700">{dept.department}</span>
              <span className="text-gray-500">{dept.count} employees</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2.5">
              <div
                className={`h-2.5 rounded-full ${dept.color}`}
                style={{ width: `${total > 0 ? (dept.count / total) * 100 : 0}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
