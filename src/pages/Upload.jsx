import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './Upload.css';

function Upload({ user }) {
    const navigate = useNavigate();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [videoFile, setVideoFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [error, setError] = useState('');

    // Reference to XHR for cancel functionality
    const xhrRef = useRef(null);

    const handleVideoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Check file size (5GB limit)
            if (file.size > 5368709120) {
                setError('Video file must be less than 5GB.');
                return;
            }
            setVideoFile(file);
            setError('');
        }
    };

    const handleCancelUpload = () => {
        if (xhrRef.current) {
            xhrRef.current.abort();
            xhrRef.current = null;
            setUploading(false);
            setUploadProgress(0);
            setError('Upload cancelled');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!title || !videoFile) {
            setError('Title and video file are required');
            return;
        }

        setUploading(true);
        setUploadProgress(0);
        setError('');

        try {
            const formData = new FormData();
            formData.append('title', title);
            formData.append('description', description);
            formData.append('video', videoFile);

            const token = localStorage.getItem('token');
            const xhr = new XMLHttpRequest();
            xhrRef.current = xhr;

            xhr.upload.addEventListener('progress', (e) => {
                if (e.lengthComputable) {
                    const percentComplete = (e.loaded / e.total) * 100;
                    setUploadProgress(Math.round(percentComplete));
                }
            });

            xhr.addEventListener('load', () => {
                xhrRef.current = null;
                if (xhr.status === 201) {
                    alert('Video uploaded successfully!');
                    navigate('/');
                } else {
                    const response = JSON.parse(xhr.responseText);
                    setError(response.error || 'Upload failed');
                    setUploading(false);
                }
            });

            xhr.addEventListener('error', () => {
                xhrRef.current = null;
                setError('Network error occurred during upload');
                setUploading(false);
            });

            xhr.addEventListener('abort', () => {
                xhrRef.current = null;
            });

            xhr.open('POST', '/api/videos/upload');
            xhr.setRequestHeader('Authorization', `Bearer ${token}`);
            xhr.send(formData);

        } catch (err) {
            setError(err.message);
            setUploading(false);
        }
    };

    const formatFileSize = (bytes) => {
        if (!bytes) return '';
        const mb = bytes / (1024 * 1024);
        if (mb > 1024) {
            return `${(mb / 1024).toFixed(2)} GB`;
        }
        return `${mb.toFixed(2)} MB`;
    };

    return (
        <div className="upload-page">
            <div className="container" style={{ paddingTop: '120px', paddingBottom: 'var(--spacing-3xl)' }}>
                <div className="upload-container">
                    <div className="upload-header">
                        <h1 style={{ fontSize: 'var(--font-size-3xl)', marginBottom: 'var(--spacing-sm)' }}>
                            Upload Video
                        </h1>
                        <p className="text-muted">
                            Share a video with your friends
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="upload-form card">
                        {error && (
                            <div style={{
                                padding: 'var(--spacing-md)',
                                background: 'rgba(229, 9, 20, 0.1)',
                                border: '1px solid var(--color-error)',
                                borderRadius: 'var(--radius-md)',
                                marginBottom: 'var(--spacing-lg)',
                                color: 'var(--color-error)',
                                textAlign: 'center'
                            }}>
                                {error}
                            </div>
                        )}

                        <div className="form-group">
                            <label className="form-label">Title *</label>
                            <input
                                type="text"
                                className="input"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Enter video title"
                                required
                                disabled={uploading}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Description</label>
                            <textarea
                                className="textarea"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Enter video description (optional)"
                                rows="4"
                                disabled={uploading}
                            ></textarea>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Video File *</label>
                            <div className="file-input-container">
                                <input
                                    type="file"
                                    id="video-file"
                                    accept="video/*"
                                    onChange={handleVideoChange}
                                    disabled={uploading}
                                    style={{ display: 'none' }}
                                />
                                <label htmlFor="video-file" className={`file-input-label ${uploading ? 'disabled' : ''}`}>
                                    <span style={{ fontSize: 'var(--font-size-2xl)' }}>📁</span>
                                    <span>{videoFile ? videoFile.name : 'Choose video file'}</span>
                                    {videoFile && (
                                        <span className="text-muted" style={{ fontSize: 'var(--font-size-sm)' }}>
                                            {formatFileSize(videoFile.size)}
                                        </span>
                                    )}
                                </label>
                            </div>
                            <small className="text-muted" style={{ fontSize: 'var(--font-size-xs)' }}>
                                Supported formats: MP4, MKV, AVI, MOV, WebM, FLV (Max 5GB)<br />
                                ✨ Thumbnail will be auto-generated from your video!
                            </small>
                        </div>

                        {uploading && (
                            <div className="upload-progress">
                                <div className="progress-bar">
                                    <div
                                        className="progress-bar-fill"
                                        style={{ width: `${uploadProgress}%` }}
                                    ></div>
                                </div>
                                <p className="text-center text-muted" style={{ marginTop: 'var(--spacing-sm)' }}>
                                    Uploading... {uploadProgress}%
                                </p>
                            </div>
                        )}

                        <div style={{ display: 'flex', gap: 'var(--spacing-md)', marginTop: 'var(--spacing-xl)' }}>
                            {!uploading ? (
                                <>
                                    <button
                                        type="submit"
                                        className="btn btn-primary btn-lg"
                                        disabled={!title || !videoFile}
                                        style={{ flex: 1 }}
                                    >
                                        Upload Video
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-secondary btn-lg"
                                        onClick={() => navigate('/')}
                                    >
                                        Back
                                    </button>
                                </>
                            ) : (
                                <button
                                    type="button"
                                    className="btn btn-secondary btn-lg"
                                    onClick={handleCancelUpload}
                                    style={{ flex: 1, background: '#e50914', borderColor: '#e50914' }}
                                >
                                    ❌ Cancel Upload
                                </button>
                            )}
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Upload;
