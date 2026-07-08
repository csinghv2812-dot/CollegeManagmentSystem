import React, { useMemo, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import { Card, StatCard } from "../../components/common/Card";
import Table from "../../components/common/Table";
import SearchBar from "../../components/common/SearchBar";
import Select from "../../components/common/Select";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { CardSkeleton } from "../../components/common/Skeleton";
import { useFetch } from "../../hooks/useFetch";
import { useDebounce } from "../../hooks/useDebounce";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../context/ToastContext";
import { marksApi } from "../../api/marksApi";
import { studentApi } from "../../api/studentApi";
import { subjectApi } from "../../api/subjectApi";
import { facultyApi } from "../../api/facultyApi";
import { EXAM_TYPES, ROLES } from "../../utils/constants";
import { formatPercentage } from "../../utils/formatters";

const emptyForm = { examType: "", totalMarks: "", obtainedMarks: "", grade: "", studentId: "", subjectId: "" };

// ---------- Admin / Faculty view ----------
const StaffMarksView = ({ isAdmin, myFacultyId }) => {
  const { toast } = useToast();
  const { data: marks, loading, refetch } = useFetch(() => marksApi.getAll(), []);
  const { data: students } = useFetch(() => studentApi.getAll(), []);
  const { data: allSubjects } = useFetch(() => subjectApi.getAll(), []);

  const subjects = useMemo(() => {
    if (isAdmin) return allSubjects || [];
    return (allSubjects || []).filter((s) => s.facultyId === myFacultyId);
  }, [allSubjects, isAdmin, myFacultyId]);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const studentOptions = useMemo(
    () => (students || []).map((s) => ({ value: s.studentId, label: `${s.rollNo} — ${s.User?.fullName || ""}` })),
    [students]
  );
  const subjectOptions = useMemo(
    () => subjects.map((s) => ({ value: s.subjectId, label: `${s.subjectName} (${s.subjectCode})` })),
    [subjects]
  );

  const visibleMarks = useMemo(() => {
    if (isAdmin) return marks || [];
    const mySubjectIds = new Set(subjects.map((s) => s.subjectId));
    return (marks || []).filter((m) => mySubjectIds.has(m.subjectId));
  }, [marks, isAdmin, subjects]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (record) => {
    setEditingId(record.marksId);
    setForm({
      examType: record.examType || "",
      totalMarks: record.totalMarks ?? "",
      obtainedMarks: record.obtainedMarks ?? "",
      grade: record.grade || "",
      studentId: record.studentId ?? "",
      subjectId: record.subjectId ?? "",
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.examType) nextErrors.examType = "Exam type is required";
    if (!form.totalMarks) nextErrors.totalMarks = "Total marks is required";
    if (form.obtainedMarks === "") nextErrors.obtainedMarks = "Obtained marks is required";
    if (Number(form.obtainedMarks) > Number(form.totalMarks)) {
      nextErrors.obtainedMarks = "Obtained marks cannot exceed total marks";
    }
    if (!form.studentId) nextErrors.studentId = "Student is required";
    if (!form.subjectId) nextErrors.subjectId = "Subject is required";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      examType: form.examType,
      totalMarks: Number(form.totalMarks),
      obtainedMarks: Number(form.obtainedMarks),
      grade: form.grade || undefined,
      studentId: Number(form.studentId),
      subjectId: Number(form.subjectId),
    };

    setSaving(true);
    try {
      if (editingId) {
        await marksApi.update(editingId, payload);
        toast.success("Marks updated successfully");
      } else {
        await marksApi.create(payload);
        toast.success("Marks recorded successfully");
      }
      setModalOpen(false);
      refetch();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save marks");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await marksApi.delete(deleteTarget.marksId);
      toast.success("Marks record deleted");
      setDeleteTarget(null);
      refetch();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete record");
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: "Student.rollNo", header: "Roll No", render: (row) => row.Student?.rollNo || "—" },
    { key: "Subject.subjectName", header: "Subject", render: (row) => row.Subject?.subjectName || "—" },
    { key: "examType", header: "Exam Type", sortable: true },
    {
      key: "obtainedMarks",
      header: "Marks",
      sortable: true,
      render: (row) => `${row.obtainedMarks} / ${row.totalMarks}`,
    },
    { key: "grade", header: "Grade", render: (row) => row.grade || "—" },
    {
      key: "actions",
      header: "",
      className: "text-right",
      render: (row) => (
        <div className="flex justify-end gap-1">
          <button
            type="button"
            onClick={() => openEditModal(row)}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-brand-600"
            aria-label="Edit record"
          >
            <Pencil className="h-4 w-4" />
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setDeleteTarget(row)}
              className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
              aria-label="Delete record"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-sm flex-1">
          <SearchBar value={search} onChange={setSearch} placeholder="Search marks…" />
        </div>
        <Button icon={Plus} onClick={openCreateModal}>
          Add Marks
        </Button>
      </div>

      <Table
        columns={columns}
        data={visibleMarks}
        loading={loading}
        searchTerm={debouncedSearch}
        searchFields={["Student.rollNo", "Subject.subjectName", "examType"]}
        rowKey={(row) => row.marksId}
        emptyTitle="No marks recorded yet"
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Marks" : "Add Marks"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} loading={saving}>
              {editingId ? "Save Changes" : "Add Marks"}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <Select
            label="Student"
            name="studentId"
            value={form.studentId}
            onChange={handleChange}
            options={studentOptions}
            error={errors.studentId}
            required
          />
          <Select
            label="Subject"
            name="subjectId"
            value={form.subjectId}
            onChange={handleChange}
            options={subjectOptions}
            error={errors.subjectId}
            required
          />
          <Select
            label="Exam Type"
            name="examType"
            value={form.examType}
            onChange={handleChange}
            options={EXAM_TYPES}
            error={errors.examType}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Total Marks"
              name="totalMarks"
              type="number"
              min="1"
              value={form.totalMarks}
              onChange={handleChange}
              error={errors.totalMarks}
              required
            />
            <Input
              label="Obtained Marks"
              name="obtainedMarks"
              type="number"
              min="0"
              value={form.obtainedMarks}
              onChange={handleChange}
              error={errors.obtainedMarks}
              required
            />
          </div>
          <Input
            label="Grade"
            name="grade"
            value={form.grade}
            onChange={handleChange}
            hint="Optional, e.g. A+, B, C"
          />
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Marks Record"
        message="Are you sure you want to delete this marks record? This action cannot be undone."
        confirmLabel="Delete"
      />
    </div>
  );
};

// ---------- Student view ----------
const StudentMarksView = ({ myStudentId }) => {
  const { data: performance, loading: perfLoading } = useFetch(
    () => marksApi.getPerformance(myStudentId),
    [myStudentId],
    { enabled: Boolean(myStudentId) }
  );
  const { data: marks, loading } = useFetch(
    () => studentApi.getMarks(myStudentId),
    [myStudentId],
    { enabled: Boolean(myStudentId) }
  );

  const columns = [
    { key: "Subject.subjectName", header: "Subject", render: (row) => row.Subject?.subjectName || "—" },
    { key: "examType", header: "Exam Type", sortable: true },
    {
      key: "obtainedMarks",
      header: "Marks",
      sortable: true,
      render: (row) => `${row.obtainedMarks} / ${row.totalMarks}`,
    },
    { key: "grade", header: "Grade", render: (row) => row.grade || "—" },
  ];

  return (
    <div>
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {perfLoading ? (
          Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          <>
            <StatCard label="Average Score" value={formatPercentage(performance?.averageMarks ?? 0)} accent="brand" />
            <StatCard label="Exams Taken" value={performance?.examCount ?? 0} accent="emerald" />
            <StatCard
              label="Total Marks Obtained"
              value={`${performance?.totalMarksObtained ?? 0} / ${performance?.totalMaxMarks ?? 0}`}
              accent="amber"
            />
          </>
        )}
      </div>

      <Card title="My Marks">
        <div className="-mx-5 -mb-5">
          <Table
            columns={columns}
            data={marks || []}
            loading={loading}
            searchFields={["Subject.subjectName", "examType"]}
            rowKey={(row) => row.marksId}
            emptyTitle="No marks recorded yet"
          />
        </div>
      </Card>
    </div>
  );
};

// ---------- Dispatcher ----------
const Marks = () => {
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
      <PageHeader title="Marks" subtitle={isStudent ? "Your academic performance" : "Manage student marks"} />
      {isStudent ? (
        <StudentMarksView myStudentId={myStudentId} />
      ) : (
        <StaffMarksView isAdmin={isAdmin} myFacultyId={myFacultyId} />
      )}
    </div>
  );
};

export default Marks;
