import { useState } from 'react'
import { IconCheck } from '../ui/icons'

const EMPTY = {
  name: '',
  email: '',
  phone: '',
  message: '',
  consent_given: false,
}

export default function ContactForm({ title, description, submitLabel = 'Enviar mensaje', onSubmit }) {
  const [form, setForm] = useState(EMPTY)
  const [status, setStatus] = useState(null)

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))

  const submit = async (event) => {
    event.preventDefault()
    setStatus('sending')
    try {
      await onSubmit({ ...form, channel: 'form', consent_text: 'Acepto el aviso de privacidad' })
      setStatus('ok')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'ok') {
    return (
      <div className="lead-ok"><IconCheck /> ¡Mensaje enviado! Un asesor te contactará pronto.</div>
    )
  }

  return (
    <form onSubmit={submit} className="lead-form">
      <h3>{title}</h3>
      {description && <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 12 }}>{description}</p>}
      <input required placeholder="Nombre *" value={form.name} onChange={(e) => update('name', e.target.value)} />
      <input placeholder="Correo" type="email" value={form.email} onChange={(e) => update('email', e.target.value)} />
      <input placeholder="Teléfono / WhatsApp" value={form.phone} onChange={(e) => update('phone', e.target.value)} />
      <textarea style={{ height: 84, resize: 'vertical' }} placeholder="Mensaje (opcional)" value={form.message} onChange={(e) => update('message', e.target.value)} />
      <label className="consent">
        <input type="checkbox" required style={{ width: 'auto', margin: 0 }} checked={form.consent_given} onChange={(e) => update('consent_given', e.target.checked)} />
        Acepto el aviso de privacidad *
      </label>
      {status === 'error' && <p style={{ color: '#D7263D', fontSize: 13, marginBottom: 8 }}>Error al enviar. Intenta de nuevo.</p>}
      <button type="submit" disabled={status === 'sending'} className="btn btn-blue" style={{ width: '100%', justifyContent: 'center' }}>
        {status === 'sending' ? 'Enviando…' : submitLabel}
      </button>
    </form>
  )
}
