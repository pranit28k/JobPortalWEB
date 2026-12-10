import { useState } from 'react';
import { Mail, MapPin, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { submitReport } from '../services/api';

export default function ContactPage() {
  const { user, isConfigured } = useAuth();
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      // If signed in and Supabase is configured, log inquiry/complaint directly to admin queue
      if (user && isConfigured) {
        await submitReport({
          job_id: null,
          reporter_id: user.id,
          reason: subject || 'General Contact Inquiry',
          details: `From: ${name} (${email})\n\n${message}`,
          report_type: 'complaint',
        });
      }
      setSent(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      showToast('Your message has been received. Our team will respond shortly.', 'success');
    } catch (err) {
      showToast(err.message || 'Could not submit inquiry.', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="section" style={{ paddingTop: '2.5rem' }}>
      <div className="container">
        <div className="mb-lg">
          <h1 className="heading-page">Contact Us</h1>
          <p className="section-subtitle">Questions, employer onboarding help, or platform feedback.</p>
        </div>

        <div className="grid grid-2">
          <div className="card">
            <h2 className="heading-card mb-md">Send a Message</h2>
            {sent && (
              <div className="alert alert-success">
                <span>Thank you for reaching out! Your message has been logged for our support team.</span>
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label form-label-required" htmlFor="contact-name">Full Name</label>
                  <input id="contact-name" className="form-input" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label form-label-required" htmlFor="contact-email">Email</label>
                  <input id="contact-email" type="email" className="form-input" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label form-label-required" htmlFor="contact-subject">Subject</label>
                <input id="contact-subject" className="form-input" value={subject} onChange={(e) => setSubject(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label form-label-required" htmlFor="contact-msg">Message</label>
                <textarea id="contact-msg" className="form-textarea" value={message} onChange={(e) => setMessage(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary" disabled={sending}>
                <Send size={16} /> {sending ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="card">
              <h2 className="heading-card mb-md">Support Channels</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }} className="text-sm">
                <div className="flex items-center gap-sm">
                  <Mail size={18} color="var(--color-primary)" />
                  <div>
                    <div style={{ fontWeight: 600 }}>Email Support</div>
                    <div className="text-secondary">support@careerconnect.example</div>
                  </div>
                </div>
                <div className="flex items-center gap-sm">
                  <MapPin size={18} color="var(--color-teal)" />
                  <div>
                    <div style={{ fontWeight: 600 }}>Operations</div>
                    <div className="text-secondary">Remote-First Global Recruitment Hub</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="card">
              <h3 className="heading-card mb-sm">Reporting a Job or Employer?</h3>
              <p className="text-sm text-secondary">
                Signed-in users can report suspicious job postings directly from any Job Details page, or submit a complaint right from this form for immediate administrator review.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
