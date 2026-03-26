import { useState, useEffect } from 'react';
import axios from 'axios';
import DashboardLayout from '../components/DashboardLayout';
import { API_URL } from '../apiConfig';

const TABS = [
    { key: 'lessons',      label: '📚 Уроки' },
    { key: 'tasks',        label: '📋 Задания' },
    { key: 'achievements', label: '🏆 Достижения' },
];

const StudentDashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('lessons');
    const [submitting, setSubmitting] = useState(null);
    const [viewingVideo, setViewingVideo] = useState(null); // lesson object

    const fetchDashboard = async () => {
        try {
            const res = await axios.get(`${API_URL}/student/dashboard/`);
            setData(res.data);
        } catch (err) {
            console.error('Dashboard fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchDashboard(); }, []);

    const handleSubmitTask = async (taskId) => {
        if (!window.confirm('Вы подтверждаете сдачу задания?')) return;
        setSubmitting(taskId);
        try {
            await axios.post(`${API_URL}/student/task/${taskId}/submit/`);
            await fetchDashboard();
        } catch (err) {
            console.error('Task submit error:', err);
            alert('Ошибка при отправке задания');
        } finally {
            setSubmitting(null);
        }
    };

    const getYoutubeId = (url) => {
        if (!url) return null;
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11) ? match[2] : null;
    };

    if (loading) return <DashboardLayout><div style={{color:'var(--neon-cyan)', padding:'40px', fontFamily:'var(--font-display)', fontSize:'24px'}}>Инициализация...</div></DashboardLayout>;
    if (!data) return <DashboardLayout><div style={{color:'#ff3c3c', padding:'40px'}}>Ошибка подключения. Проверьте бэкенд.</div></DashboardLayout>;

    const { progress, lessons, tasks, achievements, student_name } = data;

    return (
        <DashboardLayout>
            {/* Header */}
            <div className="header-top">
                <div style={{color:'var(--neon-cyan)', fontFamily:'var(--font-display)', fontSize:'14px', letterSpacing:'2px', opacity:0.7}}>
                    АГЕНТ: {student_name?.toUpperCase()}
                </div>
                <div className="level-indicator">
                    <h2>УРОВЕНЬ {progress.level}</h2>
                </div>
            </div>

            {/* XP Progress */}
            <div className="astra-progress-container">
                <div className="progress-header">
                    <h3>Прогресс до следующего уровня</h3>
                    <div className="xp-value">{progress.xp_points} <span>XP</span></div>
                </div>
                <div className="plasma-track">
                    <div className="plasma-fill" style={{width: `${Math.min(100, (progress.xp_points % 200) / 2)}%`}}></div>
                </div>
            </div>

            {/* Tabs */}
            <div style={{display:'flex', gap:'12px', marginTop:'40px', marginBottom:'32px', flexWrap:'wrap'}}>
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

            {/* Tab Body */}
            <div>
                {activeTab === 'lessons' && (
                    lessons.length === 0 ? (
                        <div className="dash-panel" style={{textAlign:'center', color:'var(--text-dim)'}}>Нет доступных уроков</div>
                    ) : (
                        <div className="course-grid">
                            {lessons.map(lesson => (
                                <div className="astra-card" key={lesson.id} style={{opacity: lesson.status === 'locked' ? 0.5 : 1}}>
                                    <div className="card-top">
                                        <div>
                                            <h4 className="card-title">{lesson.title}</h4>
                                            <p className="card-desc">{lesson.dur}</p>
                                        </div>
                                        <div className="hologram-icon">
                                            {lesson.status === 'done' ? '✅' : lesson.status === 'current' ? '▶️' : '🔒'}
                                        </div>
                                    </div>
                                    {lesson.status !== 'locked' && lesson.url && (
                                        <button 
                                            className="btn-submit" 
                                            style={{marginTop:'20px', width:'100%', padding:'10px', fontSize:'12px'}}
                                            onClick={() => setViewingVideo(lesson)}
                                        >
                                            СМОТРЕТЬ УРОК
                                        </button>
                                    )}
                                    <div className="micro-progress-container" style={{marginTop:'20px'}}>
                                        <div className="micro-progress-text" style={{color: lesson.status === 'done' ? 'var(--neon-violet)' : 'var(--neon-cyan)'}}>
                                            {lesson.status === 'done' ? 'ПРОЙДЕН' : lesson.status === 'current' ? 'ТЕКУЩИЙ' : 'ЗАБЛОКИРОВАН'}
                                        </div>
                                        <div className="micro-progress-track">
                                            <div className="micro-progress-fill" style={{
                                                width: lesson.status === 'done' ? '100%' : lesson.status === 'current' ? '30%' : '0%',
                                                background: lesson.status === 'done' ? 'var(--neon-violet)' : 'var(--neon-cyan)',
                                                boxShadow: lesson.status === 'done' ? '0 0 10px var(--neon-violet)' : '0 0 10px var(--neon-cyan)'
                                            }}></div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )
                )}

                {activeTab === 'tasks' && (
                    tasks.length === 0 ? (
                        <div className="dash-panel" style={{textAlign:'center', color:'var(--text-dim)'}}>Нет новых заданий</div>
                    ) : (
                        <div className="course-grid">
                            {tasks.map(task => (
                                <div className="astra-card" key={task.id}>
                                    <div className="card-top">
                                        <div>
                                            <h4 className="card-title">{task.title}</h4>
                                            <p className="card-desc">{task.desc}</p>
                                            <p className="card-desc" style={{marginTop:'6px', color:'var(--neon-orange)'}}>⏰ Дедлайн: {task.deadline}</p>
                                        </div>
                                        <div className="hologram-icon" style={{color: task.status === 'done' ? 'var(--neon-violet)' : task.status === 'prog' ? 'var(--neon-cyan)' : 'var(--neon-orange)'}}>
                                            {task.status === 'done' ? '✅' : task.status === 'prog' ? '⚡' : '📋'}
                                        </div>
                                    </div>
                                    {task.status !== 'done' ? (
                                        <button
                                            className="btn-submit"
                                            style={{marginTop:'20px', width:'100%', padding:'12px', opacity: submitting === task.id ? 0.6 : 1}}
                                            onClick={() => handleSubmitTask(task.id)}
                                            disabled={submitting === task.id}
                                        >
                                            {submitting === task.id ? 'ОТПРАВКА...' : 'СДАТЬ ЗАДАНИЕ (+50 XP)'}
                                        </button>
                                    ) : (
                                        <div style={{marginTop:'16px', textAlign:'center', color:'var(--neon-violet)', fontWeight:'700', fontSize:'13px', textTransform:'uppercase', letterSpacing:'1px'}}>
                                            ✦ ЗАДАНИЕ СДАНО
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )
                )}

                {activeTab === 'achievements' && (
                    achievements.length === 0 ? (
                        <div className="dash-panel" style={{textAlign:'center', color:'var(--text-dim)'}}>Нет достижений</div>
                    ) : (
                        <div className="course-grid" style={{gridTemplateColumns:'repeat(auto-fill, minmax(160px, 1fr))'}}>
                            {achievements.map(ach => (
                                <div className="astra-card" key={ach.id} style={{textAlign:'center', opacity: ach.locked ? 0.3 : 1}}>
                                    <div style={{fontSize:'36px', marginBottom:'12px'}}>{ach.icon}</div>
                                    <div style={{fontSize:'13px', fontWeight:'bold', color:'var(--body-color)'}}>{ach.name}</div>
                                    <div style={{fontSize:'11px', color:'var(--text-dim)', marginTop:'6px', lineHeight:'1.4'}}>{ach.desc}</div>
                                    {!ach.locked && <div style={{marginTop:'10px', fontSize:'11px', color:'var(--neon-cyan)', fontWeight:'700'}}>✦ РАЗБЛОКИРОВАНО</div>}
                                </div>
                            ))}
                        </div>
                    )
                )}
            </div>

            {/* Video Modal */}
            {viewingVideo && (
                <div style={{
                    position:'fixed', top:0, left:0, width:'100vw', height:'100vh', 
                    background:'rgba(0,0,0,0.9)', backdropFilter:'blur(10px)',
                    zIndex:2000, display:'flex', alignItems:'center', justifyContent:'center', padding:'20px'
                }}>
                    <div className="astra-card" style={{width:'100%', maxWidth:'1000px', padding:'0', overflow:'hidden'}}>
                        <div style={{padding:'20px', display:'flex', justifyContent:'space-between', alignItems:'center', borderBottom:'1px solid var(--panel-border)'}}>
                            <h3 style={{margin:0, color:'var(--neon-cyan)', fontFamily:'var(--font-display)'}}>{viewingVideo.title}</h3>
                            <button onClick={() => setViewingVideo(null)} style={{background:'none', border:'none', color:'#fff', cursor:'pointer', fontSize:'24px'}}>✕</button>
                        </div>
                        <div style={{position:'relative', paddingBottom:'56.25%', height:0, overflow:'hidden', background:'#000'}}>
                            {getYoutubeId(viewingVideo.url) ? (
                                <iframe 
                                    style={{position:'absolute', top:0, left:0, width:'100%', height:'100%'}}
                                    src={`https://www.youtube.com/embed/${getYoutubeId(viewingVideo.url)}?autoplay=1`}
                                    frameBorder="0" 
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                                    allowFullScreen
                                ></iframe>
                            ) : (
                                <div style={{position:'absolute', top:0, left:0, width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center', color:'var(--text-dim)'}}>
                                    ССЫЛКА НА ВИДЕО НЕКОРРЕКТНА: {viewingVideo.url}
                                </div>
                            )}
                        </div>
                        <div style={{padding:'20px', background:'var(--panel-bg)', color:'var(--body-color)', fontSize:'14px'}}>
                            Плеер активен. По завершению просмотра закройте окно.
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default StudentDashboard;
