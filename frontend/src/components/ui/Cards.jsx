import { motion } from 'framer-motion'

export function FeatureCard({ icon, bg, title, desc, delay = 0 }) {
    return (
        <motion.div
            className="feature-card"
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            whileHover={{ y: -10, scale: 1.02 }}
            transition={{
                type: 'spring',
                stiffness: 300,
                delay: delay
            }}
        >
            <motion.div
                style={{
                    width: '70px',
                    height: '70px',
                    background: bg,
                    borderRadius: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1.5rem',
                    boxShadow: `0 10px 20px ${bg}44`
                }}
                whileHover={{ rotate: 360, scale: 1.1 }}
                transition={{ type: 'spring', stiffness: 200 }}
            >
                {icon}
            </motion.div>
            <h3>{title}</h3>
            <p style={{ color: '#666', lineHeight: '1.6', marginTop: '1rem' }}>{desc}</p>
        </motion.div>
    )
}

export function StatItem({ number, text, color }) {
    return (
        <motion.div
            whileHover={{ scale: 1.1 }}
            transition={{ type: 'spring', stiffness: 300 }}
            style={{ textAlign: 'center' }}
        >
            <motion.div
                style={{
                    fontSize: 'clamp(2rem, 4vw, 2.5rem)',
                    fontWeight: 800,
                    color: color,
                    fontFamily: 'var(--font-round)',
                    lineHeight: 1,
                    marginBottom: '0.2rem'
                }}
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
            >
                {number}
            </motion.div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text)', opacity: 0.8, fontWeight: 700, whiteSpace: 'nowrap' }}>{text}</div>
        </motion.div>
    )
}

export function ProgramCard({ image, age, title, desc, color, items }) {
    return (
        <motion.div
            className="program-card"
            whileHover={{ y: -15 }}
            transition={{ type: 'spring', stiffness: 300 }}
        >
            <div className="program-image" style={{ borderColor: color }}>
                <img src={image?.url || image} alt={title} />
                <span className="program-age" style={{ background: color }}>{age}</span>
            </div>
            <div className="program-content">
                <h3 style={{ color: color }}>{title}</h3>
                <p>{desc}</p>
                <ul className="program-list">
                    {(items || []).map((item, i) => (
                        <li key={i}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill={color} stroke={color}><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                                {typeof item === 'object' ? item.feature || item.text : item}
                            </span>
                        </li>
                    ))}
                </ul>
            </div>
        </motion.div>
    )
}

export function MethodItem({ icon, title, desc, color }) {
    return (
        <motion.div
            className="method-item"
            whileHover={{ x: 10 }}
        >
            <div className="method-icon" style={{ background: color }}>
                {icon}
            </div>
            <div className="method-info">
                <h4>{title}</h4>
                <p>{desc}</p>
            </div>
        </motion.div>
    )
}

export function TestimonialCard({ name, role, quote, rating }) {
    return (
        <motion.div
            className="testimonial-card"
            whileHover={{ scale: 1.02 }}
        >
            <div className="testimonial-rating">
                {[...Array(rating)].map((_, i) => (
                    <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill="var(--secondary)" stroke="var(--secondary)"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                ))}
            </div>
            <p className="testimonial-quote">"{quote}"</p>
            <div className="testimonial-footer">
                <strong>{name}</strong>
                <span>{role}</span>
            </div>
        </motion.div>
    )
}
