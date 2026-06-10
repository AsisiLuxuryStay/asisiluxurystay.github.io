import React from 'react';

const Hero = () => (
  <section className="hero" id="home" aria-label="Hero principal">
    <div className="hero-grid">
      <div className="hero-copy">
        <p className="section-label">Hospedaje boutique en el corazón del lujo</p>
        <h1>Descubrí una estancia exclusiva en Asisí Luxury Stay</h1>
        <p>Un refugio elegante para viajeros que buscan confort, diseño y atención personalizada. Vive momentos inolvidables en un espacio con estilo, servicio premium y ambiente sereno.</p>
        <div className="hero-buttons">
          <a className="btn btn-primary" href="#contacto">Reservar ahora</a>
          <a className="btn btn-secondary" href="#habitaciones">Ver habitaciones</a>
        </div>
      </div>
      <div className="hero-media" aria-label="Imágenes de la experiencia Asisí Luxury Stay">
        <div className="hero-card">
          <img src="https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80" alt="Suite de lujo" loading="lazy" />
        </div>
        <div className="hero-card">
          <img src="https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80" alt="Lobby elegante" loading="lazy" />
        </div>
      </div>
    </div>
  </section>
);

export default Hero;
