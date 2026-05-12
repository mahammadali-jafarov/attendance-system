import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { User, Lock, ArrowRight } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    try {
      await login(email, password);
      navigate('/');
    } catch {
      setError('İstifadəçi adı və ya şifrə yanlışdır.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.leftPanel}>
        <div style={styles.branding}>
          <div style={styles.logo}>DS</div>
          <h1 style={styles.brandName}>Davamiyyət Sistemi</h1>
        </div>
        <p style={styles.tagline}>
          İşçilərin giriş-çıxış saatlarını asanlıqla izləyin, hesabatlar alın və məhsuldarlığı artırın.
        </p>
      </div>

      <div style={styles.rightPanel}>
        <div style={styles.formContainer} className="card animate-fade-in">
          <div style={styles.formHeader}>
            <h2 style={styles.title}>Sistemə Giriş</h2>
            <p style={styles.subtitle}>Davam etmək üçün hesabınıza daxil olun.</p>
          </div>

          {error && <div style={styles.errorBanner}>{error}</div>}

          <form onSubmit={handleSubmit} style={styles.form}>
            <div className="input-group">
              <label>Email ünvanı</label>
              <div style={styles.inputWrapper}>
                <User size={18} style={styles.inputIcon} />
                <input
                  type="email"
                  className="input-control"
                  style={styles.inputWithIcon}
                  placeholder="admin@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label>Şifrə</label>
              <div style={styles.inputWrapper}>
                <Lock size={18} style={styles.inputIcon} />
                <input
                  type="password"
                  className="input-control"
                  style={styles.inputWithIcon}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={styles.submitBtn}
              disabled={isLoading}
            >
              {isLoading ? 'Gözləyin...' : 'Daxil ol'}
              {!isLoading && <ArrowRight size={18} />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: 'var(--bg-primary)',
  },
  leftPanel: {
    flex: 1,
    backgroundColor: 'var(--primary-color)',
    color: 'white',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    padding: '4rem',
    background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-hover) 100%)',
  },
  branding: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    marginBottom: '2rem',
  },
  logo: {
    width: '48px',
    height: '48px',
    backgroundColor: 'white',
    color: 'var(--primary-color)',
    borderRadius: 'var(--radius-lg)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '1.5rem',
  },
  brandName: {
    fontSize: '2.5rem',
    fontWeight: '700',
    letterSpacing: '-0.025em',
  },
  tagline: {
    fontSize: '1.25rem',
    color: 'var(--primary-light)',
    maxWidth: '480px',
    lineHeight: 1.6,
  },
  rightPanel: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
  },
  formContainer: {
    width: '100%',
    maxWidth: '440px',
    padding: '2.5rem',
  },
  formHeader: {
    marginBottom: '2rem',
    textAlign: 'center',
  },
  title: {
    fontSize: '1.75rem',
    fontWeight: '700',
    color: 'var(--text-primary)',
    marginBottom: '0.5rem',
  },
  subtitle: {
    color: 'var(--text-secondary)',
  },
  errorBanner: {
    backgroundColor: 'var(--danger-light)',
    color: 'var(--danger-color)',
    padding: '0.75rem',
    borderRadius: 'var(--radius-md)',
    marginBottom: '1.5rem',
    fontSize: '0.875rem',
    textAlign: 'center',
    fontWeight: '500',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
  },
  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  inputIcon: {
    position: 'absolute',
    left: '1rem',
    color: 'var(--text-muted)',
  },
  inputWithIcon: {
    paddingLeft: '2.75rem',
    width: '100%',
  },
  submitBtn: {
    marginTop: '1.5rem',
    padding: '0.875rem',
    fontSize: '1rem',
  }
};

export default Login;
