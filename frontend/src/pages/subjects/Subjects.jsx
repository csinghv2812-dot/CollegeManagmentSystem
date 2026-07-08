import React, { useMemo, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import SearchBar from "../../components/common/SearchBar";
import Table from "../../components/common/Table";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Input from "../../components/common/Input";
import Select from "../../components/common/Select";
import { useFetch } from "../../hooks/useFetch";
import { useDebounce } from "../../hooks/useDebounce";
import { useToast } from "../../context/ToastContext";
import { useAuth } from "../../hooks/useAuth";
import { subjectApi } from "../../api/subjectApi";
import { courseApi } from "../../api/courseApi";
import { facultyApi } from "../../api/facultyApi";
import { ROLES, SEMESTERS } from "../../utils/constants";

const emptyForm = { subjectName: "", subjectCode: "", semester: "", credits: "4", courseId: "", facultyId: "" };

const Subjects = () => {
  const { user, role } = useAuth();
  const isAdmin = role === ROLES.ADMIN;

  const { data: subjects, loading, refetch } = useFetch(() => subjectApi.getAll(), []);
  const { data: courses } = useFetch(() => courseApi.getAll(), [], { enabled: isAdmin });
  const { data: faculty } = useFetch(() => facultyApi.getAll(), []);
  const { toast } = useToast();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // For Faculty: resolve their own facultyId by matching the logged-in user's userId
  const myFacultyId = useMemo(() => {
    if (isAdmin || !faculty) return null;
    const mine = faculty.find((f) => f.userId === user?.userId);
    return mine?.facultyId ?? null;
  }, [faculty, isAdmin, user]);

  const visibleSubjects = useMemo(() => {
    if (isAdmin) return subjects || [];
    return (subjects || []).filter((s) => s.facultyId === myFacultyId);
  }, [subjects, isAdmin, myFacultyId]);

  const courseOptions = useMemo(
    () => (courses || []).map((c) => ({ value: c.courseId, label: c.courseName })),
    [courses]
  );
  const facultyOptions = useMemo(
    () => (faculty || []).map((f) => ({ value: f.facultyId, label: `${f.User?.fullName || f.employeeId} (${f.employeeId})` })),
    [faculty]
  );

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (subject) => {
    setEditingId(subject.subjectId);
    setForm({
      subjectName: subject.subjectName || "",
      subjectCode: subject.subjectCode || "",
      semester: subject.semester ?? "",
      credits: subject.credits ?? "4",
      courseId: subject.courseId ?? "",
      facultyId: subject.facultyId ?? "",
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
    if (!form.subjectName.trim()) nextErrors.subjectName = "Subject name is required";
    if (!form.subjectCode.trim()) nextErrors.subjectCode = "Subject code is required";
    if (!form.semester) nextErrors.semester = "Semester is required";
    if (!form.courseId) nextErrors.courseId = "Course is required";
    if (!form.facultyId) nextErrors.facultyId = "Faculty is required";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      ...form,
      semester: Number(form.semester),
      credits: Number(form.credits) || 4,
      courseId: Number(form.courseId),
      facultyId: Number(form.facultyId),
    };

    setSaving(true);
    try {
      if (editingId) {
        await subjectApi.update(editingId, payload);
        toast.success("Subject updated successfully");
      } else {
        await subjectApi.create(payload);
        toast.success("Subject created successfully");
      }
      setModalOpen(false);
      refetch();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save subject");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await subjectApi.delete(deleteTarget.subjectId);
      toast.success("Subject deleted successfully");
      setDeleteTarget(null);
      refetch();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete subject");
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: "subjectCode", header: "Code", sortable: true, className: "font-medium text-slate-800" },
    { key: "subjectName", header: "Subject Name", sortable: true },
    { key: "Course.courseName", header: "Course", render: (row) => row.Course?.courseName || "—" },
    { key: "semester", header: "Semester", sortable: true },
    { key: "credits", header: "Credits", sortable: true },
    {
      key: "Faculty.User.fullName",
      header: "Faculty",
      render: (row) => row.Faculty?.User?.fullName || "—",
    },
    ...(isAdmin
      ? [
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
                  aria-label={`Edit ${row.subjectName}`}
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(row)}
                  className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                  aria-label={`Delete ${row.subjectName}`}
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
      <PageHeader
        title="Subjects"
        subtitle={isAdmin ? "Manage subjects across all courses" : "Subjects assigned to you"}
        actions={
          isAdmin && (
            <Button icon={Plus} onClick={openCreateModal}>
              Add Subject
            </Button>
          )
        }
      />

      <div className="mb-4 max-w-sm">
        <SearchBar value={search} onChange={setSearch} placeholder="Search subjects…" />
      </div>

      <Table
        columns={columns}
        data={visibleSubjects}
        loading={loading}
        searchTerm={debouncedSearch}
        searchFields={["subjectName", "subjectCode", "Course.courseName"]}
        rowKey={(row) => row.subjectId}
        emptyTitle="No subjects found"
        emptyMessage={isAdmin ? "Add your first subject to get started." : "You have no subjects assigned yet."}
      />

      {isAdmin && (
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title={editingId ? "Edit Subject" : "Add Subject"}
          footer={
            <>
              <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} loading={saving}>
                {editingId ? "Save Changes" : "Create Subject"}
              </Button>
            </>
          }
        >
          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <Input
              label="Subject Name"
              name="subjectName"
              value={form.subjectName}
              onChange={handleChange}
              error={errors.subjectName}
              required
            />
            <Input
              label="Subject Code"
              name="subjectCode"
              value={form.subjectCode}
              onChange={handleChange}
              error={errors.subjectCode}
              required
            />
            <Select
              label="Course"
              name="courseId"
              value={form.courseId}
              onChange={handleChange}
              options={courseOptions}
              error={errors.courseId}
              required
            />
            <Select
              label="Faculty"
              name="facultyId"
              value={form.facultyId}
              onChange={handleChange}
              options={facultyOptions}
              error={errors.facultyId}
              required
            />
            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Semester"
                name="semester"
                value={form.semester}
                onChange={handleChange}
                options={SEMESTERS}
                error={errors.semester}
                required
              />
              <Input
                label="Credits"
                name="credits"
                type="number"
                min="1"
                value={form.credits}
                onChange={handleChange}
              />
            </div>
          </form>
        </Modal>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Subject"
        message={`Are you sure you want to delete "${deleteTarget?.subjectName}"? This action cannot be undone.`}
        confirmLabel="Delete"
      />
    </div>
  );
};

export default Subjects;
