import { useCallback, useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { Link } from 'react-router-dom'
import { auth } from '../services/firebaseConfig.js'

const blankTournament = { title: 'El Nocturno', description: '', organizer: '', location: '', startDate: '', endDate: '' }
const blankTeam = { name: '', shortName: '' }
const blankMatch = { round: 'Fecha 1', date: '', time: '', homeTeamId: '', awayTeamId: '', homeScore: '', awayScore: '', status: 'scheduled', venue: '', notes: '' }

async function adminRequest(path, user, options = {}) {
    const token = await user.getIdToken()
    let response
    try {
        response = await fetch(path, {
            ...options,
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...options.headers },
        })
    } catch (error) {
        if (error instanceof TypeError) throw new Error('No pudimos conectar con el servidor de administración.', { cause: error })
        throw error
    }
    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(data.error || 'No se pudo completar la operación.')
    return data
}

export default function Admin() {
    const [user, setUser] = useState(null)
    const [authReady, setAuthReady] = useState(false)
    const [loading, setLoading] = useState(false)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')
    const [notice, setNotice] = useState('')
    const [activeTab, setActiveTab] = useState('matches')
    const [tournament, setTournament] = useState(blankTournament)
    const [teams, setTeams] = useState([])
    const [matches, setMatches] = useState([])
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [teamForm, setTeamForm] = useState(blankTeam)
    const [editingTeamId, setEditingTeamId] = useState('')
    const [matchForm, setMatchForm] = useState(blankMatch)
    const [editingMatchId, setEditingMatchId] = useState('')

    const refresh = useCallback(async (activeUser) => {
        setLoading(true)
        setError('')
        try {
            const data = await adminRequest('/api/admin/data', activeUser)
            setTournament({ ...blankTournament, ...data.tournament })
            setTeams(data.teams)
            setMatches(data.matches)
            setMatchForm((current) => ({ ...current, homeTeamId: current.homeTeamId || data.teams[0]?.id || '', awayTeamId: current.awayTeamId || data.teams[1]?.id || data.teams[0]?.id || '' }))
        } catch (requestError) {
            setError(requestError.message)
            if (requestError.message.includes('permiso')) await signOut(auth)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => onAuthStateChanged(auth, (currentUser) => {
        setUser(currentUser)
        setAuthReady(true)
        if (currentUser) refresh(currentUser)
    }), [refresh])

    const flash = (message) => {
        setNotice(message)
        setError('')
        window.setTimeout(() => setNotice(''), 3500)
    }

    const handleLogin = async (event) => {
        event.preventDefault()
        setError('')
        try {
            const credential = await signInWithEmailAndPassword(auth, email.trim(), password)
            setUser(credential.user)
            await refresh(credential.user)
        } catch {
            setError('No pudimos iniciar sesión. Revisá el correo y la contraseña, y que la cuenta esté habilitada para administrar.')
        }
    }

    const saveTournament = async (event) => {
        event.preventDefault(); setBusy(true); setError('')
        try {
            await adminRequest('/api/admin/tournament', user, { method: 'PUT', body: JSON.stringify(tournament) })
            flash('Datos del torneo guardados.')
        } catch (requestError) { setError(requestError.message) } finally { setBusy(false) }
    }

    const saveTeam = async (event) => {
        event.preventDefault(); setBusy(true); setError('')
        try {
            const path = editingTeamId ? `/api/admin/teams/${editingTeamId}` : '/api/admin/teams'
            await adminRequest(path, user, { method: editingTeamId ? 'PUT' : 'POST', body: JSON.stringify(teamForm) })
            setTeamForm(blankTeam); setEditingTeamId(''); await refresh(user); flash('Equipo guardado.')
        } catch (requestError) { setError(requestError.message) } finally { setBusy(false) }
    }

    const saveMatch = async (event) => {
        event.preventDefault(); setBusy(true); setError('')
        const body = {
            ...matchForm,
            homeScore: matchForm.homeScore === '' ? null : Number(matchForm.homeScore),
            awayScore: matchForm.awayScore === '' ? null : Number(matchForm.awayScore),
        }
        try {
            const path = editingMatchId ? `/api/admin/matches/${editingMatchId}` : '/api/admin/matches'
            await adminRequest(path, user, { method: editingMatchId ? 'PUT' : 'POST', body: JSON.stringify(body) })
            setMatchForm({ ...blankMatch, homeTeamId: teams[0]?.id || '', awayTeamId: teams[1]?.id || teams[0]?.id || '' })
            setEditingMatchId(''); await refresh(user); flash('Partido guardado.')
        } catch (requestError) { setError(requestError.message) } finally { setBusy(false) }
    }

    const removeRecord = async (path, label) => {
        if (!window.confirm(`¿Querés borrar ${label}? Esta acción no se puede deshacer.`)) return
        setBusy(true); setError('')
        try { await adminRequest(path, user, { method: 'DELETE' }); await refresh(user); flash(`${label[0].toUpperCase()}${label.slice(1)} borrado.`) }
        catch (requestError) { setError(requestError.message) } finally { setBusy(false) }
    }

    const editMatch = (match) => {
        setEditingMatchId(match.id)
        setMatchForm({
            round: match.round, date: match.date, time: match.time || '', homeTeamId: match.homeTeamId, awayTeamId: match.awayTeamId,
            homeScore: match.homeScore ?? '', awayScore: match.awayScore ?? '', status: match.status, venue: match.venue || '', notes: match.notes || '',
        })
        setActiveTab('matches')
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    if (!authReady) return <main className="admin-page"><p className="admin-card">Cargando acceso…</p></main>

    if (!user) return (
        <main className="admin-page">
            <section className="admin-card admin-login">
                <span className="admin-eyebrow">Panel privado</span>
                <h1>Administrar el torneo</h1>
                <p>Ingresá con la cuenta de administración habilitada.</p>
                {error && <p className="admin-alert admin-alert--error" role="alert">{error}</p>}
                <form onSubmit={handleLogin} className="admin-form">
                    <label>Correo electrónico<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
                    <label>Contraseña<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
                    <button className="admin-button" type="submit">Ingresar</button>
                </form>
                <Link className="admin-back" to="/">Volver al sitio</Link>
            </section>
        </main>
    )

    return (
        <main className="admin-page">
            <div className="admin-shell">
                <header className="admin-topbar">
                    <div><span className="admin-eyebrow">Torneo Interfuerzas</span><h1>Panel de administración</h1><p>{user.email}</p></div>
                    <div className="admin-topbar__actions"><Link className="admin-link" to="/" state={{ scrollTo: 'calendarSection' }}>Ver calendario público ↗</Link><button type="button" className="admin-button admin-button--secondary" onClick={() => signOut(auth)}>Cerrar sesión</button></div>
                </header>

                {error && <p className="admin-alert admin-alert--error" role="alert">{error}</p>}
                {notice && <p className="admin-alert admin-alert--success" role="status">{notice}</p>}
                {loading && <p className="admin-alert">Actualizando información…</p>}

                <nav className="admin-tabs" aria-label="Secciones de administración">
                    <button className={activeTab === 'matches' ? 'active' : ''} onClick={() => setActiveTab('matches')}>Partidos</button>
                    <button className={activeTab === 'teams' ? 'active' : ''} onClick={() => setActiveTab('teams')}>Equipos</button>
                    <button className={activeTab === 'tournament' ? 'active' : ''} onClick={() => setActiveTab('tournament')}>Datos del torneo</button>
                </nav>

                {activeTab === 'tournament' && <section className="admin-card">
                    <h2>Datos que ve el público</h2>
                    <form className="admin-form admin-form--grid" onSubmit={saveTournament}>
                        <label>Nombre del torneo<input value={tournament.title} onChange={(event) => setTournament({ ...tournament, title: event.target.value })} required maxLength="100" /></label>
                        <label>Organizador<input value={tournament.organizer} onChange={(event) => setTournament({ ...tournament, organizer: event.target.value })} maxLength="120" /></label>
                        <label>Ubicación<input value={tournament.location} onChange={(event) => setTournament({ ...tournament, location: event.target.value })} maxLength="160" /></label>
                        <label>Fecha de inicio<input type="date" value={tournament.startDate} onChange={(event) => setTournament({ ...tournament, startDate: event.target.value })} /></label>
                        <label>Fecha de finalización<input type="date" value={tournament.endDate} onChange={(event) => setTournament({ ...tournament, endDate: event.target.value })} /></label>
                        <label className="admin-form__wide">Descripción<textarea rows="4" value={tournament.description} onChange={(event) => setTournament({ ...tournament, description: event.target.value })} maxLength="1200" /></label>
                        <div className="admin-form__wide"><button className="admin-button" disabled={busy}>{busy ? 'Guardando…' : 'Guardar datos'}</button></div>
                    </form>
                </section>}

                {activeTab === 'teams' && <section className="admin-card">
                    <h2>{editingTeamId ? 'Editar equipo' : 'Agregar equipo'}</h2>
                    <form className="admin-form admin-form--inline" onSubmit={saveTeam}>
                        <label>Nombre<input value={teamForm.name} onChange={(event) => setTeamForm({ ...teamForm, name: event.target.value })} required maxLength="80" /></label>
                        <label>Nombre corto (opcional)<input value={teamForm.shortName} onChange={(event) => setTeamForm({ ...teamForm, shortName: event.target.value })} maxLength="20" /></label>
                        <button className="admin-button" disabled={busy}>{editingTeamId ? 'Guardar equipo' : 'Agregar equipo'}</button>
                        {editingTeamId && <button type="button" className="admin-button admin-button--secondary" onClick={() => { setEditingTeamId(''); setTeamForm(blankTeam) }}>Cancelar</button>}
                    </form>
                    <h2 className="admin-list-title">Equipos cargados ({teams.length})</h2>
                    {teams.length === 0 ? <p>Todavía no agregaste equipos.</p> : <ul className="admin-list">{teams.map((team) => <li key={team.id}>
                        <span><strong>{team.name}</strong>{team.shortName && <small>{team.shortName}</small>}</span>
                        <span className="admin-row-actions"><button onClick={() => { setTeamForm({ name: team.name, shortName: team.shortName || '' }); setEditingTeamId(team.id) }}>Editar</button><button className="danger" onClick={() => removeRecord(`/api/admin/teams/${team.id}`, `el equipo ${team.name}`)}>Borrar</button></span>
                    </li>)}</ul>}
                </section>}

                {activeTab === 'matches' && <div className="admin-match-layout">
                    <section className="admin-card">
                        <h2>{editingMatchId ? 'Editar partido' : 'Cargar partido'}</h2>
                        {teams.length < 2 && <p className="admin-hint">Primero cargá por lo menos dos equipos en la pestaña “Equipos”.</p>}
                        <form className="admin-form admin-form--grid" onSubmit={saveMatch}>
                            <label>Fecha<input type="date" value={matchForm.date} onChange={(event) => setMatchForm({ ...matchForm, date: event.target.value })} required /></label>
                            <label>Hora<input type="time" value={matchForm.time} onChange={(event) => setMatchForm({ ...matchForm, time: event.target.value })} /></label>
                            <label>Jornada o ronda<input placeholder="Ej.: Fecha 1" value={matchForm.round} onChange={(event) => setMatchForm({ ...matchForm, round: event.target.value })} required maxLength="80" /></label>
                            <label>Estado<select value={matchForm.status} onChange={(event) => setMatchForm({ ...matchForm, status: event.target.value })}><option value="scheduled">Programado</option><option value="finished">Finalizado</option><option value="postponed">Reprogramado</option><option value="cancelled">Cancelado</option></select></label>
                            <label>Equipo local<select value={matchForm.homeTeamId} onChange={(event) => setMatchForm({ ...matchForm, homeTeamId: event.target.value })} required><option value="">Elegir equipo</option>{teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}</select></label>
                            <label>Equipo visitante<select value={matchForm.awayTeamId} onChange={(event) => setMatchForm({ ...matchForm, awayTeamId: event.target.value })} required><option value="">Elegir equipo</option>{teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}</select></label>
                            <label>Goles local<input type="number" min="0" max="99" value={matchForm.homeScore} onChange={(event) => setMatchForm({ ...matchForm, homeScore: event.target.value })} /></label>
                            <label>Goles visitante<input type="number" min="0" max="99" value={matchForm.awayScore} onChange={(event) => setMatchForm({ ...matchForm, awayScore: event.target.value })} /></label>
                            <label className="admin-form__wide">Cancha o lugar (opcional)<input value={matchForm.venue} onChange={(event) => setMatchForm({ ...matchForm, venue: event.target.value })} maxLength="160" /></label>
                            <label className="admin-form__wide">Notas internas (no se muestran al público)<textarea rows="2" value={matchForm.notes} onChange={(event) => setMatchForm({ ...matchForm, notes: event.target.value })} maxLength="500" /></label>
                            <div className="admin-form__wide admin-form__buttons"><button className="admin-button" disabled={busy || teams.length < 2}>{busy ? 'Guardando…' : editingMatchId ? 'Guardar cambios' : 'Agregar partido'}</button>{editingMatchId && <button type="button" className="admin-button admin-button--secondary" onClick={() => { setEditingMatchId(''); setMatchForm({ ...blankMatch, homeTeamId: teams[0]?.id || '', awayTeamId: teams[1]?.id || '' }) }}>Cancelar edición</button>}</div>
                        </form>
                    </section>

                    <section className="admin-card">
                        <h2>Partidos cargados ({matches.length})</h2>
                        {matches.length === 0 ? <p>Todavía no hay partidos. Usá el formulario para agregar el primero.</p> : <ul className="admin-list admin-match-list">{matches.map((match) => <li key={match.id}>
                            <span><strong>{match.homeTeamName || teams.find((team) => team.id === match.homeTeamId)?.name || 'Equipo'} {match.status === 'finished' ? `${match.homeScore}–${match.awayScore}` : 'vs.'} {match.awayTeamName || teams.find((team) => team.id === match.awayTeamId)?.name || 'Equipo'}</strong><small>{match.round} · {match.date}{match.time ? ` · ${match.time}` : ''} · {match.status}</small></span>
                            <span className="admin-row-actions"><button onClick={() => editMatch(match)}>Editar</button><button className="danger" onClick={() => removeRecord(`/api/admin/matches/${match.id}`, 'el partido')}>Borrar</button></span>
                        </li>)}</ul>}
                    </section>
                </div>}
            </div>
        </main>
    )
}
