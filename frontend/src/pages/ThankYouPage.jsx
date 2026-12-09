import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { IconCheck, IconWhatsapp } from '../components/ui/icons'
import { trackMetaPixel } from '../lib/analytics'

export default function ThankYouPage() {
  const location = useLocation()
  const whatsappLink = location.state?.whatsappLink

  // Conversión para campañas de Meta: /gracias solo se alcanza tras enviar un lead.
  useEffect(() => { trackMetaPixel('Lead') }, [])

  return (
    <div className="page-wrap">
      <Helmet>
        <title>¡Gracias! | Proppia</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <section className="thankyou-card">
        <span className="thankyou-icon"><IconCheck size={28} /></span>
        <h1>¡Gracias por contactarnos!</h1>
        <p>Un asesor de Proppia te responderá pronto. Mientras tanto, puedes seguir explorando inmuebles.</p>
        <div className="thankyou-actions">
          <Link className="btn btn-blue" to="/propiedades">Ver propiedades</Link>
          {whatsappLink && (
            <a className="btn btn-wa" href={whatsappLink} target="_blank" rel="noopener noreferrer">
              <IconWhatsapp /> Abrir WhatsApp de nuevo
            </a>
          )}
        </div>
      </section>
    </div>
  )
}
