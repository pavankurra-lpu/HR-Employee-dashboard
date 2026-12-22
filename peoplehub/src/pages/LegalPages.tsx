import React from 'react';
import { ArrowLeft, Mail, Phone } from 'lucide-react';
import { HubButton } from '../components/ui/button';

interface LegalLayoutProps {
  title: string;
  updated: string;
  children: React.ReactNode;
}

const LegalLayout: React.FC<LegalLayoutProps> = ({ title, updated, children }) => {
  const year = new Date().getFullYear();

  const goBack = () => {
    window.location.hash = '#/login';
  };

  return (
    <div className="min-h-screen bg-warmwhite dark:bg-navy text-ink flex flex-col">
      <header className="w-full max-w-4xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between">
        <a
          href="#/login"
          onClick={(e) => { e.preventDefault(); goBack(); }}
          className="flex items-center gap-2.5"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-control bg-navy dark:bg-cobalt text-white text-sm font-extrabold">
            P
          </span>
          <span className="text-base font-bold text-ink">PeopleHub</span>
        </a>
        <HubButton tone="outline" height="compact" onClick={goBack}>
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to sign in
        </HubButton>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-5 sm:px-8 py-8 sm:py-12 space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-ink">{title}</h1>
          <p className="text-sm text-ink-muted">Last updated {updated}</p>
        </div>
        <div className="space-y-7 text-[15px] leading-relaxed text-ink-secondary">{children}</div>
      </main>

      <footer className="w-full max-w-4xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-ink-muted">
        <p>© {year} PeopleHub</p>
        <div className="flex items-center gap-6">
          <a href="#/privacy" className="hover:text-ink transition-colors">Privacy</a>
          <a href="#/terms" className="hover:text-ink transition-colors">Terms</a>
          <a href="#/support" className="hover:text-ink transition-colors">Support</a>
        </div>
      </footer>
    </div>
  );
};

export const PrivacyPage: React.FC = () => (
  <LegalLayout title="Privacy policy" updated="December 2026">
    <section className="space-y-2">
      <h2 className="text-lg font-bold text-ink">Information stored in this workspace</h2>
      <p>
        PeopleHub stores demo employee profiles, attendance entries, leave requests, payslip statements, and team messages inside your browser using local storage so both portals stay synchronized without transmitting personal data to third-party servers.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-lg font-bold text-ink">Private employee records</h2>
      <p>
        In the Employee portal, payslips, leave balances, uploaded documents, expense claims, and direct messages are scoped strictly to the signed-in employee account. HR Administrators can review organizational records required for workforce operations.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-lg font-bold text-ink">Data retention and reset</h2>
      <p>
        You can clear all stored workspace data at any time by clearing your browser site storage or using Reset demo data inside HR Operations settings.
      </p>
    </section>
  </LegalLayout>
);

export const TermsPage: React.FC = () => (
  <LegalLayout title="Terms of use" updated="December 2026">
    <section className="space-y-2">
      <h2 className="text-lg font-bold text-ink">Workspace usage</h2>
      <p>
        PeopleHub provides an internal human resources management interface for authorized team members. Access levels differ between HR Admin accounts and Employee accounts to protect confidential employment records.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-lg font-bold text-ink">Acceptable communication</h2>
      <p>
        Community chat channels and direct messages should be used professionally. Company-wide announcements are restricted to HR Admin accounts, and administrators may moderate or pin messages when necessary.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-lg font-bold text-ink">Demo environment notice</h2>
      <p>
        Sample employee names, salaries, and documents included in this project are fictitious records supplied for evaluation and demonstration.
      </p>
    </section>
  </LegalLayout>
);

export const SupportPage: React.FC = () => (
  <LegalLayout title="Support" updated="December 2026">
    <section className="space-y-2">
      <h2 className="text-lg font-bold text-ink">People operations desk</h2>
      <p>
        If you have trouble signing in, updating direct deposit details, or accessing your payslip, reach out directly to our People Operations team.
      </p>
      <div className="pt-3 flex flex-col gap-3">
        <a href="mailto:support@peoplehub.io" className="inline-flex items-center gap-2.5 text-sm font-semibold text-cobalt hover:underline">
          <Mail className="h-4 w-4 shrink-0" />
          support@peoplehub.io
        </a>
        <a href="tel:+14155550148" className="inline-flex items-center gap-2.5 text-sm font-semibold text-cobalt hover:underline">
          <Phone className="h-4 w-4 shrink-0" />
          +1 (415) 555-0148
        </a>
      </div>
    </section>
    <section className="space-y-2">
      <h2 className="text-lg font-bold text-ink">Demo sign-in help</h2>
      <p>
        Use Maya Patel for the HR Admin portal or Aarav Sharma for the Employee portal directly from the sign-in screen. Any password with at least four characters works in the local demo environment.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-lg font-bold text-ink">Response hours</h2>
      <p>
        Support responds Monday through Friday, 9:00 AM to 6:00 PM Pacific Time. Urgent payroll issues are prioritized on the same business day.
      </p>
    </section>
  </LegalLayout>
);
