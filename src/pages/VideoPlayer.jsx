import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './VideoPlayer.css';

function VideoPlayer({ user }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const [video, setVideo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [deleting, setDeleting] = useState(false);
    const videoRef = useRef(null);

    useEffect(() => {
        fetchVideo();
    }, [id]);

    const fetchVideo = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/videos/${id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Video not found');
            }

            const data = await response.json();
            setVideo(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this video? This action cannot be undone.')) {
            return;
        }

        setDeleting(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/videos/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to delete video');
            }

            navigate('/');
        } catch (err) {
            alert('Error deleting video: ' + err.message);
            setDeleting(false);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="loading-container" style={{ minHeight: '100vh', paddingTop: '70px' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    if (error || !video) {
        return (
            <div className="container" style={{ paddingTop: '120px', textAlign: 'center' }}>
                <div style={{
                    padding: 'var(--spacing-3xl)',
                    background: 'var(--color-background-lighter)',
                    borderRadius: 'var(--radius-xl)',
                }}>
                    <div style={{ fontSize: '4rem', marginBottom: 'var(--spacing-lg)' }}>❌</div>
                    <h2 style={{ marginBottom: 'var(--spacing-md)' }}>Video Not Found</h2>
                    <p className="text-muted" style={{ marginBottom: 'var(--spacing-xl)' }}>
                        {error || 'The video you are looking for does not exist'}
                    </p>
                    <button className="btn btn-primary" onClick={() => navigate('/')}>
                        Back to Home
                    </button>
                </div>
            </div>
        );
    }

    const token = localStorage.getItem('token');
    const videoUrl = `/api/videos/stream/${id}?token=${token}`;

    return (
        <div className="video-player-page">
            <div className="video-container">
                <video
                    controls
                    autoPlay={false}
                    preload="metadata"
                    style={{ width: '100%', maxHeight: '80vh', backgroundColor: '#000' }}
                    onError={(e) => {
                        console.error('Video error:', e.target.error);
                        const errorCodes = {
                            1: 'MEDIA_ERR_ABORTED - Video loading aborted',
                            2: 'MEDIA_ERR_NETWORK - Network error while loading',
                            3: 'MEDIA_ERR_DECODE - Video decode error (codec issue)',
                            4: 'MEDIA_ERR_SRC_NOT_SUPPORTED - Video format not supported'
                        };
                        alert(`Video Error: ${errorCodes[e.target.error.code] || 'Unknown error'}\n\nPlease try refreshing the page or contact admin.`);
                    }}
                    onLoadStart={() => console.log('Video loading started')}
                    onLoadedMetadata={() => console.log('Video metadata loaded')}
                    onCanPlay={() => console.log('Video can play')}
                >
                    <source
                        src={`/api/videos/stream/${id}?token=${token}`}
                        type="video/mp4; codecs=avc1.64001f,mp4a.40.2"
                    />
                    <source
                        src={`/api/videos/stream/${id}?token=${token}`}
                        type="video/mp4"
                    />
                    Your browser does not support the video tag or the video format.
                </video>
            </div>

            <div className="container" style={{ paddingTop: 'var(--spacing-xl)', paddingBottom: 'var(--spacing-3xl)' }}>
                <div className="video-info-card card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 'var(--spacing-lg)' }}>
                        <div style={{ flex: 1 }}>
                            <h1 style={{
                                fontSize: 'var(--font-size-3xl)',
                                marginBottom: 'var(--spacing-md)',
                                lineHeight: 1.3
                            }}>
                                {video.title}
                            </h1>

                            <div style={{
                                display: 'flex',
                                gap: 'var(--spacing-xl)',
                                marginBottom: 'var(--spacing-lg)',
                                flexWrap: 'wrap'
                            }}>
                                <div>
                                    <span className="text-muted" style={{ fontSize: 'var(--font-size-sm)' }}>
                                        Uploaded by
                                    </span>
                                    <div style={{ fontSize: 'var(--font-size-lg)', fontWeight: 600 }}>
                                        {video.uploader_name}
                                    </div>
                                </div>

                                <div>
                                    <span className="text-muted" style={{ fontSize: 'var(--font-size-sm)' }}>
                                        Upload Date
                                    </span>
                                    <div style={{ fontSize: 'var(--font-size-lg)' }}>
                                        {formatDate(video.upload_date)}
                                    </div>
                                </div>
                            </div>

                            {video.description && (
                                <div>
                                    <h3 style={{ fontSize: 'var(--font-size-lg)', marginBottom: 'var(--spacing-sm)' }}>
                                        Description
                                    </h3>
                                    <p className="text-muted" style={{
                                        lineHeight: 1.8,
                                        whiteSpace: 'pre-wrap'
                                    }}>
                                        {video.description}
                                    </p>
                                </div>
                            )}
                        </div>

                        <div style={{ display: 'flex', gap: 'var(--spacing-md)', flexDirection: 'column' }}>
                            <button className="btn btn-secondary" onClick={() => navigate('/')}>
                                ← Back
                            </button>

                            {user.role === 'admin' && (
                                <button
                                    className="btn btn-ghost"
                                    onClick={handleDelete}
                                    disabled={deleting}
                                    style={{
                                        color: 'var(--color-error)',
                                        borderColor: 'var(--color-error)'
                                    }}
                                >
                                    {deleting ? 'Deleting...' : 'Delete'}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default VideoPlayer;
