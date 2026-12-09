import { useLocation, useNavigate } from 'react-router-dom'
import ContactForm from '../contact/ContactForm'
import { createLead } from '../../api/leads'
import { collectUtm, thankYouLocation } from '../../lib/thankYou'

export default function LeadForm({ propertyId }) {
  const location = useLocation()
  const navigate = useNavigate()

  const submit = async (values) => {
    const utm = collectUtm(location.search)
    await createLead({
      ...values,
      property_id: propertyId,
      ...(utm ? { utm } : {}),
    })
    navigate(thankYouLocation(location.search), { replace: true })
  }

  return <ContactForm title="¿Te interesa esta propiedad?" onSubmit={submit} />
}
