import { useState } from 'react'
import { motion } from 'framer-motion'
import BookingForm from '../components/booking/BookingForm'
import ContactForm from '../components/contact/ContactForm'
import { Phone, Mail, MapPin, Instagram, Facebook, Youtube, Send, Calendar } from 'lucide-react'
import { useSiteSettings } from '../hooks/useSiteSettings'

const Contact = () => {
    const { settings, loading } = useSiteSettings()
    const [formType, setFormType] = useState('message') // 'message' or 'booking'

    return (
        <div className="contact-page" style={{ paddingTop: '120px', paddingBottom: '80px' }}>
            <div className="section-header">
                <motion.span
                    className="chip-sm"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200 }}
                >
                    CONTACTO
                </motion.span>
                <h2 style={{ fontSize: '3rem', marginBottom: '1.5rem' }}>Hablemos de su Futuro</h2>
                <p>Elija cómo desea contactarnos hoy mismo.</p>
            </div>

            <div className="contact-container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 5%', display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '4rem' }}>

                {/* Contact Info */}
                <motion.div
                    initial={{ x: -50, opacity: 0 }}
                    whileInView={{ x: 0, opacity: 1 }}
                    viewport={{ once: true }}
                    className="contact-info"
                    style={{ background: 'var(--gradient-primary)', borderRadius: '30px', padding: '3rem', color: 'white', display: 'flex', flexDirection: 'column', gap: '2rem', boxShadow: '0 20px 40px rgba(255, 90, 95, 0.2)' }}
                >
                    <h3>Información de Contacto</h3>
                    <p style={{ color: 'rgba(255,255,255,0.9)' }}>Contáctanos por cualquier medio para resolver tus dudas o agendar una visita guiada.</p>

                    <div className="contact-details" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <div style={{ background: 'rgba(255,255,255,0.2)', padding: '12px', borderRadius: '12px' }}><Phone size={24} /></div>
                            <div>
                                <h4 style={{ margin: 0 }}>Teléfono</h4>
                                <p style={{ margin: 0, color: 'white' }}>
                                    {settings?.whatsappNumbers?.[0]?.number || '+593 98 339 8847'}
                                </p>
                            </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <div style={{ background: 'rgba(255,255,255,0.2)', padding: '12px', borderRadius: '12px' }}><Mail size={24} /></div>
                            <div>
                                <h4 style={{ margin: 0 }}>Correo</h4>
                                <p style={{ margin: 0, color: 'white' }}>
                                    {settings?.contactEmail || 'administracion@souldaykids.com'}
                                </p>
                            </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <div style={{ background: 'rgba(255,255,255,0.2)', padding: '12px', borderRadius: '12px' }}><MapPin size={24} /></div>
                            <div>
                                <h4 style={{ margin: 0 }}>Ubicación</h4>
                                <p style={{ margin: 0, color: 'white' }}>
                                    {settings?.address || 'Ciudadela Adace Calle c #100 y Av Abel Romeo castillo diagonal al Omni hospital'}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="social-links-contact" style={{ marginTop: 'auto', display: 'flex', gap: '1rem' }}>
                        <motion.a whileHover={{ y: -5 }} href={settings?.socialMedia?.instagram || '#'} target="_blank" rel="noopener noreferrer" style={{ color: 'white', background: 'rgba(255,255,255,0.1)', padding: '15px', borderRadius: '50%' }}><Instagram /></motion.a>
                        <motion.a whileHover={{ y: -5 }} href={settings?.socialMedia?.facebook || '#'} target="_blank" rel="noopener noreferrer" style={{ color: 'white', background: 'rgba(255,255,255,0.1)', padding: '15px', borderRadius: '50%' }}><Facebook /></motion.a>
                        <motion.a whileHover={{ y: -5 }} href={settings?.socialMedia?.youtube || '#'} target="_blank" rel="noopener noreferrer" style={{ color: 'white', background: 'rgba(255,255,255,0.1)', padding: '15px', borderRadius: '50%' }}><Youtube /></motion.a>
                    </div>
                </motion.div>

                {/* Forms Section */}
                <div className="forms-toggle-section">
                    <div className="form-toggle-buttons" style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                        <button
                            onClick={() => setFormType('message')}
                            className={formType === 'message' ? 'toggle-btn active' : 'toggle-btn'}
                            style={{
                                flex: 1,
                                padding: '12px',
                                borderRadius: '15px',
                                border: 'none',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                fontWeight: 700,
                                background: formType === 'message' ? 'var(--primary)' : '#f5f5f5',
                                color: formType === 'message' ? 'white' : '#666',
                                transition: 'all 0.3s'
                            }}
                        >
                            <Send size={18} /> Enviar un Mensaje
                        </button>
                        <button
                            onClick={() => setFormType('booking')}
                            className={formType === 'booking' ? 'toggle-btn active' : 'toggle-btn'}
                            style={{
                                flex: 1,
                                padding: '12px',
                                borderRadius: '15px',
                                border: 'none',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                fontWeight: 700,
                                background: formType === 'booking' ? 'var(--cyan)' : '#f5f5f5',
                                color: formType === 'booking' ? 'white' : '#666',
                                transition: 'all 0.3s'
                            }}
                        >
                            <Calendar size={18} /> Agendar Visita
                        </button>
                    </div>

                    {formType === 'message' && <ContactForm />}
                    {formType === 'booking' && <BookingForm />}
                </div>
            </div>

            {/* Map Section — Uses CMS googleMapsEmbed or fallback */}
            <div style={{ maxWidth: '1200px', margin: '4rem auto', padding: '0 5%' }}>
                {settings?.googleMapsEmbed ? (
                    <div
                        style={{ borderRadius: '30px', overflow: 'hidden', height: '400px' }}
                        dangerouslySetInnerHTML={{ __html: settings.googleMapsEmbed.replace(/width="[^"]*"/, 'width="100%"').replace(/height="[^"]*"/, 'height="400"') }}
                    />
                ) : (
                    <div style={{ background: '#eee', height: '400px', borderRadius: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '2rem' }}>
                        <div style={{ margin: 'auto' }}>
                             <h3 style={{ color: '#888' }}>📍 {settings?.address || 'Ciudadela Adace, Guayaquil'}</h3>
                            <p>Encuéntranos en un espacio amplio y seguro.</p>
                        </div>
                    </div>
                )}
            </div>

            <style>{`
                @media (max-width: 900px) {
                    .contact-container {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </div>
    )
}

export default Contact
