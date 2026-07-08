import React, { useMemo, useState } from "react";
import { Plus, Pencil, Trash2, KeyRound, Power } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import SearchBar from "../../components/common/SearchBar";
import Table from "../../components/common/Table";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Input from "../../components/common/Input";
import Select from "../../components/common/Select";
import Badge from "../../components/common/Badge";
import { useFetch } from "../../hooks/useFetch";
import { useDebounce } from "../../hooks/useDebounce";
import { useToast } from "../../context/ToastContext";
import { userApi } from "../../api/userApi";
import { ALL_ROLES } from "../../utils/constants";
import { getInitials } from "../../utils/formatters";

const emptyForm = { fullName: "", email: "", password: "", role: "" };

const Users = () => {
  const { data: users, loading, refetch } = useFetch(() => userApi.getAll(), []);
  const { toast } = useToast();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [roleFilter, setRoleFilter] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [resetTarget, setResetTarget] = useState(null);
  const [resetting, setResetting] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const filteredUsers = useMemo(() => {
    if (!roleFilter) return users || [];
    return (users || []).filter((u) => u.role === roleFilter);
  }, [users, roleFilter]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (targetUser) => {
    setEditingId(targetUser.userId);
    setForm({
      fullName: targetUser.fullName || "",
      email: targetUser.email || "",
      password: "",
      role: targetUser.role || "",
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
    if (!form.fullName.trim()) nextErrors.fullName = "Full name is required";
    if (!form.email.trim()) nextErrors.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = "Enter a valid email address";
    if (!editingId && !form.password) nextErrors.password = "Password is required";
    else if (!editingId && form.password.length < 6) nextErrors.password = "Password must be at least 6 characters";
    if (!form.role) nextErrors.role = "Role is required";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      if (editingId) {
        await userApi.update(editingId, { fullName: form.fullName, email: form.email, role: form.role });
        toast.success("User updated successfully");
      } else {
        await userApi.create(form);
        toast.success("User created successfully");
      }
      setModalOpen(false);
      refetch();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save user");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await userApi.delete(deleteTarget.userId);
      toast.success("User deleted successfully");
      setDeleteTarget(null);
      refetch();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete user");
    } finally {
      setDeleting(false);
    }
  };

  const handleResetPassword = async () => {
    if (!resetTarget) return;
    setResetting(true);
    try {
      await userApi.resetPassword(resetTarget.userId);
      toast.success('Password reset to "password123"');
      setResetTarget(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to reset password");
    } finally {
      setResetting(false);
    }
  };

  const handleToggleStatus = async (targetUser) => {
    setTogglingId(targetUser.userId);
    try {
      await userApi.toggleStatus(targetUser.userId);
      toast.success(`User ${targetUser.isActive ? "deactivated" : "activated"} successfully`);
      refetch();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update status");
    } finally {
      setTogglingId(null);
    }
  };

  const columns = [
    {
      key: "fullName",
      header: "User",
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
            {getInitials(row.fullName)}
          </div>
          <div>
            <p className="font-medium text-slate-800">{row.fullName}</p>
            <p className="text-xs text-slate-400">{row.email}</p>
          </div>
        </div>
      ),
    },
    { key: "role", header: "Role", sortable: true, render: (row) => <Badge>{row.role}</Badge> },
    {
      key: "isActive",
      header: "Status",
      render: (row) => <Badge status={row.isActive ? "Active" : "Inactive"}>{row.isActive ? "Active" : "Inactive"}</Badge>,
    },
    {
      key: "actions",
      header: "",
      className: "text-right",
      render: (row) => (
        <div className="flex justify-end gap-1">
          <button
            type="button"
            onClick={() => handleToggleStatus(row)}
            disabled={togglingId === row.userId}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-brand-600 disabled:opacity-50"
            aria-label="Toggle status"
            title={row.isActive ? "Deactivate" : "Activate"}
          >
            <Power className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setResetTarget(row)}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-brand-600"
            aria-label="Reset password"
            title="Reset password"
          >
            <KeyRound className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => openEditModal(row)}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-brand-600"
            aria-label="Edit user"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
            aria-label="Delete user"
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
        title="Users"
        subtitle="Manage all user accounts"
        actions={
          <Button icon={Plus} onClick={openCreateModal}>
            Add User
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="max-w-sm flex-1">
          <SearchBar value={search} onChange={setSearch} placeholder="Search users…" />
        </div>
        <div className="w-full sm:w-48">
          <Select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} options={ALL_ROLES} placeholder="All roles" />
        </div>
      </div>

      <Table
        columns={columns}
        data={filteredUsers}
        loading={loading}
        searchTerm={debouncedSearch}
        searchFields={["fullName", "email"]}
        rowKey={(row) => row.userId}
        emptyTitle="No users found"
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit User" : "Add User"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} loading={saving}>
              {editingId ? "Save Changes" : "Create User"}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <Input
            label="Full Name"
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            error={errors.fullName}
            required
          />
          <Input
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            error={errors.email}
            required
          />
          {!editingId && (
            <Input
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              error={errors.password}
              hint="At least 6 characters"
              required
            />
          )}
          <Select
            label="Role"
            name="role"
            value={form.role}
            onChange={handleChange}
            options={ALL_ROLES}
            error={errors.role}
            required
          />
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete User"
        message={`Are you sure you want to delete "${deleteTarget?.fullName}"? This action cannot be undone.`}
        confirmLabel="Delete"
      />

      <ConfirmDialog
        isOpen={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        onConfirm={handleResetPassword}
        loading={resetting}
        title="Reset Password"
        message={`Reset the password for "${resetTarget?.fullName}" to the default password "password123"?`}
        confirmLabel="Reset Password"
        variant="primary"
      />
    </div>
  );
};

export default Users;
