import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { getProject } from '../api/projects'
import Spinner from '../components/ui/Spinner'
import { formatPrice } from '../lib/priceDisplay'
import ImageCarousel from '../components/ui/ImageCarousel'
import PropertyDescription from '../components/property/PropertyDescription'
import WhatsappContactForm from '../components/contact/WhatsappContactForm'
import { IconPin, IconShare } from '../components/ui/icons'
import TourTab from '../components/tour/TourTab'
import { getPublishedTour } from '../api/tours'
import { prioritizeMainImage } from '../lib/imageOrder'
import { shareContent } from '../lib/shareContent'

const STAGE = { preventa: 'Preventa', construccion: 'En construcción', entrega_inmediata: 'Entrega inmediata' }

const range = (a, b) => (a == null ? '—' : b && b !== a ? `${a}–${b}` : `${a}`)

export default function ProjectDetailPage() {
  const { slug } = useParams()
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [tour, setTour] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setLoading(true)
    setError(false)
    getProject(slug).then((data) => {
      setProject(data)
      getPublishedTour('projects', data.id).then(setTour).catch(() => setTour(null))
    }).catch(() => setError(true)).finally(() => setLoading(false))
  }, [slug])

  if (loading) return <div className="page-wrap"><Spinner /></div>
  if (error || !project) {
    return (
      <div className="page-wrap">
        <p>Proyecto no encontrado.</p>
        <Link to="/proyectos" className="seelink">← Volver a proyectos</Link>
      </div>
    )
  }

  const images = prioritizeMainImage(project.images?.length
    ? project.images
    : project.cover_image_url
      ? [{ id: 'cover', cdn_url: project.cover_image_url }]
      : [])
  const from = formatPrice(project.price_from, project.currency)
  const to = formatPrice(project.price_to, project.currency)
  const phone = project.contact_phone || project.agency?.phone
  const wa = (project.contact_whatsapp || project.agency?.whatsapp || '').replace(/[^0-9]/g, '')
  const handleShare = async () => {
    const result = await shareContent({ title: project.title })
    if (result === 'copied') {
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    }
  }

  const specs = [
    ['Etapa', STAGE[project.stage] || 'Proyecto'],
    ['Habitaciones', range(project.bedrooms_min, project.bedrooms_max)],
    ['Baños', range(project.bathrooms_min, project.bathrooms_max)],
    ['Área (m²)', range(project.area_min_m2, project.area_max_m2)],
    ['Unidades', project.total_units ?? '—'],
  ]

  return (
    <div className="page-wrap">
      <Helmet>
        <title>{`${project.title} | Proppia`}</title>
        <meta name="description" content={project.description?.slice(0, 155) || project.title} />
        <meta property="og:title" content={project.title} />
        {images[0] && <meta property="og:image" content={images[0].cdn_url} />}
      </Helmet>
      <div className="crumbs">
        <Link to="/proyectos">Proyectos</Link>{project.location?.name ? ` · ${project.location.name}` : ''}
      </div>

      <TourTab tour={tour} renderPhotos={(
        <div className="pdp-hero">
          <div className="badges">
            {project.currency === 'USD' && <span className="badge usa">USA</span>}
            <span className="badge proyecto">{STAGE[project.stage] || 'Proyecto'}</span>
          </div>
          <ImageCarousel images={images} alt={project.title} />
        </div>
      )} />

      <div className="detail-cols">
        <div>
          <span className="badge proyecto" style={{ display: 'inline-block' }}>{STAGE[project.stage] || 'Proyecto'}</span>
          <h1 style={{ fontSize: 30, fontWeight: 800, color: 'var(--ink)', margin: '12px 0 6px' }}>{project.title}</h1>
          {project.location?.name && <div className="loc" style={{ fontSize: 15 }}><IconPin /> {project.location.name}</div>}
          <div className="spec-grid">
            {specs.map(([k, v]) => <div className="sp" key={k}><div className="k">{k}</div><div className="v">{v}</div></div>)}
          </div>
          {project.description && (
            <section className="pdp-section">
              <h2>Descripción</h2>
              <PropertyDescription text={project.description} />
            </section>
          )}
        </div>
        <aside>
          <div style={{ position: 'sticky', top: 90, background: '#fff', border: '1px solid var(--line)', borderRadius: 16, padding: 22, boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>Precios desde</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--ink)' }}>{from || 'Consultar'}</div>
            {to && <div style={{ fontSize: 13, color: 'var(--muted)' }}>hasta {to}</div>}
            {project.developer_name && (
              <div style={{ marginTop: 14, fontSize: 14, color: 'var(--muted)' }}>
                Desarrolla<br /><b style={{ color: 'var(--ink)' }}>{project.developer_name}</b>
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 18 }}>
              {wa && <a className="btn btn-blue" style={{ justifyContent: 'center' }} href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">WhatsApp</a>}
              {phone && <a className="btn btn-outline" style={{ justifyContent: 'center' }} href={`tel:${phone}`}>Llamar</a>}
              <button className="btn btn-outline" style={{ justifyContent: 'center' }} onClick={handleShare}>
                <IconShare /> {copied ? 'Enlace copiado ✓' : 'Compartir proyecto'}
              </button>
              {project.agency && <Link className="btn btn-outline" style={{ justifyContent: 'center' }} to={`/inmobiliarias/${project.agency.slug}`}>Ver inmobiliaria</Link>}
            </div>
            {wa && (
              <div className="pdp-inline-form">
                <WhatsappContactForm
                  whatsapp={wa}
                  subject={`el proyecto ${project.title}`}
                  title="¿Te interesa este proyecto?"
                />
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
