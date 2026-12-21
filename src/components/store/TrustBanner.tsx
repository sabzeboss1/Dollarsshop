import { PenTool, Cog, Truck } from "lucide-react";

export function TrustBanner() {
  return (
    <section className="py-6 sm:py-10 bg-white border-b border-gray-200" data-purpose="trust-badges">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-8 divide-y md:divide-y-0 md:divide-x divide-gray-200">
          <div className="flex items-start gap-3 sm:gap-4 pt-1 md:pt-0 md:px-4">
            <div className="text-[#c59a3f] shrink-0 mt-0.5">
              <PenTool className="w-5 h-5 sm:w-7 sm:h-7" strokeWidth={1.5} />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-semibold text-gray-900">
                Personnalisé pour vous
              </h4>
              <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5 leading-relaxed">
                Prénom, date, logo ou dessin : dites-nous, nous le réalisons.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 sm:gap-4 pt-3.5 md:pt-0 md:px-4">
            <div className="text-[#c59a3f] shrink-0 mt-0.5">
              <Cog className="w-5 h-5 sm:w-7 sm:h-7" strokeWidth={1.5} />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-semibold text-gray-900">
                Fabriqué au Cameroun
              </h4>
              <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5 leading-relaxed">
                Vos bijoux personnalisés sont façonnés ici, pièce par pièce.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 sm:gap-4 pt-3.5 md:pt-0 md:px-4">
            <div className="text-[#c59a3f] shrink-0 mt-0.5">
              <Truck className="w-5 h-5 sm:w-7 sm:h-7" strokeWidth={1.5} />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-semibold text-gray-900">
                Livré près de chez vous
              </h4>
              <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5 leading-relaxed">
                Yaoundé, Douala et expédition vers les autres villes. À Yaoundé et Douala, payez à
                la livraison (bijou personnalisé : 70 % à la commande, le reste à la livraison).
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
