import React, { useState } from 'react';
import { Trash2, ChevronLeft, ChevronRight, UserCircle2 } from 'lucide-react';

const PRIORITY_MAP = {
  high:   { label: 'High',   color: 'var(--accent-rose)',  bg: 'rgba(248,113,113,0.12)' },
  medium: { label: 'Medium', color: 'var(--accent-amber)', bg: 'rgba(251,191,36,0.12)'  },
  low:    { label: 'Low',    color: 'var(--accent-cyan)',  bg: 'rgba(34,211,238,0.12)'  },
};

const getInitials = (name = '') =>
  name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

const AVATAR_COLORS = [
  'linear-gradient(135deg,#4f7cff,#9f6fff)',
  'linear-gradient(135deg,#22d3ee,#4f7cff)',
  'linear-gradient(135deg,#34d399,#22d3ee)',
  'linear-gradient(135deg,#fbbf24,#f87171)',
  'linear-gradient(135deg,#9f6fff,#f87171)',
];

const TaskCard = ({ task, members, onStatusChange, onDeleteTask, columns, colAccent }) => {
  const [hovered, setHovered] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const assignee = members.find(m => m.id === task.assigned_to);
  const currentIndex = columns.indexOf(task.status);
  const priority = PRIORITY_MAP[task.priority] || null;
  const avatarGradient = assignee
    ? AVATAR_COLORS[assignee.id % AVATAR_COLORS.length]
    : null;

  const handleDelete = () => {
    if (confirmDelete) {
      onDeleteTask(task.id);
    } else {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 2500);
    }
  };

  return (
    <div
      className="task-card"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setConfirmDelete(false); }}
      style={{ position: 'relative' }}
    >
      {/* Top row: title + delete */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 style={{
          fontSize: '0.85rem', fontWeight: 600,
          color: 'var(--text-primary)',
          lineHeight: 1.4, flex: 1,
        }}>
          {task.title}
        </h3>

        <button
          onClick={handleDelete}
          title={confirmDelete ? 'Click again to confirm' : 'Delete task'}
          style={{
            flexShrink: 0,
            padding: 4, borderRadius: 6, border: 'none',
            background: confirmDelete ? 'rgba(248,113,113,0.2)' : 'transparent',
            color: confirmDelete ? 'var(--accent-rose)' : 'var(--text-muted)',
            opacity: hovered ? 1 : 0,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          <Trash2 size={13} />
        </button>
      </div>

      {/* Description */}
      {task.description && (
        <p style={{
          fontSize: '0.75rem', color: 'var(--text-secondary)',
          lineHeight: 1.5, marginBottom: 12,
          display: '-webkit-box', WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {task.description}
        </p>
      )}

      {/* Priority badge */}
      {priority && (
        <div style={{ marginBottom: 10 }}>
          <span style={{
            display: 'inline-block',
            fontSize: '0.65rem', fontWeight: 700,
            letterSpacing: '0.05em', textTransform: 'uppercase',
            color: priority.color, background: priority.bg,
            padding: '2px 7px', borderRadius: 20,
            border: `1px solid ${priority.color}30`,
          }}>
            {priority.label}
          </span>
        </div>
      )}

      {/* Footer: assignee + navigation */}
      <div className="flex items-center justify-between mt-3" style={{
        paddingTop: 10,
        borderTop: '1px solid var(--border-subtle)',
      }}>
        {/* Assignee */}
        {assignee ? (
          <div className="flex items-center gap-2">
            <div style={{
              width: 22, height: 22, borderRadius: '50%',
              background: avatarGradient,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.55rem', fontWeight: 800, color: '#fff',
              flexShrink: 0,
            }}>
              {getInitials(assignee.name)}
            </div>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
              {assignee.name.split(' ')[0]}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
            <UserCircle2 size={14} />
            <span style={{ fontSize: '0.72rem' }}>Unassigned</span>
          </div>
        )}

        {/* Navigation arrows */}
        <div className="flex gap-1">
          <button
            disabled={currentIndex === 0}
            onClick={() => onStatusChange(task.id, columns[currentIndex - 1])}
            title="Move left"
            style={{
              width: 24, height: 24, borderRadius: 6,
              border: '1px solid var(--border-default)',
              background: 'var(--bg-overlay)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: currentIndex === 0 ? 'var(--text-muted)' : 'var(--text-primary)',
              cursor: currentIndex === 0 ? 'not-allowed' : 'pointer',
              opacity: currentIndex === 0 ? 0.3 : 1,
              transition: 'all 0.15s',
            }}
          >
            <ChevronLeft size={12} />
          </button>
          <button
            disabled={currentIndex === columns.length - 1}
            onClick={() => onStatusChange(task.id, columns[currentIndex + 1])}
            title="Move right"
            style={{
              width: 24, height: 24, borderRadius: 6,
              border: '1px solid var(--border-default)',
              background: 'var(--bg-overlay)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: currentIndex === columns.length - 1 ? 'var(--text-muted)' : colAccent,
              cursor: currentIndex === columns.length - 1 ? 'not-allowed' : 'pointer',
              opacity: currentIndex === columns.length - 1 ? 0.3 : 1,
              transition: 'all 0.15s',
            }}
          >
            <ChevronRight size={12} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
