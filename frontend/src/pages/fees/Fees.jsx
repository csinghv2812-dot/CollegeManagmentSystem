import React, { useMemo, useState } from "react";
import { Plus, Pencil, Trash2, CheckCircle2 } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import { Card, StatCard } from "../../components/common/Card";
import Table from "../../components/common/Table";
import SearchBar from "../../components/common/SearchBar";
import Select from "../../components/common/Select";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Badge from "../../components/common/Badge";
import { CardSkeleton } from "../../components/common/Skeleton";
import { useFetch } from "../../hooks/useFetch";
import { useDebounce } from "../../hooks/useDebounce";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../context/ToastContext";
import { feesApi } from "../../api/feesApi";
import { studentApi } from "../../api/studentApi";
import { PAYMENT_METHODS, ROLES } from "../../utils/constants";
import { formatCurrency, formatDate, formatPercentage } from "../../utils/formatters";

const emptyForm = { amount: "", paymentDate: "", paymentMethod: "", status: "Pending", studentId: "" };

// ---------- Admin view ----------
const AdminFeesView = () => {
  const { toast } = useToast();
  const { data: fees, loading, refetch } = useFetch(() => feesApi.getAll(), []);
  const { data: students } = useFetch(() => studentApi.getAll(), []);
  const { data: stats, loading: statsLoading, refetch: refetchStats } = useFetch(() => feesApi.getStatistics(), []);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [payingId, setPayingId] = useState(null);

  const studentOptions = useMemo(
    () => (students || []).map((s) => ({ value: s.studentId, label: `${s.rollNo} — ${s.User?.fullName || ""}` })),
    [students]
  );

  const refetchAll = () => {
    refetch();
    refetchStats();
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (fee) => {
    setEditingId(fee.feeId);
    setForm({
      amount: fee.amount ?? "",
      paymentDate: fee.paymentDate || "",
      paymentMethod: fee.paymentMethod || "",
      status: fee.status || "Pending",
      studentId: fee.studentId ?? "",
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
    if (!form.amount) nextErrors.amount = "Amount is required";
    if (!form.studentId) nextErrors.studentId = "Student is required";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      amount: Number(form.amount),
      paymentDate: form.paymentDate || undefined,
      paymentMethod: form.paymentMethod || undefined,
      status: form.status,
      studentId: Number(form.studentId),
    };

    setSaving(true);
    try {
      if (editingId) {
        await feesApi.update(editingId, payload);
        toast.success("Fee record updated successfully");
      } else {
        await feesApi.create(payload);
        toast.success("Fee record created successfully");
      }
      setModalOpen(false);
      refetchAll();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save fee record");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await feesApi.delete(deleteTarget.feeId);
      toast.success("Fee record deleted");
      setDeleteTarget(null);
      refetchAll();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete record");
    } finally {
      setDeleting(false);
    }
  };

  const handleMarkPaid = async (fee) => {
    setPayingId(fee.feeId);
    try {
      await feesApi.markAsPaid(fee.feeId, { paymentMethod: fee.paymentMethod || "Cash" });
      toast.success("Fee marked as paid");
      refetchAll();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update payment status");
    } finally {
      setPayingId(null);
    }
  };

  const columns = [
    { key: "Student.rollNo", header: "Roll No", render: (row) => row.Student?.rollNo || "—" },
    { key: "amount", header: "Amount", sortable: true, render: (row) => formatCurrency(row.amount) },
    { key: "status", header: "Status", render: (row) => <Badge status={row.status}>{row.status}</Badge> },
    { key: "paymentMethod", header: "Method", render: (row) => row.paymentMethod || "—" },
    { key: "paymentDate", header: "Payment Date", render: (row) => formatDate(row.paymentDate) },
    {
      key: "actions",
      header: "",
      className: "text-right",
      render: (row) => (
        <div className="flex justify-end gap-1">
          {row.status === "Pending" && (
            <button
              type="button"
              onClick={() => handleMarkPaid(row)}
              disabled={payingId === row.feeId}
              className="rounded-md p-1.5 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600 disabled:opacity-50"
              aria-label="Mark as paid"
            >
              <CheckCircle2 className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => openEditModal(row)}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-brand-600"
            aria-label="Edit record"
          >
            <Pencil className="h-4 w-4" />
          </button>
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
  ];

  return (
    <div>
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-4">
        {statsLoading ? (
          Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          <>
            <StatCard label="Total Fees" value={formatCurrency(stats?.totalFees ?? 0)} accent="brand" />
            <StatCard label="Collected" value={formatCurrency(stats?.paidFees ?? 0)} accent="emerald" />
            <StatCard label="Pending" value={formatCurrency(stats?.pendingFees ?? 0)} accent="amber" />
            <StatCard label="Payment Rate" value={formatPercentage(stats?.paymentPercentage ?? 0)} accent="brand" />
          </>
        )}
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-sm flex-1">
          <SearchBar value={search} onChange={setSearch} placeholder="Search fee records…" />
        </div>
        <Button icon={Plus} onClick={openCreateModal}>
          Add Fee Record
        </Button>
      </div>

      <Table
        columns={columns}
        data={fees || []}
        loading={loading}
        searchTerm={debouncedSearch}
        searchFields={["Student.rollNo"]}
        rowKey={(row) => row.feeId}
        emptyTitle="No fee records yet"
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Fee Record" : "Add Fee Record"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} loading={saving}>
              {editingId ? "Save Changes" : "Create Record"}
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
          <Input
            label="Amount"
            name="amount"
            type="number"
            min="0"
            step="0.01"
            value={form.amount}
            onChange={handleChange}
            error={errors.amount}
            required
          />
          <Select
            label="Status"
            name="status"
            value={form.status}
            onChange={handleChange}
            options={["Pending", "Paid"]}
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Payment Method"
              name="paymentMethod"
              value={form.paymentMethod}
              onChange={handleChange}
              options={PAYMENT_METHODS}
              hint="Optional"
            />
            <Input
              label="Payment Date"
              name="paymentDate"
              type="date"
              value={form.paymentDate}
              onChange={handleChange}
              hint="Optional"
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Fee Record"
        message="Are you sure you want to delete this fee record? This action cannot be undone."
        confirmLabel="Delete"
      />
    </div>
  );
};

// ---------- Faculty view (read-only) ----------
const FacultyFeesView = () => {
  const { data: fees, loading } = useFetch(() => feesApi.getAll(), []);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const columns = [
    { key: "Student.rollNo", header: "Roll No", render: (row) => row.Student?.rollNo || "—" },
    { key: "amount", header: "Amount", sortable: true, render: (row) => formatCurrency(row.amount) },
    { key: "status", header: "Status", render: (row) => <Badge status={row.status}>{row.status}</Badge> },
    { key: "paymentMethod", header: "Method", render: (row) => row.paymentMethod || "—" },
    { key: "paymentDate", header: "Payment Date", render: (row) => formatDate(row.paymentDate) },
  ];

  return (
    <div>
      <div className="mb-4 max-w-sm">
        <SearchBar value={search} onChange={setSearch} placeholder="Search fee records…" />
      </div>
      <Table
        columns={columns}
        data={fees || []}
        loading={loading}
        searchTerm={debouncedSearch}
        searchFields={["Student.rollNo"]}
        rowKey={(row) => row.feeId}
        emptyTitle="No fee records yet"
      />
    </div>
  );
};

// ---------- Student view ----------
const StudentFeesView = ({ myStudentId }) => {
  const { toast } = useToast();
  const { data: fees, loading, refetch } = useFetch(
    () => studentApi.getFees(myStudentId),
    [myStudentId],
    { enabled: Boolean(myStudentId) }
  );
  const [payTarget, setPayTarget] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [paying, setPaying] = useState(false);

  const summary = useMemo(() => {
    const list = fees || [];
    const total = list.reduce((sum, f) => sum + Number(f.amount || 0), 0);
    const paid = list.filter((f) => f.status === "Paid").reduce((sum, f) => sum + Number(f.amount || 0), 0);
    const pending = total - paid;
    return { total, paid, pending };
  }, [fees]);

  const handlePay = async () => {
    if (!payTarget) return;
    setPaying(true);
    try {
      await feesApi.markAsPaid(payTarget.feeId, { paymentMethod });
      toast.success("Payment recorded successfully");
      setPayTarget(null);
      refetch();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to process payment");
    } finally {
      setPaying(false);
    }
  };

  const columns = [
    { key: "amount", header: "Amount", sortable: true, render: (row) => formatCurrency(row.amount) },
    { key: "status", header: "Status", render: (row) => <Badge status={row.status}>{row.status}</Badge> },
    { key: "paymentMethod", header: "Method", render: (row) => row.paymentMethod || "—" },
    { key: "paymentDate", header: "Payment Date", render: (row) => formatDate(row.paymentDate) },
    {
      key: "actions",
      header: "",
      className: "text-right",
      render: (row) =>
        row.status === "Pending" ? (
          <div className="flex justify-end">
            <Button size="sm" onClick={() => setPayTarget(row)}>
              Pay Now
            </Button>
          </div>
        ) : null,
    },
  ];

  return (
    <div>
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          <>
            <StatCard label="Total Fees" value={formatCurrency(summary.total)} accent="brand" />
            <StatCard label="Paid" value={formatCurrency(summary.paid)} accent="emerald" />
            <StatCard label="Pending" value={formatCurrency(summary.pending)} accent="amber" />
          </>
        )}
      </div>

      <Card title="My Fee Records">
        <div className="-mx-5 -mb-5">
          <Table columns={columns} data={fees || []} loading={loading} rowKey={(row) => row.feeId} emptyTitle="No fee records yet" />
        </div>
      </Card>

      <Modal
        isOpen={Boolean(payTarget)}
        onClose={() => setPayTarget(null)}
        title="Pay Fee"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPayTarget(null)} disabled={paying}>
              Cancel
            </Button>
            <Button onClick={handlePay} loading={paying}>
              Confirm Payment
            </Button>
          </>
        }
      >
        <p className="mb-4 text-sm text-slate-600">
          You're paying <span className="font-semibold text-slate-800">{formatCurrency(payTarget?.amount)}</span>.
        </p>
        <Select
          label="Payment Method"
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
          options={PAYMENT_METHODS}
        />
      </Modal>
    </div>
  );
};

// ---------- Dispatcher ----------
const Fees = () => {
  const { user, role } = useAuth();
  const isAdmin = role === ROLES.ADMIN;
  const isFaculty = role === ROLES.FACULTY;
  const isStudent = role === ROLES.STUDENT;

  const { data: students } = useFetch(() => studentApi.getAll(), [], { enabled: isStudent });

  const myStudentId = useMemo(() => {
    if (!isStudent || !students) return null;
    return students.find((s) => s.userId === user?.userId)?.studentId ?? null;
  }, [students, isStudent, user]);

  return (
    <div>
      <PageHeader
        title="Fees"
        subtitle={isStudent ? "Your fee payment status" : "Manage student fee payments"}
      />
      {isAdmin && <AdminFeesView />}
      {isFaculty && <FacultyFeesView />}
      {isStudent && <StudentFeesView myStudentId={myStudentId} />}
    </div>
  );
};

export default Fees;
