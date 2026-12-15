import Hero from '../components/Hero.jsx'
import Stats from '../components/Stats.jsx'
import About from '../components/About.jsx'
import HowToParticipate from '../components/HowToParticipate.jsx'
import BuyNumbers from '../components/BuyNumbers.jsx'
import Calendar from '../components/Calendar.jsx'
import WatchPlatforms from '../components/WatchPlatforms.jsx'
import WinnersCarousel from '../components/WinnersCarousel.jsx'
import Testimonials from '../components/Testimonials.jsx'
import Sponsors from '../components/Sponsors.jsx'
import ContactForm from '../components/ContactForm.jsx'

function Home() {
    return (
        <>
            {/* 1. IMPACTO INICIAL - Partidos y sorteos */}
            <Hero />

            {/* 2. ACCESOS RÁPIDOS - Pilares del torneo */}
            <Stats />

            {/* 3. FUNCIÓN PRINCIPAL - Partidos, resultados y tabla de posiciones */}
            <Calendar />

            {/* 4. SORTEOS Y RIFAS - Estado de ventas y premio */}
            <BuyNumbers />

            {/* 5. MECÁNICA DE PARTICIPACIÓN - Pasos para comprar */}
            <HowToParticipate />

            {/* 6. CONTEXTO - Sobre el torneo */}
            <About />

            {/* 7. PRUEBA SOCIAL - Ganadores anteriores */}
            <WinnersCarousel />

            {/* 8. TRANSPARENCIA - Dónde ver los sorteos en vivo */}
            <WatchPlatforms />

            {/* 9. REFUERZO DE CONFIANZA - Testimonios */}
            <Testimonials />

            {/* 10. RESPALDO - Sponsors */}
            <Sponsors />

            {/* 11. CIERRE - Contacto */}
            <ContactForm />
        </>
    )
}

export default Home;
