import { useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, User, Phone, Mail, Clock, MessageSquare, ChevronRight } from 'lucide-react'

const BookingForm = () => {
    const [formData, setFormData] = useState({
        parentName: '',
        childName: '',
        childAge: '',
        email: '',
        phone: '',
        program: '',
        date: '',
        time: '',
        message: ''
    })
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [submitStatus, setSubmitStatus] = useState(null)

    const programs = [
        "Nido de Ternura (0-2 años)",
        "Jardín de Aventuras (3-5 años)",
        "Club de Talentos (6+ años)",
        "Otros / Información General"
    ]

    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsSubmitting(true)
        setSubmitStatus(null)

        try {
            // Utilizamos una variable de entorno para la URL de la API, o una por defecto al VPS
            const apiUrl = '/api'

            const response = await fetch(`${apiUrl}/appointments`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            })

            if (response.ok) {
                setSubmitStatus('success')
                setFormData({
                    parentName: '',
                    childName: '',
                    childAge: '',
                    email: '',
                    phone: '',
                    program: '',
                    date: '',
                    time: '',
                    message: ''
                })
                alert('¡Solicitud enviada! Pronto nos pondremos en contacto contigo para confirmar la cita.')
            } else {
                setSubmitStatus('error')
                alert('Hubo un error al enviar tu solicitud. Inténtalo de nuevo.')
            }
        } catch (error) {
            console.error('Error enviando el formulario:', error)
            setSubmitStatus('error')
            alert('Hubo un error de conexión. Inténtalo de nuevo.')
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    return (
        <motion.div
            className="booking-container-inner"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            style={{
                background: 'rgba(255, 255, 255, 0.8)',
                backdropFilter: 'blur(10px)',
                borderRadius: '30px',
                padding: '3rem',
                boxShadow: '0 20px 50px rgba(0, 0, 0, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                maxWidth: '800px',
                margin: '0 auto'
            }}
        >
            <h2 style={{ textAlign: 'center', marginBottom: '2rem', color: 'var(--primary)' }}>Agendar una Cita</h2>

            <form onSubmit={handleSubmit} className="booking-form-grid">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>

                    {/* Parent Name */}
                    <div className="form-group">
                        <label><User size={18} /> Nombre del Padre/Madre</label>
                        <input
                            type="text"
                            name="parentName"
                            required
                            placeholder="Ej: María García"
                            value={formData.parentName}
                            onChange={handleChange}
                        />
                    </div>

                    {/* Child Name */}
                    <div className="form-group">
                        <label><User size={18} /> Nombre del Niño/a</label>
                        <input
                            type="text"
                            name="childName"
                            required
                            placeholder="Ej: Juanito"
                            value={formData.childName}
                            onChange={handleChange}
                        />
                    </div>

                    {/* Child Age */}
                    <div className="form-group">
                        <label><Calendar size={18} /> Edad del Niño/a</label>
                        <input
                            type="text"
                            name="childAge"
                            required
                            placeholder="Ej: 3 años"
                            value={formData.childAge}
                            onChange={handleChange}
                        />
                    </div>

                    {/* Phone */}
                    <div className="form-group">
                        <label><Phone size={18} /> Teléfono de Contacto</label>
                        <input
                            type="tel"
                            name="phone"
                            required
                            placeholder="+123 456 789"
                            value={formData.phone}
                            onChange={handleChange}
                        />
                    </div>

                    {/* Email */}
                    <div className="form-group">
                        <label><Mail size={18} /> Correo Electrónico</label>
                        <input
                            type="email"
                            name="email"
                            required
                            placeholder="ejemplo@correo.com"
                            value={formData.email}
                            onChange={handleChange}
                        />
                    </div>

                    {/* Program Selection */}
                    <div className="form-group">
                        <label><ChevronRight size={18} /> Programa de Interés</label>
                        <select
                            name="program"
                            required
                            value={formData.program}
                            onChange={handleChange}
                        >
                            <option value="">Selecciona un programa</option>
                            {programs.map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                    </div>

                    {/* Date */}
                    <div className="form-group">
                        <label><Calendar size={18} /> Día para la Visita</label>
                        <input
                            type="date"
                            name="date"
                            required
                            value={formData.date}
                            onChange={handleChange}
                        />
                    </div>

                    {/* Time */}
                    <div className="form-group">
                        <label><Clock size={18} /> Hora Preferida</label>
                        <input
                            type="time"
                            name="time"
                            required
                            value={formData.time}
                            onChange={handleChange}
                        />
                    </div>
                </div>

                {/* Message */}
                <div className="form-group" style={{ marginTop: '2rem' }}>
                    <label><MessageSquare size={18} /> Comentarios Adicionales</label>
                    <textarea
                        name="message"
                        rows="3"
                        placeholder="Cualquier información adicional que quieras compartir..."
                        value={formData.message}
                        onChange={handleChange}
                    ></textarea>
                </div>

                <div style={{ textAlign: 'center', marginTop: '3rem' }}>
                    <motion.button
                        type="submit"
                        className="btn-primary"
                        style={{ padding: '1.2rem 4rem', fontSize: '1.2rem', opacity: isSubmitting ? 0.7 : 1 }}
                        whileHover={!isSubmitting ? { scale: 1.05 } : {}}
                        whileTap={!isSubmitting ? { scale: 0.95 } : {}}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Enviando...' : 'Solicitar Visita'}
                    </motion.button>
                </div>
            </form>

            <style>{`
                .form-group {
                    display: flex;
                    flex-direction: column;
                    gap: 0.8rem;
                }
                .form-group label {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    font-weight: 700;
                    color: var(--text);
                    font-size: 0.95rem;
                }
                .form-group input, 
                .form-group select, 
                .form-group textarea {
                    padding: 1rem 1.5rem;
                    border-radius: 15px;
                    border: 2px solid #eee;
                    background: white;
                    color: var(--text);
                    font-family: inherit;
                    font-size: 1rem;
                    transition: all 0.3s ease;
                }
                .form-group input:focus, 
                .form-group select:focus, 
                .form-group textarea:focus {
                    outline: none;
                    border-color: var(--primary);
                    box-shadow: 0 0 15px rgba(255, 90, 95, 0.1);
                }
                .booking-form-grid select {
                    appearance: none;
                    cursor: pointer;
                }
                @media (max-width: 768px) {
                    .booking-container-inner {
                        padding: 1.5rem !important;
                    }
                    .booking-form-grid > div {
                        grid-template-columns: 1fr !important;
                        gap: 1rem !important;
                    }
                }
            `}</style>
        </motion.div>
    )
}

export default BookingForm
