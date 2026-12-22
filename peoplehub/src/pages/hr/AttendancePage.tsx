import React, { useMemo, useState } from 'react';
import { Calendar, Clock, Plus, Search, AlertCircle } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { Holiday } from '../../types';
import { Avatar, Badge, Button, Card, Input, Modal, SectionHeader, Select, Tabs } from '../../components/ui/Primitives';
import { TODAY, formatDate } from '../../utils/helpers';

export const AttendancePage: React.FC = () => {
  const { attendance, employees, shifts, holidays, departments, assignShift, addHoliday } = useAppStore();
  const [tab, setTab] = useState('log');
  const [selectedDate, setSelectedDate] = useState(TODAY);
  const [search, setSearch] = useState('');
  const [holidayModal, setHolidayModal] = useState(false);
  const [newHoliday, setNewHoliday] = useState({ name: '', date: '2027-04-15', type: 'Company' as Holiday['type'], description: '' });

  const dates = useMemo(() => Array.from(new Set(attendance.map((a) => a.date))).sort().reverse(), [attendance]);

  const dailyRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return attendance
      .filter((a) => a.date === selectedDate)
      .map((a) => ({ record: a, emp: employees.find((e) => e.id === a.employeeId) }))
      .filter(({ emp }) => {
        if (!emp) return false;
        if (!q) return true;
        return `${emp.firstName} ${emp.lastName} ${emp.department}`.toLowerCase().includes(q);
      });
  }, [attendance, selectedDate, employees, search]);

  const lateArrivals = dailyRecords.filter((d) => d.record.status === 'late');
  const presentCount = dailyRecords.filter((d) => d.record.status === 'present').length;
  const leaveCount = dailyRecords.filter((d) => d.record.status === 'on_leave').length;

  const statusTone = (status: string) => {
    if (status === 'present') return 'success';
    if (status === 'late' || status === 'half_day') return 'warning';
    if (status === 'absent') return 'danger';
    if (status === 'on_leave') return 'cyan';
    return 'neutral';
  };

  const handleAddHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHoliday.name.trim() || !newHoliday.date) return;
    addHoliday(newHoliday);
    setHolidayModal(false);
    setNewHoliday({ name: '', date: '2027-04-15', type: 'Company', description: '' });
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Attendance & Shifts"
        subtitle="Daily check-in logs, late arrivals, shift schedules, and the company holiday calendar."
        action={
          <Button variant="gradient" onClick={() => setHolidayModal(true)}>
            <Plus className="h-4 w-4" /> Add Holiday
          </Button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'On Time', value: presentCount, tone: 'success' as const },
          { label: 'Late Arrivals', value: lateArrivals.length, tone: 'warning' as const },
          { label: 'On Leave', value: leaveCount, tone: 'cyan' as const },
          { label: 'Active Shifts', value: shifts.length, tone: 'brand' as const },
        ].map((s) => (
          <Card key={s.label} className="p-4">
            <div className="text-xs font-medium text-ink-secondary">{s.label}</div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="font-display text-2xl font-extrabold text-ink tabular-nums">{s.value}</span>
              <Badge tone={s.tone}>{formatDate(selectedDate, { month: 'short', day: 'numeric' })}</Badge>
            </div>
          </Card>
        ))}
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          tabs={[
            { id: 'log', label: 'Daily Log', count: dailyRecords.length, icon: <Clock className="h-3.5 w-3.5" /> },
            { id: 'late', label: 'Late Arrivals', count: lateArrivals.length, icon: <AlertCircle className="h-3.5 w-3.5" /> },
            { id: 'shifts', label: 'Shift Planner', count: shifts.length },
            { id: 'holidays', label: 'Holiday Calendar', count: holidays.length, icon: <Calendar className="h-3.5 w-3.5" /> },
          ]}
          active={tab}
          onChange={setTab}
        />
        {(tab === 'log' || tab === 'late') && (
          <div className="flex gap-2">
            <select
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink focus:border-brand-500 focus:outline-none"
            >
              {dates.map((d) => <option key={d} value={d}>{formatDate(d)}</option>)}
            </select>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-ink-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter employee..."
                className="w-44 rounded-xl border border-line bg-surface pl-8 pr-3 py-2 text-xs text-ink focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>

      {(tab === 'log' || tab === 'late') && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-line bg-surface-muted/50 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  <th className="px-5 py-3">Employee</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Clock In</th>
                  <th className="px-4 py-3">Clock Out</th>
                  <th className="px-4 py-3">Hours</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {(tab === 'late' ? lateArrivals : dailyRecords).map(({ record, emp }) => {
                  if (!emp) return null;
                  const dept = departments.find((d) => d.id === emp.department);
                  return (
                    <tr key={record.id} className="hover:bg-surface-muted/35 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar firstName={emp.firstName} lastName={emp.lastName} color={emp.avatarColor} size="sm" />
                          <div>
                            <div className="text-xs font-bold text-ink">{emp.firstName} {emp.lastName}</div>
                            <div className="text-[11px] text-ink-muted">{record.workMode}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-ink-secondary">{dept?.name}</td>
                      <td className="px-4 py-3 text-xs font-semibold tabular-nums text-ink">{record.clockIn ?? '—'}</td>
                      <td className="px-4 py-3 text-xs font-semibold tabular-nums text-ink">{record.clockOut ?? (record.clockIn ? 'Active' : '—')}</td>
                      <td className="px-4 py-3 text-xs tabular-nums text-ink-secondary">{record.hoursWorked > 0 ? `${record.hoursWorked}h` : '—'}</td>
                      <td className="px-4 py-3"><Badge tone={statusTone(record.status)} dot>{record.status.replace('_', ' ')}</Badge></td>
                      <td className="px-4 py-3 text-xs text-ink-muted">{record.note ?? '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'shifts' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {shifts.map((sh) => {
              const count = employees.filter((e) => e.shiftId === sh.id).length;
              return (
                <Card key={sh.id} className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: sh.color }} />
                    <Badge tone="neutral">{count} assigned</Badge>
                  </div>
                  <h4 className="font-display text-sm font-bold text-ink">{sh.name}</h4>
                  <p className="mt-1 text-xs font-semibold text-brand-600 dark:text-brand-400 tabular-nums">{sh.startTime} – {sh.endTime}</p>
                  <p className="mt-1 text-[11px] text-ink-muted">{sh.days} · {sh.graceMinutes}m grace</p>
                </Card>
              );
            })}
          </div>
          <Card className="p-5">
            <h3 className="font-display text-sm font-bold text-ink mb-4">Quick Shift Assignment</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {employees.slice(0, 12).map((emp) => (
                <div key={emp.id} className="flex items-center justify-between gap-3 rounded-xl border border-line p-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar firstName={emp.firstName} lastName={emp.lastName} color={emp.avatarColor} size="sm" />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-ink">{emp.firstName} {emp.lastName}</div>
                      <div className="truncate text-[10px] text-ink-muted">{emp.roleTitle}</div>
                    </div>
                  </div>
                  <select
                    value={emp.shiftId}
                    onChange={(e) => assignShift(emp.id, e.target.value)}
                    className="rounded-lg border border-line bg-surface-muted px-2.5 py-1.5 text-xs font-medium text-ink focus:outline-none"
                  >
                    {shifts.map((sh) => <option key={sh.id} value={sh.id}>{sh.name}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === 'holidays' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {holidays.map((h) => (
            <Card key={h.id} className="p-4 flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl accent-gradient text-white shadow-soft">
                <span className="text-[9px] font-bold uppercase">{formatDate(h.date, { month: 'short' })}</span>
                <span className="font-display text-base font-extrabold leading-none">{formatDate(h.date, { day: 'numeric' })}</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-display text-sm font-bold text-ink truncate">{h.name}</h4>
                  <Badge tone={h.type === 'Public' ? 'cyan' : h.type === 'Company' ? 'brand' : 'neutral'}>{h.type}</Badge>
                </div>
                <p className="mt-1 text-xs text-ink-secondary">{h.description}</p>
                <p className="mt-1.5 text-[10px] font-semibold text-ink-muted">{formatDate(h.date, { weekday: 'long', year: 'numeric' })}</p>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={holidayModal} onClose={() => setHolidayModal(false)} title="Add Company Holiday" size="sm">
        <form onSubmit={handleAddHoliday} className="space-y-4">
          <Input label="Holiday name" value={newHoliday.name} onChange={(e) => setNewHoliday({ ...newHoliday, name: e.target.value })} placeholder="Summer Recharge Day" />
          <Input label="Date" type="date" value={newHoliday.date} onChange={(e) => setNewHoliday({ ...newHoliday, date: e.target.value })} />
          <Select label="Type" value={newHoliday.type} onChange={(e) => setNewHoliday({ ...newHoliday, type: e.target.value as Holiday['type'] })}>
            <option value="Company">Company</option>
            <option value="Public">Public</option>
            <option value="Optional">Optional</option>
          </Select>
          <Input label="Description" value={newHoliday.description} onChange={(e) => setNewHoliday({ ...newHoliday, description: e.target.value })} placeholder="Optional note for employees" />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setHolidayModal(false)}>Cancel</Button>
            <Button type="submit" variant="gradient">Add Holiday</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
