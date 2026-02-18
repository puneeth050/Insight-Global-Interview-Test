export default function Card({ title, children }) {
  return (
    <section className="card">
      {title && (
        <div className="card-title">
          <span className="card-title-bar" />
          {title}
        </div>
      )}
      {children}
    </section>
  )
}
