import { siteConfig } from '../../data/siteConfig'
import { scrollToSection } from '../NavigationDock/NavigationDock'
import { ScanMark } from '../Scanner/Scanner'
import { Wordmark } from '../Wordmark'
import './Footer.css'

export function Footer() {
  const { legal } = siteConfig
  return (
    <footer className="footer">
      <div className="footer__row">
        <Wordmark />
        <ScanMark className="footer__dots" />
        <p className="footer__note">
          © {new Date().getFullYear()} {siteConfig.name} — {siteConfig.footerLine}
        </p>
        <p className="footer__note">Elk project is gelabeld als opdracht of als eigen concept.</p>
        <button type="button" className="footer__top label label--ink" onClick={() => scrollToSection('home')}>
          Terug naar boven ↑
        </button>
      </div>
      {legal.kvk ? (
        <p className="footer__legal">
          {siteConfig.name} is een handelsnaam van {legal.name}
          {legal.address && <> · {legal.address}</>}
          <> · KvK {legal.kvk}</>
          {legal.btw && <> · btw {legal.btw}</>}
        </p>
      ) : (
        import.meta.env.DEV && <p className="footer__legal">Ontwikkelnotitie — vul KvK- en btw-nummer in via src/data/siteConfig.ts</p>
      )}
    </footer>
  )
}
