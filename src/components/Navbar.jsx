import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiHome, FiCreditCard, FiPlusCircle, FiMinusCircle, FiList, FiUser, FiLogOut, FiMenu, FiX } from 'react-icons/fi';
import { authService } from '../services/authService';
import './Navbar.css';

function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const location = useLocation();
    const user = authService.getCurrentUser();

    const navLinks = [
        { path: '/dashboard', icon: <FiHome />, label: 'Dashboard' },
        { path: '/wallet', icon: <FiCreditCard />, label: 'Wallet' },
        { path: '/add-money', icon: <FiPlusCircle />, label: 'Add Money' },
        { path: '/use-wallet', icon: <FiMinusCircle />, label: 'Use Wallet' },
        { path: '/transactions', icon: <FiList />, label: 'Transactions' },
        { path: '/profile', icon: <FiUser />, label: 'Profile' },
    ];

    const handleLogout = () => {
        authService.logout();
    };

    const toggleMenu = () => {
        setIsOpen(!isOpen);
    };

    const closeMenu = () => {
        setIsOpen(false);
    };

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/dashboard" className="navbar-brand">
                    <div className="brand-icon">
                        <FiCreditCard />
                    </div>
                    <span className="brand-text">WalletApp</span>
                </Link>

                <button className="navbar-toggle" onClick={toggleMenu}>
                    {isOpen ? <FiX /> : <FiMenu />}
                </button>

                <div className={`navbar-menu ${isOpen ? 'active' : ''}`}>
                    <ul className="navbar-nav">
                        {navLinks.map((link) => (
                            <li key={link.path} className="nav-item">
                                <Link
                                    to={link.path}
                                    className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
                                    onClick={closeMenu}
                                >
                                    <span className="nav-icon">{link.icon}</span>
                                    <span className="nav-label">{link.label}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>

                    <div className="navbar-user">
                        <div className="user-info">
                            <div className="user-avatar">
                                {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                            </div>
                            <div className="user-details">
                                <span className="user-name">{user?.fullName || 'User'}</span>
                                <span className="user-mobile">{user?.mobile || ''}</span>
                            </div>
                        </div>
                        <button className="btn-logout" onClick={handleLogout}>
                            <FiLogOut />
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
