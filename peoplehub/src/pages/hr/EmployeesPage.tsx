import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Building2,
  Download,
  Edit3,
  FileText,
  GitFork,
  History,
  Laptop,
  LayoutGrid,
  List,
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
import { TODAY, cn, exportToCsv, formatCurrency, formatDate } from '../../utils/helpers';

type SortKey = 'name' | 'department' | 'location' | 'joinDate' | 'status';

export const EmployeesPage: React.FC = () => {
  const {
    employees,
    departments,
    shifts,
    addEmployee,
    updateEmployee,
    deactivateEmployee,
    assignShift,
    createDirectMessage,
    setActiveRoute,
    pushToast,
  } = useAppStore();

  const [view, setView] = useState('directory');
  const [layoutMode, setLayoutMode] = useState<'list' | 'grid'>('list');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkShiftId, setBulkShiftId] = useState('sh-day');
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
    const list = employees.filter((e) => {
      if (deptFilter !== 'all' && e.department !== deptFilter) return false;
      if (statusFilter !== 'all' && e.status !== statusFilter) return false;
      if (!q) return true;
      return `${e.firstName} ${e.lastName} ${e.email} ${e.roleTitle} ${e.code} ${e.location}`.toLowerCase().includes(q);
    });
    return [...list].sort((a, b) => {
      const mul = sortDir === 'asc' ? 1 : -1;
      if (sortKey === 'name') return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`) * mul;
      return String(a[sortKey]).localeCompare(String(b[sortKey])) * mul;
    });
  }, [employees, search, deptFilter, statusFilter, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return <ArrowUpDown className="h-3 w-3 text-ink-muted" />;
    return sortDir === 'asc' ? <ArrowUp className="h-3 w-3 text-accent-text" /> : <ArrowDown className="h-3 w-3 text-accent-text" />;
  };

  const allSelected = filtered.length > 0 && filtered.every((e) => selectedIds.includes(e.id));

  const toggleSelectAll = () => {
    if (allSelected) setSelectedIds([]);
    else setSelectedIds(filtered.map((e) => e.id));
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleBulkExport = () => {
    const rows = employees.filter((e) => selectedIds.includes(e.id));
    exportToCsv(
      'peoplehub_selected_employees.csv',
      ['Code', 'Name', 'Email', 'Department', 'Title', 'Status', 'Location'],
      rows.map((e) => [e.code, `${e.firstName} ${e.lastName}`, e.email, e.department, e.roleTitle, e.status, e.location])
    );
    pushToast({ title: `Exported ${rows.length} selected employees`, variant: 'success' });
  };

  const handleBulkShift = () => {
    selectedIds.forEach((id) => assignShift(id, bulkShiftId));
    setSelectedIds([]);
  };

  const handleBulkDeactivate = () => {
    selectedIds.forEach((id) => deactivateEmployee(id));
    setSelectedIds([]);
  };

  const statusTone = (status: EmploymentStatus) => {
    if (status === 'active') return 'success';
    if (status === 'on_leave' || status === 'onboarding') return 'warning';
    if (status === 'offboarding' || status === 'inactive') return 'danger';
    return 'neutral';
  };

  const openAdd = () => {
    setEditingEmp(null);
    setForm({
      firstName: '', lastName: '', email: '', phone: '+1 (415) 555-0192', roleTitle: '',
      department: 'engineering', workMode: 'Hybrid', location: 'San Francisco, CA',
      baseAnnual: 130000, status: 'active', shiftId: 'sh-day',
    });
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (emp: Employee) => {
    setEditingEmp(emp);
    setForm({
      firstName: emp.firstName, lastName: emp.lastName, email: emp.email, phone: emp.phone,
      roleTitle: emp.roleTitle, department: emp.department, workMode: emp.workMode,
      location: emp.location, baseAnnual: emp.salary.baseAnnual, status: emp.status, shiftId: emp.shiftId,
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
        firstName: form.firstName.trim(), lastName: form.lastName.trim(), email: form.email.trim(),
        phone: form.phone.trim(), roleTitle: form.roleTitle.trim(), department: form.department,
        workMode: form.workMode, location: form.location.trim(), status: form.status, shiftId: form.shiftId,
        salary: { ...editingEmp.salary, baseAnnual: Number(form.baseAnnual) || editingEmp.salary.baseAnnual },
      });
    } else {
      addEmployee({
        firstName: form.firstName.trim(), lastName: form.lastName.trim(), email: form.email.trim(),
        phone: form.phone.trim(), avatarColor: '#1E4E45', roleTitle: form.roleTitle.trim(),
        department: form.department, portalRole: form.department === 'people' ? 'hr' : 'employee',
        managerId: departments.find((d) => d.id === form.department)?.leadId ?? null,
        status: form.status, workMode: form.workMode, location: form.location.trim(),
        joinDate: TODAY, birthDate: '06-15', onlineStatus: 'online', shiftId: form.shiftId,
        bio: `${form.roleTitle} in ${form.department}`, emergencyContact: 'Pending contact',
        leaveBalance: {
          annual: { total: 20, used: 0 }, sick: { total: 10, used: 0 },
          casual: { total: 6, used: 0 }, parental: { total: 60, used: 0 },
        },
        salary: {
          baseAnnual: Number(form.baseAnnual) || 120000,
          bonusAnnual: Math.round((Number(form.baseAnnual) || 120000) * 0.1),
          allowanceMonthly: 500, deductionPct: 22,
        },
      });
    }
    setFormOpen(false);
  };

  const handleExport = () => {
    exportToCsv(
      'peoplehub_employees.csv',
      ['Code', 'Name', 'Email', 'Department', 'Title', 'Status', 'Work mode', 'Location', 'Join date', 'Base annual'],
      filtered.map((e) => [e.code, `${e.firstName} ${e.lastName}`, e.email, e.department, e.roleTitle, e.status, e.workMode, e.location, e.joinDate, e.salary.baseAnnual])
    );
    pushToast({ title: `Exported ${filtered.length} employees to CSV`, variant: 'success' });
  };

  const topLeaders = useMemo(() => employees.filter((e) => !e.managerId && e.status !== 'inactive'), [employees]);

  const renderOrgBranch = (leader: Employee) => {
    const reports = employees.filter((e) => e.managerId === leader.id && e.status !== 'inactive');
    const dept = departments.find((d) => d.id === leader.department);
    return (
      <div key={leader.id} className="flex flex-col items-center">
        <Card hover onClick={() => { setSelectedEmp(leader); setDrawerTab('details'); }} className="w-60 p-4 text-center">
          <div className="mb-2 flex justify-center">
            <Avatar firstName={leader.firstName} lastName={leader.lastName} color={leader.avatarColor} size="md" status={leader.onlineStatus} />
          </div>
          <div className="font-display text-sm font-bold text-ink truncate">{leader.firstName} {leader.lastName}</div>
          <div className="text-xs text-ink-secondary truncate">{leader.roleTitle}</div>
          <div className="mt-2 flex items-center justify-center gap-1.5">
            <Badge tone="brand">{dept?.name}</Badge>
            <Badge tone="neutral">{reports.length} reports</Badge>
          </div>
        </Card>
        {reports.length > 0 && (
          <div className="mt-3 flex flex-col items-center w-full">
            <div className="h-5 w-px bg-line-strong" />
            <div className="flex flex-wrap justify-center gap-3 pt-3 border-t border-line w-full max-w-5xl">
              {reports.map((r) => (
                <button
                  key={r.id}
                  onClick={() => { setSelectedEmp(r); setDrawerTab('details'); }}
                  className="flex items-center gap-2.5 rounded-panel border border-line bg-surface px-3 py-2.5 text-left hover:border-accent transition-colors w-52"
                >
                  <Avatar firstName={r.firstName} lastName={r.lastName} color={r.avatarColor} size="sm" status={r.onlineStatus} />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-ink">{r.firstName} {r.lastName}</div>
                    <div className="truncate text-[11px] text-ink-muted">{r.roleTitle}</div>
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
    <div className="space-y-5">
      <SectionHeader
        title="Employees"
        subtitle={`${employees.filter((e) => e.status !== 'inactive').length} active members across ${departments.length} departments`}
        action={
          <>
            <Button variant="secondary" onClick={handleExport}>
              <Download className="h-4 w-4" /> Export CSV
            </Button>
            <Button variant="primary" onClick={openAdd}>
              <Plus className="h-4 w-4" /> Add employee
            </Button>
          </>
        }
      />

      {/* Controls Bar */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <Tabs
          tabs={[
            { id: 'directory', label: 'Directory', count: filtered.length, icon: <Users className="h-3.5 w-3.5" /> },
            { id: 'org', label: 'Org chart', icon: <GitFork className="h-3.5 w-3.5" /> },
          ]}
          active={view}
          onChange={setView}
        />

        {view === 'directory' && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, role, ID..."
                className="w-full sm:w-56 control-input pl-8 pr-3 py-1.5 text-xs"
              />
            </div>
            <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="control-input px-2.5 py-1.5 text-xs">
              <option value="all">All departments</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="control-input px-2.5 py-1.5 text-xs">
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="on_leave">On leave</option>
              <option value="onboarding">Onboarding</option>
              <option value="offboarding">Offboarding</option>
              <option value="inactive">Inactive</option>
            </select>
            <div className="inline-flex rounded-control border border-line bg-surface p-0.5">
              <button
                onClick={() => setLayoutMode('list')}
                aria-label="List view"
                className={cn('rounded-control p-1.5 transition-colors', layoutMode === 'list' ? 'bg-accent text-white' : 'text-ink-muted hover:text-ink')}
              >
                <List className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setLayoutMode('grid')}
                aria-label="Grid view"
                className={cn('rounded-control p-1.5 transition-colors', layoutMode === 'grid' ? 'bg-accent text-white' : 'text-ink-muted hover:text-ink')}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bulk Action Bar */}
      {view === 'directory' && selectedIds.length > 0 && (
        <div className="rounded-control border border-marigold bg-warning-soft px-4 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <span className="text-xs font-semibold text-warning-text">{selectedIds.length} selected</span>
          <div className="flex flex-wrap items-center gap-2">
            <select value={bulkShiftId} onChange={(e) => setBulkShiftId(e.target.value)} className="control-input px-2 py-1 text-xs">
              {shifts.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <Button size="sm" variant="secondary" onClick={handleBulkShift}>Assign shift</Button>
            <Button size="sm" variant="secondary" onClick={handleBulkExport}>Export selected</Button>
            <Button size="sm" variant="danger" onClick={handleBulkDeactivate}>Deactivate</Button>
            <Button size="sm" variant="ghost" onClick={() => setSelectedIds([])}>Clear</Button>
          </div>
        </div>
      )}

      {view === 'directory' ? (
        filtered.length === 0 ? (
          <EmptyState
            icon={<Users className="h-5 w-5" />}
            title="No employees match those filters"
            description="Adjust your search query or reset the department and status filters."
            action={<Button variant="secondary" onClick={() => { setSearch(''); setDeptFilter('all'); setStatusFilter('all'); }}>Clear filters</Button>}
          />
        ) : layoutMode === 'list' ? (
          <section className="panel-surface overflow-hidden">
            <div className="overflow-auto max-h-[68vh]">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 z-10 bg-surface-muted border-b border-line text-xs font-medium text-ink-secondary">
                  <tr>
                    <th className="w-10 px-4 py-2.5">
                      <input type="checkbox" checked={allSelected} onChange={toggleSelectAll} aria-label="Select all employees" className="accent-evergreen rounded" />
                    </th>
                    <th className="px-3 py-2.5">
                      <button onClick={() => toggleSort('name')} className="inline-flex items-center gap-1 hover:text-ink">
                        Employee <SortIcon col="name" />
                      </button>
                    </th>
                    <th className="px-3 py-2.5">
                      <button onClick={() => toggleSort('department')} className="inline-flex items-center gap-1 hover:text-ink">
                        Department <SortIcon col="department" />
                      </button>
                    </th>
                    <th className="px-2 py-2.5">
                      <button onClick={() => toggleSort('location')} className="inline-flex items-center gap-1 hover:text-ink">
                        Location <SortIcon col="location" />
                      </button>
                    </th>
                    <th className="px-2 py-2.5 hidden xl:table-cell">
                      <button onClick={() => toggleSort('joinDate')} className="inline-flex items-center gap-1 hover:text-ink">
                        Joined <SortIcon col="joinDate" />
                      </button>
                    </th>
                    <th className="px-2 py-2.5">
                      <button onClick={() => toggleSort('status')} className="inline-flex items-center gap-1 hover:text-ink">
                        Status <SortIcon col="status" />
                      </button>
                    </th>
                    <th className="px-3 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((emp) => {
                    const dept = departments.find((d) => d.id === emp.department);
                    const checked = selectedIds.includes(emp.id);
                    return (
                      <tr
                        key={emp.id}
                        onClick={() => { setSelectedEmp(emp); setDrawerTab('details'); }}
                        className={cn(
                          'transition-colors cursor-pointer',
                          checked ? 'bg-accent-soft' : 'hover:bg-canvas'
                        )}
                      >
                        <td className="px-4 py-2.5" onClick={(e) => e.stopPropagation()}>
                          <input type="checkbox" checked={checked} onChange={() => toggleSelectOne(emp.id)} aria-label={`Select ${emp.firstName} ${emp.lastName}`} className="accent-evergreen rounded" />
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-2.5">
                            <Avatar firstName={emp.firstName} lastName={emp.lastName} color={emp.avatarColor} size="sm" status={emp.onlineStatus} />
                            <div className="min-w-0">
                              <div className="font-semibold text-[13px] text-ink truncate leading-tight">{emp.firstName} {emp.lastName}</div>
                              <div className="text-[11px] text-ink-muted truncate">{emp.roleTitle} · {emp.code}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="inline-flex items-center gap-1.5 text-xs text-ink-secondary whitespace-nowrap">
                            <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: dept?.color }} />
                            {dept?.name}
                          </span>
                        </td>
                        <td className="px-2 py-2.5 text-xs text-ink-secondary whitespace-nowrap">{emp.location}</td>
                        <td className="px-2 py-2.5 text-xs tabular-nums text-ink-secondary whitespace-nowrap hidden xl:table-cell">{formatDate(emp.joinDate, { month: 'short', year: 'numeric' })}</td>
                        <td className="px-2 py-2.5"><Badge tone={statusTone(emp.status)} dot>{emp.status.replace('_', ' ')}</Badge></td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                          <div className="inline-flex items-center gap-0.5">
                            <Button size="icon" variant="ghost" title="Edit employee" onClick={() => openEdit(emp)}>
                              <Edit3 className="h-3.5 w-3.5" />
                            </Button>
                            {emp.status !== 'inactive' && (
                              <Button size="icon" variant="ghost" title="Deactivate" onClick={() => setConfirmDeactivate(emp)}>
                                <UserMinus className="h-3.5 w-3.5 text-danger-text" />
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
          </section>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((emp) => {
              const dept = departments.find((d) => d.id === emp.department);
              return (
                <Card
                  key={emp.id}
                  hover
                  onClick={() => { setSelectedEmp(emp); setDrawerTab('details'); }}
                  className="p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <Avatar firstName={emp.firstName} lastName={emp.lastName} color={emp.avatarColor} size="md" status={emp.onlineStatus} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-display text-sm font-bold text-ink">{emp.firstName} {emp.lastName}</div>
                      <div className="truncate text-xs text-ink-secondary">{emp.roleTitle}</div>
                      <div className="mt-1 text-[11px] text-ink-muted">{emp.location}</div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-line">
                    <span className="inline-flex items-center gap-1.5 text-xs text-ink-secondary">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: dept?.color }} />
                      {dept?.name}
                    </span>
                    <Badge tone={statusTone(emp.status)} dot>{emp.status.replace('_', ' ')}</Badge>
                  </div>
                </Card>
              );
            })}
          </div>
        )
      ) : (
        <div className="space-y-8 py-2">{topLeaders.map((leader) => renderOrgBranch(leader))}</div>
      )}

      {/* Profile Drawer */}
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
              <div className="flex items-center justify-between gap-4 rounded-panel border border-line bg-canvas p-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <Avatar firstName={live.firstName} lastName={live.lastName} color={live.avatarColor} size="lg" status={live.onlineStatus} />
                  <div className="min-w-0">
                    <Badge tone={statusTone(live.status)} dot>{live.status.replace('_', ' ')}</Badge>
                    <p className="mt-1.5 text-xs text-ink-secondary flex items-center gap-1.5 truncate"><Building2 className="h-3.5 w-3.5 shrink-0" /> {dept?.name}</p>
                    <p className="text-xs text-ink-secondary flex items-center gap-1.5 truncate"><MapPin className="h-3.5 w-3.5 shrink-0" /> {live.location} ({live.workMode})</p>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 shrink-0">
                  <Button size="sm" variant="secondary" onClick={() => openEdit(live)}><Edit3 className="h-3.5 w-3.5" /> Edit</Button>
                  <Button size="sm" onClick={() => { createDirectMessage(live.id); setSelectedEmp(null); setActiveRoute('chat'); }}>
                    <MessageSquare className="h-3.5 w-3.5" /> Message
                  </Button>
                </div>
              </div>

              <Tabs
                tabs={[
                  { id: 'details', label: 'Job details' },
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
                      { label: 'Work email', value: live.email, href: `mailto:${live.email}`, icon: Mail },
                      { label: 'Phone', value: live.phone, href: `tel:${live.phone.replace(/[^\d+]/g, '')}`, icon: Phone },
                      { label: 'Manager', value: manager ? `${manager.firstName} ${manager.lastName}` : 'Executive team', icon: Users },
                      { label: 'Join date', value: formatDate(live.joinDate), icon: History },
                      { label: 'Shift schedule', value: shift ? `${shift.name} (${shift.startTime}–${shift.endTime})` : 'Standard', icon: Building2 },
                      { label: 'Annual base', value: formatCurrency(live.salary.baseAnnual), icon: FileText },
                    ].map((row) => (
                      <div key={row.label} className="rounded-control bg-canvas p-3">
                        <div className="text-xs text-ink-muted">{row.label}</div>
                        {row.href ? (
                          <a href={row.href} className="mt-1 block font-medium text-accent-text hover:underline truncate">
                            {row.value}
                          </a>
                        ) : (
                          <div className="mt-1 font-medium text-ink truncate">{row.value}</div>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="rounded-control border border-line p-3.5">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted mb-2">
                      <Laptop className="h-3.5 w-3.5" /> Assigned assets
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
                      <div key={doc.id} className="flex items-center justify-between gap-3 rounded-control border border-line p-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-accent-soft text-accent-text">
                            <FileText className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-ink">{doc.name}</p>
                            <p className="text-[11px] text-ink-muted">{doc.category} · {doc.size} · {formatDate(doc.uploadedAt)}</p>
                          </div>
                        </div>
                        <Badge tone="success">Verified</Badge>
                      </div>
                    ))
                  )}
                </div>
              )}

              {drawerTab === 'history' && (
                <div className="space-y-3 border-l-2 border-line pl-4 ml-2">
                  {live.history.map((h) => (
                    <div key={h.id} className="relative">
                      <span className="absolute -left-[22px] top-1 h-2.5 w-2.5 rounded-full bg-accent ring-4 ring-surface" />
                      <div className="text-[11px] text-ink-muted">{formatDate(h.date)}</div>
                      <div className="text-sm font-semibold text-ink">{h.title}</div>
                      <p className="text-xs text-ink-secondary mt-0.5">{h.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })()}
      </Drawer>

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editingEmp ? `Edit ${editingEmp.firstName} ${editingEmp.lastName}` : 'Add new employee'} subtitle="Changes sync immediately with the Employee portal and Org chart" size="lg">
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
              <option value="on_leave">On leave</option>
              <option value="offboarding">Offboarding</option>
              <option value="inactive">Inactive</option>
            </Select>
          </div>
          {formError && <p className="text-xs font-medium text-danger-text">{formError}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">{editingEmp ? 'Save changes' : 'Add employee'}</Button>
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
        title="Deactivate employee profile"
        description={`Are you sure you want to deactivate ${confirmDeactivate?.firstName} ${confirmDeactivate?.lastName}? They will be marked inactive and removed from active headcount.`}
        confirmLabel="Deactivate"
      />
    </div>
  );
};
