import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { authService } from '../services/authService';
import { LoadingSpinner } from '../components/common/Feedback';

export default function GoogleAuthSuccess() {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const token = params.get('token');
    if (!token) { navigate('/login?error=google'); return; }

    localStorage.setItem('token', token);
    authService.getMe()
      .then((user) => {
        localStorage.setItem('user', JSON.stringify(user));
        navigate('/');
      })
      .catch(() => {
        localStorage.removeItem('token');
        navigate('/login?error=google');
      });
  }, [params, navigate]);

  return (
    <div className="min-h-screen bg-page flex items-center justify-center">
      <LoadingSpinner />
    </div>
  );
}
