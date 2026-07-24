'use client';

import { useState } from 'react';
import { createProject, updateProject, deleteProject } from '@/actions/projects';
import { Briefcase, Plus, Trash2, Edit3, X } from 'lucide-react';
import { format } from 'date-fns';

export default function ProjectPageClient({ 
  projects,
  currentUserRole 
}: { 
  projects: any[],
  currentUserRole: string 
}) {
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const canManage = currentUserRole === 'Admin' || currentUserRole === 'Manager';

  const handleProjectSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    
    if (editingProject) {
      await updateProject(editingProject.id, formData);
    } else {
      await createProject(formData);
    }
    
    setShowModal(false);
    setLoading(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="heading-1">Project Management</h1>
          <p className="text-body">Create projects, track progress, deadlines, and milestones.</p>
        </div>
        {canManage && (
          <button className="btn-primary" onClick={() => { setEditingProject(null); setShowModal(true); }}>
            <Plus size={20} /> Create Project
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {projects.map(project => (
          <div key={project.id} className="card" style={{ display: 'flex', flexDirection: 'column', padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Briefcase color="var(--primary-accent)" size={24} />
                <h2 className="heading-2" style={{ margin: 0, fontSize: '1.25rem' }}>{project.name}</h2>
              </div>
              {canManage && (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => { setEditingProject(project); setShowModal(true); }} style={{ color: 'var(--text-muted)' }}>
                    <Edit3 size={18} />
                  </button>
                  <button onClick={async () => {
                    if (confirm('Delete project?')) await deleteProject(project.id);
                  }} style={{ color: '#ef4444' }}>
                    <Trash2 size={18} />
                  </button>
                </div>
              )}
            </div>
            
            <p className="text-small text-muted" style={{ flex: 1 }}>{project.description || 'No description provided.'}</p>
            
            <div style={{ marginTop: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span className="text-small font-semibold">Progress</span>
                <span className="text-small font-semibold">{project.completionPercent}%</span>
              </div>
              <div style={{ width: '100%', height: '8px', background: 'var(--border-color)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${project.completionPercent}%`, height: '100%', background: 'var(--primary-accent)' }}></div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
              <span className="text-small">
                Tasks: <strong>{project._count?.tasks || 0}</strong>
              </span>
              <span className="text-small" style={{ color: project.deadline && new Date(project.deadline) < new Date() ? '#ef4444' : 'var(--text-muted)' }}>
                Due: {project.deadline ? format(new Date(project.deadline), 'MMM dd, yyyy') : 'No deadline'}
              </span>
            </div>
          </div>
        ))}
        {projects.length === 0 && <p className="text-muted">No projects found.</p>}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowModal(false)}><X size={20} /></button>
            <h2 className="heading-2 mb-4">{editingProject ? 'Edit Project Progress' : 'Create New Project'}</h2>
            
            <form onSubmit={handleProjectSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {!editingProject ? (
                <>
                  <input name="name" placeholder="Project Name" required className="input-field" />
                  <textarea name="description" placeholder="Description" className="input-field" rows={3}></textarea>
                  <label className="text-small">Deadline</label>
                  <input name="deadline" type="date" required className="input-field" />
                </>
              ) : (
                <div style={{ marginBottom: '1rem' }}>
                  <label className="text-small" style={{ display: 'block', marginBottom: '0.5rem' }}>Completion Percentage: {editingProject.completionPercent}%</label>
                  <input name="completionPercent" type="range" min="0" max="100" defaultValue={editingProject.completionPercent} style={{ width: '100%' }} />
                </div>
              )}
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Saving...' : 'Save Project'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
