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
import { facultyApi } from "../../api/facultyApi";
import { departmentApi } from "../../api/departmentApi";
import { userApi } from "../../api/userApi";
import { GENDERS, ROLES } from "../../utils/constants";

const emptyForm = {
  employeeId: "",
  designation: "",
  qualification: "",
  specialization: "",
  experience: "",
  phone: "",
  gender: "",
  dateOfJoining: "",
  userId: "",
  departmentId: "",
};

const Faculty = () => {
  const { data: faculty, loading, refetch } = useFetch(() => facultyApi.getAll(), []);
  const { data: departments } = useFetch(() => departmentApi.getAll(), []);
  const { data: facultyUsers } = useFetch(() => userApi.getByRole(ROLES.FACULTY), []);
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

  // Only show Faculty-role users who don't already have a linked Faculty record
  const availableUserOptions = useMemo(() => {
    const linkedUserIds = new Set((faculty || []).map((f) => f.userId));
    return (facultyUsers || [])
      .filter((u) => !linkedUserIds.has(u.userId))
      .map((u) => ({ value: u.userId, label: `${u.fullName} (${u.email})` }));
  }, [facultyUsers, faculty]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (member) => {
    setEditingId(member.facultyId);
    setForm({
      employeeId: member.employeeId || "",
      designation: member.designation || "",
      qualification: member.qualification || "",
      specialization: member.specialization || "",
      experience: member.experience ?? "",
      phone: member.phone || "",
      gender: member.gender || "",
      dateOfJoining: member.dateOfJoining || "",
      userId: member.userId ?? "",
      departmentId: member.departmentId ?? "",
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
    if (!form.employeeId.trim()) nextErrors.employeeId = "Employee ID is required";
    if (!form.designation.trim()) nextErrors.designation = "Designation is required";
    if (!form.qualification.trim()) nextErrors.qualification = "Qualification is required";
    if (!form.experience) nextErrors.experience = "Experience is required";
    if (!form.phone.trim()) nextErrors.phone = "Phone number is required";
    if (!form.gender) nextErrors.gender = "Gender is required";
    if (!form.dateOfJoining) nextErrors.dateOfJoining = "Date of joining is required";
    if (!editingId && !form.userId) nextErrors.userId = "Linked user account is required";
    if (!form.departmentId) nextErrors.departmentId = "Department is required";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      employeeId: form.employeeId,
      designation: form.designation,
      qualification: form.qualification,
      specialization: form.specialization,
      experience: Number(form.experience),
      phone: form.phone,
      gender: form.gender,
      dateOfJoining: form.dateOfJoining,
      departmentId: Number(form.departmentId),
      ...(editingId ? {} : { userId: Number(form.userId) }),
    };

    setSaving(true);
    try {
      if (editingId) {
        await facultyApi.update(editingId, payload);
        toast.success("Faculty updated successfully");
      } else {
        await facultyApi.create(payload);
        toast.success("Faculty added successfully");
      }
      setModalOpen(false);
      refetch();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save faculty");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await facultyApi.delete(deleteTarget.facultyId);
      toast.success("Faculty deleted successfully");
      setDeleteTarget(null);
      refetch();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete faculty");
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: "employeeId", header: "Employee ID", sortable: true, className: "font-medium text-slate-800" },
    { key: "User.fullName", header: "Name", sortable: true, render: (row) => row.User?.fullName || "—" },
    { key: "designation", header: "Designation", sortable: true },
    { key: "Department.departmentName", header: "Department", render: (row) => row.Department?.departmentName || "—" },
    { key: "phone", header: "Phone" },
    { key: "experience", header: "Exp. (yrs)", sortable: true },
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
            aria-label={`Edit ${row.employeeId}`}
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
            aria-label={`Delete ${row.employeeId}`}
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
        title="Faculty"
        subtitle="Manage teaching staff"
        actions={
          <Button icon={Plus} onClick={openCreateModal}>
            Add Faculty
          </Button>
        }
      />

      <div className="mb-4 max-w-sm">
        <SearchBar value={search} onChange={setSearch} placeholder="Search faculty…" />
      </div>

      <Table
        columns={columns}
        data={faculty || []}
        loading={loading}
        searchTerm={debouncedSearch}
        searchFields={["employeeId", "User.fullName", "designation", "Department.departmentName"]}
        rowKey={(row) => row.facultyId}
        emptyTitle="No faculty yet"
        emptyMessage="Add your first faculty member to get started."
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Faculty" : "Add Faculty"}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} loading={saving}>
              {editingId ? "Save Changes" : "Add Faculty"}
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
              hint="Only users registered with the Faculty role and not yet linked appear here"
              required
            />
          )}
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Employee ID"
              name="employeeId"
              value={form.employeeId}
              onChange={handleChange}
              error={errors.employeeId}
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
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Designation"
              name="designation"
              value={form.designation}
              onChange={handleChange}
              error={errors.designation}
              required
            />
            <Input
              label="Qualification"
              name="qualification"
              value={form.qualification}
              onChange={handleChange}
              error={errors.qualification}
              required
            />
          </div>
          <Input
            label="Specialization"
            name="specialization"
            value={form.specialization}
            onChange={handleChange}
            hint="Optional"
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Experience (years)"
              name="experience"
              type="number"
              min="0"
              value={form.experience}
              onChange={handleChange}
              error={errors.experience}
              required
            />
            <Input
              label="Phone"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              error={errors.phone}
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
              label="Date of Joining"
              name="dateOfJoining"
              type="date"
              value={form.dateOfJoining}
              onChange={handleChange}
              error={errors.dateOfJoining}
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
        title="Delete Faculty"
        message={`Are you sure you want to delete "${deleteTarget?.employeeId}"? This action cannot be undone.`}
        confirmLabel="Delete"
      />
    </div>
  );
};

export default Faculty;
