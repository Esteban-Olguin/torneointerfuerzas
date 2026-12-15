import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export default function Privacy() {
  return (
    <section id="privacySection" className="privacy-section">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-10">
            <motion.div
              className="privacy-header text-center"
              initial={{ opacity: 0, y: -30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="privacy-eyebrow text-uppercase">Tus datos personales</span>
              <h1 className="privacy-title">Política de privacidad</h1>
              <p className="privacy-subtitle">Actualizada el 30 de noviembre de 2026</p>
              <div className="privacy-divider"><span /><span className="privacy-divider-star">✦</span><span /></div>
            </motion.div>

            <motion.div
              className="privacy-content"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
            >
              <div className="privacy-card">
                <h2>1. Alcance y responsable</h2>
                <p>
                  Esta Política describe cómo el equipo que opera Torneo Interfuerzas – Copa Chots
                  recopila, utiliza, conserva y protege los datos personales que se proporcionan a
                  través de este sitio. Se aplica al formulario de contacto y, si se habilitan,
                  también a las funciones de inscripción y compra de participaciones.
                </p>
                <p>
                  Para consultas o solicitudes sobre tus datos, podés comunicarte mediante el
                  <Link to="/" state={{ scrollTo: "contactSection" }}> formulario de contacto</Link>.
                </p>
              </div>

              <div className="privacy-card">
                <h2>2. Datos que podemos recopilar</h2>
                <p>Los datos dependen de la función que utilices:</p>
                <ul>
                  <li>
                    <strong>Consultas:</strong> nombre, correo electrónico y contenido del mensaje
                    que ingresás en el formulario.
                  </li>
                  <li>
                    <strong>Inscripciones o compras, si están habilitadas:</strong> nombre, correo,
                    teléfono, cantidad solicitada, identificador de la operación, estado del pago y
                    participaciones o números asignados.
                  </li>
                  <li>
                    <strong>Datos técnicos:</strong> información básica que el navegador y los
                    proveedores de infraestructura puedan transmitir para cargar y proteger el sitio.
                  </li>
                </ul>
                <p>
                  El sitio no solicita los números completos de tarjetas ni códigos de seguridad.
                  Cuando se habilita el pago, los datos de pago se ingresan directamente en la
                  plataforma del proveedor de pagos.
                </p>
              </div>

              <div className="privacy-card">
                <h2>3. Para qué usamos los datos</h2>
                <p>La información se utiliza únicamente en la medida necesaria para:</p>
                <ul>
                  <li>Recibir, responder y dar seguimiento a consultas.</li>
                  <li>Gestionar inscripciones y participaciones en actividades publicadas.</li>
                  <li>Procesar y confirmar pagos, y asignar participaciones cuando corresponda.</li>
                  <li>Enviar comunicaciones relacionadas con una consulta, inscripción o compra.</li>
                  <li>Mantener la seguridad, prevenir usos abusivos y resolver incidencias.</li>
                  <li>Cumplir obligaciones legales o atender reclamos relacionados.</li>
                </ul>
                <p>
                  No utilizamos los datos de una consulta para venderlos ni para enviar publicidad de
                  terceros.
                </p>
              </div>

              <div className="privacy-card">
                <h2>4. Servicios que intervienen</h2>
                <p>
                  Para que ciertas funciones operen, los datos necesarios pueden procesarse mediante
                  proveedores tecnológicos:
                </p>
                <ul>
                  <li>
                    <strong>Firebase / Firestore:</strong> almacenamiento de consultas y, si se
                    habilitan compras, de los datos necesarios para administrar órdenes y
                    participaciones. Consultá la
                    {" "}<a href="https://firebase.google.com/support/privacy" target="_blank" rel="noreferrer">política de privacidad de Firebase</a>.
                  </li>
                  <li>
                    <strong>EmailJS:</strong> envío de un aviso por correo para que el equipo pueda
                    responder consultas. Consultá la
                    {" "}<a href="https://www.emailjs.com/legal/privacy-policy/" target="_blank" rel="noreferrer">política de privacidad de EmailJS</a>.
                  </li>
                  <li>
                    <strong>Mercado Pago:</strong> si se habilitan pagos en línea, procesa la
                    transacción en su propio entorno y aplica sus condiciones y política de
                    privacidad.
                  </li>
                  <li>
                    <strong>Google Fonts:</strong> el sitio solicita tipografías a Google. Esa
                    conexión puede transmitir datos técnicos, como la dirección IP. Consultá la
                    {" "}<a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">política de privacidad de Google</a>.
                  </li>
                </ul>
                <p>
                  Estos proveedores reciben los datos necesarios para prestar sus servicios y los
                  procesan de acuerdo con sus propias condiciones. No autorizamos que se utilicen
                  para fines distintos de los que correspondan a esos servicios.
                </p>
              </div>

              <div className="privacy-card">
                <h2>5. Almacenamiento del navegador</h2>
                <p>
                  El sitio no utiliza actualmente cookies de analítica o publicidad. Si iniciás una
                  compra, el navegador puede guardar temporalmente durante la sesión una referencia y
                  los datos ingresados en el formulario para evitar solicitudes duplicadas. Podés
                  cerrar la pestaña para finalizar esa sesión; borrar los datos del navegador no
                  cancela una operación que ya haya sido enviada al servidor o al proveedor de pagos.
                </p>
              </div>

              <div className="privacy-card">
                <h2>6. Comunicación y conservación</h2>
                <p>
                  No vendemos tus datos personales. Solo se comunican a los proveedores necesarios
                  para las funciones descritas, cuando existe una obligación legal o cuando resulte
                  necesario para gestionar una solicitud, operación o reclamo.
                </p>
                <p>
                  Conservamos la información durante el tiempo necesario para responder consultas,
                  administrar las actividades y operaciones relacionadas, y atender obligaciones o
                  reclamos. Luego podrá eliminarse o conservarse de forma limitada cuando exista un
                  motivo legal u operativo legítimo para hacerlo.
                </p>
              </div>

              <div className="privacy-card">
                <h2>7. Seguridad</h2>
                <p>
                  Aplicamos medidas técnicas y organizativas razonables para proteger la información
                  contra acceso, modificación, pérdida o divulgación no autorizados. Ningún sistema
                  conectado a Internet puede garantizar seguridad absoluta; por eso, te pedimos que
                  no incluyas contraseñas, datos de tarjetas ni información sensible en el formulario
                  de contacto.
                </p>
              </div>

              <div className="privacy-card">
                <h2>8. Tus derechos</h2>
                <p>
                  De acuerdo con la normativa argentina de protección de datos personales, podés
                  solicitar acceso a tus datos y, cuando corresponda, pedir su actualización,
                  rectificación o supresión. Para hacerlo, escribinos mediante el formulario e
                  indicá el correo usado y qué solicitud querés realizar. Podemos pedir información
                  razonable para verificar que la solicitud provenga de la persona titular.
                </p>
                <p>
                  Si considerás que tu solicitud no fue atendida, podés consultar o reclamar ante la
                  Agencia de Acceso a la Información Pública (AAIP), autoridad de control en la
                  materia.
                </p>
                <a href="https://www.argentina.gob.ar/aaip/datospersonales/derechos" target="_blank" rel="noreferrer">
                  Información oficial sobre tus derechos
                </a>
                <br />
                <Link to="/" state={{ scrollTo: "contactSection" }}>Ir al formulario de contacto</Link>
              </div>

              <div className="privacy-card">
                <h2>9. Menores de edad</h2>
                <p>
                  Cada actividad puede establecer requisitos de edad. Si sus bases permiten la
                  participación de una persona menor de edad, deberán cumplirse las autorizaciones
                  y condiciones que allí se indiquen. No envíes datos de menores fuera de esos casos
                  ni sin la intervención de su madre, padre o representante cuando corresponda.
                </p>
              </div>

              <div className="privacy-card">
                <h2>10. Cambios en esta política</h2>
                <p>
                  Podemos actualizar esta Política cuando cambien las funciones del sitio, los
                  proveedores utilizados o los requisitos aplicables. La versión vigente se publicará
                  en esta página con su fecha de actualización.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
