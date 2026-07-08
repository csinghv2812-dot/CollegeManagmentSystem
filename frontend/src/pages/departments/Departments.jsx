import React, { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import SearchBar from "../../components/common/SearchBar";
import Table from "../../components/common/Table";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Input from "../../components/common/Input";
import Textarea from "../../components/common/Textarea";
import { useFetch } from "../../hooks/useFetch";
import { useDebounce } from "../../hooks/useDebounce";
import { useToast } from "../../context/ToastContext";
import { departmentApi } from "../../api/departmentApi";

const emptyForm = { departmentName: "", departmentCode: "", hodName: "", description: "" };

const Departments = () => {
  const { data: departments, loading, refetch } = useFetch(() => departmentApi.getAll(), []);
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

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (dept) => {
    setEditingId(dept.departmentId);
    setForm({
      departmentName: dept.departmentName || "",
      departmentCode: dept.departmentCode || "",
      hodName: dept.hodName || "",
      description: dept.description || "",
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
    if (!form.departmentName.trim()) nextErrors.departmentName = "Department name is required";
    if (!form.departmentCode.trim()) nextErrors.departmentCode = "Department code is required";
    if (!form.hodName.trim()) nextErrors.hodName = "HOD name is required";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      if (editingId) {
        await departmentApi.update(editingId, form);
        toast.success("Department updated successfully");
      } else {
        await departmentApi.create(form);
        toast.success("Department created successfully");
      }
      setModalOpen(false);
      refetch();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save department");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await departmentApi.delete(deleteTarget.departmentId);
      toast.success("Department deleted successfully");
      setDeleteTarget(null);
      refetch();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete department");
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: "departmentCode", header: "Code", sortable: true, className: "font-medium text-slate-800" },
    { key: "departmentName", header: "Department Name", sortable: true },
    { key: "hodName", header: "Head of Department", sortable: true },
    {
      key: "description",
      header: "Description",
      render: (row) => <span className="text-slate-500">{row.description || "—"}</span>,
    },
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
            aria-label={`Edit ${row.departmentName}`}
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
            aria-label={`Delete ${row.departmentName}`}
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
        title="Departments"
        subtitle="Manage academic departments"
        actions={
          <Button icon={Plus} onClick={openCreateModal}>
            Add Department
          </Button>
        }
      />

      <div className="mb-4 max-w-sm">
        <SearchBar value={search} onChange={setSearch} placeholder="Search departments…" />
      </div>

      <Table
        columns={columns}
        data={departments || []}
        loading={loading}
        searchTerm={debouncedSearch}
        searchFields={["departmentName", "departmentCode", "hodName"]}
        rowKey={(row) => row.departmentId}
        emptyTitle="No departments yet"
        emptyMessage="Add your first department to get started."
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Department" : "Add Department"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} loading={saving}>
              {editingId ? "Save Changes" : "Create Department"}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <Input
            label="Department Name"
            name="departmentName"
            value={form.departmentName}
            onChange={handleChange}
            error={errors.departmentName}
            required
          />
          <Input
            label="Department Code"
            name="departmentCode"
            value={form.departmentCode}
            onChange={handleChange}
            error={errors.departmentCode}
            required
          />
          <Input
            label="Head of Department"
            name="hodName"
            value={form.hodName}
            onChange={handleChange}
            error={errors.hodName}
            required
          />
          <Textarea
            label="Description"
            name="description"
            value={form.description}
            onChange={handleChange}
            hint="Optional"
          />
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Department"
        message={`Are you sure you want to delete "${deleteTarget?.departmentName}"? This action cannot be undone.`}
        confirmLabel="Delete"
      />
    </div>
  );
};

export default Departments;
