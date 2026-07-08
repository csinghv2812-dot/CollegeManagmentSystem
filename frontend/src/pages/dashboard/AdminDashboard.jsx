import React from "react";
import {
  GraduationCap,
  Users2,
  Building2,
  BookOpen,
  Layers,
  CalendarCheck,
  Wallet,
  IndianRupee,
} from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import { StatCard } from "../../components/common/Card";
import { CardSkeleton } from "../../components/common/Skeleton";
import { useFetch } from "../../hooks/useFetch";
import { dashboardApi } from "../../api/dashboardApi";
import { formatCurrency, formatPercentage } from "../../utils/formatters";

const AdminDashboard = () => {
  const { data: stats, loading } = useFetch(() => dashboardApi.getAdminStats(), []);

  const cards = [
    { label: "Total Students", value: stats?.totalStudents ?? 0, icon: GraduationCap, accent: "brand" },
    { label: "Total Faculty", value: stats?.totalFaculty ?? 0, icon: Users2, accent: "brand" },
    { label: "Departments", value: stats?.totalDepartments ?? 0, icon: Building2, accent: "brand" },
    { label: "Courses", value: stats?.totalCourses ?? 0, icon: BookOpen, accent: "brand" },
    { label: "Subjects", value: stats?.totalSubjects ?? 0, icon: Layers, accent: "brand" },
    {
      label: "Attendance Rate",
      value: formatPercentage(stats?.attendanceRate ?? 0),
      icon: CalendarCheck,
      accent: "emerald",
    },
    {
      label: "Pending Fees",
      value: formatCurrency(stats?.pendingFees ?? 0),
      icon: Wallet,
      accent: "amber",
    },
    {
      label: "Total Revenue",
      value: formatCurrency(stats?.totalRevenue ?? 0),
      icon: IndianRupee,
      accent: "emerald",
    },
  ];

  return (
    <div>
      <PageHeader title="Admin Dashboard" subtitle="Overview of the entire institution" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)
          : cards.map((card) => (
              <StatCard key={card.label} label={card.label} value={card.value} icon={card.icon} accent={card.accent} />
            ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
