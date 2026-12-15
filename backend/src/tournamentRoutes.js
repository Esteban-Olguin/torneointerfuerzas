import { randomUUID } from 'node:crypto'
import { FieldValue } from 'firebase-admin/firestore'
import { z } from 'zod'

const tournamentSchema = z.object({
  title: z.string().trim().min(2).max(100),
  description: z.string().trim().max(1200).default(''),
  organizer: z.string().trim().max(120).default(''),
  location: z.string().trim().max(160).default(''),
  startDate: z.string().regex(/^$|^\d{4}-\d{2}-\d{2}$/).default(''),
  endDate: z.string().regex(/^$|^\d{4}-\d{2}-\d{2}$/).default(''),
})

const teamSchema = z.object({
  name: z.string().trim().min(2).max(80),
  shortName: z.string().trim().max(20).default(''),
}).strict()

const matchSchema = z.object({
  round: z.string().trim().min(1).max(80),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^$|^\d{2}:\d{2}$/).default(''),
  homeTeamId: z.string().uuid(),
  awayTeamId: z.string().uuid(),
  homeScore: z.number().int().min(0).max(99).nullable().default(null),
  awayScore: z.number().int().min(0).max(99).nullable().default(null),
  status: z.enum(['scheduled', 'finished', 'postponed', 'cancelled']).default('scheduled'),
  venue: z.string().trim().max(160).default(''),
  notes: z.string().trim().max(500).default(''),
}).strict().refine((match) => match.homeTeamId !== match.awayTeamId, {
  message: 'Un equipo no puede jugar contra sí mismo.',
}).refine((match) => match.status !== 'finished' || (match.homeScore !== null && match.awayScore !== null), {
  message: 'Cargá los dos goles para marcar el partido como finalizado.',
})

const validationError = (result) => ({
  error: result.error.issues[0]?.message || 'Revisá los datos ingresados.',
})

const asPlainDocument = (snapshot) => ({ id: snapshot.id, ...snapshot.data() })

const buildStandings = (teams, matches) => {
  const rows = new Map(teams.map((team) => [team.id, {
    teamId: team.id,
    name: team.name,
    played: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    points: 0,
  }]))

  for (const match of matches) {
    if (match.status !== 'finished' || match.homeScore == null || match.awayScore == null) continue
    const home = rows.get(match.homeTeamId)
    const away = rows.get(match.awayTeamId)
    if (!home || !away) continue
    home.played += 1
    away.played += 1
    home.goalsFor += match.homeScore
    home.goalsAgainst += match.awayScore
    away.goalsFor += match.awayScore
    away.goalsAgainst += match.homeScore
    if (match.homeScore > match.awayScore) {
      home.wins += 1; home.points += 3; away.losses += 1
    } else if (match.homeScore < match.awayScore) {
      away.wins += 1; away.points += 3; home.losses += 1
    } else {
      home.draws += 1; away.draws += 1; home.points += 1; away.points += 1
    }
  }

  return [...rows.values()].map((row) => ({ ...row, goalDifference: row.goalsFor - row.goalsAgainst }))
    .sort((a, b) => b.points - a.points || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor || a.name.localeCompare(b.name, 'es'))
    .map((row, index) => ({ ...row, position: index + 1 }))
}

