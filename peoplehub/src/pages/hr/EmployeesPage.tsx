import React, { useMemo, useState } from 'react';
import {
  Building2,
  Download,
  Edit3,
  FileText,
  GitFork,
  History,
  Laptop,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  Search,
  UserMinus,
  Users,
} from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { DepartmentId, Employee, EmploymentStatus, WorkMode } from '../../types';
import {
  Avatar,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Drawer,
  EmptyState,
  Input,
  Modal,
  SectionHeader,
  Select,
  Tabs,
} from '../../components/ui/Primitives';
import { TODAY, exportToCsv, formatCurrency, formatDate } from '../../utils/helpers';

export const EmployeesPage: React.FC = () => {
  const {
    employees,
    departments,
    shifts,
    addEmployee,
    updateEmployee,
    deactivateEmployee,
    createDirectMessage,
    setActiveRoute,
    pushToast,
  } = useAppStore();

  const [view, setView] = useState('directory');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);
  const [drawerTab, setDrawerTab] = useState('details');
  const [formOpen, setFormOpen] = useState(false);
  const [editingEmp, setEditingEmp] = useState<Employee | null>(null);
  const [confirmDeactivate, setConfirmDeactivate] = useState<Employee | null>(null);

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '+1 (415) 555-0192',
    roleTitle: '',
    department: 'engineering' as DepartmentId,
    workMode: 'Hybrid' as WorkMode,
    location: 'San Francisco, CA',
    baseAnnual: 130000,
    status: 'active' as EmploymentStatus,
    shiftId: 'sh-day',
  });
  const [formError, setFormError] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((e) => {
      if (deptFilter !== 'all' && e.department !== deptFilter) return false;
      if (statusFilter !== 'all' && e.status !== statusFilter) return false;
      if (!q) return true;
      return `${e.firstName} ${e.lastName} ${e.email} ${e.roleTitle} ${e.code} ${e.location}`.toLowerCase().includes(q);
    });
  }, [employees, search, deptFilter, statusFilter]);

  const statusTone = (status: EmploymentStatus) => {
    if (status === 'active') return 'success';
    if (status === 'on_leave' || status === 'onboarding') return 'warning';
    if (status === 'offboarding' || status === 'inactive') return 'danger';
    return 'neutral';
  };

  const openAdd = () => {
    setEditingEmp(null);
    setForm({
      firstName: '',
      lastName: '',
      email: '',
      phone: '+1 (415) 555-0192',
      roleTitle: '',
      department: 'engineering',
      workMode: 'Hybrid',
      location: 'San Francisco, CA',
      baseAnnual: 130000,
      status: 'active',
      shiftId: 'sh-day',
    });
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (emp: Employee) => {
    setEditingEmp(emp);
    setForm({
      firstName: emp.firstName,
      lastName: emp.lastName,
      email: emp.email,
      phone: emp.phone,
      roleTitle: emp.roleTitle,
      department: emp.department,
      workMode: emp.workMode,
      location: emp.location,
      baseAnnual: emp.salary.baseAnnual,
      status: emp.status,
      shiftId: emp.shiftId,
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim() || !form.roleTitle.trim() || !form.email.includes('@')) {
      setFormError('First name, last name, valid email, and job title are required.');
      return;
    }
    if (editingEmp) {
      updateEmployee(editingEmp.id, {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        roleTitle: form.roleTitle.trim(),
        department: form.department,
        workMode: form.workMode,
        location: form.location.trim(),
        status: form.status,
        shiftId: form.shiftId,
        salary: { ...editingEmp.salary, baseAnnual: Number(form.baseAnnual) || editingEmp.salary.baseAnnual },
      });
      setSelectedEmp((prev) => (prev && prev.id === editingEmp.id ? { ...prev, ...form } : prev));
    } else {
      addEmployee({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        avatarColor: '#4f46e5',
        roleTitle: form.roleTitle.trim(),
        department: form.department,
        portalRole: form.department === 'people' ? 'hr' : 'employee',
        managerId: departments.find((d) => d.id === form.department)?.leadId ?? null,
        status: form.status,
        workMode: form.workMode,
        location: form.location.trim(),
        joinDate: TODAY,
        birthDate: '06-15',
        onlineStatus: 'online',
        shiftId: form.shiftId,
        bio: `${form.roleTitle} in ${form.department}.`,
        emergencyContact: 'Not provided',
        leaveBalance: {
          annual: { total: 20, used: 0 },
          sick: { total: 10, used: 0 },
          casual: { total: 6, used: 0 },
          parental: { total: 60, used: 0 },
        },
        salary: {
          baseAnnual: Number(form.baseAnnual) || 120000,
          bonusAnnual: Math.round((Number(form.baseAnnual) || 120000) * 0.1),
          allowanceMonthly: 500,
          deductionPct: 22,
        },
      });
    }
    setFormOpen(false);
  };

  const handleExport = () => {
    exportToCsv(
      'peoplehub_employees.csv',
      ['Code', 'Name', 'Email', 'Department', 'Title', 'Status', 'Work Mode', 'Location', 'Join Date', 'Base Annual'],
      filtered.map((e) => [e.code, `${e.firstName} ${e.lastName}`, e.email, e.department, e.roleTitle, e.status, e.workMode, e.location, e.joinDate, e.salary.baseAnnual])
    );
    pushToast({ title: 'Directory exported', description: `${filtered.length} employees saved to CSV.`, variant: 'success' });
  };

  // Recursive org chart node renderer
  const topLeaders = useMemo(
    () => employees.filter((e) => !e.managerId && e.status !== 'inactive'),
    [employees]
  );

  const renderOrgBranch = (leader: Employee) => {
    const reports = employees.filter((e) => e.managerId === leader.id && e.status !== 'inactive');
    const dept = departments.find((d) => d.id === leader.department);
    return (
      <div key={leader.id} className="flex flex-col items-center">
        <Card
          hover
          onClick={() => { setSelectedEmp(leader); setDrawerTab('details'); }}
          className="w-60 p-3.5 text-center border-t-4"
        >
          <div className="mx-auto mb-2 flex justify-center">
            <Avatar firstName={leader.firstName} lastName={leader.lastName} color={leader.avatarColor} size="md" status={leader.onlineStatus} />
          </div>
          <div className="font-display text-sm font-bold text-ink truncate">{leader.firstName} {leader.lastName}</div>
          <div className="text-[11px] text-ink-secondary truncate">{leader.roleTitle}</div>
          <div className="mt-2 flex items-center justify-center gap-1.5">
            <Badge tone="brand">{dept?.name}</Badge>
            <Badge tone="neutral">{reports.length} reports</Badge>
          </div>
        </Card>
        {reports.length > 0 && (
          <div className="mt-3 flex flex-col items-center w-full">
            <div className="h-5 w-px bg-line-strong" />
            <div className="flex flex-wrap justify-center gap-3 pt-2 border-t border-line-strong w-full max-w-5xl">
              {reports.map((r) => (
                <button
                  key={r.id}
                  onClick={() => { setSelectedEmp(r); setDrawerTab('details'); }}
                  className="flex items-center gap-2.5 rounded-2xl border border-line bg-surface px-3 py-2 text-left hover:border-brand-500/40 hover:shadow-soft transition-all w-52"
                >
                  <Avatar firstName={r.firstName} lastName={r.lastName} color={r.avatarColor} size="sm" status={r.onlineStatus} />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-ink">{r.firstName} {r.lastName}</div>
                    <div className="truncate text-[10px] text-ink-muted">{r.roleTitle}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Employees"
        subtitle={`${employees.filter((e) => e.status !== 'inactive').length} active members across ${departments.length} departments`}
        action={
          <>
            <Button variant="secondary" onClick={handleExport}>
              <Download className="h-4 w-4" /> Export CSV
            </Button>
            <Button variant="gradient" onClick={openAdd}>
              <Plus className="h-4 w-4" /> Add Employee
            </Button>
          </>
        }
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          tabs={[
            { id: 'directory', label: 'Directory', count: filtered.length, icon: <Users className="h-3.5 w-3.5" /> },
            { id: 'org', label: 'Org Chart', icon: <GitFork className="h-3.5 w-3.5" /> },
          ]}
          active={view}
          onChange={setView}
        />

        {view === 'directory' && (
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, role, ID..."
                className="w-full sm:w-64 rounded-xl border border-line bg-surface pl-9 pr-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-brand-500 focus:outline-none"
            >
              <option value="all">All departments</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-brand-500 focus:outline-none"
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="on_leave">On leave</option>
              <option value="onboarding">Onboarding</option>
              <option value="offboarding">Offboarding</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        )}
      </div>

      {view === 'directory' ? (
        filtered.length === 0 ? (
          <EmptyState
            icon={<Users className="h-5 w-5" />}
            title="No employees match those filters"
            description="Try adjusting your search query or resetting the department and status filters."
            action={
              <Button variant="secondary" onClick={() => { setSearch(''); setDeptFilter('all'); setStatusFilter('all'); }}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-line bg-surface-muted/50 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                    <th className="px-5 py-3">Employee</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Work Mode</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filtered.map((emp) => {
                    const dept = departments.find((d) => d.id === emp.department);
                    return (
                      <tr
                        key={emp.id}
                        onClick={() => { setSelectedEmp(emp); setDrawerTab('details'); }}
                        className="hover:bg-surface-muted/40 transition-colors cursor-pointer"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <Avatar firstName={emp.firstName} lastName={emp.lastName} color={emp.avatarColor} size="sm" status={emp.onlineStatus} />
                            <div className="min-w-0">
                              <div className="font-semibold text-sm text-ink truncate">{emp.firstName} {emp.lastName}</div>
                              <div className="text-xs text-ink-muted truncate">{emp.roleTitle} · {emp.code}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary">
                            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: dept?.color }} />
                            {dept?.name}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-ink-secondary">{emp.workMode}</td>
                        <td className="px-4 py-3.5 text-xs text-ink-secondary">{emp.location}</td>
                        <td className="px-4 py-3.5">
                          <Badge tone={statusTone(emp.status)} dot>{emp.status.replace('_', ' ')}</Badge>
                        </td>
                        <td className="px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="inline-flex items-center gap-1">
                            <Button size="icon" variant="ghost" title="Edit employee" onClick={() => openEdit(emp)}>
                              <Edit3 className="h-3.5 w-3.5" />
                            </Button>
                            {emp.status !== 'inactive' && (
                              <Button size="icon" variant="ghost" title="Deactivate" onClick={() => setConfirmDeactivate(emp)}>
                                <UserMinus className="h-3.5 w-3.5 text-rose-500" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )
      ) : (
        <div className="space-y-8">
          {topLeaders.map((leader) => renderOrgBranch(leader))}
        </div>
      )}

      {/* Employee Profile Drawer */}
      <Drawer
        open={Boolean(selectedEmp)}
        onClose={() => setSelectedEmp(null)}
        title={selectedEmp ? `${selectedEmp.firstName} ${selectedEmp.lastName}` : ''}
        subtitle={selectedEmp ? `${selectedEmp.roleTitle} · ${selectedEmp.code}` : ''}
      >
        {selectedEmp && (() => {
          const live = employees.find((e) => e.id === selectedEmp.id) ?? selectedEmp;
          const dept = departments.find((d) => d.id === live.department);
          const manager = employees.find((e) => e.id === live.managerId);
          const shift = shifts.find((s) => s.id === live.shiftId);
          return (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface-muted/40 p-4">
                <div className="flex items-center gap-3.5">
                  <Avatar firstName={live.firstName} lastName={live.lastName} color={live.avatarColor} size="lg" status={live.onlineStatus} />
                  <div>
                    <Badge tone={statusTone(live.status)} dot>{live.status.replace('_', ' ')}</Badge>
                    <p className="mt-1.5 text-xs text-ink-secondary flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5" /> {dept?.name}</p>
                    <p className="text-xs text-ink-secondary flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {live.location} ({live.workMode})</p>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Button size="sm" variant="secondary" onClick={() => openEdit(live)}>
                    <Edit3 className="h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      createDirectMessage(live.id);
                      setSelectedEmp(null);
                      setActiveRoute('chat');
                    }}
                  >
                    <MessageSquare className="h-3.5 w-3.5" /> Message
                  </Button>
                </div>
              </div>

              <Tabs
                tabs={[
                  { id: 'details', label: 'Job Details' },
                  { id: 'documents', label: 'Documents', count: live.documents.length },
                  { id: 'history', label: 'History', count: live.history.length },
                ]}
                active={drawerTab}
                onChange={setDrawerTab}
              />

              {drawerTab === 'details' && (
                <div className="space-y-4">
                  <p className="text-sm text-ink-secondary leading-relaxed">{live.bio}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {[
                      { label: 'Work Email', value: live.email, icon: Mail },
                      { label: 'Phone', value: live.phone, icon: Phone },
                      { label: 'Manager', value: manager ? `${manager.firstName} ${manager.lastName}` : 'Executive Team', icon: Users },
                      { label: 'Join Date', value: formatDate(live.joinDate), icon: History },
                      { label: 'Shift Schedule', value: shift ? `${shift.name} (${shift.startTime}–${shift.endTime})` : 'Standard', icon: Building2 },
                      { label: 'Annual Base', value: formatCurrency(live.salary.baseAnnual), icon: FileText },
                    ].map((row) => (
                      <div key={row.label} className="rounded-xl border border-line p-3">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">{row.label}</div>
                        <div className="mt-1 font-semibold text-ink truncate">{row.value}</div>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl border border-line p-3.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-2">
                      <Laptop className="h-3.5 w-3.5" /> Assigned Assets
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {live.assets.map((a) => <Badge key={a} tone="neutral">{a}</Badge>)}
                    </div>
                  </div>
                </div>
              )}

              {drawerTab === 'documents' && (
                <div className="space-y-2.5">
                  {live.documents.length === 0 ? (
                    <EmptyState icon={<FileText className="h-5 w-5" />} title="No documents uploaded" description="Contracts, tax forms, and IDs appear here once uploaded." />
                  ) : (
                    live.documents.map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between gap-3 rounded-xl border border-line p-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                            <FileText className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-ink">{doc.name}</p>
                            <p className="text-[11px] text-ink-muted">{doc.category} · {doc.size} · {formatDate(doc.uploadedAt)}</p>
                          </div>
                        </div>
                        <Badge tone="brand">Verified</Badge>
                      </div>
                    ))
                  )}
                </div>
              )}

              {drawerTab === 'history' && (
                <div className="space-y-3 border-l-2 border-line pl-4 ml-2">
                  {live.history.map((h) => (
                    <div key={h.id} className="relative">
                      <span className="absolute -left-[22px] top-1 h-2.5 w-2.5 rounded-full bg-brand-600 ring-4 ring-surface" />
                      <div className="text-[11px] font-semibold text-ink-muted">{formatDate(h.date)}</div>
                      <div className="text-sm font-bold text-ink">{h.title}</div>
                      <p className="text-xs text-ink-secondary mt-0.5">{h.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })()}
      </Drawer>

      {/* Add / Edit Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingEmp ? `Edit ${editingEmp.firstName} ${editingEmp.lastName}` : 'Add New Employee'}
        subtitle="Changes sync instantly with the Employee portal and Org Chart."
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="First name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} placeholder="Jordan" />
            <Input label="Last name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} placeholder="Lee" />
            <Input label="Work email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="jordan.lee@peoplehub.io" />
            <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Input label="Job title" value={form.roleTitle} onChange={(e) => setForm({ ...form, roleTitle: e.target.value })} placeholder="Product Engineer" />
            <Select label="Department" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value as DepartmentId })}>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </Select>
            <Select label="Work mode" value={form.workMode} onChange={(e) => setForm({ ...form, workMode: e.target.value as WorkMode })}>
              <option value="Hybrid">Hybrid</option>
              <option value="Remote">Remote</option>
              <option value="On-site">On-site</option>
            </Select>
            <Input label="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            <Input label="Annual base salary (USD)" type="number" value={form.baseAnnual} onChange={(e) => setForm({ ...form, baseAnnual: Number(e.target.value) })} />
            <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as EmploymentStatus })}>
              <option value="active">Active</option>
              <option value="onboarding">Onboarding</option>
              <option value="on_leave">On Leave</option>
              <option value="offboarding">Offboarding</option>
              <option value="inactive">Inactive</option>
            </Select>
          </div>
          {formError && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{formError}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit" variant="gradient">{editingEmp ? 'Save Changes' : 'Add Employee'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmDeactivate)}
        onClose={() => setConfirmDeactivate(null)}
        onConfirm={() => {
          if (confirmDeactivate) {
            deactivateEmployee(confirmDeactivate.id);
            if (selectedEmp?.id === confirmDeactivate.id) setSelectedEmp(null);
          }
        }}
        title="Deactivate Employee Profile"
        description={`Are you sure you want to deactivate ${confirmDeactivate?.firstName} ${confirmDeactivate?.lastName}? They will be marked inactive and removed from active headcount.`}
        confirmLabel="Deactivate"
      />
    </div>
  );
};
