import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'

const Navbar = () => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
    const location = useLocation()

    const navItems = [
        { name: 'Inicio', path: '/' },
        { name: 'Programas', path: '/programas' },
        { name: 'Nosotros', path: '/nosotros' },
    ]

    return (
        <motion.nav
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        >
            <Link to="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
                <motion.div
                    whileHover={{ scale: 1.05 }}
                    transition={{ type: 'spring', stiffness: 400 }}
                >
                    <img src="/media/logo.png" alt="SoulDay Kids Logo" style={{ height: '85px', objectFit: 'contain' }} />
                </motion.div>
            </Link>

            <div className="nav-links" style={{ fontWeight: 600 }}>
                {navItems.map((item) => (
                    <motion.div key={item.path} whileHover={{ scale: 1.1 }} transition={{ type: 'spring', stiffness: 400 }}>
                        <Link
                            to={item.path}
                            style={{
                                textDecoration: 'none',
                                color: location.pathname === item.path ? 'var(--primary)' : 'var(--text)',
                                transition: 'color 0.3s ease'
                            }}
                        >
                            {item.name}
                        </Link>
                    </motion.div>
                ))}
                <Link to="/contacto" className="desktop-btn">
                    <motion.button
                        className="btn-primary"
                        style={{ padding: '10px 24px', fontSize: '0.9rem' }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        Agendar Cita
                    </motion.button>
                </Link>
            </div>

            {/* Mobile Menu Toggle Button */}
            <div className="mobile-menu-btn" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                {isMobileMenuOpen ? <X size={28} color="var(--text)" /> : <Menu size={28} color="var(--text)" />}
            </div>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        className="mobile-menu-overlay"
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.2 }}
                    >
                        <div className="mobile-nav-links">
                            {navItems.map((item) => (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    style={{
                                        color: location.pathname === item.path ? 'var(--primary)' : 'var(--text)',
                                    }}
                                >
                                    {item.name}
                                </Link>
                            ))}
                            <Link to="/contacto" onClick={() => setIsMobileMenuOpen(false)}>
                                <button className="btn-primary" style={{ marginTop: '1rem', width: '100%' }}>
                                    Agendar Cita
                                </button>
                            </Link>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.nav>
    )
}

export default Navbar
