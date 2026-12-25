import { useSiteSettings } from '../hooks/useSiteSettings'
import { Instagram, Facebook, Youtube, Phone, Mail, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'

const Footer = () => {
    const { settings, loading } = useSiteSettings()

    // Hardcoded fallback with verified data from CMS
    const fallback = {
        contactEmail: 'administracion@souldaykids.com',
        address: 'Ciudadela Adace Calle c #100 y Av Abel Romeo castillo diagonal al Omni hospital',
        whatsappNumbers: [{ number: '+593 98 339 8847', label: 'Admisiones' }],
        socialMedia: {
            instagram: 'https://instagram.com/souldaykids',
            facebook: 'https://facebook.com/souldaykids',
            youtube: 'https://youtube.com/@souldaykids'
        }
    }

    // CMS data with fallback
    const email = settings?.contactEmail || fallback.contactEmail
    const address = settings?.address || fallback.address

    // Handle Phone Extraction
    let phoneDisplay = fallback.whatsappNumbers[0].number
    if (settings?.whatsappNumbers && settings.whatsappNumbers.length > 0) {
        const first = settings.whatsappNumbers[0]
        phoneDisplay = first.number || first.text || phoneDisplay
    }

    return (
        <footer className="main-footer" style={{ borderTop: '5px solid var(--primary)' }}>
            <div className="footer-content">
                <div className="footer-brand">
                    <img src="/media/logo.png" alt="SoulDay Kids Logo" />
                    <p>Donde el corazón y la mente crecen juntos.</p>
                    <div className="social-links">
                        <a href={settings?.socialMedia?.instagram || '#'} target="_blank" rel="noopener noreferrer"><Instagram size={20} /></a>
                        <a href={settings?.socialMedia?.facebook || '#'} target="_blank" rel="noopener noreferrer"><Facebook size={20} /></a>
                        <a href={settings?.socialMedia?.youtube || '#'} target="_blank" rel="noopener noreferrer"><Youtube size={20} /></a>
                    </div>
                </div>

                <div className="footer-links">
                    <h4>Directorio</h4>
                    <ul>
                        <li><Link to="/">Página Inicio</Link></li>
                        <li><Link to="/programas">Nuestros Programas</Link></li>
                        <li><Link to="/nosotros">Quiénes Somos</Link></li>
                        <li><Link to="/contacto">Agendar Cita</Link></li>
                    </ul>
                </div>

                <div className="footer-contact">
                    <h4 style={{ color: 'var(--primary)' }}>Soulday Kids 2026</h4>
                    <ul>
                        <li><Phone size={18} /> {phoneDisplay}</li>
                        <li><Mail size={18} /> {email}</li>
                        <li><MapPin size={18} /> {address}</li>
                    </ul>
                </div>
            </div>
            <div className="footer-bottom">
                <p>&copy; {new Date().getFullYear()} SoulDay Kids. Sincronización Directa v4.1</p>
            </div>
        </footer>
    )
}

export default Footer
