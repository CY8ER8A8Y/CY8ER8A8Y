import { siteConfig } from '../../data/siteConfig'
import { ScanFrame } from '../Scanner/Scanner'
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
            <div className="about__placeholder" aria-hidden="true">
              <ScanFrame reticle tag="Maker // 01" />
              <span className="label">{siteConfig.personName}</span>
            </div>
          )}
          <figcaption className="label">
            {siteConfig.personName} — {siteConfig.location}
          </figcaption>
        </figure>

        <div className="about__text">
          <h2 id="about-title" className="about__lead reveal">
            Ik ben {siteConfig.personName}. Ik laat zien hoe jouw product vanbinnen werkt.
          </h2>
          <div className="about__body reveal" style={{ ['--reveal-delay' as string]: '120ms' }}>
            <p>
              Ik doe één ding: <strong>producten openhalen op het web, zodat je klant ze zelf kan bekijken.</strong>
            </p>
            <p>
              Vanbuiten zie je een strakke behuizing. Maar het echte werk zit daaronder. Ik leg elk onderdeel laag voor
              laag bloot, helder genoeg voor een snelle beslisser en precies genoeg voor een engineer.
            </p>
            <p>
              Waarom <strong>{siteConfig.name}</strong>? Naar de exploded view: een tekening waarin alle onderdelen
              los van elkaar zweven, zodat je ziet wat waar zit. Bij mij blaas je klant het product zelf op: draaien,
              aanklikken, uit elkaar halen.
            </p>
            <p className="about__sign">Geen bureau ertussen. Je werkt rechtstreeks met mij.</p>
          </div>

          <dl className="about__facts reveal" style={{ ['--reveal-delay' as string]: '200ms' }}>
            <div>
              <dt className="label">Gevestigd</dt>
              <dd>{siteConfig.location}</dd>
            </div>
            <div>
              <dt className="label">Vak</dt>
              <dd>Producten interactief in beeld</dd>
            </div>
            <div>
              <dt className="label">Werkt</dt>
              <dd>Zelfstandig, rechtstreeks met jou</dd>
            </div>
            <div>
              <dt className="label">Draait in</dt>
              <dd>Gewoon in de browser, zonder app</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  )
}
