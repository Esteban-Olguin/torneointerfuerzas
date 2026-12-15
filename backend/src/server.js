import 'dotenv/config'
import express from 'express'
import rateLimit from 'express-rate-limit'
import { z } from 'zod'
import { createHash, randomInt, randomUUID } from 'node:crypto'
import { MercadoPagoConfig, Payment, Preference, WebhookSignatureValidator } from 'mercadopago'
import { FieldValue, getFirestore } from 'firebase-admin/firestore'
import { getApps, initializeApp, applicationDefault } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { registerTournamentRoutes } from './tournamentRoutes.js'

const app = express()
const port = Number(process.env.PORT ?? 3001)
const host = process.env.HOST ?? '127.0.0.1'
const liveMode = process.env.MP_MODE === 'production'
const paymentMode = process.env.MP_MODE
const saleEnabled = process.env.RAFFLE_ENABLED === 'true'
const localTestHost = ['127.0.0.1', 'localhost'].includes(host)
const firestoreEmulator = Boolean(process.env.FIRESTORE_EMULATOR_HOST)
const firestoreWriteReady = paymentMode === 'production'
  ? !firestoreEmulator && process.env.ALLOW_FIREBASE_WRITES === 'true'
  : firestoreEmulator || process.env.ALLOW_FIREBASE_WRITES === 'true'

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT debe ser un número entero entre 1 y 65535.')
}
if (!['test', 'production'].includes(paymentMode)) {
  throw new Error('MP_MODE debe ser "test" o "production".')
}
if (liveMode && firestoreEmulator) {
  throw new Error('El modo de producción no puede conectarse al emulador de Firestore.')
}

const parsePriceTable = () => {
  try {
    const value = JSON.parse(process.env.RAFFLE_PRICE_TABLE ?? '{}')
    if (!value || Array.isArray(value) || typeof value !== 'object') return {}
    return Object.fromEntries(Object.entries(value).filter(([quantity, price]) =>
      /^\d+$/.test(quantity) && Number(quantity) >= 1 && Number(quantity) <= 100 &&
      Number.isSafeInteger(price) && price > 0,
    ))
  } catch {
    return {}
  }
}

// Precio de interfaz de prueba solamente; en producción siempre se requiere una tabla explícita.
const localTestPrices = paymentMode === 'test' && process.env.NODE_ENV !== 'production' && localTestHost ? { 1: 10 } : {}
const priceTable = { ...localTestPrices, ...parsePriceTable() }
const publicUrlsReady = Boolean(process.env.PUBLIC_APP_URL?.startsWith('https://')) &&
  Boolean(process.env.PUBLIC_API_URL?.startsWith('https://'))
const paymentCredentialsReady = Boolean(liveMode ? process.env.MP_ACCESS_TOKEN : process.env.MP_TEST_ACCESS_TOKEN)
const testAccountsReady = liveMode || (
  /^\d+$/.test(process.env.MP_TEST_SELLER_ID ?? '') &&
  /^\d+$/.test(process.env.MP_TEST_BUYER_ID ?? '')
)
const productionRequirementsReady = !liveMode || (
  process.env.NODE_ENV === 'production' &&
  !localTestHost &&
  process.env.FIREBASE_PROJECT_ID &&
  process.env.ALLOW_FIREBASE_WRITES === 'true'
)
const readyForSales = saleEnabled && Object.keys(priceTable).length > 0 &&
  paymentCredentialsReady &&
  testAccountsReady &&
  Boolean(process.env.MP_WEBHOOK_SECRET) &&
  publicUrlsReady && firestoreWriteReady && productionRequirementsReady

const firebaseAdminApp = () => {
  if (!getApps().length) {
    initializeApp({
      ...(process.env.FIRESTORE_EMULATOR_HOST ? {} : { credential: applicationDefault() }),
      projectId: process.env.FIREBASE_PROJECT_ID || 'copa-chots',
    })
  }
  return getApps()[0]
}

const database = () => getFirestore(firebaseAdminApp())

