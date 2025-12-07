import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './VideoCard.css';

function VideoCard({ video, onReactionUpdate }) {
    const navigate = useNavigate();
    const [isHovered, setIsHovered] = useState(false);
    const [reactions, setReactions] = useState({ likes: 0, dislikes: 0, userReaction: null });
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        fetchReactions();
    }, [video.id]);

    const fetchReactions = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/videos/${video.id}/reactions`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setReactions(data);
            }
        } catch (error) {
            console.error('Error fetching reactions:', error);
        }
    };

    const handleReaction = async (type, e) => {
        e.stopPropagation();
        if (isLoading) return;

        setIsLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/videos/${video.id}/${type}`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setReactions(data);
                if (onReactionUpdate) onReactionUpdate(video.id, data);
            }
        } catch (error) {
            console.error('Error updating reaction:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleClick = () => {
        navigate(`/watch/${video.id}`);
    };

    const formatFileSize = (bytes) => {
        if (!bytes) return '';
        const mb = bytes / (1024 * 1024);
        if (mb > 1024) return `${(mb / 1024).toFixed(1)} GB`;
        return `${mb.toFixed(1)} MB`;
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short'
        });
    };

    const truncateText = (text, maxLength) => {
        if (!text) return '';
        return text.length > maxLength ? text.slice(0, maxLength) + '...' : text;
    };

    // Determine conversion status badge
    const getConversionBadge = () => {
        if (video.conversion_status === 'converting') {
            return (
                <span className="video-badge video-badge-converting">
                    ⚡ {video.conversion_progress}%
                </span>
            );
        }
        if (video.conversion_status === 'pending') {
            return <span className="video-badge video-badge-pending">⏳ Pending</span>;
        }
        return null;
    };

    return (
        <div
            className={`video-card-enhanced ${isHovered ? 'hovered' : ''}`}
            onClick={handleClick}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Thumbnail */}
            <div className="video-card-thumbnail">
                {video.thumbnail ? (
                    <img
                        src={`/thumbnails/${video.thumbnail}`}
                        alt={video.title}
                        loading="lazy"
                    />
                ) : (
                    <div className="video-card-placeholder">
                        <span className="play-icon">▶</span>
                    </div>
                )}

                {/* Badges overlay */}
                <div className="video-card-badges">
                    {video.imdb_rating && (
                        <span className="video-badge video-badge-imdb">
                            ⭐ {video.imdb_rating}
                        </span>
                    )}
                    {getConversionBadge()}
                </div>

                {/* Play button on hover */}
                <div className="video-card-play-overlay">
                    <div className="play-button">
                        <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d="M8 5v14l11-7z" />
                        </svg>
                    </div>
                </div>
            </div>

            {/* Info bar - always visible */}
            <div className="video-card-info-bar">
                <h3 className="video-card-title">{truncateText(video.title, 40)}</h3>
                <div className="video-card-meta">
                    {video.imdb_genre && (
                        <span className="video-card-genre">{video.imdb_genre.split(',')[0]}</span>
                    )}
                    {video.imdb_year && (
                        <span className="video-card-year">{video.imdb_year}</span>
                    )}
                    {!video.imdb_year && (
                        <span className="video-card-year">{formatDate(video.upload_date)}</span>
                    )}
                </div>
            </div>

            {/* Expanded details on hover */}
            <div className="video-card-details">
                <div className="video-card-description">
                    {video.imdb_plot
                        ? truncateText(video.imdb_plot, 120)
                        : video.description
                            ? truncateText(video.description, 120)
                            : 'No description available.'
                    }
                </div>

                <div className="video-card-actions">
                    <button
                        className={`action-btn play-btn`}
                        onClick={handleClick}
                    >
                        ▶ Play
                    </button>

                    <button
                        className={`action-btn like-btn ${reactions.userReaction === 'like' ? 'active' : ''}`}
                        onClick={(e) => handleReaction('like', e)}
                        disabled={isLoading}
                    >
                        <span className="btn-icon">👍</span>
                        <span className="btn-count">{reactions.likes}</span>
                    </button>

                    <button
                        className={`action-btn dislike-btn ${reactions.userReaction === 'dislike' ? 'active' : ''}`}
                        onClick={(e) => handleReaction('dislike', e)}
                        disabled={isLoading}
                    >
                        <span className="btn-icon">👎</span>
                        <span className="btn-count">{reactions.dislikes}</span>
                    </button>
                </div>

                <div className="video-card-footer">
                    <span className="uploader">By {video.uploader_name}</span>
                    {video.file_size && (
                        <span className="file-size">{formatFileSize(video.file_size)}</span>
                    )}
                </div>
            </div>
        </div>
    );
}

export default VideoCard;
