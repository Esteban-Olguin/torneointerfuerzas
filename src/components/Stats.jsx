import { motion } from "framer-motion";

const statsData = [
    {
        id: 1,
        title: "Competencia",
        description: "Fútbol entre equipos de las fuerzas.",
        icon: "fas fa-futbol",
    },
    {
        id: 2,
        title: "Calendario",
        description: "Partidos, fechas y resultados del torneo.",
        icon: "fas fa-calendar-alt",
    },
    {
        id: 3,
        title: "Sorteos",
        description: "Información y transmisiones para seguirlos.",
        icon: "fas fa-bullseye",
    },
    {
        id: 4,
        title: "Comunidad",
        description: "Una propuesta que une a quienes participan.",
        icon: "fas fa-users",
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
                            <div className="stat-card">
                                <div className="stat-icon" aria-hidden="true">
                                    <i className={stat.icon}></i>
                                </div>
                                <h2 className="stat-number">{stat.title}</h2>
                                <p className="stat-label">{stat.description}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
