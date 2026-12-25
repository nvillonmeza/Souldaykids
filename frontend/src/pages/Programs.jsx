import { motion } from 'framer-motion'
import { ProgramCard } from '../components/ui/Cards'
import { CheckCircle, ArrowRight } from 'lucide-react'
import { useCmsCollection } from '../hooks/useCmsData'

const Programs = () => {
    const { data: cmsPrograms, loading } = useCmsCollection('programs')

    const FALLBACK_PROGRAMS = [
        { id: 'p1', image: '/program-baby.png', ageRange: '0-2 AÑOS', title: 'Nido de Ternura', description: 'Estimulación sensorial temprana enfocada en el desarrollo motriz y emocional.', color: 'var(--primary)', features: [{ feature: "Desarrollo Motor" }, { feature: "Estimulación Sensorial" }, { feature: "Música Suave" }, { feature: "Masaje Infantil" }] },
        { id: 'p2', image: '/program-art.png', ageRange: '3-5 AÑOS', title: 'Jardín de Aventuras', description: 'Fomentamos la autonomía y la creatividad a través de juegos y proyectos compartidos.', color: 'var(--orange)', features: [{ feature: "Arte Creativo" }, { feature: "Pre-lectura Jugando" }, { feature: "Huerto Escolar" }, { feature: "Socialización Positiva" }] },
        { id: 'p3', image: '/program-sports.png', ageRange: '6+ AÑOS', title: 'Club de Talentos', description: 'Potenciamos habilidades específicas en deportes, artes escénicas y tecnología básica.', color: 'var(--cyan)', features: [{ feature: "Deportes y Yoga" }, { feature: "Teatro y Música" }, { feature: "Mini-Robótica" }, { feature: "Inteligencia Emocional" }] },
    ]

    const programs = cmsPrograms.length > 0 ? cmsPrograms : FALLBACK_PROGRAMS

    return (
        <div className="programs-page" style={{ paddingTop: '120px', paddingBottom: '80px' }}>
            <div className="section-header">
                <h2>Nuestros Programas Educativos</h2>
                <p>Nuestra metodología está basada en el juego y el respeto por el ritmo individual de cada niño.</p>
            </div>

            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 5%' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '3rem' }}>
                    {programs.map((prog) => (
                        <ProgramCard
                            key={prog.id}
                            image={prog.image?.url || prog.image}
                            age={prog.ageRange}
                            title={prog.title}
                            desc={prog.description}
                            color={prog.color}
                            items={prog.features?.map(f => f.feature) || []}
                        />
                    ))}
                </div>

                <div className="programs-extra" style={{ marginTop: '8rem', background: 'white', borderRadius: '40px', padding: '4rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center', boxShadow: '0 20px 40px rgba(0,0,0,0.05)' }}>
                    <div>
                        <h3 style={{ fontSize: '2.5rem', marginBottom: '1.5rem', color: 'var(--text)' }}>Nuestra Visión Pedagógica</h3>
                        <p>No se trata solo de enseñar, sino de **acompañar**. En SoulDay Kids, cada día es una oportunidad nueva para descubrir un talento, superar un miedo y fortalecer el corazón.</p>

                        <ul style={{ listStyle: 'none', padding: 0, margin: '2rem 0', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><CheckCircle color="var(--primary)" /> Profesionales capacitados en psicopedagogía.</li>
                            <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><CheckCircle color="var(--primary)" /> Ratio educador-niño óptimo para atención personalizada.</li>
                            <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><CheckCircle color="var(--primary)" /> Materiales educativos de primera calidad y seguros.</li>
                            <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><CheckCircle color="var(--primary)" /> Comunicación diaria con los padres.</li>
                        </ul>

                        <div style={{ background: 'var(--gradient-blue)', padding: '2rem', borderRadius: '20px', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h4 style={{ margin: 0 }}>¿Buscas algo diferente?</h4>
                                <p style={{ margin: 0, color: 'white' }}>Ofrecemos talleres de verano y de fin de semana.</p>
                            </div>
                            <ArrowRight size={32} />
                        </div>
                    </div>
                    <div style={{ borderRadius: '30px', overflow: 'hidden', height: '100%', minHeight: '400px' }}>
                        <img src="/programs-detail.jpeg" alt="Pedagogía" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                </div>
            </div>

            <style>{`
                @media (max-width: 900px) {
                    .programs-extra {
                        grid-template-columns: 1fr !important;
                        padding: 2.5rem !important;
                    }
                }
            `}</style>
        </div>
    )
}

export default Programs
