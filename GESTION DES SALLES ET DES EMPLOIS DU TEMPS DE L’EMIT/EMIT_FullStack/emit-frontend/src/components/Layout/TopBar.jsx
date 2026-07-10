import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendarAlt, faSignOutAlt, faUser } from '@fortawesome/free-solid-svg-icons';
import logo from '../../assets/images/logo-emit.png';

const TopBar = () => {
    const navigate = useNavigate();
    const role = localStorage.getItem('role');
    const username = localStorage.getItem('username');

    const styles = {
        topbar: {
            background: 'white',
            padding: '0 25px',
            height: '70px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
            position: 'sticky',
            top: 0,
            zIndex: 999
        },
        topbarLeft: {
            display: 'flex',
            alignItems: 'center'
        },
        logo: {
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            textDecoration: 'none'
        },
        logoImage: {
            height: '45px',
            width: 'auto',
            objectFit: 'contain'
        },
        logoText: {
            fontSize: '1.3rem',
            fontWeight: 'bold',
            color: '#1a3a5c',
            display: 'flex',
            flexDirection: 'column',
            lineHeight: 1.2
        },
        logoSubtitle: {
            fontSize: '0.6rem',
            color: '#c9a03d',
            fontWeight: 'normal'
        },
        topbarCenter: {
            display: 'flex',
            alignItems: 'center',
            gap: '20px'
        },
        navLink: {
            color: '#4a5568',
            textDecoration: 'none',
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 16px',
            borderRadius: '8px',
            transition: 'all 0.3s'
        },
        topbarRight: {
            display: 'flex',
            alignItems: 'center',
            gap: '20px'
        },
        userInfo: {
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: '#1a3a5c',
            fontSize: '0.9rem'
        },
        logoutBtn: {
            background: 'none',
            border: 'none',
            color: '#f56565',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.85rem',
            padding: '8px 16px',
            borderRadius: '8px',
            transition: 'all 0.3s'
        },
        loginLink: {
            color: '#c9a03d',
            textDecoration: 'none',
            fontSize: '0.9rem',
            fontWeight: '500'
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    return (
        <div style={styles.topbar}>
            <div style={styles.topbarLeft}>
                <Link to="/" style={styles.logo}>
                    <img 
                        src={logo} 
                        alt="EMIT Logo" 
                        style={styles.logoImage}
                    />
                    <div style={styles.logoText}>
                        EMIT
                        <span style={styles.logoSubtitle}>École de Management et d'Innovation Technologique</span>
                    </div>
                </Link>
            </div>
            
            <div style={styles.topbarCenter}>
                <Link to="/etudiant/edt" style={styles.navLink}>
                    <FontAwesomeIcon icon={faCalendarAlt} /> Emploi du temps
                </Link>
            </div>
            
            <div style={styles.topbarRight}>
                {role ? (
                    <>
                        <span style={styles.userInfo}>
                            <FontAwesomeIcon icon={faUser} /> {username || role}
                        </span>
                        <button onClick={handleLogout} style={styles.logoutBtn}>
                            <FontAwesomeIcon icon={faSignOutAlt} /> Déconnexion
                        </button>
                    </>
                ) : (
                    <Link to="/login" style={styles.loginLink}>
                        Connexion
                    </Link>
                )}
            </div>
        </div>
    );
};

export default TopBar;