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
import { courseApi } from "../../api/courseApi";
import { departmentApi } from "../../api/departmentApi";

const emptyForm = { courseName: "", courseCode: "", duration: "", totalSemesters: "", departmentId: "" };

const Courses = () => {
  const { data: courses, loading, refetch } = useFetch(() => courseApi.getAll(), []);
  const { data: departments } = useFetch(() => departmentApi.getAll(), []);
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

  const departmentOptions = useMemo(
    () => (departments || []).map((d) => ({ value: d.departmentId, label: d.departmentName })),
    [departments]
  );

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (course) => {
    setEditingId(course.courseId);
    setForm({
      courseName: course.courseName || "",
      courseCode: course.courseCode || "",
      duration: course.duration ?? "",
      totalSemesters: course.totalSemesters ?? "",
      departmentId: course.departmentId ?? "",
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
    if (!form.courseName.trim()) nextErrors.courseName = "Course name is required";
    if (!form.courseCode.trim()) nextErrors.courseCode = "Course code is required";
    if (!form.duration) nextErrors.duration = "Duration is required";
    if (!form.totalSemesters) nextErrors.totalSemesters = "Total semesters is required";
    if (!form.departmentId) nextErrors.departmentId = "Department is required";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      ...form,
      duration: Number(form.duration),
      totalSemesters: Number(form.totalSemesters),
      departmentId: Number(form.departmentId),
    };

    setSaving(true);
    try {
      if (editingId) {
        await courseApi.update(editingId, payload);
        toast.success("Course updated successfully");
      } else {
        await courseApi.create(payload);
        toast.success("Course created successfully");
      }
      setModalOpen(false);
      refetch();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save course");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await courseApi.delete(deleteTarget.courseId);
      toast.success("Course deleted successfully");
      setDeleteTarget(null);
      refetch();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete course");
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: "courseCode", header: "Code", sortable: true, className: "font-medium text-slate-800" },
    { key: "courseName", header: "Course Name", sortable: true },
    {
      key: "Department.departmentName",
      header: "Department",
      render: (row) => row.Department?.departmentName || "—",
    },
    { key: "duration", header: "Duration (yrs)", sortable: true },
    { key: "totalSemesters", header: "Semesters", sortable: true },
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
            aria-label={`Edit ${row.courseName}`}
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
            aria-label={`Delete ${row.courseName}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Courses"
        subtitle="Manage courses offered by each department"
        actions={
          <Button icon={Plus} onClick={openCreateModal}>
            Add Course
          </Button>
        }
      />

      <div className="mb-4 max-w-sm">
        <SearchBar value={search} onChange={setSearch} placeholder="Search courses…" />
      </div>

      <Table
        columns={columns}
        data={courses || []}
        loading={loading}
        searchTerm={debouncedSearch}
        searchFields={["courseName", "courseCode", "Department.departmentName"]}
        rowKey={(row) => row.courseId}
        emptyTitle="No courses yet"
        emptyMessage="Add your first course to get started."
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Course" : "Add Course"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} loading={saving}>
              {editingId ? "Save Changes" : "Create Course"}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <Input
            label="Course Name"
            name="courseName"
            value={form.courseName}
            onChange={handleChange}
            error={errors.courseName}
            required
          />
          <Input
            label="Course Code"
            name="courseCode"
            value={form.courseCode}
            onChange={handleChange}
            error={errors.courseCode}
            required
          />
          <Select
            label="Department"
            name="departmentId"
            value={form.departmentId}
            onChange={handleChange}
            options={departmentOptions}
            error={errors.departmentId}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Duration (years)"
              name="duration"
              type="number"
              min="1"
              value={form.duration}
              onChange={handleChange}
              error={errors.duration}
              required
            />
            <Input
              label="Total Semesters"
              name="totalSemesters"
              type="number"
              min="1"
              value={form.totalSemesters}
              onChange={handleChange}
              error={errors.totalSemesters}
              required
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Course"
        message={`Are you sure you want to delete "${deleteTarget?.courseName}"? This action cannot be undone.`}
        confirmLabel="Delete"
      />
    </div>
  );
};

export default Courses;
