import React, { useState } from 'react';
import { Check, Download, Receipt, Wallet, X } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { Avatar, Badge, Button, Card, ConfirmDialog, SectionHeader, Tabs } from '../../components/ui/Primitives';
import { exportToCsv, formatCurrency, formatDate } from '../../utils/helpers';

export const PayrollPage: React.FC = () => {
  const { payrollRuns, payslips, employees, expenses, advancePayrollRun, reviewExpense, pushToast } = useAppStore();
  const [tab, setTab] = useState('runs');
  const [confirmRunId, setConfirmRunId] = useState<string | null>(null);

  const pendingExpenses = expenses.filter((e) => e.status === 'pending').length;

  const exportPayrollCsv = () => {
    exportToCsv(
      'peoplehub_payroll_dec_2026.csv',
      ['Employee', 'Month', 'Base Pay', 'Allowances', 'Bonus', 'Deductions', 'Net Pay', 'Status'],
      payslips
        .filter((p) => p.month === '2026-12')
        .map((p) => {
          const emp = employees.find((e) => e.id === p.employeeId);
          return [emp ? `${emp.firstName} ${emp.lastName}` : p.employeeId, p.label, p.basePay, p.allowances, p.bonus, p.deductions, p.netPay, p.status];
        })
    );
    pushToast({ title: 'Payroll CSV exported', variant: 'success' });
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Payroll & Reimbursements"
        subtitle="Manage salary structures, run monthly payroll with a review step, and approve expenses."
        action={
          <Button variant="secondary" onClick={exportPayrollCsv}>
            <Download className="h-4 w-4" /> Export Dec CSV
          </Button>
        }
      />

      <Tabs
        tabs={[
          { id: 'runs', label: 'Payroll Runs', count: payrollRuns.length, icon: <Wallet className="h-3.5 w-3.5" /> },
          { id: 'structures', label: 'Salary Structures', count: employees.length },
          { id: 'reimbursements', label: 'Reimbursements', count: pendingExpenses, icon: <Receipt className="h-3.5 w-3.5" /> },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'runs' && (
        <div className="space-y-4">
          {payrollRuns.slice().reverse().map((run) => (
            <Card key={run.id} className="p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="font-display text-base font-bold text-ink">{run.label}</h3>
                  <Badge tone={run.status === 'processed' ? 'success' : run.status === 'review' ? 'warning' : 'neutral'} dot>
                    {run.status === 'processed' ? 'Processed & Paid' : run.status === 'review' ? 'Ready for Review' : 'Draft'}
                  </Badge>
                </div>
                <p className="text-xs text-ink-muted">
                  {run.employeeCount} employees{run.processedAt ? ` · Finalized ${formatDate(run.processedAt)} by ${run.processedBy}` : ' · Pending HR final approval'}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-4 sm:gap-6">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Gross</div>
                  <div className="font-display text-base font-extrabold text-ink tabular-nums">{formatCurrency(run.totalGross)}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Deductions</div>
                  <div className="font-display text-base font-extrabold text-rose-600 dark:text-rose-400 tabular-nums">-{formatCurrency(run.totalDeductions)}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Net Payout</div>
                  <div className="font-display text-base font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">{formatCurrency(run.totalNet)}</div>
                </div>
              </div>
              {run.status !== 'processed' && (
                <div className="flex gap-2 shrink-0">
                  <Button variant="gradient" onClick={() => setConfirmRunId(run.id)}>
                    Approve & Run Payroll
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {tab === 'structures' && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-line bg-surface-muted/50 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  <th className="px-5 py-3">Employee</th>
                  <th className="px-4 py-3">Annual Base</th>
                  <th className="px-4 py-3">Target Bonus</th>
                  <th className="px-4 py-3">Monthly Allowance</th>
                  <th className="px-4 py-3">Tax & Deductions</th>
                  <th className="px-4 py-3 text-right">Est. Monthly Net</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {employees.slice(0, 20).map((emp) => {
                  const grossMo = emp.salary.baseAnnual / 12 + emp.salary.allowanceMonthly;
                  const netMo = Math.round(grossMo * (1 - emp.salary.deductionPct / 100));
                  return (
                    <tr key={emp.id} className="hover:bg-surface-muted/35">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar firstName={emp.firstName} lastName={emp.lastName} color={emp.avatarColor} size="sm" />
                          <div>
                            <div className="text-xs font-bold text-ink">{emp.firstName} {emp.lastName}</div>
                            <div className="text-[11px] text-ink-muted">{emp.roleTitle}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold tabular-nums text-ink">{formatCurrency(emp.salary.baseAnnual)}</td>
                      <td className="px-4 py-3 text-xs tabular-nums text-ink-secondary">{formatCurrency(emp.salary.bonusAnnual)}</td>
                      <td className="px-4 py-3 text-xs tabular-nums text-ink-secondary">{formatCurrency(emp.salary.allowanceMonthly)}/mo</td>
                      <td className="px-4 py-3 text-xs tabular-nums text-ink-secondary">{emp.salary.deductionPct}%</td>
                      <td className="px-4 py-3 text-right text-xs font-bold tabular-nums text-emerald-600 dark:text-emerald-400">{formatCurrency(netMo)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'reimbursements' && (
        <div className="space-y-3">
          {expenses.map((exp) => {
            const emp = employees.find((e) => e.id === exp.employeeId);
            return (
              <Card key={exp.id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {emp && <Avatar firstName={emp.firstName} lastName={emp.lastName} color={emp.avatarColor} size="sm" />}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-ink">{exp.title}</span>
                      <Badge tone="brand">{exp.category}</Badge>
                      <Badge tone={exp.status === 'approved' ? 'success' : exp.status === 'rejected' ? 'danger' : 'warning'} dot>{exp.status}</Badge>
                    </div>
                    <p className="text-xs text-ink-secondary mt-0.5">
                      {emp ? `${emp.firstName} ${emp.lastName}` : 'Employee'} · {formatDate(exp.date)} · Receipt: {exp.receiptName}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-display text-base font-extrabold tabular-nums text-ink">{formatCurrency(exp.amount)}</span>
                  {exp.status === 'pending' && (
                    <div className="flex gap-1.5">
                      <Button size="sm" variant="secondary" onClick={() => reviewExpense(exp.id, 'rejected', 'Please attach itemized receipt.')}>
                        <X className="h-3.5 w-3.5 text-rose-500" />
                      </Button>
                      <Button size="sm" onClick={() => reviewExpense(exp.id, 'approved', 'Approved for next payout.')}>
                        <Check className="h-3.5 w-3.5" /> Approve
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmRunId)}
        onClose={() => setConfirmRunId(null)}
        onConfirm={() => { if (confirmRunId) advancePayrollRun(confirmRunId, 'processed'); }}
        title="Finalize Monthly Payroll"
        description="Confirm all totals and deductions. Approving will release all employee payslips across the Employee Portal and send notifications."
        confirmLabel="Approve & Release Payslips"
        danger={false}
      />
    </div>
  );
};
