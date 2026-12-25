import { useEffect, Suspense, lazy } from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import CustomCursor from './components/CustomCursor'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import WhatsAppButton from './components/WhatsAppButton'
import Scene from './components/Scene'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Lazy load pages for performance
const Home = lazy(() => import('./pages/Home'))
const Programs = lazy(() => import('./pages/Programs'))
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))

gsap.registerPlugin(ScrollTrigger)

// Scroll to top on route change
const ScrollToTop = () => {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function App() {
  return (
    <Router>
      <ScrollToTop />
      <div className="container-main">
        {/* Custom Cursor - Opcional según UX */}
        {/* <CustomCursor /> */}

        {/* 3D Background Scene */}
        <div className="canvas-container">
          <Scene />
        </div>

        <Navbar />

        <main style={{ minHeight: '80vh', position: 'relative', zIndex: 1 }}>
          <Suspense fallback={<div style={{ height: '100vh', background: 'white' }}></div>}>
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/programas" element={<Programs />} />
                <Route path="/nosotros" element={<About />} />
                <Route path="/contacto" element={<Contact />} />
              </Routes>
            </AnimatePresence>
          </Suspense>
        </main>

        <Footer />
        <WhatsAppButton />
      </div>
    </Router>
  )
}

export default App
