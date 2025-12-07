import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

function Navbar({ user, setUser }) {
    const navigate = useNavigate();
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 0);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        setUser(null);
        navigate('/login');
        setMenuOpen(false);
    };

    const closeMenu = () => setMenuOpen(false);

    return (
        <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
            <div className="navbar-content">
                <Link to="/" className="navbar-brand" onClick={closeMenu}>
                    🎬 StreamFlix
                </Link>

                {/* Hamburger Button - Mobile Only */}
                <button
                    className="hamburger-btn"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle menu"
                >
                    <span className={menuOpen ? 'open' : ''}></span>
                    <span className={menuOpen ? 'open' : ''}></span>
                    <span className={menuOpen ? 'open' : ''}></span>
                </button>

                {/* Desktop Menu */}
                <div className="navbar-menu desktop-menu">
                    <span className="navbar-user">
                        {user.username} ({user.role})
                    </span>

                    {(user.role === 'admin' || user.role === 'uploader') && (
                        <Link to="/upload">
                            <button className="btn btn-primary">
                                📤 Upload
                            </button>
                        </Link>
                    )}

                    <button className="btn btn-secondary" onClick={handleLogout}>
                        Logout
                    </button>
                </div>

                {/* Mobile Dropdown Menu */}
                <div className={`mobile-menu ${menuOpen ? 'open' : ''}`}>
                    <div className="mobile-menu-header">
                        <span className="navbar-user">
                            👤 {user.username}
                        </span>
                        <span className="user-role">{user.role}</span>
                    </div>

                    <div className="mobile-menu-items">
                        <Link to="/" onClick={closeMenu}>
                            <button className="mobile-menu-btn">
                                🏠 Home
                            </button>
                        </Link>

                        {(user.role === 'admin' || user.role === 'uploader') && (
                            <Link to="/upload" onClick={closeMenu}>
                                <button className="mobile-menu-btn">
                                    📤 Upload Video
                                </button>
                            </Link>
                        )}

                        <button className="mobile-menu-btn logout-btn" onClick={handleLogout}>
                            🚪 Logout
                        </button>
                    </div>
                </div>
            </div>

            {/* Overlay */}
            {menuOpen && (
                <div
                    className="menu-overlay"
                    onClick={closeMenu}
                ></div>
            )}
        </nav>
    );
}

export default Navbar;
