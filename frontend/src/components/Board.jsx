import React, { useState } from 'react';
import TaskCard from './TaskCard';
import TaskForm from './TaskForm';
import { Plus, CheckSquare, Clock, ListTodo } from 'lucide-react';

const COLUMNS = [
  {
    id: 'To Do',
    label: 'To Do',
    accent: 'var(--col-todo)',
    bg: 'rgba(79,124,255,0.06)',
    accentClass: 'col-accent-todo',
    Icon: ListTodo,
  },
  {
    id: 'In Progress',
    label: 'In Progress',
    accent: 'var(--col-progress)',
    bg: 'rgba(251,191,36,0.06)',
    accentClass: 'col-accent-progress',
    Icon: Clock,
  },
  {
    id: 'Done',
    label: 'Done',
    accent: 'var(--col-done)',
    bg: 'rgba(52,211,153,0.06)',
    accentClass: 'col-accent-done',
    Icon: CheckSquare,
  },
];

const COLUMN_IDS = COLUMNS.map(c => c.id);

const Board = ({ tasks, members, onStatusChange, onCreateTask, onDeleteTask }) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [initialStatusForForm, setInitialStatusForForm] = useState('To Do');

  const handleOpenForm = (status) => {
    setInitialStatusForForm(status);
    setIsFormOpen(true);
  };

  return (
    <div style={{ height: 'calc(100vh - 64px - 3rem)' }}>
      <div className="flex gap-4 h-full">
        {COLUMNS.map((col) => {
          const columnTasks = tasks.filter(t => t.status === col.id);
          const { Icon } = col;

          return (
            <div
              key={col.id}
              className={`flex flex-col flex-1 overflow-hidden ${col.accentClass}`}
              style={{
                background: 'rgba(17,22,32,0.65)',
                backdropFilter: 'blur(16px)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-card)',
                minWidth: 260,
              }}
            >
              {/* Column header */}
              <div style={{
                padding: '14px 16px',
                borderBottom: '1px solid var(--border-subtle)',
                background: col.bg,
              }}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon size={15} style={{ color: col.accent }} />
                    <span style={{
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      letterSpacing: '0.04em',
                      textTransform: 'uppercase',
                      color: col.accent,
                    }}>
                      {col.label}
                    </span>
                  </div>
                  <span style={{
                    fontSize: '0.7rem', fontWeight: 700,
                    background: col.bg,
                    border: `1px solid ${col.accent}40`,
                    color: col.accent,
                    borderRadius: 20,
                    padding: '1px 8px',
                    minWidth: 22,
                    textAlign: 'center',
                  }}>
                    {columnTasks.length}
                  </span>
                </div>
              </div>

              {/* Tasks list */}
              <div className="flex-1 overflow-y-auto" style={{ padding: '12px 12px 8px' }}>
                <div className="flex flex-col gap-2">
                  {columnTasks.map(task => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      members={members}
                      onStatusChange={onStatusChange}
                      onDeleteTask={onDeleteTask}
                      columns={COLUMN_IDS}
                      colAccent={col.accent}
                    />
                  ))}
                </div>

                {/* Empty state */}
                {columnTasks.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-10 gap-2 opacity-40">
                    <Icon size={28} style={{ color: col.accent }} />
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No tasks yet</p>
                  </div>
                )}
              </div>

              {/* Add task button */}
              <div style={{ padding: '8px 12px 12px' }}>
                <button
                  onClick={() => handleOpenForm(col.id)}
                  style={{
                    width: '100%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                    padding: '8px',
                    borderRadius: 8,
                    border: `1px dashed ${col.accent}40`,
                    background: 'transparent',
                    color: 'var(--text-muted)',
                    fontSize: '0.78rem',
                    fontWeight: 500,
                    cursor: 'pointer',
                    transition: 'all 0.18s ease',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = col.accent;
                    e.currentTarget.style.color = col.accent;
                    e.currentTarget.style.background = col.bg;
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = `${col.accent}40`;
                    e.currentTarget.style.color = 'var(--text-muted)';
                    e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <Plus size={14} />
                  Add task
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {isFormOpen && (
        <TaskForm
          members={members}
          initialStatus={initialStatusForForm}
          columns={COLUMNS}
          onClose={() => setIsFormOpen(false)}
          onSubmit={(data) => {
            onCreateTask(data);
            setIsFormOpen(false);
          }}
        />
      )}
    </div>
  );
};

export default Board;
