import React, { useState } from 'react';
import { Users, X, UserPlus, ChevronDown } from 'lucide-react';

const AVATAR_COLORS = [
  'linear-gradient(135deg,#4f7cff,#9f6fff)',
  'linear-gradient(135deg,#22d3ee,#4f7cff)',
  'linear-gradient(135deg,#34d399,#22d3ee)',
  'linear-gradient(135deg,#fbbf24,#f87171)',
  'linear-gradient(135deg,#9f6fff,#f87171)',
];

const getInitials = (name = '') =>
  name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

const MemberManagement = ({ members, onCreateMember }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName]     = useState('');
  const [role, setRole]     = useState('');
  const [adding, setAdding] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreateMember({ name: name.trim(), role: role.trim() });
    setName('');
    setRole('');
    setAdding(false);
  };

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setIsOpen(true)}
        style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '7px 14px',
          borderRadius: 10,
          border: '1px solid var(--border-default)',
          background: 'var(--bg-elevated)',
          color: 'var(--text-secondary)',
          fontSize: '0.8rem', fontWeight: 600,
          cursor: 'pointer',
          transition: 'all 0.18s ease',
          whiteSpace: 'nowrap',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.borderColor = 'var(--border-strong)';
          e.currentTarget.style.color = 'var(--text-primary)';
          e.currentTarget.style.background = 'var(--bg-overlay)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.borderColor = 'var(--border-default)';
          e.currentTarget.style.color = 'var(--text-secondary)';
          e.currentTarget.style.background = 'var(--bg-elevated)';
        }}
      >
        {/* Avatar stack */}
        {members.length > 0 ? (
          <div className="flex" style={{ marginRight: 2 }}>
            {members.slice(0, 3).map((m, i) => (
              <div key={m.id} style={{
                width: 20, height: 20, borderRadius: '50%',
                background: AVATAR_COLORS[m.id % AVATAR_COLORS.length],
                border: '1.5px solid var(--bg-surface)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.5rem', fontWeight: 800, color: '#fff',
                marginLeft: i > 0 ? -6 : 0,
                zIndex: 3 - i,
                position: 'relative',
              }}>
                {getInitials(m.name)}
              </div>
            ))}
            {members.length > 3 && (
              <div style={{
                width: 20, height: 20, borderRadius: '50%',
                background: 'var(--bg-overlay)',
                border: '1.5px solid var(--border-default)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.48rem', fontWeight: 700, color: 'var(--text-secondary)',
                marginLeft: -6, position: 'relative', zIndex: 0,
              }}>
                +{members.length - 3}
              </div>
            )}
          </div>
        ) : (
          <Users size={14} />
        )}
        <span>Team</span>
        <ChevronDown size={12} style={{ opacity: 0.6 }} />
      </button>

      {/* Modal */}
      {isOpen && (
        <div
          className="modal-overlay"
          onClick={e => e.target === e.currentTarget && setIsOpen(false)}
        >
          <div className="modal-panel" style={{ maxWidth: 400 }}>

            {/* Header */}
            <div style={{
              padding: '18px 20px',
              borderBottom: '1px solid var(--border-subtle)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <div className="flex items-center gap-2">
                <Users size={16} style={{ color: 'var(--accent-blue)' }} />
                <h2 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Team Members</h2>
                <span style={{
                  fontSize: '0.65rem', fontWeight: 700,
                  background: 'rgba(79,124,255,0.12)', color: 'var(--accent-blue)',
                  border: '1px solid rgba(79,124,255,0.3)',
                  borderRadius: 20, padding: '1px 7px',
                }}>
                  {members.length}
                </span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                style={{
                  width: 30, height: 30, borderRadius: 8,
                  border: '1px solid var(--border-default)',
                  background: 'var(--bg-overlay)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'var(--text-secondary)', cursor: 'pointer',
                }}
              >
                <X size={14} />
              </button>
            </div>

            {/* Body */}
            <div style={{ padding: '16px 20px' }}>

              {/* Member list */}
              {members.length > 0 ? (
                <div className="flex flex-col gap-2 mb-4" style={{
                  maxHeight: 200, overflowY: 'auto', paddingRight: 4,
                }}>
                  {members.map((m) => (
                    <div key={m.id} style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: '8px 10px',
                      borderRadius: 10,
                      background: 'var(--bg-overlay)',
                      border: '1px solid var(--border-subtle)',
                    }}>
                      <div style={{
                        width: 30, height: 30, borderRadius: '50%',
                        background: AVATAR_COLORS[m.id % AVATAR_COLORS.length],
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.6rem', fontWeight: 800, color: '#fff', flexShrink: 0,
                      }}>
                        {getInitials(m.name)}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                          {m.name}
                        </p>
                        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          {m.role || 'Team Member'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center py-8 gap-2 opacity-50 mb-4">
                  <Users size={28} style={{ color: 'var(--text-muted)' }} />
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>No members yet</p>
                </div>
              )}

              {/* Add member toggle */}
              {!adding ? (
                <button
                  onClick={() => setAdding(true)}
                  style={{
                    width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                    padding: '9px',
                    borderRadius: 10,
                    border: '1px dashed var(--border-strong)',
                    background: 'transparent', color: 'var(--text-secondary)',
                    fontSize: '0.8rem', fontWeight: 500, cursor: 'pointer',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = 'var(--bg-overlay)';
                    e.currentTarget.style.color = 'var(--text-primary)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = 'var(--text-secondary)';
                  }}
                >
                  <UserPlus size={14} /> Add member
                </button>
              ) : (
                <form onSubmit={handleSubmit} style={{
                  padding: '14px',
                  borderRadius: 12,
                  border: '1px solid var(--border-default)',
                  background: 'var(--bg-overlay)',
                }}>
                  <p style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    New Member
                  </p>
                  <div className="flex flex-col gap-3">
                    <input
                      type="text"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="form-input"
                      placeholder="Full name *"
                      autoFocus
                      required
                    />
                    <input
                      type="text"
                      value={role}
                      onChange={e => setRole(e.target.value)}
                      className="form-input"
                      placeholder="Role (e.g. Frontend Dev)"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => { setAdding(false); setName(''); setRole(''); }}
                        className="btn-ghost"
                        style={{ flex: 1, justifyContent: 'center' }}
                      >
                        Cancel
                      </button>
                      <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                        Add
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default MemberManagement;
