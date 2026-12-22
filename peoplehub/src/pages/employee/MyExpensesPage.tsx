import React, { useState } from 'react';
import { Plus, Receipt } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { ExpenseClaim } from '../../types';
import { Badge, Button, Card, EmptyState, Input, Modal, SectionHeader, Select, Textarea } from '../../components/ui/Primitives';
import { TODAY, formatCurrency, formatDate } from '../../utils/helpers';

export const MyExpensesPage: React.FC = () => {
  const { currentUser, expenses, submitExpense } = useAppStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: 'Travel' as ExpenseClaim['category'],
    amount: 0,
    date: TODAY,
    receiptName: 'receipt_scan.pdf',
    description: '',
  });
  const [error, setError] = useState('');

  const myExpenses = expenses.filter((e) => e.employeeId === currentUser.id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || form.amount <= 0) {
      setError('Please enter a title and an amount greater than $0.');
      return;
    }
    submitExpense({ ...form, amount: Number(form.amount) });
    setOpen(false);
    setForm({ title: '', category: 'Travel', amount: 0, date: TODAY, receiptName: 'receipt_scan.pdf', description: '' });
    setError('');
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="My Expenses"
        subtitle="Submit reimbursement claims and track Finance approval status."
        action={
          <Button variant="gradient" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" /> Submit Expense
          </Button>
        }
      />

      {myExpenses.length === 0 ? (
        <EmptyState icon={<Receipt className="h-5 w-5" />} title="No expense claims" description="Submit travel, software, or equipment receipts for reimbursement." />
      ) : (
        <div className="space-y-3">
          {myExpenses.map((exp) => (
            <Card key={exp.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-display text-sm font-bold text-ink">{exp.title}</span>
                  <Badge tone="brand">{exp.category}</Badge>
                  <Badge tone={exp.status === 'approved' ? 'success' : exp.status === 'rejected' ? 'danger' : 'warning'} dot>{exp.status}</Badge>
                </div>
                <p className="mt-1 text-xs text-ink-secondary">{formatDate(exp.date)} · {exp.receiptName} · {exp.description}</p>
                {exp.comment && <p className="mt-1.5 text-[11px] text-ink-muted italic">Note: {exp.comment}</p>}
              </div>
              <div className="font-display text-lg font-extrabold text-ink tabular-nums">{formatCurrency(exp.amount)}</div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Submit Expense Claim" subtitle="Claims sync immediately with HR Payroll reimbursements." size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Expense title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Client lunch or software license" />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as ExpenseClaim['category'] })}>
              <option value="Travel">Travel</option>
              <option value="Meals">Meals</option>
              <option value="Software">Software</option>
              <option value="Equipment">Equipment</option>
              <option value="Training">Training</option>
              <option value="Wellness">Wellness</option>
            </Select>
            <Input label="Amount (USD)" type="number" min={1} value={form.amount || ''} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            <Input label="Receipt filename" value={form.receiptName} onChange={(e) => setForm({ ...form, receiptName: e.target.value })} />
          </div>
          <Textarea label="Description" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} error={error} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="gradient">Submit Claim</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
