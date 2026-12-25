import { motion } from 'framer-motion'
import { Award, Users, Heart, Star, ShieldCheck } from 'lucide-react'
import { useCmsGlobal } from '../hooks/useCmsData'

const About = () => {
    const { data: aboutData, loading } = useCmsGlobal('about-page')

    // Contenido por defecto (Fallbacks)
    const defaultData = {
        hero: {
            title: '¿Quiénes Somos?',
            subtitle: 'Nuestra misión es cultivar corazones felices y mentes brillantes en un ambiente de amor, respeto y sana convivencia.'
        },
        history: {
            title: 'Nuestra Historia',
            content: 'Nacimos hace **12 años** con un sueño: crear el espacio que todo padre desearía para sus hijos. Un lugar donde la seguridad no esté reñida con la diversión, y donde el aprendizaje sea una aventura emocionante cada día.',
            image: '/about-team.jpeg'
        },
        directors: [
            {
                name: 'Ana Belén Moreno',
                role: 'Psicóloga Infantil',
                quote: '"Cada niño nos enseña una nueva forma de ver el mundo."',
                image: '/director-1.png'
            },
            {
                name: 'Carla Espinoza',
                role: 'Directora Académica',
                quote: '"La educación preescolar es el corazón del futuro."',
                image: '/director-2.png'
            }
        ]
    }

    const content = aboutData || defaultData

    return (
        <div className="about-page" style={{ paddingTop: '120px', paddingBottom: '80px' }}>
            <div className="section-header">
                <h2>{content.hero?.title || defaultData.hero.title}</h2>
                <p>{content.hero?.subtitle || defaultData.hero.subtitle}</p>
            </div>

            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 5%' }}>
                <div className="about-hero-grid" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '5rem', alignItems: 'center' }}>
                    <div style={{ borderRadius: '30px', overflow: 'hidden' }}>
                        <img
                            src={content.history?.image?.url || content.history?.image || defaultData.history.image}
                            alt="Nuestro Equipo"
                            style={{ width: '100%', borderRadius: '30px', boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }}
                        />
                    </div>
                    <div>
                        <h3 style={{ fontSize: '2.5rem', marginBottom: '1.5rem', color: 'var(--primary)' }}>
                            {content.history?.title || defaultData.history.title}
                        </h3>
                        <div style={{ whiteSpace: 'pre-wrap' }}>
                            <p>{content.history?.content || defaultData.history.content}</p>
                        </div>

                        <div className="about-hero-values" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '2rem' }}>
                            <div style={{ padding: '2rem', background: '#fff', borderRadius: '20px', boxShadow: '0 10px 20px rgba(0,0,0,0.05)', textAlign: 'center' }}>
                                <Heart size={32} color="var(--primary)" style={{ marginBottom: '10px' }} />
                                <h4 style={{ margin: 0 }}>Pasión</h4>
                                <p style={{ fontSize: '0.9rem', margin: '0.5rem 0 0' }}>Amamos lo que hacemos.</p>
                            </div>
                            <div style={{ padding: '2rem', background: '#fff', borderRadius: '20px', boxShadow: '0 10px 20px rgba(0,0,0,0.05)', textAlign: 'center' }}>
                                <ShieldCheck size={32} color="var(--cyan)" style={{ marginBottom: '10px' }} />
                                <h4 style={{ margin: 0 }}>Seguridad</h4>
                                <p style={{ fontSize: '0.9rem', margin: '0.5rem 0 0' }}>Protocolos de confianza.</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="about-stats" style={{ margin: '8rem 0', background: 'var(--gradient-blue)', borderRadius: '40px', padding: '4rem', color: 'white', display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: '3rem', textAlign: 'center' }}>
                    <div style={{ flex: '1', minWidth: '200px' }}>
                        <h2 style={{ fontSize: '4rem', margin: 0, color: 'white' }}>12+</h2>
                        <p style={{ color: 'white', fontSize: '1.1rem' }}>Años de Experiencia</p>
                    </div>
                    <div style={{ flex: '1', minWidth: '200px' }}>
                        <h2 style={{ fontSize: '4rem', margin: 0, color: 'white' }}>500+</h2>
                        <p style={{ color: 'white', fontSize: '1.1rem' }}>Graduados Felices</p>
                    </div>
                    <div style={{ flex: '1', minWidth: '200px' }}>
                        <h2 style={{ fontSize: '4rem', margin: 0, color: 'white' }}>25+</h2>
                        <p style={{ color: 'white', fontSize: '1.1rem' }}>Docentes Certificados</p>
                    </div>
                    <div style={{ flex: '1', minWidth: '200px' }}>
                        <h2 style={{ fontSize: '4rem', margin: 0, color: 'white' }}>100%</h2>
                        <p style={{ color: 'white', fontSize: '1.1rem' }}>Compromiso</p>
                    </div>
                </div>

                <div style={{ textAlign: 'center' }}>
                    <h2 style={{ marginBottom: '3rem' }}>Conoce a las Directoras</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '3rem' }}>
                        {(content.directors || defaultData.directors).map((dir, idx) => (
                            <div key={idx} style={{ background: 'white', borderRadius: '30px', padding: '3rem', boxShadow: '0 20px 40px rgba(0,0,0,0.05)' }}>
                                <div style={{ width: '150px', height: '150px', borderRadius: '50%', background: '#eee', margin: '0 auto 1.5rem', overflow: 'hidden' }}>
                                    <img
                                        src={dir.image?.url || dir.image}
                                        alt={dir.name}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                </div>
                                <h3>{dir.name}</h3>
                                <p style={{ color: 'var(--primary)', fontWeight: 800 }}>{dir.role}</p>
                                <p>{dir.quote}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <style>{`
                @media (max-width: 900px) {
                    .about-hero-grid {
                        grid-template-columns: 1fr !important;
                        gap: 3rem !important;
                    }
                    .about-hero-values {
                        grid-template-columns: 1fr 1fr !important;
                    }
                    .about-stats {
                        padding: 2.5rem !important;
                        margin: 4rem 0 !important;
                    }
                }
                @media (max-width: 480px) {
                    .about-hero-values {
                        grid-template-columns: 1fr !important;
                    }
                    .about-stats h2 {
                        font-size: 2.5rem !important;
                    }
                }
            `}</style>
        </div>
    )
}

export default About
