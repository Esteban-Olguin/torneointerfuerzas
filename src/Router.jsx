import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Terms from './pages/Terms.jsx'
import Privacy from './pages/Privacy.jsx'
import BuyNumbersPage from './pages/BuyNumbersPage.jsx'
import NotFound from './pages/NotFound.jsx'
import Admin from './pages/Admin.jsx'

function Router() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/terminos" element={<Terms />} />
            <Route path="/privacidad" element={<Privacy />} />
            <Route path="/comprar" element={<BuyNumbersPage />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
        </Routes>
    )
}

export default Router;
