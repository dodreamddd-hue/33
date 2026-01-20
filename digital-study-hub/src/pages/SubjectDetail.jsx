import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { ArrowLeft, Plus, FileText, Layers, Clock, Trash2 } from 'lucide-react';

const SubjectDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [subject, setSubject] = useState(null);
    const [activeTab, setActiveTab] = useState('notes'); // notes, flashcards, session
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSubjectDetails();
    }, [id]);

    useEffect(() => {
        if (subject) fetchTabContent();
    }, [subject, activeTab]);

    const fetchSubjectDetails = async () => {
        try {
            const { data, error } = await supabase.from('subjects').select('*').eq('id', id).single();
            if (error) throw error;
            setSubject(data);
        } catch (error) {
            console.error('Error:', error);
            navigate('/');
        }
    };

    const fetchTabContent = async () => {
        setLoading(true);
        let table = activeTab === 'notes' ? 'notes' :
            activeTab === 'flashcards' ? 'flashcards' : 'study_sessions';

        try {
            const { data, error } = await supabase
                .from(table)
                .select('*')
                .eq('subject_id', id)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setItems(data || []);
        } catch (error) {
            console.error('Error fetching items:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddItem = async () => {
        if (activeTab === 'notes') {
            const title = prompt('Note Title:');
            if (!title) return;
            const content = prompt('Note Content (Markdown):');

            const { error } = await supabase.from('notes').insert([{ subject_id: id, title, content }]);
            if (!error) fetchTabContent();
        } else if (activeTab === 'flashcards') {
            const question = prompt('Question:');
            if (!question) return;
            const answer = prompt('Answer:');

            const { error } = await supabase.from('flashcards').insert([{ subject_id: id, question, answer }]);
            if (!error) fetchTabContent();
        }
    };

    const deleteSubject = async () => {
        if (confirm('Are you sure you want to delete this subject? All notes and flashcards will be lost.')) {
            await supabase.from('subjects').delete().eq('id', id);
            navigate('/');
        }
    };

    if (!subject) return <div className="layout-container">Loading...</div>;

    return (
        <div className="layout-container">
            <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <ArrowLeft size={18} /> Back to Dashboard
            </button>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 className="page-title" style={{ marginBottom: 0 }}>{subject.title}</h1>
                <button onClick={deleteSubject} style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: 'none', padding: '0.5rem', borderRadius: '8px' }}>
                    <Trash2 size={20} />
                </button>
            </div>

            <div className="glass-panel" style={{ marginBottom: '2rem', padding: '0.5rem', display: 'flex', gap: '0.5rem' }}>
                {['notes', 'flashcards', 'session'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        style={{
                            flex: 1,
                            padding: '0.75rem',
                            background: activeTab === tab ? 'var(--bg-secondary)' : 'transparent',
                            border: 'none',
                            borderRadius: '8px',
                            color: activeTab === tab ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                            fontWeight: 600,
                            textTransform: 'capitalize',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem'
                        }}
                    >
                        {tab === 'notes' && <FileText size={18} />}
                        {tab === 'flashcards' && <Layers size={18} />}
                        {tab === 'session' && <Clock size={18} />}
                        {tab}
                    </button>
                ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1.5rem' }}>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h2>
                {activeTab !== 'session' && (
                    <button onClick={handleAddItem} className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                        <Plus size={16} /> Add {activeTab === 'notes' ? 'Note' : 'Card'}
                    </button>
                )}
            </div>

            <div style={{ display: 'grid', gap: '1rem' }}>
                {loading ? <p>Loading content...</p> : items.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>No items yet. Create one!</p>
                ) : (
                    items.map(item => (
                        <div key={item.id} className="glass-panel" style={{ padding: '1rem' }}>
                            {activeTab === 'notes' && (
                                <>
                                    <h3 style={{ marginBottom: '0.5rem' }}>{item.title}</h3>
                                    <p style={{ color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>{item.content}</p>
                                </>
                            )}
                            {activeTab === 'flashcards' && (
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <div style={{ fontWeight: 600 }}>Q: {item.question}</div>
                                    <div style={{ color: 'var(--accent-purple)' }}>A: {item.answer}</div>
                                </div>
                            )}
                            {activeTab === 'session' && (
                                <div>Study Session: {Math.round(item.duration_seconds / 60)} minutes</div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default SubjectDetail;
