import React from 'react';
import { CreditCard, Download } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { Badge, Button, Card, SectionHeader } from '../../components/ui/Primitives';
import { downloadTextFile, formatCurrency, formatDate } from '../../utils/helpers';

export const MyPayrollPage: React.FC = () => {
  const { currentUser, payslips, pushToast } = useAppStore();
  const myPayslips = payslips
    .filter((p) => p.employeeId === currentUser.id)
    .sort((a, b) => b.month.localeCompare(a.month));

  const ytdNet = myPayslips.filter((p) => p.status === 'paid').reduce((s, p) => s + p.netPay, 0);

  const handleDownload = (ps: typeof myPayslips[number]) => {
    const text = [
      'PEOPLEHUB PAYSLIP',
      '=================================',
      `Employee: ${currentUser.firstName} ${currentUser.lastName} (${currentUser.code})`,
      `Role: ${currentUser.roleTitle}`,
      `Pay Period: ${ps.label}`,
      `Status: ${ps.status.toUpperCase()}${ps.paidDate ? ` (${ps.paidDate})` : ''}`,
      '---------------------------------',
      `Base Pay:     ${formatCurrency(ps.basePay)}`,
      `Allowances:   ${formatCurrency(ps.allowances)}`,
      `Bonus:        ${formatCurrency(ps.bonus)}`,
      `Deductions:  -${formatCurrency(ps.deductions)}`,
      '---------------------------------',
      `NET PAY:      ${formatCurrency(ps.netPay)}`,
      '=================================',
    ].join('\n');
    downloadTextFile(`PeopleHub_Payslip_${currentUser.lastName}_${ps.month}.txt`, text);
    pushToast({ title: 'Payslip downloaded', description: `${ps.label} statement saved.`, variant: 'success' });
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="My Payslips"
        subtitle="Private compensation summary and downloadable monthly statements."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="text-xs font-medium text-ink-secondary">Annual Base Salary</div>
          <div className="mt-1 font-display text-2xl font-extrabold text-ink tabular-nums">{formatCurrency(currentUser.salary.baseAnnual)}</div>
        </Card>
        <Card className="p-5">
          <div className="text-xs font-medium text-ink-secondary">Monthly Allowance</div>
          <div className="mt-1 font-display text-2xl font-extrabold text-ink tabular-nums">{formatCurrency(currentUser.salary.allowanceMonthly)}</div>
        </Card>
        <Card className="p-5">
          <div className="text-xs font-medium text-ink-secondary">Recent Paid Total</div>
          <div className="mt-1 font-display text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">{formatCurrency(ytdNet)}</div>
        </Card>
      </div>

      <div className="space-y-3">
        {myPayslips.map((ps) => (
          <Card key={ps.id} className="p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                <CreditCard className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-display text-base font-bold text-ink">{ps.label}</h4>
                  <Badge tone={ps.status === 'paid' ? 'success' : 'warning'} dot>{ps.status}</Badge>
                </div>
                <p className="text-xs text-ink-muted mt-0.5">
                  {ps.paidDate ? `Paid on ${formatDate(ps.paidDate)}` : 'Pending December payroll release'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4 text-xs">
              <div><div className="text-ink-muted">Base</div><div className="font-bold text-ink tabular-nums">{formatCurrency(ps.basePay)}</div></div>
              <div><div className="text-ink-muted">Bonus</div><div className="font-bold text-ink tabular-nums">{formatCurrency(ps.bonus)}</div></div>
              <div><div className="text-ink-muted">Tax</div><div className="font-bold text-rose-600 dark:text-rose-400 tabular-nums">-{formatCurrency(ps.deductions)}</div></div>
              <div><div className="text-ink-muted">Net Pay</div><div className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{formatCurrency(ps.netPay)}</div></div>
            </div>

            <Button size="sm" variant="secondary" onClick={() => handleDownload(ps)}>
              <Download className="h-3.5 w-3.5" /> Download
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
};
