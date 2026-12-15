import { BrowserRouter, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Router from './Router.jsx'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx';
import "bootstrap/dist/js/bootstrap.bundle.min.js";

const ROUTE_META = {
  '/': {
    title: 'Torneo Interfuerzas – Copa Chots | Partidos, Tabla y Sorteos',
    description: 'Seguí el Torneo Interfuerzas – Copa Chots: fixture, partidos, resultados, tabla de posiciones, sorteos y compra de números.',
    robots: 'index, follow',
  },
  '/comprar': {
    title: 'Rifas y números | Torneo Interfuerzas – Copa Chots',
    description: 'Consultá el estado de ventas y participá de los sorteos del Torneo Interfuerzas – Copa Chots.',
    robots: 'index, follow',
  },
  '/terminos': {
    title: 'Términos y Condiciones | Torneo Interfuerzas – Copa Chots',
    description: 'Términos y condiciones de participación en el Torneo Interfuerzas – Copa Chots y sus sorteos.',
    robots: 'index, follow',
  },
  '/privacidad': {
    title: 'Política de Privacidad | Torneo Interfuerzas – Copa Chots',
    description: 'Política de privacidad y tratamiento de datos del Torneo Interfuerzas – Copa Chots.',
    robots: 'index, follow',
  },
  '/admin': {
    title: 'Administración | Torneo Interfuerzas – Copa Chots',
    description: 'Panel privado de administración del Torneo Interfuerzas – Copa Chots.',
    robots: 'noindex, nofollow',
  },
};

const DEFAULT_META = {
  title: 'Página no encontrada | Torneo Interfuerzas – Copa Chots',
  description: 'La página solicitada no existe en Torneo Interfuerzas – Copa Chots.',
  robots: 'noindex, nofollow',
};

// Componente para manejar el scroll y metadatos por ruta
function ScrollHandler() {
  const location = useLocation();

  useEffect(() => {
    const isOrderStatus = location.pathname === '/comprar' && new URLSearchParams(location.search).has('order');
    const meta = ROUTE_META[location.pathname] || DEFAULT_META;
    document.title = meta.title;

    const descriptionTag = document.querySelector('meta[name="description"]');
    if (descriptionTag) descriptionTag.setAttribute('content', meta.description);

    const robotsTag = document.querySelector('meta[name="robots"]');
    if (robotsTag) robotsTag.setAttribute('content', isOrderStatus ? 'noindex, nofollow' : meta.robots);

    // Si hay estado de scroll, hacer scroll a la sección
    if (location.state?.scrollTo) {
      const sectionId = location.state.scrollTo;

      // Pequeño delay para asegurar que la página se renderice
      setTimeout(() => {
        const section = document.getElementById(sectionId);
        if (section) {
          section.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }, 100);

      // Limpiar el estado
      window.history.replaceState({ ...window.history.state, usr: null }, document.title);
    } else {
      // Si no hay estado de scroll, ir al inicio
      window.scrollTo(0, 0);
    }
  }, [location]);

  return null;
}

function App() {
  return (
    <BrowserRouter>
      <div className="app-container">
        <ScrollHandler />
        <Header />
        <main className="main-content">
          <Router />
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}

export default App;