export function registerTournamentRoutes(app, { database, authorizeTournamentAdmin }) {
  const tournamentRef = () => database().collection('tournament').doc('settings')
  const teamsRef = () => database().collection('tournamentTeams')
  const matchesRef = () => database().collection('tournamentMatches')

  app.get('/api/calendar', async (_request, response, next) => {
    try {
      const [tournamentSnapshot, teamSnapshot, matchSnapshot] = await Promise.all([
        tournamentRef().get(), teamsRef().get(), matchesRef().get(),
      ])
      const tournament = tournamentSnapshot.exists ? tournamentSnapshot.data() : {
        title: 'El Nocturno',
        parent: 'Torneo Interfuerzas',
        description: 'Calendario oficial de partidos de El Nocturno.',
        organizer: '', location: '', startDate: '', endDate: '',
      }
      const teams = teamSnapshot.docs.map(asPlainDocument).filter((team) => team.active !== false)
      const teamNames = new Map(teams.map((team) => [team.id, team.name]))
      const matches = matchSnapshot.docs.map(asPlainDocument)
        .filter((match) => match.status !== 'cancelled')
        .sort((a, b) => `${a.date} ${a.time || ''}`.localeCompare(`${b.date} ${b.time || ''}`))
        .map((match) => ({
          id: match.id,
          round: match.round,
          date: match.date,
          time: match.time,
          homeTeamId: match.homeTeamId,
          awayTeamId: match.awayTeamId,
          homeScore: match.homeScore,
          awayScore: match.awayScore,
          status: match.status,
          venue: match.venue,
          homeTeam: teamNames.get(match.homeTeamId) || match.homeTeamName || 'Equipo',
          awayTeam: teamNames.get(match.awayTeamId) || match.awayTeamName || 'Equipo',
        }))
      response.set('Cache-Control', 'public, max-age=30, s-maxage=60, stale-while-revalidate=300')
      return response.json({
        tournament: {
          title: tournament.title || 'El Nocturno',
          parent: tournament.parent || 'Torneo Interfuerzas',
          description: tournament.description || '',
          organizer: tournament.organizer || '',
          location: tournament.location || '',
          startDate: tournament.startDate || '',
          endDate: tournament.endDate || '',
        },
        teams: teams.map(({ id, name, shortName }) => ({ id, name, shortName: shortName || '' })),
        matches,
        standings: buildStandings(teams, matches),
        updatedAt: new Date().toISOString(),
      })
    } catch (error) { next(error) }
  })

  app.get('/api/admin/data', authorizeTournamentAdmin, async (_request, response, next) => {
    try {
      const [tournamentSnapshot, teamSnapshot, matchSnapshot] = await Promise.all([
        tournamentRef().get(), teamsRef().get(), matchesRef().get(),
      ])
      return response.json({
        tournament: tournamentSnapshot.exists ? tournamentSnapshot.data() : {
          title: 'El Nocturno', parent: 'Torneo Interfuerzas', description: '', organizer: '', location: '', startDate: '', endDate: '',
        },
        teams: teamSnapshot.docs.map(asPlainDocument).sort((a, b) => a.name.localeCompare(b.name, 'es')),
        matches: matchSnapshot.docs.map(asPlainDocument).sort((a, b) => `${a.date} ${a.time || ''}`.localeCompare(`${b.date} ${b.time || ''}`)),
      })
    } catch (error) { next(error) }
  })

  app.put('/api/admin/tournament', authorizeTournamentAdmin, async (request, response) => {
    const parsed = tournamentSchema.safeParse(request.body)
    if (!parsed.success) return response.status(400).json(validationError(parsed))
    await tournamentRef().set({
      ...parsed.data,
      parent: 'Torneo Interfuerzas',
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy: request.tournamentAdmin.uid,
    }, { merge: true })
    return response.json({ ok: true })
  })

  app.post('/api/admin/teams', authorizeTournamentAdmin, async (request, response) => {
    const parsed = teamSchema.safeParse(request.body)
    if (!parsed.success) return response.status(400).json(validationError(parsed))
    const ref = teamsRef().doc(randomUUID())
    await ref.create({ ...parsed.data, active: true, createdAt: FieldValue.serverTimestamp(), updatedBy: request.tournamentAdmin.uid })
    return response.status(201).json({ id: ref.id, ...parsed.data, active: true })
  })

  app.put('/api/admin/teams/:teamId', authorizeTournamentAdmin, async (request, response) => {
    const parsed = teamSchema.safeParse(request.body)
    if (!parsed.success) return response.status(400).json(validationError(parsed))
    const ref = teamsRef().doc(request.params.teamId)
    if (!(await ref.get()).exists) return response.status(404).json({ error: 'No encontramos ese equipo.' })
    await ref.update({ ...parsed.data, updatedAt: FieldValue.serverTimestamp(), updatedBy: request.tournamentAdmin.uid })
    return response.json({ ok: true })
  })

  app.delete('/api/admin/teams/:teamId', authorizeTournamentAdmin, async (request, response) => {
    const [teamSnapshot, homeMatches, awayMatches] = await Promise.all([
      teamsRef().doc(request.params.teamId).get(),
      matchesRef().where('homeTeamId', '==', request.params.teamId).limit(1).get(),
      matchesRef().where('awayTeamId', '==', request.params.teamId).limit(1).get(),
    ])
    if (!teamSnapshot.exists) return response.status(404).json({ error: 'No encontramos ese equipo.' })
    if (!homeMatches.empty || !awayMatches.empty) {
      return response.status(409).json({ error: 'Este equipo aparece en partidos. Eliminá o corregí esos partidos antes de borrar el equipo.' })
    }
    await teamSnapshot.ref.delete()
    return response.json({ ok: true })
  })

  const saveMatch = async (request, response, update) => {
    const parsed = matchSchema.safeParse(request.body)
    if (!parsed.success) return response.status(400).json(validationError(parsed))
    const [homeSnapshot, awaySnapshot] = await Promise.all([
      teamsRef().doc(parsed.data.homeTeamId).get(), teamsRef().doc(parsed.data.awayTeamId).get(),
    ])
    if (!homeSnapshot.exists || !awaySnapshot.exists) return response.status(400).json({ error: 'Elegí dos equipos registrados.' })
    const ref = update ? matchesRef().doc(request.params.matchId) : matchesRef().doc(randomUUID())
    if (update && !(await ref.get()).exists) return response.status(404).json({ error: 'No encontramos ese partido.' })
    const values = {
      ...parsed.data,
      homeTeamName: homeSnapshot.get('name'),
      awayTeamName: awaySnapshot.get('name'),
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy: request.tournamentAdmin.uid,
    }
    if (update) await ref.update(values)
    else await ref.create({ ...values, createdAt: FieldValue.serverTimestamp() })
    return response.status(update ? 200 : 201).json({ id: ref.id, ...values, updatedAt: undefined, createdAt: undefined })
  }

  app.post('/api/admin/matches', authorizeTournamentAdmin, (request, response) => saveMatch(request, response, false))
  app.put('/api/admin/matches/:matchId', authorizeTournamentAdmin, (request, response) => saveMatch(request, response, true))
  app.delete('/api/admin/matches/:matchId', authorizeTournamentAdmin, async (request, response) => {
    const ref = matchesRef().doc(request.params.matchId)
    if (!(await ref.get()).exists) return response.status(404).json({ error: 'No encontramos ese partido.' })
    await ref.delete()
    return response.json({ ok: true })
  })
}
