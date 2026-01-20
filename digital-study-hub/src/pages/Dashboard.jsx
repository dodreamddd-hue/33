import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../components/AuthProvider';
import { BookOpen, Plus, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
    const { user } = useAuth();
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSubjects();
    }, [user]);

    const fetchSubjects = async () => {
        try {
            const { data, error } = await supabase
                .from('subjects')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setSubjects(data || []);
        } catch (error) {
            console.error('Error fetching subjects:', error);
        } finally {
            setLoading(false);
        }
    };

    const createSubject = async () => {
        const title = prompt('Enter subject name:');
        if (!title) return;

        try {
            const { data, error } = await supabase
                .from('subjects')
                .insert([{ title, user_id: user.id }])
                .select();

            if (error) throw error;
            setSubjects([data[0], ...subjects]);
        } catch (error) {
            console.error('Error creating subject:', error);
            alert('Error creating subject');
        }
    };

    return (
        <div className="layout-container">
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 className="page-title" style={{ marginBottom: '0.5rem' }}>Dashboard</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Welcome back, let's learn something new.</p>
                </div>
                <button onClick={createSubject} className="btn-primary">
                    <Plus size={20} /> New Subject
                </button>
            </header>

            {loading ? (
                <p>Loading your space...</p>
            ) : (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                    gap: '1.5rem'
                }}>
                    {subjects.length === 0 ? (
                        <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', gridColumn: '1 / -1' }}>
                            <BookOpen size={48} style={{ color: 'var(--text-secondary)', marginBottom: '1rem', opacity: 0.5 }} />
                            <h3>No subjects yet</h3>
                            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Create a subject to start organizing your notes and flashcards.</p>
                            <button onClick={createSubject} className="btn-primary">Get Started</button>
                        </div>
                    ) : (
                        subjects.map(subject => (
                            <Link to={`/subject/${subject.id}`} key={subject.id} className="glass-panel" style={{ padding: '1.5rem', transition: 'transform 0.2s', cursor: 'pointer', display: 'block' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                    <div style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '10px',
                                        background: subject.color || 'var(--accent-cyan)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        boxShadow: `0 4px 12px ${subject.color}40`
                                    }}>
                                        <BookOpen size={20} color="white" />
                                    </div>
                                </div>
                                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{subject.title}</h3>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                    0 Notes • 0 Cards
                                </p>
                            </Link>
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

export default Dashboard;
