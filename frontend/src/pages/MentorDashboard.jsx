import { useState, useEffect } from 'react';
import axios from 'axios';
import DashboardLayout from '../components/DashboardLayout';
import { API_URL } from '../apiConfig';

const TABS = [
    { key: 'courses', label: '📚 Курсы' },
    { key: 'lessons', label: '🎬 Уроки' },
    { key: 'tasks',   label: '📋 Задания' },
];

const MentorDashboard = () => {
    const [courses, setCourses] = useState([]);
    const [lessons, setLessons] = useState([]);
    const [tasks, setTasks]     = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('courses');

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        try {
            const [crRes, lsRes, tsRes] = await Promise.all([
                axios.get(`${API_URL}/mentor/courses/`),
                axios.get(`${API_URL}/mentor/lessons/`),
                axios.get(`${API_URL}/mentor/tasks/`)
            ]);
            setCourses(crRes.data);
            setLessons(lsRes.data);
            setTasks(tsRes.data);
        } catch (err) {
            console.error('Mentor fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    const deleteLesson = async (id) => {
        if (!window.confirm('Удалить урок?')) return;
        await axios.delete(`${API_URL}/mentor/lessons/${id}/`);
        setLessons(prev => prev.filter(l => l.id !== id));
    };

    const deleteTask = async (id) => {
        if (!window.confirm('Удалить задание?')) return;
        await axios.delete(`${API_URL}/mentor/tasks/${id}/`);
        setTasks(prev => prev.filter(t => t.id !== id));
    };

    const getCourseName = (id) => {
        const c = courses.find(c => c.id === id);
        return c ? c.title : '—';
    };

    if (loading) return <DashboardLayout><div style={{color:'var(--neon-cyan)', padding:'40px', fontFamily:'var(--font-display)', fontSize:'24px'}}>Загрузка...</div></DashboardLayout>;

    return (
        <DashboardLayout>
            {/* Header */}
            <div className="header-top">
                <div className="level-indicator">
                    <h2>КАБИНЕТ МЕНТОРА</h2>
                </div>
            </div>

            {/* Stats */}
            <div className="stats-row">
                <div className="stat-card">
                    <div className="stat-icon">📚</div>
                    <div className="stat-info"><h3>{courses.length}</h3><p>Курсов</p></div>
                </div>
                <div className="stat-card" style={{borderColor:'var(--neon-violet)'}}>
                    <div className="stat-icon" style={{color:'var(--neon-violet)', borderColor:'var(--neon-violet)'}}>🎬</div>
                    <div className="stat-info"><h3 style={{textShadow:'0 0 10px var(--glow-violet)'}}>{lessons.length}</h3><p>Уроков</p></div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">📋</div>
                    <div className="stat-info"><h3>{tasks.length}</h3><p>Заданий</p></div>
                </div>
            </div>

            {/* Tabs */}
            <div style={{display:'flex', gap:'12px', marginTop:'20px', marginBottom:'32px', flexWrap:'wrap'}}>
                {TABS.map(tab => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        style={{
                            padding: '12px 28px',
                            borderRadius: '12px',
                            border: activeTab === tab.key ? '2px solid var(--neon-cyan)' : '1px solid var(--panel-border)',
                            background: activeTab === tab.key ? 'rgba(0,240,255,0.1)' : 'var(--panel-bg)',
                            color: activeTab === tab.key ? 'var(--neon-cyan)' : 'var(--text-dim)',
                            fontFamily: 'var(--font-body)',
                            fontWeight: 700,
                            fontSize: '14px',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            boxShadow: activeTab === tab.key ? '0 0 15px var(--glow-cyan)' : 'none',
                            letterSpacing: '0.5px',
                        }}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab: Курсы */}
            {activeTab === 'courses' && (
                courses.length === 0 ? (
                    <div className="dash-panel" style={{textAlign:'center', color:'var(--text-dim)'}}>Нет курсов</div>
                ) : (
                    <div className="course-grid">
                        {courses.map(c => (
                            <div className="astra-card" key={c.id}>
                                <div className="card-top">
                                    <div>
                                        <h4 className="card-title">{c.title}</h4>
                                        <p className="card-desc">{c.description || 'Нет описания'}</p>
                                        {c.mentor_name && <p className="card-desc" style={{color:'var(--neon-cyan)', marginTop:'6px'}}>👤 {c.mentor_name}</p>}
                                    </div>
                                    <div className="hologram-icon">📚</div>
                                </div>
                            </div>
                        ))}
                    </div>
                )
            )}

            {/* Tab: Уроки */}
            {activeTab === 'lessons' && (
                lessons.length === 0 ? (
                    <div className="dash-panel" style={{textAlign:'center', color:'var(--text-dim)'}}>Нет уроков</div>
                ) : (
                    <div className="course-grid" style={{gridTemplateColumns:'1fr', gap:'16px'}}>
                        {lessons.map(l => (
                            <div key={l.id} className="astra-card" style={{padding:'20px'}}>
                                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                                    <div style={{display:'flex', gap:'16px', alignItems:'center'}}>
                                        <div className="hologram-icon" style={{width:'40px', height:'40px', fontSize:'18px'}}>►</div>
                                        <div>
                                            <h4 style={{margin:0, fontSize:'16px', color:'var(--body-color)'}}>{l.title}</h4>
                                            <p style={{margin:'4px 0 0', fontSize:'11px', color:'var(--neon-cyan)', textTransform:'uppercase'}}>{getCourseName(l.course)}</p>
                                            <p style={{margin:'2px 0 0', fontSize:'11px', color:'var(--text-dim)'}}>{l.duration_minutes} мин</p>
                                        </div>
                                    </div>
                                    <button className="btn-white" style={{padding:'6px 12px', fontSize:'10px', color:'#ff3c3c', borderColor:'#ff3c3c'}} onClick={() => deleteLesson(l.id)}>
                                        УДАЛИТЬ
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )
            )}

            {/* Tab: Задания */}
            {activeTab === 'tasks' && (
                tasks.length === 0 ? (
                    <div className="dash-panel" style={{textAlign:'center', color:'var(--text-dim)'}}>Нет заданий</div>
                ) : (
                    <div className="course-grid" style={{gridTemplateColumns:'1fr', gap:'16px'}}>
                        {tasks.map(t => (
                            <div key={t.id} className="astra-card" style={{padding:'20px', background:'rgba(176,38,255,0.03)', borderColor:'rgba(176,38,255,0.2)'}}>
                                <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start'}}>
                                    <div style={{flex:1}}>
                                        <h4 style={{margin:0, fontSize:'15px', color:'var(--neon-violet)', textShadow:'0 0 10px var(--glow-violet)'}}>{t.title}</h4>
                                        <p style={{margin:'4px 0 0', fontSize:'12px', color:'var(--text-dim)'}}>{getCourseName(t.course)}</p>
                                        <p style={{margin:'4px 0 0', fontSize:'11px', color:'var(--neon-cyan)'}}>⏰ {new Date(t.deadline).toLocaleDateString('ru-RU')}</p>
                                    </div>
                                    <button className="btn-white" style={{padding:'6px 12px', fontSize:'10px', color:'#ff3c3c', borderColor:'#ff3c3c', marginLeft:'12px'}} onClick={() => deleteTask(t.id)}>
                                        УДАЛИТЬ
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )
            )}
        </DashboardLayout>
    );
};

export default MentorDashboard;
