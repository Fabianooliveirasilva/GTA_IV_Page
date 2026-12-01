import { LINKS } from '../config/links.ts';
import { ExternalLink } from './ExternalLink.tsx';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p className="max-w-[68ch]">
        Unofficial fan project. Not affiliated with, endorsed or sponsored by Rockstar Games or
        Take-Two Interactive. Grand Theft Auto VI and all related artwork are trademarks and/or
        copyrights of their respective owners.
      </p>
      <ul className="mt-4 flex flex-wrap gap-x-8">
        {Object.values(LINKS).map((link) => (
          <li key={link.href}>
            <ExternalLink href={link.href} className="site-link">
              {link.label}
            </ExternalLink>
          </li>
        ))}
      </ul>
    </footer>
  );
}
