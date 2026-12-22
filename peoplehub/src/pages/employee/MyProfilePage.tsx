import React, { useState } from 'react';
import { FileText, Laptop, Upload } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { EmployeeDocument } from '../../types';
import { Avatar, Badge, Button, Card, Input, Modal, SectionHeader, Select, Textarea } from '../../components/ui/Primitives';
import { formatDate } from '../../utils/helpers';

export const MyProfilePage: React.FC = () => {
  const { currentUser, departments, updateEmployee, addEmployeeDocument } = useAppStore();
  const [phone, setPhone] = useState(currentUser.phone);
  const [location, setLocation] = useState(currentUser.location);
  const [emergencyContact, setEmergencyContact] = useState(currentUser.emergencyContact);
  const [bio, setBio] = useState(currentUser.bio);
  const [docModal, setDocModal] = useState(false);
  const [docForm, setDocForm] = useState({ name: '', category: 'Certification' as EmployeeDocument['category'], size: '540 KB' });

  const dept = departments.find((d) => d.id === currentUser.department);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateEmployee(currentUser.id, { phone, location, emergencyContact, bio });
  };

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docForm.name.trim()) return;
    addEmployeeDocument(currentUser.id, {
      name: docForm.name.trim().endsWith('.pdf') ? docForm.name.trim() : `${docForm.name.trim()}.pdf`,
      category: docForm.category,
      size: docForm.size,
    });
    setDocModal(false);
    setDocForm({ name: '', category: 'Certification', size: '540 KB' });
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Profile & Documents"
        subtitle="Keep your personal details up to date and securely upload verification files"
        action={
          <Button variant="primary" onClick={() => setDocModal(true)}>
            <Upload className="h-4 w-4" /> Upload Document
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-6 space-y-5">
          <div className="flex items-center gap-4">
            <Avatar firstName={currentUser.firstName} lastName={currentUser.lastName} color={currentUser.avatarColor} size="xl" status="online" />
            <div>
              <h2 className="text-xl font-bold text-ink">{currentUser.firstName} {currentUser.lastName}</h2>
              <p className="text-sm text-ink-secondary">{currentUser.roleTitle}</p>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                <a href={`mailto:${currentUser.email}`} className="text-accent-text hover:underline">{currentUser.email}</a>
                <a href={`tel:${currentUser.phone.replace(/[^\d+]/g, '')}`} className="text-accent-text hover:underline">{currentUser.phone}</a>
              </div>
              <div className="mt-1.5 flex items-center gap-3 text-xs text-ink-muted">
                <span>{dept?.name}</span>
                <span>{currentUser.code}</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Work Email" value={currentUser.email} disabled />
              <Input label="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
              <Input label="Location" value={location} onChange={(e) => setLocation(e.target.value)} />
              <Input label="Emergency Contact" value={emergencyContact} onChange={(e) => setEmergencyContact(e.target.value)} />
            </div>
            <Textarea label="Short Bio" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
            <div className="flex justify-end">
              <Button type="submit" variant="primary">Save Profile Changes</Button>
            </div>
          </form>
        </Card>

        <div className="lg:col-span-5 space-y-5">
          <Card className="p-5 space-y-3">
            <h3 className="font-display text-sm font-bold text-ink">My Documents</h3>
            <div className="space-y-2">
              {currentUser.documents.map((doc) => (
                <div key={doc.id} className="flex items-center gap-3 rounded-control border border-line p-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-accent-soft text-accent-text">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-ink">{doc.name}</p>
                    <p className="text-[11px] text-ink-muted">{doc.category} · {doc.size} · {formatDate(doc.uploadedAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Laptop className="h-4 w-4 text-accent-text" />
              <h3 className="font-display text-sm font-bold text-ink">Assigned Company Assets</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {currentUser.assets.map((a) => <Badge key={a} tone="neutral">{a}</Badge>)}
            </div>
          </Card>
        </div>
      </div>

      <Modal open={docModal} onClose={() => setDocModal(false)} title="Upload Document" size="sm">
        <form onSubmit={handleUpload} className="space-y-4">
          <Input label="Document name" value={docForm.name} onChange={(e) => setDocForm({ ...docForm, name: e.target.value })} placeholder="AWS_Certification_2026.pdf" />
          <Select label="Category" value={docForm.category} onChange={(e) => setDocForm({ ...docForm, category: e.target.value as EmployeeDocument['category'] })}>
            <option value="Contract">Contract</option>
            <option value="ID Proof">ID Proof</option>
            <option value="Tax">Tax</option>
            <option value="Certification">Certification</option>
            <option value="Other">Other</option>
          </Select>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setDocModal(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Upload File</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
