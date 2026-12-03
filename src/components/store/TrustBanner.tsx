import { PenTool, Cog, Truck } from "lucide-react";

export function TrustBanner({
  deliveryNote = "Expédition rapide, paiement à la livraison.",
}: {
  deliveryNote?: string;
}) {
  return (
    <section className="py-6 sm:py-10 bg-white border-b border-gray-200" data-purpose="trust-badges">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-8 divide-y md:divide-y-0 md:divide-x divide-gray-200">
          <div className="flex items-center gap-3 sm:gap-4 pt-1 md:pt-0 md:px-4">
            <div className="text-[#c59a3f] shrink-0">
              <PenTool className="w-5 h-5 sm:w-7 sm:h-7" strokeWidth={1.5} />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-semibold text-gray-900">Personnalisation</h4>
              <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5">
                Gravure, marquage et créations sur mesure.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 pt-3.5 md:pt-0 md:px-4">
            <div className="text-[#c59a3f] shrink-0">
              <Cog className="w-5 h-5 sm:w-7 sm:h-7" strokeWidth={1.5} />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-semibold text-gray-900">Fabrication en atelier</h4>
              <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5">
                Production locale, précision et qualité.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 pt-3.5 md:pt-0 md:px-4">
            <div className="text-[#c59a3f] shrink-0">
              <Truck className="w-5 h-5 sm:w-7 sm:h-7" strokeWidth={1.5} />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-semibold text-gray-900">Livraison</h4>
              <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5">{deliveryNote}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
