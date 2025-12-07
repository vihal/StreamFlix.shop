import { useState, useEffect } from 'react';
import VideoCard from '../components/VideoCard';

function Home({ user }) {
    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchVideos();
    }, []);

    const fetchVideos = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/videos', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            // Check if response has content
            const text = await response.text();
            if (!text || text.trim() === '') {
                console.warn('Empty response from API');
                setVideos([]);
                return;
            }

            // Parse JSON
            const data = JSON.parse(text);
            setVideos(data);
        } catch (err) {
            console.error('Fetch error:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ paddingTop: '70px', minHeight: '100vh' }}>
            <div className="container" style={{ paddingTop: 'var(--spacing-3xl)', paddingBottom: 'var(--spacing-3xl)' }}>
                <div style={{ marginBottom: 'var(--spacing-2xl)' }}>
                    <h1 style={{
                        fontSize: 'var(--font-size-4xl)',
                        marginBottom: 'var(--spacing-sm)',
                        background: 'linear-gradient(135deg, var(--color-text) 0%, var(--color-text-secondary) 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text'
                    }}>
                        Welcome, {user.username}! 👋
                    </h1>
                    <p className="text-muted" style={{ fontSize: 'var(--font-size-lg)' }}>
                        {videos.length > 0
                            ? `Browse ${videos.length} video${videos.length !== 1 ? 's' : ''} from your collection`
                            : 'Your video library is empty'
                        }
                    </p>
                </div>

                {loading && (
                    <div className="loading-container">
                        <div className="spinner"></div>
                    </div>
                )}

                {error && (
                    <div style={{
                        padding: 'var(--spacing-xl)',
                        background: 'rgba(229, 9, 20, 0.1)',
                        border: '1px solid var(--color-error)',
                        borderRadius: 'var(--radius-lg)',
                        textAlign: 'center',
                        color: 'var(--color-error)'
                    }}>
                        {error}
                    </div>
                )}

                {!loading && !error && videos.length === 0 && (
                    <div style={{
                        padding: 'var(--spacing-3xl)',
                        textAlign: 'center',
                        background: 'var(--color-background-lighter)',
                        borderRadius: 'var(--radius-xl)',
                        border: '2px dashed var(--color-background-lighter)',
                    }}>
                        <div style={{ fontSize: '4rem', marginBottom: 'var(--spacing-lg)' }}>📺</div>
                        <h2 style={{ marginBottom: 'var(--spacing-md)' }}>No Videos Yet</h2>
                        <p className="text-muted" style={{ marginBottom: 'var(--spacing-xl)' }}>
                            {user.role === 'admin' || user.role === 'uploader'
                                ? 'Upload your first video to get started!'
                                : 'Ask an admin to upload some videos to watch'
                            }
                        </p>
                        {(user.role === 'admin' || user.role === 'uploader') && (
                            <a href="/upload">
                                <button className="btn btn-primary btn-lg">
                                    Upload Video
                                </button>
                            </a>
                        )}
                    </div>
                )}

                {!loading && !error && videos.length > 0 && (
                    <div className="video-grid">
                        {videos.map(video => (
                            <VideoCard key={video.id} video={video} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Home;