const mercadoPago = () => {
  const accessToken = liveMode ? process.env.MP_ACCESS_TOKEN : process.env.MP_TEST_ACCESS_TOKEN
  if (!accessToken) throw new Error(`Falta configurar el access token de Mercado Pago para ${paymentMode}.`)
  return new MercadoPagoConfig({ accessToken, options: { timeout: 8000 } })
}

app.disable('x-powered-by')
app.set('trust proxy', process.env.TRUST_PROXY === 'true' ? 1 : false)
app.use(express.json({ limit: '10kb' }))
app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_request, response) => response.status(429).json({ error: 'Demasiadas solicitudes. Esperá un momento y volvé a intentar.' }),
}))

app.get('/api/health', (_request, response) => {
  response.status(200).json({ status: 'ok', service: 'copa-chots-api' })
})

app.get('/api/raffle-config', (_request, response) => {
  response.json({
    enabled: readyForSales,
    mode: paymentMode,
    currency: 'ARS',
    quantities: Object.entries(priceTable).map(([quantity, amount]) => ({ quantity: Number(quantity), amount })),
  })
})

const authorizeTournamentAdmin = async (request, response, next) => {
  try {
    const token = request.get('authorization')?.match(/^Bearer\s+(.+)$/i)?.[1]
    if (!token) return response.status(401).json({ error: 'Iniciá sesión para continuar.' })
    const decoded = await getAuth(firebaseAdminApp()).verifyIdToken(token)
    const allowedEmails = (process.env.TOURNAMENT_ADMIN_EMAILS ?? '')
      .split(',').map((email) => email.trim().toLowerCase()).filter(Boolean)
    const email = decoded.email?.toLowerCase()
    if (!email || !decoded.email_verified || !allowedEmails.includes(email)) {
      return response.status(403).json({ error: 'Esta cuenta no tiene permiso para administrar el torneo.' })
    }
    request.tournamentAdmin = { uid: decoded.uid, email }
    return next()
  } catch {
    return response.status(401).json({ error: 'La sesión venció. Volvé a iniciar sesión.' })
  }
}

registerTournamentRoutes(app, { database, authorizeTournamentAdmin })

const buyerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(6).max(30),
  quantity: z.number().int().min(1).max(100),
}).strict()

