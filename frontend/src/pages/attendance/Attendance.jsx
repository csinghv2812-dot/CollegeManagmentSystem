import React, { useEffect, useMemo, useState } from "react";
import { Save, Trash2 } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import { Card, StatCard } from "../../components/common/Card";
import Table from "../../components/common/Table";
import Select from "../../components/common/Select";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import Badge from "../../components/common/Badge";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import EmptyState from "../../components/common/EmptyState";
import { CardSkeleton } from "../../components/common/Skeleton";
import { useFetch } from "../../hooks/useFetch";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../context/ToastContext";
import { attendanceApi } from "../../api/attendanceApi";
import { subjectApi } from "../../api/subjectApi";
import { studentApi } from "../../api/studentApi";
import { facultyApi } from "../../api/facultyApi";
import { ATTENDANCE_STATUSES, ROLES } from "../../utils/constants";
import { formatDate, formatPercentage } from "../../utils/formatters";

const todayISO = () => new Date().toISOString().slice(0, 10);

// ---------- Admin / Faculty view ----------
const StaffAttendanceView = ({ isAdmin, myFacultyId }) => {
  const { toast } = useToast();
  const { data: allSubjects } = useFetch(() => subjectApi.getAll(), []);
  const { data: allStudents } = useFetch(() => studentApi.getAll(), []);
  const { data: records, loading, refetch } = useFetch(() => attendanceApi.getAll(), []);
  const { data: stats } = useFetch(() => attendanceApi.getStats(), []);

  const subjects = useMemo(() => {
    if (isAdmin) return allSubjects || [];
    return (allSubjects || []).filter((s) => s.facultyId === myFacultyId);
  }, [allSubjects, isAdmin, myFacultyId]);

  const subjectOptions = useMemo(
    () => subjects.map((s) => ({ value: s.subjectId, label: `${s.subjectName} (${s.subjectCode})` })),
    [subjects]
  );

  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [rosterStatus, setRosterStatus] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const selectedSubject = subjects.find((s) => s.subjectId === Number(selectedSubjectId));

  const roster = useMemo(() => {
    if (!selectedSubject) return [];
    return (allStudents || []).filter((s) => s.courseId === selectedSubject.courseId);
  }, [allStudents, selectedSubject]);

  // Pre-fill roster statuses with existing records for the chosen subject+date
  useEffect(() => {
    if (!selectedSubject) {
      setRosterStatus({});
      return;
    }
    const existing = {};
    (records || []).forEach((rec) => {
      if (rec.subjectId === selectedSubject.subjectId && rec.date === selectedDate) {
        existing[rec.studentId] = rec.status;
      }
    });
    const next = {};
    roster.forEach((student) => {
      next[student.studentId] = existing[student.studentId] || "Present";
    });
    setRosterStatus(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSubject, selectedDate, roster]);

  const handleSaveRoster = async () => {
    if (!selectedSubject || roster.length === 0) return;
    setSaving(true);
    try {
      await Promise.all(
        roster.map((student) =>
          attendanceApi.mark({
            date: selectedDate,
            status: rosterStatus[student.studentId] || "Present",
            studentId: student.studentId,
            subjectId: selectedSubject.subjectId,
          })
        )
      );
      toast.success("Attendance saved successfully");
      refetch();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save attendance");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await attendanceApi.delete(deleteTarget.attendanceId);
      toast.success("Attendance record deleted");
      setDeleteTarget(null);
      refetch();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete record");
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: "date", header: "Date", sortable: true, render: (row) => formatDate(row.date) },
    { key: "Student.rollNo", header: "Roll No", render: (row) => row.Student?.rollNo || "—" },
    { key: "Student.enrollmentNo", header: "Enrollment No", render: (row) => row.Student?.enrollmentNo || "—" },
    { key: "Subject.subjectName", header: "Subject", render: (row) => row.Subject?.subjectName || "—" },
    {
      key: "status",
      header: "Status",
      render: (row) => <Badge status={row.status}>{row.status}</Badge>,
    },
    ...(isAdmin
      ? [
          {
            key: "actions",
            header: "",
            className: "text-right",
            render: (row) => (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(row)}
                  className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                  aria-label="Delete record"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div>
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {!stats ? (
          Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          <>
            <StatCard label="Overall Attendance Rate" value={formatPercentage(stats.overallRate ?? 0)} accent="emerald" />
            <StatCard label="Present Today" value={stats.presentToday ?? 0} accent="brand" />
            <StatCard label="Absent Today" value={stats.absentToday ?? 0} accent="rose" />
          </>
        )}
      </div>

      <Card title="Mark Attendance" className="mb-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Select
            label="Subject"
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            options={subjectOptions}
            placeholder="Select a subject…"
          />
          <Input
            label="Date"
            type="date"
            max={todayISO()}
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
          <div className="flex items-end">
            <Button icon={Save} onClick={handleSaveRoster} loading={saving} disabled={!selectedSubject || roster.length === 0} className="w-full">
              Save Attendance
            </Button>
          </div>
        </div>

        {selectedSubject && roster.length === 0 && (
          <EmptyState title="No students found" message="No students are enrolled in this subject's course." />
        )}

        {selectedSubject && roster.length > 0 && (
          <div className="mt-5 divide-y divide-slate-100 rounded-lg border border-slate-200">
            {roster.map((student) => (
              <div key={student.studentId} className="flex items-center justify-between gap-4 px-4 py-2.5">
                <div>
                  <p className="text-sm font-medium text-slate-700">{student.User?.fullName || student.rollNo}</p>
                  <p className="text-xs text-slate-400">{student.rollNo}</p>
                </div>
                <div className="flex gap-1.5">
                  {ATTENDANCE_STATUSES.map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setRosterStatus((prev) => ({ ...prev, [student.studentId]: status }))}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        rosterStatus[student.studentId] === status
                          ? status === "Present"
                            ? "bg-emerald-600 text-white"
                            : status === "Absent"
                            ? "bg-rose-600 text-white"
                            : "bg-amber-500 text-white"
                          : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card title="Attendance Records">
        <div className="-mx-5 -mb-5">
          <Table
            columns={columns}
            data={records || []}
            loading={loading}
            searchFields={["Student.rollNo", "Student.enrollmentNo", "Subject.subjectName"]}
            rowKey={(row) => row.attendanceId}
            emptyTitle="No attendance recorded yet"
          />
        </div>
      </Card>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Attendance Record"
        message="Are you sure you want to delete this attendance record? This action cannot be undone."
        confirmLabel="Delete"
      />
    </div>
  );
};

// ---------- Student view ----------
const StudentAttendanceView = ({ myStudentId }) => {
  const { data: records, loading } = useFetch(
    () => studentApi.getAttendance(myStudentId),
    [myStudentId],
    { enabled: Boolean(myStudentId) }
  );

  const summary = useMemo(() => {
    const list = records || [];
    const total = list.length;
    const present = list.filter((r) => r.status === "Present").length;
    const absent = list.filter((r) => r.status === "Absent").length;
    const leave = list.filter((r) => r.status === "Leave").length;
    const rate = total > 0 ? (present / total) * 100 : 0;
    return { total, present, absent, leave, rate };
  }, [records]);

  const columns = [
    { key: "date", header: "Date", sortable: true, render: (row) => formatDate(row.date) },
    { key: "Subject.subjectName", header: "Subject", render: (row) => row.Subject?.subjectName || "—" },
    { key: "Subject.subjectCode", header: "Code", render: (row) => row.Subject?.subjectCode || "—" },
    {
      key: "status",
      header: "Status",
      render: (row) => <Badge status={row.status}>{row.status}</Badge>,
    },
  ];

  return (
    <div>
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          <>
            <StatCard label="Attendance Rate" value={formatPercentage(summary.rate)} accent="emerald" />
            <StatCard label="Present" value={summary.present} accent="brand" />
            <StatCard label="Absent" value={summary.absent} accent="rose" />
            <StatCard label="On Leave" value={summary.leave} accent="amber" />
          </>
        )}
      </div>

      <Card title="My Attendance History">
        <div className="-mx-5 -mb-5">
          <Table
            columns={columns}
            data={records || []}
            loading={loading}
            searchFields={["Subject.subjectName", "Subject.subjectCode"]}
            rowKey={(row) => row.attendanceId}
            emptyTitle="No attendance records yet"
          />
        </div>
      </Card>
    </div>
  );
};

// ---------- Dispatcher ----------
const Attendance = () => {
  const { user, role } = useAuth();
  const isAdmin = role === ROLES.ADMIN;
  const isFaculty = role === ROLES.FACULTY;
  const isStudent = role === ROLES.STUDENT;

  const { data: faculty } = useFetch(() => facultyApi.getAll(), [], { enabled: isFaculty });
  const { data: students } = useFetch(() => studentApi.getAll(), [], { enabled: isStudent });

  const myFacultyId = useMemo(() => {
    if (!isFaculty || !faculty) return null;
    return faculty.find((f) => f.userId === user?.userId)?.facultyId ?? null;
  }, [faculty, isFaculty, user]);

  const myStudentId = useMemo(() => {
    if (!isStudent || !students) return null;
    return students.find((s) => s.userId === user?.userId)?.studentId ?? null;
  }, [students, isStudent, user]);

  return (
    <div>
      <PageHeader
        title="Attendance"
        subtitle={isStudent ? "Your attendance history" : "Mark and manage student attendance"}
      />
      {isStudent ? (
        <StudentAttendanceView myStudentId={myStudentId} />
      ) : (
        <StaffAttendanceView isAdmin={isAdmin} myFacultyId={myFacultyId} />
      )}
    </div>
  );
};

export default Attendance;
