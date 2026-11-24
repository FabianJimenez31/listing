import { useLocation, useNavigate } from 'react-router-dom'
import ContactForm from './ContactForm'
import { thankYouLocation } from '../../lib/thankYou'

function buildWhatsappUrl(phone, subject, values) {
  const lines = [
    `Hola, me interesa ${subject}.`,
    `Nombre: ${values.name}`,
  ]
  if (values.email) lines.push(`Correo: ${values.email}`)
  if (values.phone) lines.push(`Teléfono: ${values.phone}`)
  if (values.message) lines.push(`Mensaje: ${values.message}`)
  lines.push('Autorizo el tratamiento de mis datos personales para ser contactado.')

  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`
}

export default function WhatsappContactForm({ whatsapp, subject, title }) {
  const location = useLocation()
  const navigate = useNavigate()

  if (!whatsapp) return null

  const submit = async (values) => {
    const link = buildWhatsappUrl(whatsapp, subject, values)
    window.open(link, '_blank', 'noopener,noreferrer')
    navigate(thankYouLocation(location.search), { replace: true, state: { whatsappLink: link } })
  }

  return <ContactForm title={title} onSubmit={submit} />
}
