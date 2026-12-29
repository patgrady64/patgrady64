import './AppProduct.css';

export default function AppProduct({ app, onInquiry }) {
  return (
    <article className="product-showcase" id={app.slug}>
      <div className="product-heading">
        <img className="product-icon" src={app.icon}
             alt={`${app.name} icon`} />
        <div>
          <span className="section-kicker">FREE ANDROID APP</span>
          <h2>{app.name}</h2>
          <strong>{app.tagline}</strong>
        </div>
      </div>

      <p className="product-description">{app.description}</p>

      <div className="product-download">
        <a className="button button-primary" href={app.download}>
          Download Free APK
        </a>
        <p>{app.details}</p>
        <small>No subscriptions or payments.</small>
      </div>

      <section className="product-section">
        <h3>Screenshots</h3>
        <p>Select any screenshot to view it full size.</p>
        <div className="product-gallery">
          {app.screenshots.map(shot => (
            <a key={shot.src} href={shot.src}
               target="_blank" rel="noopener noreferrer">
              <img src={shot.src} alt={shot.label}
                   loading="lazy" />
              <span>{shot.label}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="product-section">
        <h3>Features</h3>
        <ul className="product-features">
          {app.features.map(feature => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
      </section>

      <section className="product-section">
        <h3>Free edition</h3>
        <p>{app.freeEdition}</p>
      </section>

      <section className="product-section">
        <h3>How to install</h3>
        <ol className="product-install">
          {app.installation.map(step => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <div className="product-links">
        <a href={app.release} target="_blank"
           rel="noopener noreferrer">Release notes</a>
        <a href={app.repository} target="_blank"
           rel="noopener noreferrer">GitHub repository</a>
        <a href="#app-inquiry"
           onClick={() => onInquiry(app.name)}>Contact support</a>
      </div>
    </article>
  );
}