app.post('/api/create-preference', rateLimit({
  windowMs: 60_000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_request, response) => response.status(429).json({ error: 'Se iniciaron varios intentos. Esperá un minuto y volvé a intentar.' }),
}), async (request, response, next) => {
  try {
    if (!readyForSales) return response.status(503).json({ error: 'La compra todavía no está disponible.' })
    const parsed = buyerSchema.safeParse(request.body)
    if (!parsed.success) return response.status(400).json({ error: 'Revisá los datos ingresados.' })
    const idempotencyKey = request.get('idempotency-key')
    if (!idempotencyKey || !/^[\w-]{16,100}$/.test(idempotencyKey)) {
      return response.status(400).json({ error: 'Falta una clave de operación válida. Actualizá la página e intentá de nuevo.' })
    }
    const { name, email, phone, quantity } = parsed.data
    const amount = priceTable[String(quantity)]
    if (!amount) return response.status(400).json({ error: 'Esa cantidad no está habilitada.' })

    const db = database()
    const requestHash = createHash('sha256').update(JSON.stringify({ name, email, phone, quantity, amount })).digest('hex')
    const idempotencyRef = db.collection('raffleIdempotency').doc(createHash('sha256').update(idempotencyKey).digest('hex'))
    const existingKey = await idempotencyRef.get()
    let orderId = existingKey.exists ? existingKey.get('orderId') : null
    if (orderId) {
      if (existingKey.get('requestHash') !== requestHash) {
        return response.status(409).json({ error: 'La clave de compra ya se usó con otros datos. Actualizá la página.' })
      }
      const order = await db.collection('raffleOrders').doc(orderId).get()
      const checkoutUrl = order.get('checkoutUrl')
      if (checkoutUrl) return response.status(200).json({ orderId, checkoutUrl })
    }

    orderId ??= randomUUID()
    const orderRef = db.collection('raffleOrders').doc(orderId)
    if (!existingKey.exists) {
      await db.runTransaction(async (transaction) => {
        const keySnapshot = await transaction.get(idempotencyRef)
        if (keySnapshot.exists) throw Object.assign(new Error('IDEMPOTENCY_CONFLICT'), { status: 409 })
        transaction.create(orderRef, {
          buyer: { name, email, phone },
          quantity,
          amount,
          currency: 'ARS',
          status: 'pending',
          paymentStatus: 'pending',
          assignedNumbers: [],
          createdAt: FieldValue.serverTimestamp(),
        })
        transaction.create(idempotencyRef, { orderId, requestHash, createdAt: FieldValue.serverTimestamp() })
      })
    }

    const appUrl = process.env.PUBLIC_APP_URL.replace(/\/$/, '')
    const apiUrl = process.env.PUBLIC_API_URL.replace(/\/$/, '')
    const preference = await new Preference(mercadoPago()).create({
      body: {
        items: [{ id: 'rifa-numero', title: `Números Copa Chots (${quantity})`, quantity: 1, unit_price: amount, currency_id: 'ARS' }],
        external_reference: orderId,
        payer: { name, email },
        back_urls: {
          success: `${appUrl}/comprar?order=${orderId}`,
          failure: `${appUrl}/comprar?order=${orderId}`,
          pending: `${appUrl}/comprar?order=${orderId}`,
        },
        auto_return: 'approved',
        notification_url: `${apiUrl}/api/webhook`,
      },
      requestOptions: { idempotencyKey: orderId },
    })
    // Checkout Pro Preferences test purchases use the test seller's init_point
    // together with a test buyer account and test payment data.
    const checkoutUrl = preference.init_point
    if (!checkoutUrl) throw new Error(`Mercado Pago no devolvió una URL de checkout para ${paymentMode}.`)
    await orderRef.update({ preferenceId: preference.id, checkoutUrl, updatedAt: FieldValue.serverTimestamp() })
    return response.status(201).json({ orderId, checkoutUrl })
  } catch (error) {
    if (error.message === 'IDEMPOTENCY_CONFLICT') return response.status(409).json({ error: 'La operación ya está siendo procesada. Reintentá en unos segundos.' })
    next(error)
  }
})

app.get('/api/payment-status/:orderId', async (request, response, next) => {
  try {
    if (!/^[0-9a-f-]{36}$/i.test(request.params.orderId)) return response.status(404).json({ error: 'No encontramos esa compra.' })
    const snapshot = await database().collection('raffleOrders').doc(request.params.orderId).get()
    if (!snapshot.exists) return response.status(404).json({ error: 'No encontramos esa compra.' })
    const order = snapshot.data()
    return response.json({ orderId: snapshot.id, status: order.status, paymentStatus: order.paymentStatus, assignedNumbers: order.assignedNumbers ?? [] })
  } catch (error) {
    next(error)
  }
})

const createRandomCandidates = (count) => {
  const values = new Set()
  while (values.size < count) values.add(String(randomInt(0, 10_000)).padStart(4, '0'))
  return [...values]
}

