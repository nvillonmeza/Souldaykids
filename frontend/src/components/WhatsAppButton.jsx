import { MessageCircle } from 'lucide-react'
import { motion } from 'framer-motion'
import { useSiteSettings } from '../hooks/useSiteSettings'

const WhatsAppButton = () => {
    const { settings, loading } = useSiteSettings()
    // Prioridad: 1. CMS, 2. Fallback (8847)
    const phoneNumber = settings?.whatsappNumbers?.[0]?.number || "593983398847"
    const message = encodeURIComponent("¡Hola! Me gustaría agendar una cita para conocer más sobre SoulDay Kids.")
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`

    return (
        <motion.a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="whatsapp-float"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ scale: 1.1, rotate: 10 }}
            whileTap={{ scale: 0.9 }}
            style={{
                position: 'fixed',
                bottom: '30px',
                right: '30px',
                backgroundColor: '#25D366',
                color: 'white',
                borderRadius: '50%',
                width: '60px',
                height: '60px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 10px 25px rgba(37, 211, 102, 0.4)',
                zIndex: 1000,
                textDecoration: 'none'
            }}
        >
            <MessageCircle size={32} />
        </motion.a>
    )
}

export default WhatsAppButton
