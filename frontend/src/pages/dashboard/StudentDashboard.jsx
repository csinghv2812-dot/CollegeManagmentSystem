import React from "react";
import { CalendarCheck, Award, TrendingUp, Wallet } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import { StatCard } from "../../components/common/Card";
import { CardSkeleton } from "../../components/common/Skeleton";
import { useFetch } from "../../hooks/useFetch";
import { dashboardApi } from "../../api/dashboardApi";
import { formatCurrency, formatPercentage } from "../../utils/formatters";

const StudentDashboard = () => {
  const { data: stats, loading } = useFetch(() => dashboardApi.getStudentStats(), []);

  const cards = [
    {
      label: "Attendance Rate",
      value: formatPercentage(stats?.attendanceRate ?? 0),
      icon: CalendarCheck,
      accent: "emerald",
    },
    { label: "Average Score", value: formatPercentage(stats?.avgScore ?? 0), icon: Award, accent: "brand" },
    { label: "CGPA", value: Number(stats?.cgpa ?? 0).toFixed(2), icon: TrendingUp, accent: "brand" },
    {
      label: "Pending Fees",
      value: formatCurrency(stats?.pendingFees ?? 0),
      icon: Wallet,
      accent: "amber",
    },
  ];

  return (
    <div>
      <PageHeader title="Student Dashboard" subtitle="Your academic performance at a glance" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
          : cards.map((card) => (
              <StatCard key={card.label} label={card.label} value={card.value} icon={card.icon} accent={card.accent} />
            ))}
      </div>
    </div>
  );
};

export default StudentDashboard;
