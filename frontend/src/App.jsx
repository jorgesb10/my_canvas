import React, { useState, useEffect } from 'react';
import Board from './components/Board';
import MemberManagement from './components/MemberManagement';
import { LayoutGrid, Loader2 } from 'lucide-react';

const API_URL = 'http://localhost:3001/api';

function App() {
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tasksRes, membersRes] = await Promise.all([
          fetch(`${API_URL}/tasks`),
          fetch(`${API_URL}/members`)
        ]);
        if (tasksRes.ok) setTasks(await tasksRes.json());
        if (membersRes.ok) setMembers(await membersRes.json());
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleTaskStatusChange = async (taskId, newStatus) => {
    // Optimistic update
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
    try {
      const res = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        const updated = await res.json();
        setTasks(prev => prev.map(t => t.id === taskId ? updated : t));
      }
    } catch (err) {
      console.error('Error updating task:', err);
    }
  };

  const handleCreateTask = async (taskData) => {
    try {
      const res = await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData)
      });
      if (res.ok) {
        const newTask = await res.json();
        setTasks(prev => [...prev, newTask]);
      }
    } catch (err) {
      console.error('Error creating task:', err);
    }
  };

  const handleDeleteTask = async (taskId) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
    try {
      await fetch(`${API_URL}/tasks/${taskId}`, { method: 'DELETE' });
    } catch (err) {
      console.error('Error deleting task:', err);
    }
  };

  const handleCreateMember = async (memberData) => {
    try {
      const res = await fetch(`${API_URL}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(memberData)
      });
      if (res.ok) {
        const newMember = await res.json();
        setMembers(prev => [...prev, newMember]);
      }
    } catch (err) {
      console.error('Error creating member:', err);
    }
  };

  // Metrics
  const total = tasks.length;
  const done  = tasks.filter(t => t.status === 'Done').length;
  const pct   = total > 0 ? Math.round((done / total) * 100) : 0;

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center flex-col gap-4">
        <Loader2 size={36} className="animate-spin-slow" style={{ color: 'var(--accent-blue)' }} />
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Loading workspace…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ padding: '0' }}>
      {/* ── Header ── */}
      <header style={{
        background: 'rgba(10,13,18,0.85)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border-subtle)',
        padding: '0 2rem',
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 40,
      }}>
        {/* Logo + title */}
        <div className="flex items-center gap-3">
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-purple))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: 'var(--shadow-glow-b)',
          }}>
            <LayoutGrid size={18} color="#fff" />
          </div>
          <div>
            <h1 style={{
              fontSize: '1rem', fontWeight: 700, letterSpacing: '-0.02em',
              background: 'linear-gradient(135deg, #4f7cff, #9f6fff)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>
              Nexus Canvas
            </h1>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '-2px' }}>
              Team Task Management
            </p>
          </div>
        </div>

        {/* Progress pill */}
        {total > 0 && (
          <div className="hidden sm:flex items-center gap-3" style={{
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 40,
            padding: '6px 14px',
            gap: 12,
          }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              {done}/{total} done
            </span>
            <div style={{
              width: 80, height: 4,
              background: 'var(--bg-overlay)',
              borderRadius: 4, overflow: 'hidden',
            }}>
              <div style={{
                width: `${pct}%`, height: '100%',
                background: 'linear-gradient(90deg, var(--accent-blue), var(--col-done))',
                borderRadius: 4,
                transition: 'width 0.4s ease',
              }} />
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent-green)' }}>
              {pct}%
            </span>
          </div>
        )}

        {/* Right actions */}
        <MemberManagement members={members} onCreateMember={handleCreateMember} />
      </header>

      {/* ── Main ── */}
      <main style={{ flex: 1, padding: '1.5rem 2rem', overflow: 'hidden' }}>
        <Board
          tasks={tasks}
          members={members}
          onStatusChange={handleTaskStatusChange}
          onCreateTask={handleCreateTask}
          onDeleteTask={handleDeleteTask}
        />
      </main>
    </div>
  );
}

export default App;
