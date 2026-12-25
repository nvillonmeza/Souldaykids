# SoulDay Kids - Premium Interactive Frontend

Un sitio web inmersivo y de alto rendimiento para un centro de desarrollo infantil, construido con las tecnologías más avanzadas de animación y 3D.

## 🚀 Tecnologías

### Core Stack
- **React 19** - Framework principal
- **Vite** - Build tool ultra-rápido
- **Three.js (@react-three/fiber)** - Renderizado 3D avanzado
- **GSAP (GreenSock)** - Animaciones profesionales scroll-triggered
- **Framer Motion** - Micro-interacciones y spring physics

### Características Premium

#### 🎨 Animaciones Avanzadas
- **Sistema de partículas 3D** con 500+ partículas en movimiento
- **Geometrías morphing** que reaccionan al hover
- **Parallax scrolling** con smooth spring physics
- **Scroll-triggered animations** con GSAP ScrollTrigger
- **Auto-rotating camera** en Three.js canvas
- **Stars y sparkles** generativos

#### ✨ Efectos Premium
- **Cursor personalizado** con seguimiento suave (spring physics)
- **Glassmorphism avanzado** con backdrop-filter
- **Shimmer effects** en botones con animaciones CSS
- **Gradient animations** dinámicos
- **Glow effects** pulsantes
- **Micro-interacciones** en todos los elementos interactivos

#### 🎭 Three.js Features
- **MeshDistortMaterial** con distorsión dinámica
- **Post-processing ready** para bloom y effects
- **Floating geometric shapes** (torus, octahedron, dodecahedron)
- **Dynamic lighting** con spotlight y point lights de colores
- **Cloud platform** animada con Float components
- **Responsive 3D** adaptado para mobile

#### 🎯 Framer Motion Highlights
- **useScroll hook** para parallax effects
- **useTransform** para mapeo de valores suaves
- **useSpring** para física realista
- **whileHover / whileTap** micro-interacciones
- **AnimatePresence** para transiciones (ready to use)
- **Viewport detection** para lazy animations

## 📦 Instalación

```bash
npm install
```

## 🏃‍♂️ Desarrollo

```bash
npm run dev
```

El sitio estará disponible en `http://localhost:5173`

## 🏗️ Build

```bash
npm run build
```

## 📁 Estructura del Proyecto

```
src/
├── components/
│   ├── Scene.jsx          # Escena 3D con Three.js
│   └── CustomCursor.jsx   # Cursor personalizado animado
├── App.jsx                # Componente principal con todas las animaciones
├── index.css              # Estilos globales + animaciones CSS
└── main.jsx               # Entry point
```

## 🎨 Sistema de Diseño

### Colores
- **Primary**: #FF5A5F (Coral vibrante)
- **Secondary**: #FFD700 (Amarillo dorado)
- **Orange**: #FF9A00
- **Blue**: #0084FF
- **Cyan**: #00C4CC
- **Lime**: #A4E000
- **Purple**: #9D4EDD

### Tipografías
- **Main**: Outfit (Sans-serif moderno)
- **Round**: Fredoka (Para headers y elementos lúdicos)

### Efectos
- **Blur**: backdrop-filter con blur(8-20px)
- **Shadows**: Multi-layer con color matching
- **Gradients**: 135deg con stops específicos
- **Border Radius**: 20-50px para look suave

## 🎭 Componentes Clave

### Scene.jsx
- Sistema de partículas procedural
- Letras 3D flotantes con distorsión
- Geometrías animadas (torus, octahedron, etc.)
- Plataforma de nube con mascota
- Starfield y sparkles ambientales

### CustomCursor.jsx
- Cursor principal con círculo
- Follower con delay (spring physics)
- Estados hover interactivos
- Detección automática de elementos

### App.jsx
- Timeline complejo de GSAP
- Scroll-triggered reveals
- Parallax sections
- Micro-interacciones Framer Motion
- Navigation animado
- Hero con efectos múltiples
- Feature cards con hover states

## 🔧 Optimizaciones

- **Lazy loading** de componentes 3D
- **Responsive detection** para mobile
- **Performance hints** via React.memo (ready to implement)
- **Tree shaking** automático con Vite
- **Code splitting** optimizado

## 📱 Responsive

- Desktop: Experiencia completa 3D
- Tablet: 3D reducido, UI adaptado
- Mobile: 3D simplificado, optimizado para touch

## ⚡ Performance Tips

1. El canvas 3D usa `dpr={[1, 2]}` para auto-ajustar quality
2. Mobile oculta geometrías complejas automáticamente
3. Spring physics optimizado con damping correcto
4. GSAP usa hardware acceleration
5. Framer Motion usa CSS transforms

## 🎓 Recursos de Aprendizaje

- [Three.js Docs](https://threejs.org/docs/)
- [GSAP ScrollTrigger](https://greensock.com/scrolltrigger/)
- [Framer Motion API](https://www.framer.com/motion/)
- [React Three Fiber](https://docs.pmnd.rs/react-three-fiber/)

## 📄 Licencia

Proyecto privado - SoulDay Kids © 2026

---

**Hecho con ❤️ usando las mejores tecnologías de animación web**
