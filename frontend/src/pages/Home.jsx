import { useEffect, useRef } from 'react'
import { motion, useScroll, useTransform, useSpring } from 'framer-motion'
import gsap from 'gsap'
import { Heart, Star, Sun, ShieldCheck, Sparkles, ArrowRight, BookOpen, Users, Award } from 'lucide-react'
import { FeatureCard, StatItem, ProgramCard, MethodItem, TestimonialCard } from '../components/ui/Cards'
import MascotSoccerCanvas from '../components/MascotSoccerCanvas'
import { Link } from 'react-router-dom'
import { useCmsCollection, useCmsGlobal } from '../hooks/useCmsData'

const Home = () => {
    const heroRef = useRef()
    const { scrollYProgress } = useScroll()

    // Load dynamic content from CMS
    const { data: cmsPrograms } = useCmsCollection('programs')
    const { data: cmsTestimonials } = useCmsCollection('testimonials')
    const { data: homePage } = useCmsGlobal('home-page')

    // CMS Hero data with fallbacks
    const heroTitle = homePage?.hero?.title || 'Donde el Corazón y la Mente Crecen Juntos'
    const heroSubtitle = homePage?.hero?.subtitle || 'En SoulDay Kids, creamos un mundo de aprendizaje mágico, seguro y lleno de color para los pequeños exploradores del mañana.'
    const heroCta = homePage?.hero?.ctaLabel || 'Conoce Nuestros Programas'
    const heroBg = homePage?.hero?.bgImage?.url || '/hero-banner.jpeg'

    // Static fallbacks if CMS has no content yet
    const FALLBACK_PROGRAMS = [
        { id: 'p1', image: '/program-baby.png', age: '0-2 AÑOS', title: 'Nido de Ternura', description: 'Un espacio seguro de estimulación temprana.', color: 'var(--primary)', features: ['Desarrollo Motor', 'Música Suave'] },
        { id: 'p2', image: '/program-art.png', age: '3-5 AÑOS', title: 'Jardín de Aventuras', description: 'Fomentamos la autonomía y la creatividad.', color: 'var(--orange)', features: ['Arte Creativo', 'Huerto Escolar'] },
        { id: 'p3', image: '/program-sports.png', age: '6+ AÑOS', title: 'Club de Talentos', description: 'Potenciamos habilidades específicas.', color: 'var(--cyan)', features: ['Deportes y Yoga', 'Mini-Robótica'] },
    ]
    const FALLBACK_TESTIMONIALS = [
        { id: 't1', parentName: 'Familia Rodríguez', childDescription: 'Padres de Mateo (4 años)', quote: 'SoulDay es su segundo hogar con el mejor ambiente.', rating: 5 },
        { id: 't2', parentName: 'Sofía Méndez', childDescription: 'Madre de Valentina (2 años)', quote: 'La tranquilidad que me da dejar a mi hija en manos profesionales.', rating: 5 },
    ]

    const programs = cmsPrograms.length > 0 ? cmsPrograms : FALLBACK_PROGRAMS
    const testimonials = cmsTestimonials.length > 0 ? cmsTestimonials : FALLBACK_TESTIMONIALS

    const smoothProgress = useSpring(scrollYProgress, {
        stiffness: 100,
        damping: 30,
        restDelta: 0.001
    })

    const y1 = useTransform(smoothProgress, [0, 0.2], [0, -100])
    const opacity = useTransform(smoothProgress, [0, 0.2], [1, 0])

    useEffect(() => {
        const ctx = gsap.context(() => {
            const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
            tl.from('.hero-chip', { scale: 0.8, opacity: 0, duration: 0.4 })
                .from('.hero-title-box', { y: 30, opacity: 0, duration: 0.5 }, '-=0.2')
                .from('.hero-subtitle-box', { y: 20, opacity: 0, duration: 0.4 }, '-=0.2')
                .from('.btn-group > *', { y: 20, opacity: 0, duration: 0.3, stagger: 0.08 }, '-=0.2')
                .from('.stats-container > *', { scale: 0.9, opacity: 0, duration: 0.3, stagger: 0.05 }, '-=0.2')
        }, heroRef)
        return () => ctx.revert()
    }, [])

    return (
        <div ref={heroRef} style={{ overflow: 'hidden' }}>
            <motion.section
                className="hero"
                style={{
                    backgroundImage: `url(${heroBg})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    position: 'relative',
                    y: y1,
                    opacity,
                    paddingTop: '100px'
                }}
            >
                <div className="hero-content" style={{ position: 'relative', zIndex: 10 }}>
                    <motion.div className="hero-chip" style={{ background: 'white', color: 'var(--primary)', padding: '8px 24px', borderRadius: '50px', fontSize: 'var(--font-sm)', fontWeight: 800, marginBottom: '2rem', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        <Sparkles size={18} fill="var(--primary)" />
                        EL MEJOR COMIENZO PARA TU HIJO
                    </motion.div>

                    <motion.div className="hero-title-box" style={{ background: 'rgba(255, 255, 255, 0.4)', backdropFilter: 'blur(8px)', borderRadius: '30px', display: 'inline-block', marginBottom: '2rem', maxWidth: '100%', boxSizing: 'border-box' }}>
                        <h1 style={{ wordWrap: 'break-word', overflowWrap: 'break-word' }}>{heroTitle.includes('Corazón') ? <>Donde el <span style={{ color: 'var(--primary)' }}>Corazón</span> y la <span style={{ color: 'var(--cyan)' }}>Mente</span> Crecen Juntos</> : heroTitle}</h1>
                    </motion.div>

                    <motion.div className="hero-subtitle-box" style={{ background: 'rgba(255, 255, 255, 0.8)', backdropFilter: 'blur(10px)', borderRadius: '20px', marginBottom: '40px', maxWidth: '650px', width: '100%', boxSizing: 'border-box' }}>
                        <p className="hero-subtitle-text" style={{ color: '#2d3436', lineHeight: '1.6', margin: 0, fontWeight: 600 }}>{heroSubtitle}</p>
                    </motion.div>

                    <div className="btn-group" style={{ marginTop: '2.5rem' }}>
                        <Link to="/programas">
                            <motion.button
                                className="btn-primary"
                                whileHover={{ scale: 1.05, x: 5, boxShadow: '0 15px 35px rgba(255, 90, 95, 0.5)' }}
                                whileTap={{ scale: 0.95 }}
                            >
                                {heroCta} <ArrowRight size={20} />
                            </motion.button>
                        </Link>
                        <Link to="/contacto">
                            <motion.button
                                style={{
                                    background: 'white',
                                    color: 'var(--text)',
                                    padding: '1rem 2.5rem',
                                    borderRadius: '50px',
                                    border: 'none',
                                    fontWeight: 800,
                                    cursor: 'pointer',
                                    fontSize: '1.1rem',
                                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px'
                                }}
                                whileHover={{ scale: 1.05, boxShadow: '0 15px 35px rgba(0,0,0,0.15)' }}
                                whileTap={{ scale: 0.95 }}
                            >
                                Agendar Visita
                            </motion.button>
                        </Link>
                    </div>

                    <motion.div className="stats-container">
                        <StatItem number="100+" text="Niños Felices" color="var(--primary)" />
                        <StatItem number="12" text="Años de Historia" color="var(--orange)" />
                        <StatItem number="100%" text="Ambiente Seguro" color="var(--cyan)" />
                    </motion.div>
                </div>
            </motion.section>

            <section className="features">
                <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                    <h2>¿Por qué elegir SoulDay Kids?</h2>
                    <p>Potenciamos el talento natural de cada niño</p>
                </div>
                <div className="features-grid">
                    <FeatureCard icon={<Heart color="white" fill="white" />} bg="var(--primary)" title="Cuidado Amoroso" desc="Un ambiente cálido donde cada niño se siente como en casa." />
                    <FeatureCard icon={<Star color="white" fill="white" />} bg="var(--secondary)" title="Aprendizaje Activo" desc="Metodologías lúdicas que despiertan la curiosidad natural." />
                    <FeatureCard icon={<Sun color="white" fill="white" />} bg="var(--orange)" title="Espacios Brillantes" desc="Aulas diseñadas para inspirar creatividad y seguridad." />
                    <FeatureCard icon={<ShieldCheck color="white" fill="white" />} bg="var(--cyan)" title="Máxima Seguridad" desc="Protocolos de seguridad de alto nivel y monitoreo constante." />
                </div>
            </section>

            <section className="mascot-cta-wrapper">
                <div className="mascot-cta">
                    <div className="mascot-cta-content">
                        <h2 style={{
                            color: 'white',
                            fontWeight: 600,
                            letterSpacing: '-0.02em',
                            fontSize: 'clamp(2rem, 4vw, 3.5rem)'
                        }}>
                            ¡Ven a jugar con nosotros!
                        </h2>
                        <p style={{
                            color: 'white',
                            fontSize: '1.15rem',
                            margin: '1.5rem 0 2.5rem',
                            fontWeight: 400,
                            lineHeight: '1.6',
                            opacity: 0.95
                        }}>
                            Agenda una visita hoy mismo y descubre por qué somos el centro de desarrollo infantil preferido.
                        </p>
                        <Link to="/contacto">
                            <motion.button
                                className="btn-primary"
                                style={{
                                    background: 'white',
                                    color: 'var(--primary)',
                                    fontWeight: 700,
                                    fontSize: '1rem',
                                    padding: '0.8rem 2rem'
                                }}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                Agendar Visita
                            </motion.button>
                        </Link>
                    </div>
                    <div className="mascot-cta-visual" style={{ minHeight: '400px' }}>
                        <MascotSoccerCanvas key="mascot-home" />
                    </div>
                </div>
            </section>

            <section className="programs">
                <div className="section-header">
                    <h2>Diseñados para cada etapa</h2>
                    <p>Dividimos nuestras actividades por grupos de edad para asegurar un desarrollo óptimo.</p>
                </div>
                <div className="programs-grid">
                    {programs.map((prog) => (
                        <ProgramCard
                            key={prog.id}
                            image={prog.image?.url || prog.image || '/program-baby.png'}
                            age={prog.ageRange || prog.age || prog.ageGroup}
                            title={prog.title}
                            desc={prog.description || prog.desc}
                            color={prog.color || 'var(--primary)'}
                            items={prog.features || prog.items || []}
                        />
                    ))}
                </div>
            </section>

            <section className="testimonials">
                <div className="section-header">
                    <h2>Lo que dicen los papás</h2>
                    <p>Cientos de familias confían en nosotros.</p>
                </div>
                <div className="testimonials-grid">
                    {testimonials.map((t) => (
                        <TestimonialCard
                            key={t.id}
                            name={t.parentName || t.name}
                            role={t.childDescription || t.role}
                            quote={t.quote}
                            rating={t.rating || 5}
                        />
                    ))}
                </div>
            </section>
            <style>{`
                .hero-title-box {
                    padding: 2rem;
                }
                .hero-subtitle-box {
                    padding: 1.5rem;
                }
                .hero-subtitle-text {
                    font-size: 1.25rem;
                }
                @media (max-width: 768px) {
                    .hero-title-box {
                        padding: 1.5rem;
                    }
                    .hero-subtitle-box {
                        padding: 1rem;
                    }
                    .hero-subtitle-text {
                        font-size: 1.1rem !important;
                    }
                    .stats-container {
                        flex-direction: column;
                        width: 100%;
                        max-width: 100%;
                        overflow: hidden;
                    }
                }
            `}</style>
        </div>
    )
}

export default Home
