export default function AppPage({ eyebrow, title, description, cards = [] }) {
    return (
        <section className="app-page">
            <div className="app-page__hero">
                <span className="app-page__eyebrow">{eyebrow}</span>
                <h1 className="app-page__title">{title}</h1>
                <p className="app-page__description">{description}</p>
            </div>

            <div className="app-page__grid">
                {cards.map((card) => (
                    <article className="app-page__card" key={card.label}>
                        <span className="app-page__card-label">{card.label}</span>
                        <strong className="app-page__card-value">{card.value}</strong>
                        <p className="app-page__card-copy">{card.copy}</p>
                    </article>
                ))}
            </div>
        </section>
    );
}
