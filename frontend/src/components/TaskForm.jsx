import React, { useState } from 'react';
import { X, Tag, AlignLeft, User, Flag } from 'lucide-react';

const STATUS_COLORS = {
  'To Do':       { color: 'var(--col-todo)',     bg: 'rgba(79,124,255,0.12)'  },
  'In Progress': { color: 'var(--col-progress)', bg: 'rgba(251,191,36,0.12)' },
  'Done':        { color: 'var(--col-done)',     bg: 'rgba(52,211,153,0.12)' },
};

const PRIORITY_OPTIONS = [
  { value: '',       label: 'No priority' },
  { value: 'high',   label: '🔴  High'    },
  { value: 'medium', label: '🟡  Medium'  },
  { value: 'low',    label: '🔵  Low'     },
];

const TaskForm = ({ members, initialStatus, onClose, onSubmit }) => {
  const [title, setTitle]           = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [priority, setPriority]     = useState('');

  const statusStyle = STATUS_COLORS[initialStatus] || STATUS_COLORS['To Do'];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      status: initialStatus,
      assigned_to: assignedTo ? parseInt(assignedTo) : null,
      priority: priority || null,
    });
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-panel" style={{ maxWidth: 480 }}>

        {/* Header */}
        <div style={{
          padding: '18px 20px',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div>
            <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              New Task
            </h2>
            <div className="flex items-center gap-1.5 mt-1">
              <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Column:</span>
              <span style={{
                fontSize: '0.68rem', fontWeight: 700,
                color: statusStyle.color, background: statusStyle.bg,
                padding: '1px 8px', borderRadius: 20,
                border: `1px solid ${statusStyle.color}30`,
                textTransform: 'uppercase', letterSpacing: '0.04em',
              }}>
                {initialStatus}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 30, height: 30, borderRadius: 8,
              border: '1px solid var(--border-default)',
              background: 'var(--bg-overlay)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--text-secondary)', cursor: 'pointer',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-primary)'; e.currentTarget.style.borderColor = 'var(--border-strong)'; }}
            onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.borderColor = 'var(--border-default)'; }}
          >
            <X size={14} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ padding: '20px' }}>
          <div className="flex flex-col gap-4">

            {/* Title */}
            <div>
              <label style={{
                display: 'flex', alignItems: 'center', gap: 6,
                fontSize: '0.72rem', fontWeight: 600,
                color: 'var(--text-secondary)', marginBottom: 6,
                textTransform: 'uppercase', letterSpacing: '0.06em',
              }}>
                <Tag size={11} /> Title <span style={{ color: 'var(--accent-rose)' }}>*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="form-input"
                placeholder="What needs to be done?"
                autoFocus
                required
              />
            </div>

            {/* Description */}
            <div>
              <label style={{
                display: 'flex', alignItems: 'center', gap: 6,
                fontSize: '0.72rem', fontWeight: 600,
                color: 'var(--text-secondary)', marginBottom: 6,
                textTransform: 'uppercase', letterSpacing: '0.06em',
              }}>
                <AlignLeft size={11} /> Description
              </label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="form-input"
                placeholder="Add more context…"
                style={{ minHeight: 90, resize: 'vertical' }}
              />
            </div>

            {/* Priority + Assignee row */}
            <div className="flex gap-3">
              <div style={{ flex: 1 }}>
                <label style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  fontSize: '0.72rem', fontWeight: 600,
                  color: 'var(--text-secondary)', marginBottom: 6,
                  textTransform: 'uppercase', letterSpacing: '0.06em',
                }}>
                  <Flag size={11} /> Priority
                </label>
                <select
                  value={priority}
                  onChange={e => setPriority(e.target.value)}
                  className="form-input"
                  style={{ cursor: 'pointer' }}
                >
                  {PRIORITY_OPTIONS.map(o => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>

              <div style={{ flex: 1 }}>
                <label style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  fontSize: '0.72rem', fontWeight: 600,
                  color: 'var(--text-secondary)', marginBottom: 6,
                  textTransform: 'uppercase', letterSpacing: '0.06em',
                }}>
                  <User size={11} /> Assign To
                </label>
                <select
                  value={assignedTo}
                  onChange={e => setAssignedTo(e.target.value)}
                  className="form-input"
                  style={{ cursor: 'pointer' }}
                >
                  <option value="">Unassigned</option>
                  {members.map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
            </div>

          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="btn-ghost"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
            >
              Create Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;
