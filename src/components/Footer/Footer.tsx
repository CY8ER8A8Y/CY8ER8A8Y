import { siteConfig } from '../../data/siteConfig'
import { scrollToSection } from '../NavigationDock/NavigationDock'
import { Wordmark } from '../Wordmark'
import './Footer.css'

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__row">
        <Wordmark />
        <p className="footer__note">
          © {new Date().getFullYear()} {siteConfig.personName} — {siteConfig.tagline}
        </p>
        <p className="footer__note">Projects shown are self-initiated concepts.</p>
        <button type="button" className="footer__top label label--ink" onClick={() => scrollToSection('home')}>
          Back to top ↑
        </button>
      </div>
    </footer>
  )
}
