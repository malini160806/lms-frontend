import { Compass } from 'lucide-react'

export function BrandLogo({ withText = true }) {
  return (
    <div className="row row-gap-md">
      <div className="brand-logo">
        <Compass size={20} strokeWidth={1.75} />
      </div>
      {withText && (
        <div>
          <div className="brand-name">C³ One</div>
          <div className="brand-subtitle">GATE Civil &amp; SSC JE</div>
        </div>
      )}
    </div>
  )
}
