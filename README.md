# Employee Management System (EMS)

A comprehensive, modern Employee Management System built with Next.js 14, TypeScript, and Tailwind CSS. All data is persisted using localStorage — no backend required.

## 🚀 Features

### Dashboard
- Total employee count and department headcount breakdown
- New hires this month tracking
- Status overview (active / on leave / terminated)
- Recent employees list

### Employee Management
- Full employee directory with search and filters
- Filter by department (Engineering, Marketing, HR, Sales) and status
- Add, edit, and delete employees with form validation
- Role-based view toggle (Admin vs Manager) — admins see salary and can edit/delete

### Attendance Tracking
- Per-employee attendance records for the last 30 days
- Check-in / check-out times (weekdays only)
- Summary statistics: present, late, absent, avg hours/day

### Leave Management
- Submit leave requests (annual / sick / personal)
- View all requests with status filter (pending / approved / rejected)
- Approve or reject pending requests (admin role)
- Leave balance table per employee
- Calendar view showing approved leave dates for current month

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Data Persistence**: localStorage (client-side only)

## 📦 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
git clone <repository-url>
cd Product-1-Ems
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

## 📁 Project Structure

```
├── app/
│   ├── layout.tsx          # Root layout with navigation
│   ├── page.tsx            # Dashboard
│   ├── employees/
│   │   └── page.tsx        # Employee management
│   ├── attendance/
│   │   └── page.tsx        # Attendance tracking
│   └── leave/
│       └── page.tsx        # Leave management
├── components/
│   ├── Navigation.tsx      # Sidebar navigation
│   ├── Dashboard/
│   │   ├── StatsCard.tsx
│   │   └── DepartmentChart.tsx
│   └── Employees/
│       └── EmployeeModal.tsx
├── lib/
│   ├── types.ts            # TypeScript interfaces
│   ├── data.ts             # Mock data generation (50 employees)
│   └── storage.ts          # localStorage CRUD utilities
└── public/
```

## 📊 Mock Data

The system is pre-seeded with:
- **50 employees** across 4 departments
- **Attendance records** for the last 30 days (weekdays only, with realistic check-in/out times)
- **Leave requests** with a mix of pending, approved, and rejected statuses
- **Leave balances** for each employee

Data is generated once and stored in localStorage. Clear your browser's localStorage to reset the data.

## 🔐 Role-Based Access

Use the **Role toggle** button (visible on Employees and Leave pages) to switch between:
- **👑 Admin**: Full access — add, edit, delete employees; approve/reject leave
- **👤 Manager**: Read-only view — salary columns hidden, no edit/delete actions
