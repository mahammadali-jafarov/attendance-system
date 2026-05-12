import { useState, useEffect, useCallback } from 'react';
import { LogIn, LogOut, Download } from 'lucide-react';
import api from '../api/axios';
import useAuth from '../hooks/useAuth';

const Attendance = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const fetchRecords = useCallback(async () => {
    try {
      const res = await api.get('/attendance/');
      setRecords(res.data);
    } catch (error) {
      console.error('Failed to fetch attendance records', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const handleCheckIn = async () => {
    setIsCheckingIn(true);
    try {
      await api.post('/attendance/check-in');
      fetchRecords(); // Refresh data
    } catch (error) {
      alert(error.response?.data?.detail || 'Xəta baş verdi');
    } finally {
      setIsCheckingIn(false);
    }
  };

  const handleCheckOut = async () => {
    setIsCheckingOut(true);
    try {
      await api.post('/attendance/check-out');
      fetchRecords(); // Refresh data
    } catch (error) {
      alert(error.response?.data?.detail || 'Xəta baş verdi');
    } finally {
      setIsCheckingOut(false);
    }
  };

  const formatTime = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleTimeString('az-AZ', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('az-AZ');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Davamiyyət</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Giriş-çıxış qeydləri və hesabatlar</p>
        </div>
        
        {user?.role === 'employee' ? (
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button 
              className="btn btn-success" 
              onClick={handleCheckIn}
              disabled={isCheckingIn}
            >
              <LogIn size={18} />
              Giriş (Check-in)
            </button>
            <button 
              className="btn btn-outline" 
              style={{ color: 'var(--danger-color)', borderColor: 'var(--danger-color)' }}
              onClick={handleCheckOut}
              disabled={isCheckingOut}
            >
              <LogOut size={18} />
              Çıxış (Check-out)
            </button>
          </div>
        ) : (
          <button className="btn btn-outline">
            <Download size={18} />
            Eksport (Excel)
          </button>
        )}
      </div>

      <div className="card">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr>
                <th>Tarix</th>
                {user?.role !== 'employee' && <th>İşçi</th>}
                <th>Giriş Vaxtı</th>
                <th>Çıxış Vaxtı</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={user?.role !== 'employee' ? 5 : 4} style={{ textAlign: 'center', padding: '2rem' }}>Yüklənir...</td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={user?.role !== 'employee' ? 5 : 4} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                    Qeyd tapılmadı.
                  </td>
                </tr>
              ) : (
                records.map((record) => (
                  <tr key={record.id}>
                    <td style={{ fontWeight: '500' }}>{formatDate(record.date)}</td>
                    {user?.role !== 'employee' && <td>İşçi ID: {record.user_id}</td>}
                    <td>{formatTime(record.check_in)}</td>
                    <td>{formatTime(record.check_out)}</td>
                    <td>
                      <span className={`badge badge-${record.status}`}>
                        {record.status === 'present' ? 'Vaxtında' : 
                         record.status === 'late' ? 'Gecikib' : 
                         record.status === 'absent' ? 'Gəlməyib' : record.status}
                      </span>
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

export default Attendance;
