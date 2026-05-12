import { useState, useEffect } from 'react';
import { Users, Clock, CalendarCheck, MapPin } from 'lucide-react';
import useAuth from '../hooks/useAuth';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    present: 0,
    late: 0,
    absent: 0,
    total: 0
  });

  // Placeholder for real stats fetching
  useEffect(() => {
    // In a real app, fetch these from backend
    setTimeout(() => {
      setStats({
        present: 42,
        late: 5,
        absent: 3,
        total: 50
      });
    }, 0);
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Xoş gəlmisiniz, {user?.full_name}!</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Bu gün üçün davamiyyət xülasəsi</p>
        </div>
        <div style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>
          {new Date().toLocaleDateString('az-AZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      {user?.role !== 'employee' && (
        <div style={styles.statsGrid}>
          <div className="card" style={styles.statCard}>
            <div style={{...styles.iconWrapper, backgroundColor: 'var(--primary-light)', color: 'var(--primary-color)'}}>
              <Users size={24} />
            </div>
            <div>
              <p style={styles.statLabel}>Ümumi İşçi</p>
              <h3 style={styles.statValue}>{stats.total}</h3>
            </div>
          </div>

          <div className="card" style={styles.statCard}>
            <div style={{...styles.iconWrapper, backgroundColor: 'var(--success-light)', color: 'var(--success-hover)'}}>
              <CalendarCheck size={24} />
            </div>
            <div>
              <p style={styles.statLabel}>Vaxtında Gələnlər</p>
              <h3 style={styles.statValue}>{stats.present}</h3>
            </div>
          </div>

          <div className="card" style={styles.statCard}>
            <div style={{...styles.iconWrapper, backgroundColor: 'var(--warning-light)', color: 'var(--warning-color)'}}>
              <Clock size={24} />
            </div>
            <div>
              <p style={styles.statLabel}>Gecikənlər</p>
              <h3 style={styles.statValue}>{stats.late}</h3>
            </div>
          </div>

          <div className="card" style={styles.statCard}>
            <div style={{...styles.iconWrapper, backgroundColor: 'var(--danger-light)', color: 'var(--danger-color)'}}>
              <MapPin size={24} />
            </div>
            <div>
              <p style={styles.statLabel}>Gəlməyənlər</p>
              <h3 style={styles.statValue}>{stats.absent}</h3>
            </div>
          </div>
        </div>
      )}

      <div style={styles.recentActivity}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Son Hərəkətlər</h2>
        <div className="card">
          <p style={{ color: 'var(--text-secondary)' }}>Hələ ki məlumat yoxdur...</p>
        </div>
      </div>
    </div>
  );
};

const styles = {
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '1.5rem',
    marginBottom: '2rem',
  },
  statCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.25rem',
    padding: '1.5rem',
  },
  iconWrapper: {
    width: '48px',
    height: '48px',
    borderRadius: 'var(--radius-full)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statLabel: {
    fontSize: '0.875rem',
    color: 'var(--text-secondary)',
    fontWeight: '500',
    marginBottom: '0.25rem',
  },
  statValue: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: 'var(--text-primary)',
    lineHeight: 1,
  },
  recentActivity: {
    marginTop: '2rem',
  }
};

export default Dashboard;
