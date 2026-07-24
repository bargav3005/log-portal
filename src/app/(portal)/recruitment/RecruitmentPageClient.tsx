'use client';

import { useState } from 'react';
import { createJobOpening, updateJobStatus, createCandidate, updateCandidate } from '@/actions/recruitment';
import { jsPDF } from 'jspdf';
import { Briefcase, UserPlus, FileText, CheckCircle, X } from 'lucide-react';
import { format } from 'date-fns';

export default function RecruitmentPageClient({ 
  jobOpenings, 
  candidates,
  currentUserRole
}: { 
  jobOpenings: any[],
  candidates: any[],
  currentUserRole: string
}) {
  const [showJobModal, setShowJobModal] = useState(false);
  const [showCandidateModal, setShowCandidateModal] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const canManage = currentUserRole === 'Admin' || currentUserRole === 'Manager';

  const handleJobSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    await createJobOpening(new FormData(e.currentTarget));
    setShowJobModal(false);
    setLoading(false);
  };

  const handleCandidateSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    if (editingCandidate) {
      await updateCandidate(editingCandidate.id, formData);
    } else {
      await createCandidate(formData);
    }
    setShowCandidateModal(false);
    setEditingCandidate(null);
    setLoading(false);
  };

  const generateOfferLetter = (candidateName: string, jobTitle: string, department: string) => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("Offer of Employment", 105, 40, { align: "center" });
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    
    const dateStr = format(new Date(), 'MMMM dd, yyyy');
    doc.text(`Date: ${dateStr}`, 20, 60);
    doc.text(`Dear ${candidateName},`, 20, 80);
    
    const body = `We are thrilled to offer you the position of ${jobTitle} in our ${department} department. We were highly impressed with your background and believe you will be a fantastic addition to our team.

Please review the attached terms and conditions. We look forward to welcoming you aboard!

Sincerely,
HR Department`;
    
    doc.text(body, 20, 100, { maxWidth: 170, lineHeightFactor: 1.5 });
    
    doc.save(`Offer_Letter_${candidateName.replace(/\s+/g, '_')}.pdf`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="heading-1">Recruitment Pipeline</h1>
          <p className="text-body">Manage job openings, track candidates, and generate offer letters.</p>
        </div>
        {canManage && (
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn-secondary" onClick={() => setShowJobModal(true)}>
              <Briefcase size={20} /> New Job
            </button>
            <button className="btn-primary" onClick={() => { setEditingCandidate(null); setShowCandidateModal(true); }}>
              <UserPlus size={20} /> Add Candidate
            </button>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem', alignItems: 'start' }}>
        {/* Job Openings */}
        <div className="card">
          <h2 className="heading-2" style={{ marginBottom: '1.5rem' }}>Job Openings</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {jobOpenings.map(job => (
              <div key={job.id} style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <h3 style={{ fontWeight: 600, fontSize: '1.1rem' }}>{job.title}</h3>
                  <span className={job.status === 'Open' ? 'badge-green' : 'badge-gold'}>{job.status}</span>
                </div>
                <p className="text-small text-muted" style={{ marginBottom: '1rem' }}>Department: {job.department}</p>
                {canManage && job.status === 'Open' && (
                  <button className="btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }} onClick={() => updateJobStatus(job.id, 'Closed')}>
                    Close Job
                  </button>
                )}
              </div>
            ))}
            {jobOpenings.length === 0 && <p className="text-muted text-small">No active job openings.</p>}
          </div>
        </div>

        {/* Candidates Pipeline */}
        <div className="card" style={{ overflowX: 'auto' }}>
          <h2 className="heading-2" style={{ marginBottom: '1.5rem' }}>Candidate Tracking</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Name</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Applied For</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Interview</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Status</th>
                {canManage && <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {candidates.map(candidate => (
                <tr key={candidate.id} style={{ borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                  <td style={{ padding: '1rem', fontWeight: 600 }}>
                    {candidate.name}
                    <div className="text-small text-muted">{candidate.email}</div>
                  </td>
                  <td style={{ padding: '1rem' }}>{candidate.jobOpening?.title}</td>
                  <td style={{ padding: '1rem' }}>
                    {candidate.interviewDate ? format(new Date(candidate.interviewDate), 'MMM dd, h:mm a') : 'Pending'}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <span className="badge-blue">{candidate.status}</span>
                  </td>
                  {canManage && (
                    <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                      <button className="btn-secondary" style={{ padding: '0.5rem' }} onClick={() => { setEditingCandidate(candidate); setShowCandidateModal(true); }}>
                        Edit
                      </button>
                      {candidate.status === 'Offered' && (
                        <button className="btn-primary" style={{ padding: '0.5rem' }} onClick={() => generateOfferLetter(candidate.name, candidate.jobOpening.title, candidate.jobOpening.department)} title="Download Offer Letter PDF">
                          <FileText size={16} />
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {candidates.length === 0 && <p style={{ padding: '1rem', textAlign: 'center' }}>No candidates in pipeline.</p>}
        </div>
      </div>

      {/* Modals */}
      {showJobModal && (
        <div className="modal-overlay" onClick={() => setShowJobModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowJobModal(false)}><X size={20} /></button>
            <h2 className="heading-2 mb-4">Post New Job Opening</h2>
            <form onSubmit={handleJobSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <input name="title" placeholder="Job Title" required className="input-field" />
              <input name="department" placeholder="Department" required className="input-field" />
              <textarea name="description" placeholder="Description" required className="input-field" rows={4}></textarea>
              <button type="submit" className="btn-primary" disabled={loading}>Post Job</button>
            </form>
          </div>
        </div>
      )}

      {showCandidateModal && (
        <div className="modal-overlay" onClick={() => { setShowCandidateModal(false); setEditingCandidate(null); }}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => { setShowCandidateModal(false); setEditingCandidate(null); }}><X size={20} /></button>
            <h2 className="heading-2 mb-4">{editingCandidate ? 'Update Candidate' : 'Add Candidate'}</h2>
            <form onSubmit={handleCandidateSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {!editingCandidate ? (
                <>
                  <input name="name" placeholder="Candidate Name" required className="input-field" />
                  <input name="email" type="email" placeholder="Email Address" required className="input-field" />
                  <select name="jobOpeningId" required className="input-field">
                    <option value="">Select Job Opening</option>
                    {jobOpenings.filter(j => j.status === 'Open').map(job => (
                      <option key={job.id} value={job.id}>{job.title} - {job.department}</option>
                    ))}
                  </select>
                </>
              ) : (
                <>
                  <select name="status" className="input-field" defaultValue={editingCandidate.status}>
                    <option value="Applied">Applied</option>
                    <option value="Interviewing">Interviewing</option>
                    <option value="Offered">Offered</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                  <label className="text-small">Interview Date</label>
                  <input name="interviewDate" type="datetime-local" className="input-field" defaultValue={editingCandidate.interviewDate ? new Date(editingCandidate.interviewDate).toISOString().slice(0,16) : ''} />
                </>
              )}
              <button type="submit" className="btn-primary" disabled={loading}>Save</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
