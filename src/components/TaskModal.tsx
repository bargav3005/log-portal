'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { updateTaskDeadline, addSubtask, toggleSubtask, deleteSubtask, addComment } from '@/actions/task';
import { X, Calendar, CheckSquare, MessageSquare, Plus, Trash2 } from 'lucide-react';

type TaskModalProps = {
  task: any;
  onClose: () => void;
  currentUser: string;
};

export default function TaskModal({ task, onClose, currentUser }: TaskModalProps) {
  const [subtaskTitle, setSubtaskTitle] = useState('');
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleDeadlineChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    await updateTaskDeadline(task.id, e.target.value || null);
  };

  const handleAddSubtask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subtaskTitle.trim()) return;
    setIsSubmitting(true);
    await addSubtask(task.id, subtaskTitle);
    setSubtaskTitle('');
    setIsSubmitting(false);
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setIsSubmitting(true);
    await addComment(task.id, commentText);
    setCommentText('');
    setIsSubmitting(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}><X size={24} /></button>
        
        <h2 className="heading-1" style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>{task.title}</h2>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          <span className="badge-blue">Status: {task.status.replace('_', ' ')}</span>
          {task.assignee ? (
            <span className="badge-gold">Assignee: {task.assignee.username}</span>
          ) : (
            <span className="badge-gold" style={{ opacity: 0.5 }}>Unassigned</span>
          )}
        </div>

        {task.description && (
          <div style={{ marginBottom: '2rem' }}>
            <h3 className="heading-2" style={{ fontSize: '1.1rem' }}>Description</h3>
            <p className="text-body">{task.description}</p>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
          <div>
            <h3 className="heading-2" style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Calendar size={18} /> Deadline
            </h3>
            <input 
              type="date" 
              className="input-field" 
              style={{ width: 'auto' }}
              defaultValue={task.deadline ? new Date(task.deadline).toISOString().split('T')[0] : ''}
              onChange={handleDeadlineChange}
            />
          </div>
        </div>

        <div style={{ marginBottom: '2.5rem' }}>
          <h3 className="heading-2" style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckSquare size={18} /> Subtasks ({task.subtasks.filter((s:any)=>s.isCompleted).length}/{task.subtasks.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
            {task.subtasks.map((st: any) => (
              <div key={st.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,255,255,0.05)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', opacity: st.isCompleted ? 0.5 : 1 }}>
                  <input 
                    type="checkbox" 
                    checked={st.isCompleted} 
                    onChange={(e) => toggleSubtask(st.id, e.target.checked)}
                    style={{ width: '1.25rem', height: '1.25rem', accentColor: 'var(--primary-accent)' }}
                  />
                  <span style={{ textDecoration: st.isCompleted ? 'line-through' : 'none', color: 'var(--text-main)' }}>{st.title}</span>
                </label>
                <button onClick={() => deleteSubtask(st.id)} style={{ color: 'var(--text-muted)' }}><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
          <form onSubmit={handleAddSubtask} style={{ display: 'flex', gap: '0.75rem' }}>
            <input 
              className="input-field" 
              placeholder="Add a new subtask..." 
              value={subtaskTitle}
              onChange={e => setSubtaskTitle(e.target.value)}
              disabled={isSubmitting}
            />
            <button type="submit" className="btn-primary" disabled={isSubmitting || !subtaskTitle.trim()}>
              <Plus size={20} />
            </button>
          </form>
        </div>

        <div>
          <h3 className="heading-2" style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MessageSquare size={18} /> Comments
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem', maxHeight: '250px', overflowY: 'auto' }}>
            {task.comments.length === 0 ? (
              <p className="text-small">No comments yet.</p>
            ) : (
              task.comments.map((c: any) => (
                <div key={c.id} style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{c.userId === currentUser ? 'You' : 'User'}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{format(new Date(c.createdAt), 'MMM dd, p')}</span>
                  </div>
                  <p style={{ fontSize: '0.95rem' }}>{c.text}</p>
                </div>
              ))
            )}
          </div>
          <form onSubmit={handleAddComment} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <textarea 
              className="input-field" 
              placeholder="Write a comment..." 
              rows={3}
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              disabled={isSubmitting}
              style={{ resize: 'none' }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn-primary" disabled={isSubmitting || !commentText.trim()}>Post Comment</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
