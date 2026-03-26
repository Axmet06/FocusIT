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
    
    // Form States
    const [showAddLesson, setShowAddLesson] = useState(false);
    const [showAddTask, setShowAddTask] = useState(false);
    
    const [newLesson, setNewLesson] = useState({
        course: '', title: '', description: '', video_url: '', duration_minutes: 30, order: 1
    });
    const [newTask, setNewTask] = useState({
        course: '', title: '', description: '', deadline: ''
    });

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
            
            // Set default course for forms if available
            if (crRes.data.length > 0) {
                setNewLesson(prev => ({ ...prev, course: crRes.data[0].id }));
                setNewTask(prev => ({ ...prev, course: crRes.data[0].id }));
            }
        } catch (err) {
            console.error('Mentor fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateLesson = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_URL}/mentor/lessons/`, newLesson);
            setShowAddLesson(false);
            fetchData();
        } catch (err) {
            alert('Ошибка при создании урока');
        }
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_URL}/mentor/tasks/`, newTask);
            setShowAddTask(false);
            fetchData();
        } catch (err) {
            alert('Ошибка при создании задания');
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

            {/* Tabs and Add Buttons */}
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:'20px', marginBottom:'32px', flexWrap:'wrap', gap:'16px'}}>
                <div style={{display:'flex', gap:'12px', flexWrap:'wrap'}}>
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
                
                {activeTab === 'lessons' && (
                    <button className="btn-submit" onClick={() => setShowAddLesson(true)} style={{padding:'10px 20px', fontSize:'13px'}}>+ ДОБАВИТЬ УРОК</button>
                )}
                {activeTab === 'tasks' && (
                    <button className="btn-submit" onClick={() => setShowAddTask(true)} style={{padding:'10px 20px', fontSize:'13px'}}>+ ДОБАВИТЬ ЗАДАНИЕ</button>
                )}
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
                                <div style={{marginTop:'12px', fontSize:'11px', color:'var(--text-dim)'}}>ID КУРСА: <span style={{color:'var(--neon-cyan)'}}>{c.id}</span></div>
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
                                            <p style={{margin:'2px 0 0', fontSize:'11px', color:'var(--text-dim)'}}>{l.duration_minutes} мин · {l.video_url ? '🎥' : '❌'}</p>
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

            {/* Modal: Add Lesson */}
            {showAddLesson && (
                <div style={{position:'fixed', top:0, left:0, width:'100vw', height:'100vh', background:'rgba(0,0,0,0.8)', zIndex:2000, display:'flex', alignItems:'center', justifyContent:'center', padding:'20px'}}>
                    <div className="astra-card" style={{width:'100%', maxWidth:'500px'}}>
                        <h3 style={{color:'var(--neon-cyan)', marginBottom:'20px'}}>НОВЫЙ УРОК</h3>
                        <form onSubmit={handleCreateLesson} style={{display:'flex', flexDirection:'column', gap:'16px'}}>
                            <div>
                                <label style={{fontSize:'11px', color:'var(--text-dim)'}}>КУРС</label>
                                <select 
                                    className="input-premium" 
                                    style={{marginTop:'8px', appearance:'auto'}}
                                    value={newLesson.course} 
                                    onChange={e => setNewLesson({...newLesson, course: e.target.value})}
                                    required
                                >
                                    {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                                </select>
                            </div>
                            <input type="text" placeholder="Название урока" className="input-premium" value={newLesson.title} onChange={e => setNewLesson({...newLesson, title: e.target.value})} required />
                            <textarea placeholder="Описание" className="input-premium" style={{height:'80px', background:'var(--panel-bg)'}} value={newLesson.description} onChange={e => setNewLesson({...newLesson, description: e.target.value})} />
                            <input type="url" placeholder="URL видео (YouTube)" className="input-premium" value={newLesson.video_url} onChange={e => setNewLesson({...newLesson, video_url: e.target.value})} />
                            <div style={{display:'flex', gap:'12px'}}>
                                <input type="number" placeholder="Длительность (мин)" className="input-premium" value={newLesson.duration_minutes} onChange={e => setNewLesson({...newLesson, duration_minutes: e.target.value})} />
                                <input type="number" placeholder="Порядок" className="input-premium" value={newLesson.order} onChange={e => setNewLesson({...newLesson, order: e.target.value})} />
                            </div>
                            <div style={{display:'flex', gap:'12px', marginTop:'10px'}}>
                                <button type="button" className="btn-white" onClick={() => setShowAddLesson(false)} style={{flex:1}}>ОТМЕНА</button>
                                <button type="submit" className="btn-submit" style={{flex:2}}>СОЗДАТЬ</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal: Add Task */}
            {showAddTask && (
                <div style={{position:'fixed', top:0, left:0, width:'100vw', height:'100vh', background:'rgba(0,0,0,0.8)', zIndex:2000, display:'flex', alignItems:'center', justifyContent:'center', padding:'20px'}}>
                    <div className="astra-card" style={{width:'100%', maxWidth:'500px'}}>
                        <h3 style={{color:'var(--neon-cyan)', marginBottom:'20px'}}>НОВОЕ ЗАДАНИЕ</h3>
                        <form onSubmit={handleCreateTask} style={{display:'flex', flexDirection:'column', gap:'16px'}}>
                            <div>
                                <label style={{fontSize:'11px', color:'var(--text-dim)'}}>КУРС</label>
                                <select 
                                    className="input-premium" 
                                    style={{marginTop:'8px', appearance:'auto'}}
                                    value={newTask.course} 
                                    onChange={e => setNewTask({...newTask, course: e.target.value})}
                                    required
                                >
                                    {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                                </select>
                            </div>
                            <input type="text" placeholder="Название задания" className="input-premium" value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} required />
                            <textarea placeholder="Описание / Инструкции" className="input-premium" style={{height:'100px', background:'var(--panel-bg)'}} value={newTask.description} onChange={e => setNewTask({...newTask, description: e.target.value})} />
                            <div>
                                <label style={{fontSize:'11px', color:'var(--text-dim)'}}>ДЕДЛАЙН</label>
                                <input type="datetime-local" className="input-premium" style={{marginTop:'8px', color:'var(--body-color)'}} value={newTask.deadline} onChange={e => setNewTask({...newTask, deadline: e.target.value})} required />
                            </div>
                            <div style={{display:'flex', gap:'12px', marginTop:'10px'}}>
                                <button type="button" className="btn-white" onClick={() => setShowAddTask(false)} style={{flex:1}}>ОТМЕНА</button>
                                <button type="submit" className="btn-submit" style={{flex:2}}>СОЗДАТЬ</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </DashboardLayout>
    );
};

export default MentorDashboard;
