import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const formatDate = (date) => date
    ? new Date(`${date}T00:00:00`).toLocaleDateString("es-AR", { day: "2-digit", month: "short", year: "numeric" })
    : "Fecha a confirmar";

const statusLabel = {
    scheduled: "Programado",
    finished: "Finalizado",
    postponed: "Reprogramado",
    cancelled: "Cancelado",
};

export default function Calendar() {
    const [calendar, setCalendar] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const controller = new AbortController();
        fetch("/api/calendar", { signal: controller.signal })
            .then(async (response) => {
                const data = await response.json().catch(() => ({}));
                if (!response.ok) throw new Error(data.error || "El servicio del calendario no está disponible. Intentá nuevamente más tarde.");
                return data;
            })
            .then(setCalendar)
            .catch((fetchError) => {
                if (fetchError.name !== "AbortError") setError(fetchError instanceof TypeError
                    ? "El servicio del calendario no está disponible. Intentá nuevamente más tarde."
                    : fetchError.message);
            })
            .finally(() => setLoading(false));
        return () => controller.abort();
    }, []);

    return (
        <section id="calendarSection" className="calendar-section">
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-lg-11">
                        <motion.div className="calendar-header text-center" initial={{ opacity: 0, y: -30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.65 }} viewport={{ once: true }}>
                            <span className="calendar-eyebrow">{calendar?.tournament.parent || "Torneo Interfuerzas"}</span>
                            <h2 className="calendar-title">{calendar?.tournament.title || "El Nocturno"}</h2>
                            <p className="calendar-subtitle">{calendar?.tournament.description || "Partidos, resultados y posiciones del torneo."}</p>
                            {calendar && (
                                <div className="calendar-source">
                                    {calendar.tournament.organizer && <span>Organiza: {calendar.tournament.organizer}</span>}
                                    {calendar.tournament.location && <span>{calendar.tournament.location}</span>}
                                    {calendar.tournament.startDate && <span>Desde {formatDate(calendar.tournament.startDate)}</span>}
                                    {calendar.tournament.endDate && <span>Hasta {formatDate(calendar.tournament.endDate)}</span>}
                                </div>
                            )}
                            <div className="calendar-divider"><span /><span className="calendar-divider-star">✦</span><span /></div>
                        </motion.div>

                        {loading && <p className="calendar-message" role="status">Cargando calendario…</p>}
                        {!loading && error && <p className="calendar-message" role="alert">{error}</p>}
                        {!loading && calendar && calendar.matches.length === 0 && <p className="calendar-message">Todavía no hay partidos cargados.</p>}

                        {calendar && <div className="calendar-content-grid">
                            <section className="calendar-fixtures">
                                <h3>Partidos</h3>
                                {calendar.matches.map((match) => (
                                    <article className={`calendar-match calendar-match--${match.status}`} key={match.id}>
                                        <div className="calendar-match__meta">
                                            <span>{match.round}</span>
                                            <span>{formatDate(match.date)}{match.time ? ` · ${match.time} h` : ""}</span>
                                        </div>
                                        <div className="calendar-match__teams">
                                            <strong>{match.homeTeam}</strong>
                                            <b>{match.status === "finished" ? `${match.homeScore} – ${match.awayScore}` : "vs."}</b>
                                            <strong>{match.awayTeam}</strong>
                                        </div>
                                        <div className="calendar-match__footer">
                                            <span>{statusLabel[match.status] || match.status}</span>
                                            {match.venue && <span>{match.venue}</span>}
                                        </div>
                                    </article>
                                ))}
                            </section>

                            {calendar.standings.length > 0 && <section className="calendar-standings">
                                <h3>Tabla de posiciones</h3>
                                <div className="table-responsive">
                                    <table className="table calendar-table">
                                        <thead><tr><th>#</th><th>Equipo</th><th>Pts</th><th>J</th><th>DG</th></tr></thead>
                                        <tbody>{calendar.standings.map((team) => (
                                            <tr key={team.teamId}>
                                                <td>{team.position}</td><td>{team.name}</td><td>{team.points}</td><td>{team.played}</td><td>{team.goalDifference}</td>
                                            </tr>
                                        ))}</tbody>
                                    </table>
                                </div>
                            </section>}
                        </div>}
                        {calendar?.updatedAt && <p className="calendar-updated">Actualizado {new Date(calendar.updatedAt).toLocaleString("es-AR")}</p>}
                    </div>
                </div>
            </div>
        </section>
    );
}
