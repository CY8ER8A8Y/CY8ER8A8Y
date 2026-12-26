import { siteConfig } from '../../data/siteConfig'
import './About.css'

export function About() {
  return (
    <section id="about" className="section about" tabIndex={-1} aria-labelledby="about-title">
      {siteConfig.portrait && (
        <img
          className="about__portrait"
          src={siteConfig.portrait}
          alt={`Portret van ${siteConfig.personName}`}
          loading="lazy"
          decoding="async"
        />
      )}
      <div className="about__text">
        <h2 id="about-title" className="section-heading">
          Ik ben {siteConfig.personName}
        </h2>
        <p>
          Ik maak modellen van producten die je klant op je website zelf openmaakt. Van buiten zie je een behuizing. Het
          werk waar jij trots op bent zit eronder, en dat wil ik laten zien.
        </p>
        <p>
          {siteConfig.name} komt van de exploded view: een tekening waarin alle onderdelen los van elkaar zweven, zodat
          je ziet wat waar hoort.
        </p>
        <p>
          Ik werk alleen, vanuit {siteConfig.location}. Degene die je mailt is ook degene die het model bouwt.
        </p>
      </div>
    </section>
  )
}
