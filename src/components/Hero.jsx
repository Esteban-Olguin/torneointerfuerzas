import { NavLink } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";

export default function Hero() {
    const reduceMotion = useReducedMotion();
    const reveal = (delay = 0) => ({
        initial: reduceMotion ? false : { opacity: 0, y: 24 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: reduceMotion ? 0 : 0.7, delay, ease: [0.22, 1, 0.36, 1] },
    });

    return (
        <section id="heroSection" className="hero-section" aria-labelledby="hero-title">
            <div className="hero-backdrop" aria-hidden="true" />
            <div className="hero-glow hero-glow--purple" aria-hidden="true" />
            <div className="hero-glow hero-glow--gold" aria-hidden="true" />

            <div className="container hero-container">
                <div className="hero-layout">
                    <div className="hero-copy">
                        <motion.div className="hero-kicker" {...reveal(0.05)}>
                            <span className="hero-kicker__line" />
                            Torneo Interfuerzas
                        </motion.div>

                        <motion.h1 id="hero-title" className="hero-title" {...reveal(0.14)}>
                            Copa <span>Chots</span>
                        </motion.h1>

                        <motion.p className="hero-subtitle" {...reveal(0.24)}>
                            El torneo que <strong>une nuestras fuerzas.</strong>
                        </motion.p>

                        <motion.p className="hero-text" {...reveal(0.32)}>
                            Fútbol, pasión y camaradería. Viví cada fecha y acompañá a tu equipo.
                        </motion.p>

                        <motion.div className="hero-actions" {...reveal(0.4)}>
                            <NavLink to="/comprar" className="hero-btn">
                                <span>Ver rifas y premios</span>
                                <i className="fas fa-arrow-right" aria-hidden="true" />
                            </NavLink>
                            <a href="#calendarSection" className="hero-link-secondary">
                                Conocé el torneo <i className="fas fa-chevron-down" aria-hidden="true" />
                            </a>
                        </motion.div>

                        <motion.div className="hero-values" {...reveal(0.5)} aria-label="Fútbol, comunidad y competencia">
                            <span>Fútbol</span><i aria-hidden="true" />
                            <span>Comunidad</span><i aria-hidden="true" />
                            <span>Competencia</span>
                        </motion.div>
                    </div>

                    <motion.div className="hero-emblem" {...reveal(0.22)} aria-label="Escudo de Copa Chots">
                        <div className="hero-emblem__halo" aria-hidden="true" />
                        <div className="hero-emblem__frame">
                            <img
                                src="/assets/logos/copa_chots-logo.png"
                                alt="Escudo del Torneo Interfuerzas Copa Chots"
                                fetchPriority="high"
                            />
                        </div>
                        <span className="hero-emblem__caption">La pasión se juega en equipo</span>
                    </motion.div>
                </div>
            </div>

            <a href="#statsSection" className="hero-scroll" aria-label="Desplazarse para conocer el torneo">
                <span>Descubrí Copa Chots</span><i className="fas fa-arrow-down" aria-hidden="true" />
            </a>
        </section>
    );
}
