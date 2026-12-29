function PagePlaceholder({ title, description }) {
  return (
    <main className="page-shell">
      <section className="page-card">
        <p className="eyebrow">HOVENTRA · HOTEL MANAGEMENT</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </section>
    </main>
  )
}

export default PagePlaceholder
