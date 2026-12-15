import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../services/firebaseConfig";
import emailjs from '@emailjs/browser';

// Configuración de EmailJS
const EMAILJS_SERVICE_ID = "service_pvfn4i8";
const EMAILJS_TEMPLATE_ID = "template_b0x82at";
const EMAILJS_PUBLIC_KEY = "P0uJsMxyKSmQcJUNR";

export default function ContactForm() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        message: "",
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState(null);
    const [website, setWebsite] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (website) return;

        const name = formData.name.trim();
        const email = formData.email.trim();
        const message = formData.message.trim();
        if (name.length < 2 || email.length === 0 || message.length < 10) {
            setSubmitStatus("validation-error");
            return;
        }

        setIsSubmitting(true);
        setSubmitStatus(null);

        let results;
        try {
            results = await Promise.allSettled([
                addDoc(collection(db, "contactMessages"), {
                    name,
                    email,
                    message,
                    createdAt: serverTimestamp(),
                    read: false,
                }),
                emailjs.send(
                    EMAILJS_SERVICE_ID,
                    EMAILJS_TEMPLATE_ID,
                    {
                        from_name: name,
                        from_email: email,
                        message,
                    },
                    EMAILJS_PUBLIC_KEY
                ),
            ]);
        } catch (error) {
            console.error("No se pudieron iniciar las operaciones del formulario.", error);
            setSubmitStatus("error");
            setIsSubmitting(false);
            return;
        }
        const [firestoreResult, emailResult] = results;

        if (firestoreResult.status === "fulfilled") {
            setFormData({ name: "", email: "", message: "" });
            if (emailResult.status === "fulfilled") {
                setSubmitStatus("success");
            } else {
                console.error("No se pudo enviar el aviso por correo.", emailResult.reason);
                setSubmitStatus("saved-email-error");
            }
        } else {
            console.error("No se pudo guardar el mensaje de contacto.", firestoreResult.reason);
            if (emailResult.status === "fulfilled") {
                setSubmitStatus("email-only");
            } else {
                console.error("Tampoco se pudo enviar el aviso por correo.", emailResult.reason);
                setSubmitStatus("error");
            }
        }
        setIsSubmitting(false);
    };

    return (
        <section id="contactSection" className="contact-section" aria-label="Formulario de contacto">
            <div className="container">
                <div className="row justify-content-center">
                    {/* Columna centrada */}
                    <div className="col-lg-10">
                        {/* Header centrado */}
                        <motion.div
                            className="contact-header text-center"
                            initial={{ opacity: 0, y: -30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, type: "spring" }}
                            viewport={{ once: true }}
                        >
                            <span className="contact-eyebrow text-uppercase">
                                Contactanos
                            </span>

                            <h2 className="contact-title">
                                ¿Tenés dudas?
                            </h2>

                            <p className="contact-subtitle">
                                Escribinos y te responderemos a la brevedad
                            </p>

                            <div className="contact-divider">
                                <span />
                                <span className="contact-divider-star">✦</span>
                                <span />
                            </div>
                        </motion.div>

                        {/* Formulario */}
                        <motion.div
                            className="contact-form-wrapper"
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.3, type: "spring" }}
                            viewport={{ once: true }}
                        >
                            <form onSubmit={handleSubmit} className="contact-form">
                                <div
                                    aria-hidden="true"
                                    style={{ position: "absolute", left: "-10000px" }}
                                >
                                    <label htmlFor="website">Dejá este campo vacío</label>
                                    <input
                                        id="website"
                                        name="website"
                                        type="text"
                                        tabIndex={-1}
                                        autoComplete="off"
                                        value={website}
                                        onChange={(event) => setWebsite(event.target.value)}
                                    />
                                </div>
                                <div className="row g-4">
                                    {/* Campo Nombre */}
                                    <div className="col-md-6">
                                        <div className="form-group">
                                            <label htmlFor="name" className="form-label">
                                                Nombre
                                            </label>
                                            <input
                                                type="text"
                                                id="name"
                                                name="name"
                                                value={formData.name}
                                                onChange={handleChange}
                                                className="form-control"
                                                placeholder="Tu nombre"
                                                required
                                                minLength="2"
                                                maxLength="100"
                                                autoComplete="name"
                                                disabled={isSubmitting}
                                            />
                                        </div>
                                    </div>

                                    {/* Campo Email */}
                                    <div className="col-md-6">
                                        <div className="form-group">
                                            <label htmlFor="email" className="form-label">
                                                Email
                                            </label>
                                            <input
                                                type="email"
                                                id="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                className="form-control"
                                                placeholder="tucorreo@email.com"
                                                required
                                                maxLength="254"
                                                autoComplete="email"
                                                disabled={isSubmitting}
                                            />
                                        </div>
                                    </div>

                                    {/* Campo Mensaje */}
                                    <div className="col-12">
                                        <div className="form-group">
                                            <label htmlFor="message" className="form-label">
                                                Mensaje
                                            </label>
                                            <textarea
                                                id="message"
                                                name="message"
                                                value={formData.message}
                                                onChange={handleChange}
                                                className="form-control"
                                                placeholder="Escribí tu mensaje acá..."
                                                rows="5"
                                                required
                                                minLength="10"
                                                maxLength="5000"
                                                disabled={isSubmitting}
                                            />
                                        </div>
                                    </div>

                                    {/* Botón de envío */}
                                    <div className="col-12 text-center">
                                        <p className="small text-light mb-3">
                                            Usaremos estos datos para responder tu consulta.{" "}
                                            <Link to="/privacidad" className="text-light text-decoration-underline">
                                                Leé nuestra política de privacidad.
                                            </Link>
                                        </p>
                                        <motion.button
                                            type="submit"
                                            className="contact-btn"
                                            disabled={isSubmitting}
                                            whileHover={{ scale: 1.03 }}
                                            whileTap={{ scale: 0.97 }}
                                        >
                                            {isSubmitting ? (
                                                <>
                                                    <span
                                                        className="spinner-border spinner-border-sm me-2"
                                                        role="status"
                                                        aria-hidden="true"
                                                    />
                                                    Enviando...
                                                </>
                                            ) : (
                                                "Enviar Mensaje"
                                            )}
                                        </motion.button>
                                    </div>

                                    {/* Mensajes de estado */}
                                    {(submitStatus === "success" || submitStatus === "saved-email-error") && (
                                        <div className="col-12">
                                            <motion.div
                                                className="contact-alert contact-alert-success"
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                role="alert"
                                            >
                                                <span className="contact-alert-icon" aria-hidden="true">
                                                    <i className="fas fa-check"></i>
                                                </span>
                                                <div>
                                                    <strong>
                                                        {submitStatus === "success" ? "¡Mensaje recibido!" : "Guardamos tu mensaje"}
                                                    </strong>
                                                    <p>
                                                        {submitStatus === "success"
                                                            ? "Te responderemos a la brevedad."
                                                            : "El aviso por correo falló, pero tu mensaje quedó registrado."}
                                                    </p>
                                                </div>
                                            </motion.div>
                                        </div>
                                    )}

                                    {(submitStatus === "error" || submitStatus === "email-only" || submitStatus === "validation-error") && (
                                        <div className="col-12">
                                            <motion.div
                                                className="contact-alert contact-alert-error"
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                role="alert"
                                            >
                                                <span className="contact-alert-icon" aria-hidden="true">
                                                    <i className="fas fa-exclamation"></i>
                                                </span>
                                                <div>
                                                    <strong>
                                                        {submitStatus === "email-only"
                                                            ? "Aviso enviado; registro pendiente"
                                                            : submitStatus === "validation-error"
                                                                ? "Revisá los datos"
                                                                : "No pudimos procesar el mensaje"}
                                                    </strong>
                                                    <p>
                                                        {submitStatus === "email-only"
                                                            ? "El correo salió, pero no pudimos guardar el mensaje. Escribinos nuevamente más tarde."
                                                            : submitStatus === "validation-error"
                                                                ? "Ingresá un nombre válido y un mensaje de al menos 10 caracteres."
                                                                : "No se pudo guardar ni enviar. Intentá nuevamente más tarde."}
                                                    </p>
                                                </div>
                                            </motion.div>
                                        </div>
                                    )}
                                </div>
                            </form>
                        </motion.div>
                    </div>
                </div>
            </div>
        </section>
    );
}
