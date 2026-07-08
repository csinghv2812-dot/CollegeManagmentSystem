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
import Textarea from "../../components/common/Textarea";
import { useFetch } from "../../hooks/useFetch";
import { useDebounce } from "../../hooks/useDebounce";
import { useToast } from "../../context/ToastContext";
import { useAuth } from "../../hooks/useAuth";
import { studentApi } from "../../api/studentApi";
import { courseApi } from "../../api/courseApi";
import { departmentApi } from "../../api/departmentApi";
import { userApi } from "../../api/userApi";
import { GENDERS, ROLES, SEMESTERS } from "../../utils/constants";

const emptyForm = {
  enrollmentNo: "",
  rollNo: "",
  phone: "",
  gender: "",
  dateOfBirth: "",
  address: "",
  semester: "",
  admissionYear: "",
  userId: "",
  courseId: "",
  departmentId: "",
};

const Students = () => {
  const { role } = useAuth();
  const isAdmin = role === ROLES.ADMIN;

  const { data: students, loading, refetch } = useFetch(() => studentApi.getAll(), []);
  const { data: departments } = useFetch(() => departmentApi.getAll(), []);
  const { data: courses } = useFetch(() => courseApi.getAll(), []);
  const { data: studentUsers } = useFetch(() => userApi.getByRole(ROLES.STUDENT), []);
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
  const courseOptions = useMemo(
    () => (courses || []).map((c) => ({ value: c.courseId, label: c.courseName })),
    [courses]
  );

  const availableUserOptions = useMemo(() => {
    const linkedUserIds = new Set((students || []).map((s) => s.userId));
    return (studentUsers || [])
      .filter((u) => !linkedUserIds.has(u.userId))
      .map((u) => ({ value: u.userId, label: `${u.fullName} (${u.email})` }));
  }, [studentUsers, students]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (student) => {
    setEditingId(student.studentId);
    setForm({
      enrollmentNo: student.enrollmentNo || "",
      rollNo: student.rollNo || "",
      phone: student.phone || "",
      gender: student.gender || "",
      dateOfBirth: student.dateOfBirth || "",
      address: student.address || "",
      semester: student.semester ?? "",
      admissionYear: student.admissionYear ?? "",
      userId: student.userId ?? "",
      courseId: student.courseId ?? "",
      departmentId: student.departmentId ?? "",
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
    if (!form.enrollmentNo.trim()) nextErrors.enrollmentNo = "Enrollment number is required";
    if (!form.rollNo.trim()) nextErrors.rollNo = "Roll number is required";
    if (!form.phone.trim()) nextErrors.phone = "Phone number is required";
    if (!form.gender) nextErrors.gender = "Gender is required";
    if (!form.dateOfBirth) nextErrors.dateOfBirth = "Date of birth is required";
    if (!form.address.trim()) nextErrors.address = "Address is required";
    if (!form.semester) nextErrors.semester = "Semester is required";
    if (!form.admissionYear) nextErrors.admissionYear = "Admission year is required";
    if (!editingId && !form.userId) nextErrors.userId = "Linked user account is required";
    if (!form.courseId) nextErrors.courseId = "Course is required";
    if (!form.departmentId) nextErrors.departmentId = "Department is required";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      enrollmentNo: form.enrollmentNo,
      rollNo: form.rollNo,
      phone: form.phone,
      gender: form.gender,
      dateOfBirth: form.dateOfBirth,
      address: form.address,
      semester: Number(form.semester),
      admissionYear: Number(form.admissionYear),
      courseId: Number(form.courseId),
      departmentId: Number(form.departmentId),
      ...(editingId ? {} : { userId: Number(form.userId) }),
    };

    setSaving(true);
    try {
      if (editingId) {
        await studentApi.update(editingId, payload);
        toast.success("Student updated successfully");
      } else {
        await studentApi.create(payload);
        toast.success("Student added successfully");
      }
      setModalOpen(false);
      refetch();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save student");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await studentApi.delete(deleteTarget.studentId);
      toast.success("Student deleted successfully");
      setDeleteTarget(null);
      refetch();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete student");
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: "rollNo", header: "Roll No", sortable: true, className: "font-medium text-slate-800" },
    { key: "enrollmentNo", header: "Enrollment No", sortable: true },
    { key: "User.fullName", header: "Name", sortable: true, render: (row) => row.User?.fullName || "—" },
    { key: "Course.courseName", header: "Course", render: (row) => row.Course?.courseName || "—" },
    { key: "semester", header: "Semester", sortable: true },
    { key: "phone", header: "Phone" },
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
            aria-label={`Edit ${row.rollNo}`}
          >
            <Pencil className="h-4 w-4" />
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setDeleteTarget(row)}
              className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
              aria-label={`Delete ${row.rollNo}`}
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
      <PageHeader
        title="Students"
        subtitle="Manage student records"
        actions={
          <Button icon={Plus} onClick={openCreateModal}>
            Add Student
          </Button>
        }
      />

      <div className="mb-4 max-w-sm">
        <SearchBar value={search} onChange={setSearch} placeholder="Search students…" />
      </div>

      <Table
        columns={columns}
        data={students || []}
        loading={loading}
        searchTerm={debouncedSearch}
        searchFields={["rollNo", "enrollmentNo", "User.fullName", "Course.courseName"]}
        rowKey={(row) => row.studentId}
        emptyTitle="No students yet"
        emptyMessage="Add your first student to get started."
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Student" : "Add Student"}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} loading={saving}>
              {editingId ? "Save Changes" : "Add Student"}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          {!editingId && (
            <Select
              label="Linked User Account"
              name="userId"
              value={form.userId}
              onChange={handleChange}
              options={availableUserOptions}
              error={errors.userId}
              hint="Only users registered with the Student role and not yet linked appear here"
              required
            />
          )}
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Enrollment No"
              name="enrollmentNo"
              value={form.enrollmentNo}
              onChange={handleChange}
              error={errors.enrollmentNo}
              required
            />
            <Input
              label="Roll No"
              name="rollNo"
              value={form.rollNo}
              onChange={handleChange}
              error={errors.rollNo}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Department"
              name="departmentId"
              value={form.departmentId}
              onChange={handleChange}
              options={departmentOptions}
              error={errors.departmentId}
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
          </div>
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
              label="Admission Year"
              name="admissionYear"
              type="number"
              min="2000"
              max="2100"
              value={form.admissionYear}
              onChange={handleChange}
              error={errors.admissionYear}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Gender"
              name="gender"
              value={form.gender}
              onChange={handleChange}
              options={GENDERS}
              error={errors.gender}
              required
            />
            <Input
              label="Date of Birth"
              name="dateOfBirth"
              type="date"
              value={form.dateOfBirth}
              onChange={handleChange}
              error={errors.dateOfBirth}
              required
            />
          </div>
          <Input
            label="Phone"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            error={errors.phone}
            required
          />
          <Textarea
            label="Address"
            name="address"
            value={form.address}
            onChange={handleChange}
            error={errors.address}
            required
          />
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Student"
        message={`Are you sure you want to delete "${deleteTarget?.rollNo}"? This action cannot be undone.`}
        confirmLabel="Delete"
      />
    </div>
  );
};

export default Students;
