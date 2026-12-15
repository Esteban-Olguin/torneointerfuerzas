import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export default function Terms() {
  return (
    <section id="termsSection" className="terms-section">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-10">
            <motion.div
              className="terms-header text-center"
              initial={{ opacity: 0, y: -30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="terms-eyebrow text-uppercase">Información para participantes</span>
              <h1 className="terms-title">Términos y condiciones</h1>
              <p className="terms-subtitle">Actualizado el 30 de noviembre de 2026</p>
              <div className="terms-divider"><span /><span className="terms-divider-star">✦</span><span /></div>
            </motion.div>

            <motion.div
              className="terms-content"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
            >
              <div className="terms-card">
                <h2>1. Aceptación y alcance</h2>
                <p>
                  Estos Términos y Condiciones regulan el acceso y uso del sitio de Torneo
                  Interfuerzas – Copa Chots y de las funciones que se encuentren disponibles en él.
                  Al navegar por el sitio, enviar una consulta o participar en una actividad,
                  aceptás estas condiciones y las reglas particulares que se publiquen para esa
                  actividad. Si no estás de acuerdo, te pedimos que no utilices las funciones
                  correspondientes.
                </p>
                <p>
                  Cuando una promoción, torneo o evento tenga bases propias, esas bases completan
                  estos términos y prevalecen para los aspectos específicos de dicha actividad.
                </p>
              </div>

              <div className="terms-card">
                <h2>2. Descripción del sitio y sus servicios</h2>
                <p>
                  Copa Chots es una plataforma vinculada a la organización de torneos deportivos,
                  competencias, actividades de entretenimiento, concursos y promociones. Según la
                  disponibilidad del sitio, sus funciones pueden incluir información sobre eventos,
                  formularios de contacto, inscripción o participación, comunicación de resultados y
                  gestión de participaciones.
                </p>
                <p>
                  La publicación de información general no implica que exista un evento abierto ni
                  que una inscripción, compra o participación esté confirmada. Solo se considerarán
                  vigentes las actividades que se anuncien expresamente como disponibles en los
                  canales oficiales de Copa Chots.
                </p>
              </div>

              <div className="terms-card">
                <h2>3. Reglas particulares de cada actividad</h2>
                <p>
                  Antes de inscribirte o participar, revisá las bases publicadas para el evento. Allí
                  se indicarán, según corresponda, quién lo organiza, fechas y horarios, requisitos
                  de participación, cupos, precio y forma de pago, premios, método para determinar
                  resultados, comunicación a las personas ganadoras y modalidad de entrega.
                </p>
                <p>
                  La edad mínima y los requisitos para participar serán los que establezcan las bases
                  de cada actividad. La persona participante es responsable de leerlos y cumplirlos,
                  así como de proporcionar información correcta para su inscripción y contacto.
                </p>
              </div>

              <div className="terms-card">
                <h2>4. Inscripciones, pagos y confirmaciones</h2>
                <p>
                  Si una actividad habilita una inscripción o compra en línea, el sitio mostrará las
                  opciones disponibles y el importe correspondiente antes de iniciar el pago. El
                  procesamiento del pago puede estar a cargo de un proveedor externo, que aplicará
                  sus propias condiciones y medidas de seguridad.
                </p>
                <p>
                  Una redirección de regreso al sitio o una pantalla de pago no constituye por sí
                  sola confirmación de la operación. La participación se considerará confirmada
                  cuando el sistema informe que el pago fue aprobado y registre la participación
                  correspondiente. Cualquier condición sobre cancelaciones, devoluciones o cambios
                  se informará en las bases de la actividad y se aplicará conforme a la normativa
                  vigente.
                </p>
              </div>

              <div className="terms-card">
                <h2>5. Uso aceptable</h2>
                <p>Al utilizar el sitio, te comprometés a:</p>
                <ul>
                  <li>Usarlo de manera lícita, responsable y de acuerdo con estos términos.</li>
                  <li>Ingresar información propia, exacta y actualizada.</li>
                  <li>No suplantar a otra persona ni utilizar sus datos sin autorización.</li>
                  <li>No intentar acceder a sistemas, datos o cuentas sin autorización.</li>
                  <li>No interferir con el funcionamiento, seguridad o disponibilidad del sitio.</li>
                  <li>No copiar ni reutilizar contenidos protegidos sin permiso.</li>
                </ul>
              </div>

              <div className="terms-card">
                <h2>6. Propiedad intelectual</h2>
                <p>
                  El nombre Copa Chots, su identidad visual, logotipos, diseños, textos, imágenes y
                  demás contenidos del sitio pertenecen a sus titulares o se utilizan con la
                  autorización correspondiente. La marca Copa Chots se encuentra registrada ante el
                  Instituto Nacional de la Propiedad Industrial (INPI) de la República Argentina.
                </p>
                <div className="terms-info-box">
                  <span className="terms-info-icon" aria-hidden="true">®</span>
                  <div>
                    <strong>Uso de contenidos</strong>
                    <p>
                      Salvo autorización previa o permiso previsto por la ley, no está permitido
                      reproducir, distribuir, modificar o utilizar estos elementos con fines
                      comerciales.
                    </p>
                  </div>
                </div>
              </div>

              <div className="terms-card">
                <h2>7. Disponibilidad y servicios de terceros</h2>
                <p>
                  Procuramos mantener el sitio disponible y la información actualizada. Sin embargo,
                  pueden producirse interrupciones por mantenimiento, fallas de conexión, incidentes
                  técnicos o circunstancias ajenas a la organización. Algunas funciones dependen de
                  proveedores externos, cuyos servicios se rigen también por sus propios términos.
                </p>
                <p>
                  En la medida permitida por la normativa aplicable, la organización no será
                  responsable por interrupciones o fallas originadas exclusivamente en servicios de
                  terceros o circunstancias fuera de su control. Esta disposición no limita los
                  derechos irrenunciables que pudieran corresponder a las personas usuarias.
                </p>
              </div>

              <div className="terms-card">
                <h2>8. Cambios en el sitio y en estos términos</h2>
                <p>
                  Las funciones del sitio y estos Términos y Condiciones pueden actualizarse para
                  reflejar cambios en los servicios, mejorar la información o cumplir requisitos
                  operativos. La versión vigente estará publicada en esta página con su fecha de
                  actualización. Los cambios en las bases de un evento se comunicarán de acuerdo con
                  las condiciones de esa actividad y la normativa aplicable.
                </p>
              </div>

              <div className="terms-card">
                <h2>9. Legislación aplicable y consultas</h2>
                <p>
                  Estos términos se interpretan conforme a las leyes de la República Argentina. Las
                  controversias se someterán a los tribunales competentes, respetando las normas
                  imperativas de protección al consumidor y cualquier otra regla de jurisdicción que
                  resulte aplicable.
                </p>
                <p>
                  Para realizar una consulta sobre estos términos, podés utilizar el
                  <Link to="/" state={{ scrollTo: "contactSection" }}> formulario de contacto</Link> del sitio.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
