import { siteConfig } from '../../data/siteConfig'
import { TileCorners } from '../Delft/Delft'
import './About.css'

export function About() {
  return (
    <section id="about" className="section about" tabIndex={-1} aria-labelledby="about-title">
      <div className="section__index reveal">
        <span className="label label--ink">04</span>
        <span className="label">Over mij</span>
      </div>

      <div className="about__grid">
        <figure className="about__portrait reveal">
          {siteConfig.portrait ? (
            <img src={siteConfig.portrait} alt={`Portret van ${siteConfig.personName}`} loading="lazy" decoding="async" />
          ) : (
            <div className="about__placeholder tile-frame" aria-hidden="true">
              <TileCorners />
              <span className="label">{siteConfig.personName}</span>
            </div>
          )}
          <figcaption className="label">
            {siteConfig.personName} — {siteConfig.location}
          </figcaption>
        </figure>

        <div className="about__text">
          <h2 id="about-title" className="about__lead reveal">
            Ik ben {siteConfig.personName}. Maker van digitale pronkstukken in {siteConfig.location}.
          </h2>
          <div className="about__body reveal" style={{ ['--reveal-delay' as string]: '120ms' }}>
            <p>
              Ik doe één ding, en dat goed: <strong>interactieve 3D-ervaringen voor het web.</strong>
            </p>
            <p>
              Ik haal graag dingen uit elkaar, net zo lang tot ik snap hoe ze werken. Daarna bouw ik ze zo na dat jij
              hetzelfde kunt doen. Met de muis, en zonder dat er een schroefje zoekraakt.
            </p>
            <p>
              Waarom de naam <strong>{siteConfig.name}</strong>? Omdat het allebei waar is. In de volksmond is iets kapot mooi
              als het heel erg mooi is; letterlijk is het gewoon stuk. Ik haal dingen net zo lang uit elkaar tot ze allebei zijn.
            </p>
            <p className="about__sign">Geen groot bureau en geen lagen ertussen. Alleen ik, aan de werkbank.</p>
          </div>

          <dl className="about__facts reveal" style={{ ['--reveal-delay' as string]: '200ms' }}>
            <div>
              <dt className="label">Gevestigd</dt>
              <dd>{siteConfig.location}</dd>
            </div>
            <div>
              <dt className="label">Vak</dt>
              <dd>Interactieve 3D voor het web</dd>
            </div>
            <div>
              <dt className="label">Werkt</dt>
              <dd>Zelfstandig, rechtstreeks met jou</dd>
            </div>
            <div>
              <dt className="label">Draait in</dt>
              <dd>De browser: geen app, geen plug-in</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  )
}
