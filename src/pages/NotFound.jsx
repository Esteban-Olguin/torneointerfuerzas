import { Link } from 'react-router-dom'

export default function NotFound() {
    return (
        <section className="container py-5 text-center" aria-labelledby="not-found-title">
            <h1 id="not-found-title">No encontramos esa página</h1>
            <p>Revisá la dirección o volvé al inicio.</p>
            <Link className="btn btn-primary" to="/">
                Ir al inicio
            </Link>
        </section>
    )
}
