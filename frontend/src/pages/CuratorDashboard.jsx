import { useState, useEffect } from 'react';
import axios from 'axios';
import DashboardLayout from '../components/DashboardLayout';
import { API_URL } from '../apiConfig';

const CuratorDashboard = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [accessEmail, setAccessEmail] = useState('');
  const [accessCourseId, setAccessCourseId] = useState('');
  const [grantMsg, setGrantMsg] = useState('');
  const [rewarding, setRewarding] = useState(null);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await axios.get(`${API_URL}/curator/students/`);
      setStudents(res.data);
    } catch (err) {
      console.error('Students fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const grantAccess = async () => {
    if (!accessEmail || !accessCourseId) return alert('Заполните email и ID курса');
    try {
      const res = await axios.post(`${API_URL}/curator/grant-access/`, {
        email: accessEmail,
        course_id: parseInt(accessCourseId)
      });
      setGrantMsg(res.data.message);
      setAccessEmail('');
      setAccessCourseId('');
      setTimeout(() => setGrantMsg(''), 5000);
    } catch (err) {
      alert(err.response?.data?.error || 'Ошибка при выдаче доступа');
    }
  };

  const rewardStudent = async (id, name) => {
    setRewarding(id);
    try {
      const res = await axios.post(`${API_URL}/curator/reward/${id}/`);
      alert(`✅ ${name}: ${res.data.message || '+100 XP начислено'}`);
      fetchStudents();
    } catch (err) {
      alert('Ошибка при начислении XP');
    } finally {
      setRewarding(null);
    }
  };

  if (loading) return <DashboardLayout><div style={{color:'var(--neon-cyan)', padding:'40px', fontFamily:'var(--font-display)', fontSize:'24px'}}>Загрузка...</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="header-top">
        <div className="level-indicator">
          <h2>ЦЕНТР УПРАВЛЕНИЯ</h2>
        </div>
      </div>

      {/* Grant Access Panel */}
      <div className="dash-panel" style={{ background: 'rgba(0,240,255,0.03)', borderColor: 'rgba(0,240,255,0.2)', marginBottom: '40px' }}>
        <div className="panel-header">
          <h3>✦ Выдать доступ к курсу</h3>
        </div>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="email"
            placeholder="Email студента"
            value={accessEmail}
            onChange={e => setAccessEmail(e.target.value)}
            className="input-premium"
            style={{ flex: 2, minWidth: '200px' }}
          />
          <input
            type="number"
            placeholder="ID курса"
            value={accessCourseId}
            onChange={e => setAccessCourseId(e.target.value)}
            className="input-premium"
            style={{ flex: 1, maxWidth: '150px' }}
          />
          <button className="btn-submit" onClick={grantAccess}>ВЫДАТЬ</button>
        </div>
        {grantMsg && (
          <div style={{ marginTop: '16px', padding: '12px 18px', background: 'rgba(0,240,255,0.08)', borderRadius: '10px', border: '1px solid rgba(0,240,255,0.3)', color: 'var(--neon-cyan)', fontSize: '13px' }}>
            ✅ {grantMsg}
          </div>
        )}
      </div>

      {/* Students List */}
      <div className="panel-header">
        <h3>✦ Список студентов ({students.length})</h3>
      </div>

      {students.length === 0 ? (
        <div className="dash-panel" style={{textAlign: 'center', color: 'var(--text-dim)'}}>
          Нет студентов
        </div>
      ) : (
        <div className="course-grid" style={{gridTemplateColumns: '1fr'}}>
          {students.map(s => (
            <div className="astra-card" key={s.id} style={{padding: '24px'}}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px'}}>

                <div style={{display: 'flex', gap: '20px', alignItems: 'center'}}>
                  <div style={{
                    width: '56px', height: '56px', borderRadius: '50%',
                    background: 'var(--neon-orange)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '22px', fontWeight: '700', color: '#fff',
                    boxShadow: '0 0 20px var(--neon-orange)'
                  }}>
                    {s.full_name?.[0] || '?'}
                  </div>
                  <div>
                    <h4 style={{margin: 0, fontSize: '17px', color: 'var(--neon-cyan)', textShadow: '0 0 10px var(--glow-cyan)'}}>{s.full_name}</h4>
                    <p style={{margin: '4px 0 0', fontSize: '12px', color: 'var(--text-dim)'}}>
                      {s.telegram_handle ? `@${s.telegram_handle}` : 'Telegram не указан'} · {s.completed_lessons_count} уроков пройдено
                    </p>
                    <p style={{margin: '2px 0 0', fontSize: '12px', color: 'var(--text-dim)'}}>
                      {s.phone_number || 'Телефон не указан'}
                    </p>
                  </div>
                </div>

                <div style={{display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap'}}>
                  <div style={{textAlign: 'center'}}>
                    <div style={{fontFamily: 'var(--font-display)', fontSize: '26px', color: 'var(--neon-violet)', textShadow: '0 0 10px var(--glow-violet)'}}>{s.xp_points} XP</div>
                    <div style={{fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase'}}>Уровень {s.level}</div>
                  </div>

                  <div style={{
                    padding: '6px 14px', borderRadius: '8px',
                    background: s.status === 'risk' ? 'rgba(255,60,60,0.1)' : 'rgba(0,240,255,0.1)',
                    color: s.status === 'risk' ? '#ff3c3c' : 'var(--neon-cyan)',
                    border: '1px solid currentColor',
                    fontSize: '11px', fontWeight: '800', letterSpacing: '1px'
                  }}>
                    {s.status === 'risk' ? '⚠️ РИСК' : '✅ АКТИВЕН'}
                  </div>

                  <button
                    className="btn-submit"
                    style={{padding: '8px 18px', fontSize: '12px', opacity: rewarding === s.id ? 0.6 : 1}}
                    onClick={() => rewardStudent(s.id, s.full_name)}
                    disabled={rewarding === s.id}
                  >
                    {rewarding === s.id ? '...' : '💉 +100 XP'}
                  </button>
                </div>

              </div>

              {/* Mini XP bar */}
              <div className="micro-progress-container" style={{marginTop: '20px'}}>
                <div className="micro-progress-track">
                  <div className="micro-progress-fill" style={{width: `${Math.min(100, (s.xp_points % 200) / 2)}%`}}></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default CuratorDashboard;
