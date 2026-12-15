import { motion } from "framer-motion";

const statsData = [
    {
        id: 1,
        title: "Partidos y tabla",
        description: "Fixture, fechas, resultados y posiciones del torneo.",
        icon: "fas fa-calendar-alt",
        href: "#calendarSection",
    },
    {
        id: 2,
        title: "Sorteos y rifas",
        description: "Elegí tus números, conocé los premios y seguí el vivo.",
        icon: "fas fa-bullseye",
        href: "#buyNumbersSection",
    },
    {
        id: 3,
        title: "Competencia",
        description: "Fútbol entre equipos de las fuerzas con espíritu deportivo.",
        icon: "fas fa-futbol",
        href: "#aboutSection",
    },
    {
        id: 4,
        title: "Comunidad",
        description: "Transmisiones, novedades y encuentros en nuestras redes.",
        icon: "fas fa-users",
        href: "#howToWatchSection",
    },
];

export default function Stats() {
    return (
        <section id="statsSection" className="stats-section" aria-label="Información del torneo">
            <div className="container">
                <div className="row justify-content-center g-4">
                    {statsData.map((stat, index) => (
                        <motion.div
                            key={stat.id}
                            className="col-6 col-lg-3"
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{
                                duration: 0.6,
                                delay: index * 0.15,
                                type: "spring"
                            }}
                            viewport={{ once: true }}
                        >
                            <a href={stat.href} className="stat-card">
                                <div className="stat-icon" aria-hidden="true">
                                    <i className={stat.icon}></i>
                                </div>
                                <h2 className="stat-number">{stat.title}</h2>
                                <p className="stat-label">{stat.description}</p>
                            </a>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
