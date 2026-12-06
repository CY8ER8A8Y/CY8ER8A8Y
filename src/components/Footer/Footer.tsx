import { siteConfig } from '../../data/siteConfig'
import { scrollToSection } from '../NavigationDock/NavigationDock'
import { Dots } from '../Delft/Delft'
import { Wordmark } from '../Wordmark'
import './Footer.css'

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__row">
        <Wordmark />
        <Dots className="footer__dots" />
        <p className="footer__note">
          © {new Date().getFullYear()} {siteConfig.personName} — {siteConfig.tagline}
        </p>
        <p className="footer__note">Every project is labelled as client work or a self-initiated concept.</p>
        <button type="button" className="footer__top label label--ink" onClick={() => scrollToSection('home')}>
          Back to top ↑
        </button>
      </div>
    </footer>
  )
}
