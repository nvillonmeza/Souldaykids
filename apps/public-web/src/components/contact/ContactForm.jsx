import { useState } from 'react'
import { motion } from 'framer-motion'
import { User, Phone, Mail, MessageSquare, Send } from 'lucide-react'

const ContactForm = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        message: ''
    })
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [submitStatus, setSubmitStatus] = useState(null)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsSubmitting(true)
        setSubmitStatus(null)

        try {
            const apiUrl = '/api'

            const response = await fetch(`${apiUrl}/contact-messages`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            })

            if (response.ok) {
                setSubmitStatus('success')
                setFormData({
                    name: '',
                    email: '',
                    phone: '',
                    message: ''
                })
                alert('¡Mensaje enviado con éxito! Nos pondremos en contacto contigo pronto.')
            } else {
                setSubmitStatus('error')
                alert('Lo sentimos, hubo un problema al enviar tu mensaje. Por favor intenta de nuevo.')
            }
        } catch (error) {
            console.error('Error al enviar mensaje de contacto:', error)
            setSubmitStatus('error')
            alert('Error de conexión. Por favor verifica tu internet e intenta de nuevo.')
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    return (
        <motion.div
            className="contact-form-inner"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            style={{
                background: 'white',
                borderRadius: '30px',
                padding: '3rem',
                boxShadow: '0 20px 50px rgba(0, 0, 0, 0.05)',
                border: '1px solid #f0f0f0'
            }}
        >
            <h3 style={{ marginBottom: '2rem', color: 'var(--text)', fontSize: '1.8rem' }}>Envíanos un Mensaje</h3>
            <p style={{ marginBottom: '2rem', color: '#666' }}>¿Tienes alguna duda o consulta general? Escríbenos y nuestro equipo te responderá a la brevedad.</p>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div className="form-group-contact">
                    <label><User size={18} /> Nombre Completo</label>
                    <input
                        type="text"
                        name="name"
                        required
                        placeholder="Tu nombre aquí"
                        value={formData.name}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group-contact">
                    <label><Mail size={18} /> Correo Electrónico</label>
                    <input
                        type="email"
                        name="email"
                        required
                        placeholder="tu@correo.com"
                        value={formData.email}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group-contact">
                    <label><Phone size={18} /> Teléfono</label>
                    <input
                        type="tel"
                        name="phone"
                        required
                        placeholder="Número de contacto"
                        value={formData.phone}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group-contact">
                    <label><MessageSquare size={18} /> Mensaje</label>
                    <textarea
                        name="message"
                        required
                        rows="4"
                        placeholder="¿En qué podemos ayudarte?"
                        value={formData.message}
                        onChange={handleChange}
                    ></textarea>
                </div>

                <motion.button
                    type="submit"
                    className="btn-primary"
                    style={{
                        marginTop: '1rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '10px',
                        width: '100%',
                        opacity: isSubmitting ? 0.7 : 1
                    }}
                    whileHover={!isSubmitting ? { scale: 1.02 } : {}}
                    whileTap={!isSubmitting ? { scale: 0.98 } : {}}
                    disabled={isSubmitting}
                >
                    {isSubmitting ? 'Enviando...' : (<><Send size={20} /> Enviar Mensaje</>)}
                </motion.button>
            </form>

            <style>{`
                .form-group-contact {
                    display: flex;
                    flex-direction: column;
                    gap: 0.6rem;
                }
                .form-group-contact label {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    font-weight: 700;
                    color: var(--text);
                    font-size: 0.9rem;
                }
                .form-group-contact input, .form-group-contact textarea {
                    padding: 0.9rem 1.2rem;
                    border-radius: 12px;
                    border: 1.5px solid #eee;
                    font-family: inherit;
                    transition: all 0.3s ease;
                }
                .form-group-contact input:focus, .form-group-contact textarea:focus {
                    outline: none;
                    border-color: var(--primary);
                    background: #fffafa;
                }
            `}</style>
        </motion.div>
    )
}

export default ContactForm
