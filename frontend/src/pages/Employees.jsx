import { useState, useEffect } from 'react';
import { UserPlus, Search, Edit2, Trash2 } from 'lucide-react';
import api from '../api/axios';

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await api.get('/users/');
        setEmployees(res.data);
      } catch (error) {
        console.error('Failed to fetch employees', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchEmployees();
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">İşçilər</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Sistemdə olan bütün işçilərin siyahısı</p>
        </div>
        <button className="btn btn-primary">
          <UserPlus size={18} />
          Yeni İşçi
        </button>
      </div>

      <div className="card">
        <div style={styles.toolbar}>
          <div className="input-group" style={{ marginBottom: 0, width: '300px' }}>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Search size={18} style={{ position: 'absolute', left: '1rem', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                className="input-control" 
                placeholder="İşçi axtar..." 
                style={{ paddingLeft: '2.5rem', width: '100%' }}
              />
            </div>
          </div>
        </div>

        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th>Ad Soyad</th>
                <th>Email</th>
                <th>Rol</th>
                <th>Departament</th>
                <th style={{ textAlign: 'right' }}>Əməliyyatlar</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>Yüklənir...</td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                    İşçi tapılmadı.
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={styles.avatarSm}>{emp.full_name?.charAt(0).toUpperCase()}</div>
                        <span style={{ fontWeight: '500' }}>{emp.full_name}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{emp.email}</td>
                    <td>
                      <span className="badge" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>
                        {emp.role}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{emp.department?.name || '-'}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button style={styles.actionBtn} title="Redaktə et"><Edit2 size={16} /></button>
                      <button style={{...styles.actionBtn, color: 'var(--danger-color)'}} title="Sil"><Trash2 size={16} /></button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const styles = {
  toolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '1.5rem',
  },
  tableContainer: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
  },
  avatarSm: {
    width: '32px',
    height: '32px',
    borderRadius: 'var(--radius-full)',
    backgroundColor: 'var(--primary-light)',
    color: 'var(--primary-color)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '600',
    fontSize: '0.875rem',
  },
  actionBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    padding: '0.5rem',
    borderRadius: 'var(--radius-md)',
    transition: 'var(--transition)',
    marginLeft: '0.5rem',
  }
};

// Add global styles for table elements since CSS in JS for tables can be verbose
const tableStyles = `
  th {
    padding: 1rem;
    font-weight: 600;
    color: var(--text-secondary);
    border-bottom: 1px solid var(--border-color);
    font-size: 0.875rem;
  }
  td {
    padding: 1rem;
    border-bottom: 1px solid var(--border-color);
    font-size: 0.875rem;
  }
  tr:last-child td {
    border-bottom: none;
  }
  tr:hover td {
    background-color: var(--bg-tertiary);
  }
`;

if (typeof document !== 'undefined') {
  const styleEl = document.createElement('style');
  styleEl.innerHTML = tableStyles;
  document.head.appendChild(styleEl);
}

export default Employees;
