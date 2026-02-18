const VARIANTS = {
  success:       { icon: '✓', cls: 'banner-success' },
  clarification: { icon: '⚠', cls: 'banner-warn'    },
  error:         { icon: '✕', cls: 'banner-error'   },
}

export default function Banner({ variant, title, message }) {
  const { icon, cls } = VARIANTS[variant] ?? VARIANTS.error
  return (
    <div className={`banner ${cls} fade-up`}>
      <span className="banner-icon">{icon}</span>
      <div className="banner-body">
        {title   && <div className="banner-title">{title}</div>}
        {message && <div className="banner-message">{message}</div>}
      </div>
    </div>
  )
}