const confirmApprovedPayment = async (payment) => {
  const orderId = payment.external_reference
  if (!orderId || !/^[0-9a-f-]{36}$/i.test(orderId)) return
  const db = database()
  const orderRef = db.collection('raffleOrders').doc(orderId)
  const orderSnapshot = await orderRef.get()
  if (!orderSnapshot.exists) return
  const order = orderSnapshot.data()
  if (order.status === 'needs_refund') return
  // Un webhook tardío de otro estado no debe revertir una compra ya asignada.
  if (order.assignedNumbers?.length) return
  // Preferences test purchases use the test seller's init_point and may report
  // live_mode=true. Identify that test flow by the configured test accounts.
  const paymentAccountsMatch = liveMode
    ? payment.live_mode === true
    : String(payment.collector_id) === process.env.MP_TEST_SELLER_ID &&
      String(payment.payer?.id) === process.env.MP_TEST_BUYER_ID &&
      String(payment.collector_id) !== String(payment.payer?.id)
  if (!paymentAccountsMatch) {
    await orderRef.update({ paymentStatus: 'environment_mismatch', updatedAt: FieldValue.serverTimestamp() })
    return
  }
  if (Number(payment.transaction_amount) !== order.amount || payment.currency_id !== order.currency) {
    await orderRef.update({ paymentStatus: 'amount_mismatch', updatedAt: FieldValue.serverTimestamp() })
    return
  }
  if (payment.status !== 'approved') {
    await orderRef.update({ status: payment.status === 'pending' ? 'pending' : 'payment_not_approved', paymentStatus: payment.status ?? 'unknown', updatedAt: FieldValue.serverTimestamp() })
    return
  }
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const candidates = createRandomCandidates(Math.min(500, Math.max(120, order.quantity * 3)))
    const refs = candidates.map((number) => db.collection('raffleNumbers').doc(number))
    const assigned = await db.runTransaction(async (transaction) => {
      const [currentOrder, ...numberSnapshots] = await transaction.getAll(orderRef, ...refs)
      const current = currentOrder.data()
      if (!currentOrder.exists) return null
      if (current.assignedNumbers?.length) return current.assignedNumbers
      const available = numberSnapshots.filter((snapshot) => !snapshot.exists).slice(0, order.quantity)
      if (available.length < order.quantity) return null
      const numbers = available.map((snapshot) => snapshot.id).sort()
      for (const number of numbers) {
        transaction.create(db.collection('raffleNumbers').doc(number), {
          orderId,
          paymentId: String(payment.id),
          assignedAt: FieldValue.serverTimestamp(),
        })
      }
      transaction.update(orderRef, {
        paymentId: String(payment.id),
        paymentStatus: 'approved',
        status: 'paid',
        assignedNumbers: numbers,
        updatedAt: FieldValue.serverTimestamp(),
      })
      return numbers
    })
    if (assigned) return
  }
  await orderRef.update({ paymentId: String(payment.id), paymentStatus: 'approved', status: 'needs_refund', updatedAt: FieldValue.serverTimestamp() })
}

app.post('/api/webhook', async (request, response, next) => {
  try {
    const dataId = request.query['data.id'] ?? request.query.id
    if (!process.env.MP_WEBHOOK_SECRET) return response.sendStatus(503)
    WebhookSignatureValidator.validate({
      xSignature: request.get('x-signature'),
      xRequestId: request.get('x-request-id'),
      dataId: String(dataId ?? ''),
      secret: process.env.MP_WEBHOOK_SECRET,
      toleranceSeconds: 300,
    })
    const type = request.query.type ?? request.body?.type
    if (type !== 'payment' || !/^\d+$/.test(String(dataId ?? ''))) return response.sendStatus(200)
    const payment = await new Payment(mercadoPago()).get({ id: String(dataId) })
    await confirmApprovedPayment(payment)
    return response.sendStatus(200)
  } catch (error) {
    if (error.name === 'InvalidWebhookSignatureError') return response.sendStatus(401)
    next(error)
  }
})

app.use('/api', (_request, response) => {
  response.status(404).json({ error: 'Ruta de API no encontrada.' })
})

app.use((error, _request, response, next) => {
  if (response.headersSent) return next(error)
  console.error('Error de API:', error.name)
  const status = error.status === 413 ? 413 : error.status === 400 ? 400 : error.status === 409 ? 409 : 500
  response.status(status).json({
    error: status === 413 ? 'El cuerpo de la solicitud supera el tamaño permitido.' :
      status === 400 ? 'La solicitud no tiene un JSON válido.' :
        status === 409 ? 'La operación ya se está procesando.' : 'Ocurrió un error interno.',
  })
})

const server = app.listen(port, host, () => {
  console.log(`API local escuchando en http://${host}:${port}`)
})

server.on('error', (error) => {
  console.error('No se pudo iniciar la API local:', error.message)
  process.exitCode = 1
})
