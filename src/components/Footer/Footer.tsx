import { siteConfig } from '../../data/siteConfig'
import './Footer.css'

export function Footer() {
  const { legal } = siteConfig
  return (
    <footer className="footer">
      <p>
        © {new Date().getFullYear()} {siteConfig.name}
      </p>
      {legal.kvk ? (
        <p>
          {siteConfig.name} is een handelsnaam van {legal.name}
          {legal.address && <>, {legal.address}</>}, KvK {legal.kvk}
          {legal.btw && <>, btw {legal.btw}</>}
        </p>
      ) : (
        import.meta.env.DEV && <p>Ontwikkelnotitie: vul KvK- en btw-nummer in via src/data/siteConfig.ts</p>
      )}
    </footer>
  )
}
