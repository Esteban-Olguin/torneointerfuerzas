# Backend Copa Chots

API Node.js independiente del frontend. La API conserva la autoridad sobre los importes, las órdenes, el estado del pago y la asignación de números.

## Estado de la integración

La integración implementa Checkout Pro: el backend crea una preferencia, el comprador paga en Mercado Pago y un webhook firmado verifica el pago antes de asignar números. La vuelta del navegador por sí sola nunca confirma una compra.

La plantilla `production.env.example` habilita el modo productivo del código, con la venta apagada por defecto. Para abrir ventas requiere un Access Token de producción, secreto de webhook, URLs públicas HTTPS, Firestore del proyecto del organizador y una tabla de precios explícita. El precio local ARS 10 no se incorpora a producción. No configures `RAFFLE_ENABLED=true` hasta que el titular de la cuenta confirme el precio, la cuenta receptora y la disponibilidad del sitio.

En Mercado Pago, la cuenta debe pertenecer al organizador que recibirá y administrará los cobros. Creá una aplicación en Tus integraciones y elegí Checkout Pro. Para habilitar producción, el titular de esa cuenta activa las credenciales productivas en el panel y configura notificaciones de pagos para `PUBLIC_API_URL/api/webhook`; guardá el secreto de firma en `MP_WEBHOOK_SECRET`. El Access Token es un secreto del backend y nunca debe exponerse al navegador.

## Ejecutar localmente

Desde `backend/`:

```powershell
# Terminal 1: Firestore aislado (no modifica copa-chots)
npm run emulators

# Terminal 2: API
npm run dev
```

El health check local está en `http://127.0.0.1:3001/api/health`. Vite reenvía las rutas `/api` al servidor cuando se ejecuta el frontend.

Antes de iniciar la API local, copiá `.env.example` a `.env` dentro de `backend/`. La configuración de producción se carga como secretos y variables en el hosting; no copies el archivo de producción a Git.

Mercado Pago necesita volver a una URL con dominio y HTTPS y enviar notificaciones a una URL pública; `localhost` no recibe webhooks. En producción, el hosting debe enrutar `/api/*` al backend con el mismo dominio del frontend o configurarse un proxy equivalente. Firestore debe tener las reglas de acceso ya revisadas para que solo el Admin SDK del servidor pueda modificar órdenes y números.

## Contrato de compra

- `GET /api/raffle-config`: cantidades/precios que el backend habilitó.
- `POST /api/create-preference`: nombre, email, teléfono y cantidad; requiere `Idempotency-Key`. El cliente nunca envía el importe.
- `GET /api/payment-status/:orderId`: estado consultado al backend; la URL de retorno no confirma el pago.
- `POST /api/webhook`: valida `x-signature`, consulta el pago a Mercado Pago y asigna números al confirmar monto y moneda.

## Panel propio de partidos

El calendario y su administración usan las colecciones `tournament`, `tournamentTeams` y `tournamentMatches` de Firestore. El acceso a escritura pasa por el backend y requiere iniciar sesión con Firebase Authentication. La API valida el token de Firebase, exige correo verificado y compara el correo con `TOURNAMENT_ADMIN_EMAILS`; las reglas de Firestore del navegador pueden seguir bloqueadas.

Para habilitar el panel:

1. En Firebase Console, abrí **Authentication → Sign-in method** y activá **Correo electrónico/contraseña**.
2. En **Authentication → Users**, agregá la cuenta de administración y verificá su correo.
3. En el `.env` del backend local, o en las variables privadas del hosting, configurá `TOURNAMENT_ADMIN_EMAILS` con ese correo. Para varios administradores, separalos con coma.
4. Reiniciá el backend e ingresá en `/admin`.

La ruta pública `/api/calendar` solo lee los datos y calcula la tabla a partir de los partidos finalizados con sistema 3 puntos por victoria y 1 por empate. Desde `/admin` se editan los datos generales, equipos, fechas, horarios, estados y resultados. Los datos que ya estaban en Copa Fácil se deben cargar en el panel; no se importan solos.

Las órdenes se guardan en `raffleOrders`, las claves de reintento en `raffleIdempotency` y los números asignados en `raffleNumbers`. La asignación es transaccional y cada número se representa como un documento de cuatro dígitos. El código no crea colecciones ni datos hasta que se inicia un checkout o se procesa un webhook con la configuración habilitada.
