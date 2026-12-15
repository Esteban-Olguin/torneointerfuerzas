import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link, useSearchParams } from 'react-router-dom'

const currency = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })
const apiErrorMessage = (error, fallback) => error instanceof TypeError ? fallback : error.message

export default function BuyNumbersPage() {
  const [searchParams] = useSearchParams()
  const orderId = searchParams.get('order')
  const [config, setConfig] = useState(null)
  const [configError, setConfigError] = useState('')
  const [form, setForm] = useState({ name: '', email: '', phone: '', quantity: '' })
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [orderStatus, setOrderStatus] = useState(null)
  const [statusError, setStatusError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/raffle-config', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('No pudimos cargar las opciones de compra.')
        return response.json().catch(() => ({}))
      })
      .then(setConfig)
      .catch((error) => {
        if (error.name !== 'AbortError') setConfigError(apiErrorMessage(error, 'No pudimos conectar con el sistema de compra. Volvé a intentarlo más tarde.'))
      })
    return () => controller.abort()
  }, [])

  const refreshOrderStatus = useCallback(async () => {
    if (!orderId) return
    try {
      setStatusError('')
      const response = await fetch(`/api/payment-status/${encodeURIComponent(orderId)}`)
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.error || 'No pudimos consultar el estado de la compra.')
      setOrderStatus(result)
    } catch (error) {
      setStatusError(apiErrorMessage(error, 'No pudimos conectar con el sistema de compra. Volvé a intentarlo más tarde.'))
    }
  }, [orderId])

  useEffect(() => {
    const settled = ['paid', 'payment_not_approved', 'needs_refund'].includes(orderStatus?.status)
    if (!orderId || settled) return undefined
    const initialTimeout = window.setTimeout(refreshOrderStatus, 0)
    const intervalId = window.setInterval(refreshOrderStatus, 5000)
    return () => {
      window.clearTimeout(initialTimeout)
      window.clearInterval(intervalId)
    }
  }, [orderId, orderStatus?.status, refreshOrderStatus])

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!config?.enabled) return
    setSubmitting(true)
    setSubmitError('')
    const payload = { ...form, quantity: Number(form.quantity) }
    const payloadKey = JSON.stringify(payload)
    let idempotencyKey = sessionStorage.getItem('raffle-idempotency-key')
    if (sessionStorage.getItem('raffle-idempotency-payload') !== payloadKey || !idempotencyKey) {
      idempotencyKey = crypto.randomUUID()
      sessionStorage.setItem('raffle-idempotency-key', idempotencyKey)
      sessionStorage.setItem('raffle-idempotency-payload', payloadKey)
    }

    try {
      const response = await fetch('/api/create-preference', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
        body: JSON.stringify(payload),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.error || 'No pudimos iniciar el checkout.')
      window.location.assign(result.checkoutUrl)
    } catch (error) {
      setSubmitError(apiErrorMessage(error, 'No pudimos conectar con el sistema de compra. Volvé a intentarlo más tarde.'))
      setSubmitting(false)
    }
  }

  const selectedOption = config?.quantities?.find((option) => String(option.quantity) === form.quantity)

  return (
    <section className="buy-page-section">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <motion.div
              className="buy-page-header text-center"
              initial={{ opacity: 0, y: -24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="buy-page-eyebrow">Compra online</span>
              <h1 className="buy-page-title">Números para participar</h1>
              <p className="buy-page-subtitle" role="status">
                {configError || (config?.enabled
                  ? 'Completá tus datos para continuar al checkout seguro de Mercado Pago.'
                  : 'La compra todavía no está disponible. Volvé a consultar más adelante.')}
              </p>
            </motion.div>

            {orderId ? (
              <div className="purchase-success-section">
                <div className="purchase-success-card text-center">
                  <h2>Estado de tu compra</h2>
                  {!orderStatus && !statusError && <p role="status">Consultando el pago…</p>}
                  {statusError && <p role="alert">{statusError}</p>}
                  {orderStatus && (
                    <>
                      <p role="status">
                        {orderStatus.status === 'paid' ? 'Pago aprobado.' :
                          orderStatus.status === 'needs_refund' ? 'El pago fue recibido y requiere revisión del organizador.' :
                            orderStatus.status === 'payment_not_approved' ? 'El pago no fue aprobado.' :
                              'El pago sigue pendiente de confirmación.'}
                      </p>
                      {orderStatus.assignedNumbers?.length > 0 && (
                        <div className="assigned-numbers">
                          <h3>Tus números</h3>
                          <div className="numbers-grid">
                            {orderStatus.assignedNumbers.map((number) => <span className="number-badge" key={number}>{number}</span>)}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                  <button className="buy-page-btn mt-3" type="button" onClick={refreshOrderStatus}>Actualizar estado</button>
                </div>
              </div>
            ) : config?.quantities?.length > 0 ? (
              <form className="buy-page-form-wrapper" onSubmit={handleSubmit}>
                {!config.enabled && <p className="mb-4" role="status">La compra está pausada mientras se completa la configuración.</p>}
                <div className="mb-3">
                  <label className="form-label" htmlFor="buyer-name">Nombre y apellido</label>
                  <input className="form-control" id="buyer-name" name="name" autoComplete="name" required minLength={2} maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
                </div>
                <div className="mb-3">
                  <label className="form-label" htmlFor="buyer-email">Correo electrónico</label>
                  <input className="form-control" id="buyer-email" name="email" type="email" autoComplete="email" required maxLength={254} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
                </div>
                <div className="mb-3">
                  <label className="form-label" htmlFor="buyer-phone">Teléfono</label>
                  <input className="form-control" id="buyer-phone" name="phone" type="tel" autoComplete="tel" required minLength={6} maxLength={30} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
                </div>
                <div className="mb-4">
                  <label className="form-label" htmlFor="quantity">Cantidad</label>
                  <select className="form-control" id="quantity" required value={form.quantity} onChange={(event) => setForm({ ...form, quantity: event.target.value })}>
                    <option value="" disabled>Elegí una opción</option>
                    {config.quantities.map(({ quantity, amount }) => (
                      <option key={quantity} value={quantity}>{quantity} {quantity === 1 ? 'número' : 'números'} — {currency.format(amount)}</option>
                    ))}
                  </select>
                </div>
                {selectedOption && <div className="purchase-summary mb-4"><h3>Resumen</h3><p>{selectedOption.quantity} {selectedOption.quantity === 1 ? 'número' : 'números'}</p><p>Total: {currency.format(selectedOption.amount)}</p></div>}
                {submitError && <p role="alert">{submitError}</p>}
                <button className="buy-page-btn w-100" type="submit" disabled={submitting || !form.quantity || !config.enabled}>
                  {submitting ? 'Conectando con Mercado Pago…' : config.enabled ? 'Continuar al pago' : 'Checkout de prueba no configurado'}
                </button>
              </form>
            ) : (
              <div className="buy-page-form-wrapper text-center" role="status">
                <p>{configError ? 'La conexión con el sistema de compra no está disponible en este momento.' : 'La compra todavía no está habilitada.'}</p>
              </div>
            )}

            <div className="text-center mt-4">
              <Link className="buy-page-btn" to="/">Volver al inicio</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
