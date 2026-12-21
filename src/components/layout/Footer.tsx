import Link from "next/link";
import { MapPin, Phone, Mail, Clock, Facebook, Instagram, MessageCircle } from "lucide-react";
import { BrandLogo } from "./BrandLogo";

export function Footer({ logoUrl = "/images/logo.png" }: { logoUrl?: string }) {
  const year = new Date().getFullYear();

  return (
    <footer
      className="bg-black text-white pt-10 pb-6 sm:pt-14 sm:pb-8 border-t border-neutral-900 mt-auto"
      data-purpose="site-footer"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Brand, Baseline & Navigation Strip */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 pb-8 border-b border-neutral-800">
          <div className="flex flex-col items-center lg:items-start gap-2 text-center lg:text-left">
            <Link href="/" className="flex items-center gap-2">
              <BrandLogo className="h-8 sm:h-9 w-auto" height={34} src={logoUrl} />
            </Link>
            <p className="text-xs text-neutral-400 max-w-md">
              The beginning of progress. Des bijoux pensés et fabriqués au Cameroun depuis 2014.
            </p>
          </div>

          <nav className="flex flex-wrap items-center justify-center lg:justify-end gap-x-4 gap-y-2 sm:gap-x-5 text-xs text-neutral-300">
            <Link className="hover:text-[#d7aa52] transition" href="/">
              Accueil
            </Link>
            <Link className="hover:text-[#d7aa52] transition" href="/catalogue">
              Catalogue
            </Link>
            <Link className="hover:text-[#d7aa52] transition" href="/corporate">
              Entreprises
            </Link>
            <Link className="hover:text-[#d7aa52] transition" href="/guides">
              Guide des tailles
            </Link>
            <Link className="hover:text-[#d7aa52] transition" href="/faq">
              Questions fréquentes
            </Link>
            <Link className="hover:text-[#d7aa52] transition" href="/suivi">
              Suivre ma commande
            </Link>
            <Link className="hover:text-[#d7aa52] transition" href="/contact">
              Contact
            </Link>
          </nav>
        </div>

        {/* 4-Column Store Info Grid (Où nous trouver, Contact, Horaires, Suivez-nous) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 py-8 sm:py-10 border-b border-neutral-800">
          {/* Col 1: Où nous trouver */}
          <div className="space-y-3">
            <h3 className="font-serif-title text-base font-bold text-white">Où nous trouver</h3>
            <div className="space-y-2.5">
              <div className="bg-[#0d0d0d] border border-neutral-800 rounded-xl p-3.5 space-y-1">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#d7aa52]">
                  <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                  <span>Yaoundé</span>
                </p>
                <p className="text-xs text-neutral-300 leading-relaxed pl-5">
                  Carrefour Intendance, avenue Kennedy, montée Camer-co, immeuble Double-T Créative
                </p>
              </div>

              <div className="bg-[#0d0d0d] border border-neutral-800 rounded-xl p-3.5 space-y-1">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#d7aa52]">
                  <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                  <span>Douala (sur rendez-vous)</span>
                </p>
                <p className="text-xs text-neutral-300 leading-relaxed pl-5">
                  Logpom, à notre unité de production, uniquement sur rendez-vous. Écrivez-nous au
                  698 63 73 47.
                </p>
              </div>
            </div>
          </div>

          {/* Col 2: Contact */}
          <div className="space-y-3">
            <h3 className="font-serif-title text-base font-bold text-white">Contact</h3>
            <div className="space-y-2.5">
              <div className="bg-[#0d0d0d] border border-neutral-800 rounded-xl p-3.5 space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#d7aa52]">
                  WhatsApp et appels, Yaoundé
                </p>
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-200 font-mono">
                  <Phone className="w-3.5 h-3.5 text-neutral-400 shrink-0" strokeWidth={1.75} />
                  <a href="tel:+237694577671" className="hover:text-[#d7aa52] transition">
                    694 57 76 71
                  </a>
                  <span className="text-neutral-600">·</span>
                  <a href="tel:+237675429470" className="hover:text-[#d7aa52] transition">
                    675 42 94 70
                  </a>
                </div>
              </div>

              <div className="bg-[#0d0d0d] border border-neutral-800 rounded-xl p-3.5 space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#d7aa52]">
                  WhatsApp et appels, Douala
                </p>
                <div className="flex items-center gap-1.5 text-xs text-neutral-200 font-mono">
                  <Phone className="w-3.5 h-3.5 text-neutral-400 shrink-0" strokeWidth={1.75} />
                  <a href="tel:+237698637347" className="hover:text-[#d7aa52] transition">
                    698 63 73 47
                  </a>
                </div>
              </div>

              <div className="bg-[#0d0d0d] border border-neutral-800 rounded-xl p-3.5 space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#d7aa52]">
                  E-mail
                </p>
                <div className="flex items-center gap-1.5 text-xs text-neutral-200">
                  <Mail className="w-3.5 h-3.5 text-neutral-400 shrink-0" strokeWidth={1.75} />
                  <a
                    href="mailto:direction@dollarsbijoux.com"
                    className="hover:text-[#d7aa52] transition truncate"
                  >
                    direction@dollarsbijoux.com
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Col 3: Horaires */}
          <div className="space-y-3">
            <h3 className="font-serif-title text-base font-bold text-white">Horaires</h3>
            <div className="bg-[#0d0d0d] border border-neutral-800 rounded-xl p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-neutral-800/80">
                <span className="text-neutral-300 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#d7aa52]" strokeWidth={1.75} />
                  Lundi à vendredi
                </span>
                <span className="font-semibold text-[#d7aa52]">9h à 17h</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-neutral-300 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#d7aa52]" strokeWidth={1.75} />
                  Samedi
                </span>
                <span className="font-semibold text-[#d7aa52]">9h à 16h</span>
              </div>
            </div>
          </div>

          {/* Col 4: Suivez-nous */}
          <div className="space-y-3">
            <h3 className="font-serif-title text-base font-bold text-white">Suivez-nous</h3>
            <div className="bg-[#0d0d0d] border border-neutral-800 rounded-xl p-5 flex flex-col items-center justify-center text-center space-y-3">
              <div className="flex items-center justify-center gap-3">
                <a
                  href="https://www.facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook Dollars Bijoux"
                  className="w-9 h-9 rounded-lg bg-neutral-900 border border-neutral-700 hover:border-[#d7aa52] text-white hover:text-[#d7aa52] flex items-center justify-center transition"
                >
                  <Facebook className="w-4 h-4" strokeWidth={1.75} />
                </a>
                <a
                  href="https://www.instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram Dollars Bijoux"
                  className="w-9 h-9 rounded-lg bg-neutral-900 border border-neutral-700 hover:border-[#d7aa52] text-white hover:text-[#d7aa52] flex items-center justify-center transition"
                >
                  <Instagram className="w-4 h-4" strokeWidth={1.75} />
                </a>
                <a
                  href="https://wa.me/237694577671"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp Dollars Bijoux"
                  className="w-9 h-9 rounded-lg bg-neutral-900 border border-neutral-700 hover:border-[#d7aa52] text-white hover:text-[#d7aa52] flex items-center justify-center transition"
                >
                  <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
                </a>
              </div>
              <p className="text-xs text-neutral-400">Découvrez nos dernières créations</p>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Legal */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-neutral-500 gap-3">
          <p>© {year} Dollars Bijoux SARL. Unité de production : DB INDUSTRY.</p>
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
