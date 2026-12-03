import Link from "next/link";
import { BrandLogo } from "./BrandLogo";

export function Footer({ logoUrl = "/images/logo.png" }: { logoUrl?: string }) {
  const year = new Date().getFullYear();
  return (
    <footer
      className="bg-black text-white pt-7 pb-5 sm:pt-10 sm:pb-6 border-t border-neutral-900 mt-auto"
      data-purpose="site-footer"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6 pb-6 sm:pb-8 border-b border-neutral-800">
          <Link href="/" className="flex items-center gap-2">
            <BrandLogo className="h-8 sm:h-9 w-auto" height={34} src={logoUrl} />
          </Link>

          <nav className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:gap-6 text-xs text-neutral-300">
            <Link className="hover:text-white transition" href="/">
              Accueil
            </Link>
            <Link className="hover:text-white transition" href="/catalogue">
              Catalogue
            </Link>
            <Link className="hover:text-white transition" href="/corporate">
              Espace Corporate
            </Link>
            <Link className="hover:text-white transition" href="/guides">
              Guides &amp; Tailles
            </Link>
            <Link className="hover:text-white transition" href="/suivi">
              Suivi commande
            </Link>
            <Link className="hover:text-white transition" href="/a-propos">
              À propos
            </Link>
            <Link className="hover:text-white transition" href="/contact">
              Contact
            </Link>
          </nav>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-neutral-500 gap-3">
          <p>© {year} Dollars Bijoux - DB Industrie. Tous droits réservés.</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link className="hover:text-neutral-300 transition" href="/mentions-legales">
              Mentions légales
            </Link>
            <span>|</span>
            <Link className="hover:text-neutral-300 transition" href="/conditions-de-vente">
              Conditions de vente
            </Link>
            <span>|</span>
            <Link className="hover:text-neutral-300 transition" href="/confidentialite">
              Politique de confidentialité
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
