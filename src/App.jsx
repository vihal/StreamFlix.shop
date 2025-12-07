import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Home from './pages/Home';
import VideoPlayer from './pages/VideoPlayer';
import Upload from './pages/Upload';
import Navbar from './components/Navbar';

function App() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    setUser(null);
                    setLoading(false);
                    return;
                }

                const response = await fetch('/api/auth/me', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok) {
                    localStorage.removeItem('token');
                    setUser(null);
                    setLoading(false);
                    return;
                }

                // Check for empty response
                const text = await response.text();
                if (!text || text.trim() === '') {
                    console.warn('Empty response from auth API');
                    localStorage.removeItem('token');
                    setUser(null);
                    setLoading(false);
                    return;
                }

                // Parse JSON
                const data = JSON.parse(text);
                if (data.user) {
                    setUser(data.user);
                } else {
                    localStorage.removeItem('token');
                }
            } catch (error) {
                console.error('Auth error:', error);
                localStorage.removeItem('token');
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, []);

    const handleLogin = (userData, token) => {
        localStorage.setItem('token', token);
        setUser(userData);
    };

    if (loading) {
        return (
            <div className="loading-container" style={{ minHeight: '100vh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <Router>
            {user && <Navbar user={user} setUser={setUser} />}
            <Routes>
                <Route
                    path="/login"
                    element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/" />}
                />
                <Route
                    path="/"
                    element={user ? <Home user={user} /> : <Navigate to="/login" />}
                />
                <Route
                    path="/watch/:id"
                    element={user ? <VideoPlayer user={user} /> : <Navigate to="/login" />}
                />
                <Route
                    path="/upload"
                    element={
                        user && (user.role === 'admin' || user.role === 'uploader') ? (
                            <Upload user={user} />
                        ) : (
                            <Navigate to="/" />
                        )
                    }
                />
            </Routes>
        </Router>
    );
}

export default App;
