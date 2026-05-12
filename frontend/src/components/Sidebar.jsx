
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, CalendarCheck, LogOut } from 'lucide-react';
import useAuth from '../hooks/useAuth';

const Sidebar = () => {
  const { user, logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Employees', path: '/employees', icon: Users, roles: ['admin', 'manager'] },
    { name: 'Attendance', path: '/attendance', icon: CalendarCheck },
  ];

  return (
    <aside style={styles.sidebar}>
      <div style={styles.logoContainer}>
        <div style={styles.logoIcon}>DS</div>
        <h2 style={styles.logoText}>Davamiyyət</h2>
      </div>

      <div style={styles.userInfo}>
        <div style={styles.avatar}>{user?.full_name?.charAt(0).toUpperCase()}</div>
        <div>
          <p style={styles.userName}>{user?.full_name}</p>
          <p style={styles.userRole}>{user?.role}</p>
        </div>
      </div>

      <nav style={styles.nav}>
        {navItems.map((item) => {
          if (item.roles && !item.roles.includes(user?.role)) return null;
          
          return (
            <NavLink 
              key={item.path} 
              to={item.path}
              style={({ isActive }) => ({
                ...styles.navItem,
                ...(isActive ? styles.navItemActive : {})
              })}
            >
              <item.icon size={20} />
              <span>{item.name}</span>
            </NavLink>
          )
        })}
      </nav>

      <div style={styles.footer}>
        <button onClick={logout} style={styles.logoutBtn} className="btn">
          <LogOut size={20} />
          <span>Çıxış</span>
        </button>
      </div>
    </aside>
  );
};

const styles = {
  sidebar: {
    width: '260px',
    backgroundColor: 'var(--bg-secondary)',
    borderRight: '1px solid var(--border-color)',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    boxShadow: 'var(--shadow-sm)',
    zIndex: 10,
  },
  logoContainer: {
    padding: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    borderBottom: '1px solid var(--border-color)',
  },
  logoIcon: {
    width: '36px',
    height: '36px',
    backgroundColor: 'var(--primary-color)',
    color: 'white',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '1.125rem',
  },
  logoText: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: 'var(--text-primary)',
  },
  userInfo: {
    padding: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  avatar: {
    width: '40px',
    height: '40px',
    borderRadius: 'var(--radius-full)',
    backgroundColor: 'var(--primary-light)',
    color: 'var(--primary-color)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '600',
    fontSize: '1.125rem',
  },
  userName: {
    fontWeight: '600',
    color: 'var(--text-primary)',
    fontSize: '0.875rem',
  },
  userRole: {
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
    textTransform: 'capitalize',
  },
  nav: {
    flex: 1,
    padding: '0 1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.75rem 1rem',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-secondary)',
    fontWeight: '500',
    transition: 'var(--transition)',
  },
  navItemActive: {
    backgroundColor: 'var(--primary-light)',
    color: 'var(--primary-color)',
  },
  footer: {
    padding: '1.5rem',
    borderTop: '1px solid var(--border-color)',
  },
  logoutBtn: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    padding: '0.75rem',
    color: 'var(--danger-color)',
    backgroundColor: 'var(--danger-light)',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    cursor: 'pointer',
    fontWeight: '500',
    transition: 'var(--transition)',
  }
};

export default Sidebar;
