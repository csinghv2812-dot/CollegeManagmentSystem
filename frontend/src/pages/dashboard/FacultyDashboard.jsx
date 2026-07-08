import React from "react";
import { Layers, GraduationCap, CalendarClock, CalendarCheck } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import { StatCard } from "../../components/common/Card";
import { CardSkeleton } from "../../components/common/Skeleton";
import { useFetch } from "../../hooks/useFetch";
import { dashboardApi } from "../../api/dashboardApi";
import { formatPercentage } from "../../utils/formatters";

const FacultyDashboard = () => {
  const { data: stats, loading } = useFetch(() => dashboardApi.getFacultyStats(), []);

  const cards = [
    { label: "Subjects Assigned", value: stats?.subjectCount ?? 0, icon: Layers, accent: "brand" },
    { label: "Total Students", value: stats?.studentCount ?? 0, icon: GraduationCap, accent: "brand" },
    { label: "Classes Today", value: stats?.classesToday ?? 0, icon: CalendarClock, accent: "amber" },
    {
      label: "Attendance Rate",
      value: formatPercentage(stats?.attendanceRate ?? 0),
      icon: CalendarCheck,
      accent: "emerald",
    },
  ];

  return (
    <div>
      <PageHeader title="Faculty Dashboard" subtitle="Your subjects and classes at a glance" />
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

export default FacultyDashboard;
