import { z } from "zod";

export const orderItemInputSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(50),
  metalColor: z.string().max(60).optional().or(z.literal("")),
  sizeSpec: z.string().max(40).optional().or(z.literal("")),
  materialChoice: z.string().max(80).optional().or(z.literal("")),
  engravingText: z.string().max(80).optional().or(z.literal("")),
  engravingFont: z.string().max(60).optional().or(z.literal("")),
  symbolChoice: z.string().max(80).optional().or(z.literal("")),
  boxOption: z.string().max(80).optional().or(z.literal("")),
  customNotes: z.string().max(400).optional().or(z.literal("")),
  customValues: z.record(z.string(), z.string()).optional(),
});

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Veuillez saisir votre nom complet").max(120),
  customerPhone: z.string().trim().min(6, "Veuillez saisir un numéro de téléphone valide").max(40),
  customerEmail: z.string().trim().email("Adresse e-mail invalide").optional().or(z.literal("")),
  deliveryCity: z.string().trim().min(2, "Veuillez indiquer votre ville").max(80),
  deliveryAddress: z.string().trim().min(4, "Veuillez préciser votre quartier ou adresse").max(250),
  paymentChoice: z.enum(["CASH_ON_DELIVERY", "MOBILE_MONEY"]).optional().default("CASH_ON_DELIVERY"),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
  items: z.array(orderItemInputSchema).min(1, "Votre panier est vide"),
});

export const corporateItemLineSchema = z.object({
  name: z.string().trim().min(1),
  quantity: z.coerce.number().int().min(1).max(100000),
});

export const createQuoteSchema = z.object({
  requestType: z.enum(["ECHANTILLON", "DEVIS", "DEVIS_ET_ECHANTILLON"]),
  sampleType: z.enum(["GENERIQUE", "PROTOTYPE_LOGO", "RDV_SIEGE"]).optional().nullable(),
  sampleId: z.string().trim().optional().nullable().or(z.literal("")),
  companyName: z.string().trim().min(2, "Indiquez le nom de votre entreprise ou institution").max(150),
  contactName: z.string().trim().min(2, "Indiquez le nom du responsable").max(120),
  email: z.string().trim().email("Adresse e-mail professionnelle invalide"),
  phone: z.string().trim().min(6, "Numéro de téléphone invalide").max(40),
  corporateCategory: z.string().trim().min(2, "Sélectionnez au moins une gamme"),
  selectedItems: z.array(corporateItemLineSchema).optional().default([]),
  professionSlug: z.string().trim().optional().or(z.literal("")),
  estimatedQty: z.coerce.number().int().min(1, "Indiquez une quantité estimée").max(1000000),
  targetDate: z.string().trim().max(80).optional().or(z.literal("")),
  meetingSlot: z.string().trim().max(120).optional().or(z.literal("")),
  deliveryCity: z.string().trim().max(80).optional().or(z.literal("")),
  deliveryAddress: z.string().trim().max(250).optional().or(z.literal("")),
  details: z.string().trim().min(10, "Décrivez brièvement votre projet ou besoin d'échantillon").max(2000),
  logoFileUrl: z.string().trim().max(500).optional().or(z.literal("")),
});

export const createProfessionOrderSchema = z.object({
  mode: z.enum(["INDIVIDUEL", "PROMOTION"]),
  professionSlug: z.string().trim().min(1),
  professionName: z.string().trim().min(1),
  productId: z.string().trim().optional().or(z.literal("")),
  productName: z.string().trim().min(2),
  productSku: z.string().trim().optional().or(z.literal("")),
  basePriceXaf: z.coerce.number().int().min(0).default(0),
  quantity: z.coerce.number().int().min(1).max(10000),
  metalColor: z.string().trim().min(2, "Choisissez la coloration du métal"),
  sizeSpec: z.string().trim().min(1, "Indiquez la taille ou précisez répartition promo"),
  materialChoice: z.string().trim().min(2, "Choisissez la matière souhaitée"),
  emblemChoice: z.string().trim().min(2, "Choisissez l'emblème de votre corps de métier"),
  titleOrGrade: z.string().trim().max(60).optional().or(z.literal("")),
  engravingName: z.string().trim().max(80).optional().or(z.literal("")),
  promotionYear: z.string().trim().max(60).optional().or(z.literal("")),
  mottoOrOrderNumber: z.string().trim().max(80).optional().or(z.literal("")),
  crestFileUrl: z.string().trim().max(500).optional().or(z.literal("")),
  wantWhatsappProof: z.boolean().default(false),
  wantPhysicalSample: z.boolean().default(false),
  customerName: z.string().trim().min(2, "Indiquez votre nom complet").max(120),
  customerPhone: z.string().trim().min(6, "Indiquez un numéro de téléphone valide").max(40),
  customerEmail: z.string().trim().email("E-mail invalide").optional().or(z.literal("")),
  organizationOrSchool: z.string().trim().max(150).optional().or(z.literal("")),
  deliveryCity: z.string().trim().min(2, "Indiquez votre ville").max(80),
  deliveryAddress: z.string().trim().min(3, "Indiquez votre adresse / lieu de remise").max(250),
  notes: z.string().trim().max(800).optional().or(z.literal("")),
});

export const productCustomFieldSchema = z.object({
  label: z.string().trim().min(2).max(100),
  fieldType: z.enum(["TEXT_SHORT", "TEXT_LONG", "SELECT", "DATE", "IMAGE"]).default("TEXT_SHORT"),
  required: z.boolean().default(false),
  maxLength: z.coerce.number().int().min(1).max(500).optional().nullable(),
  options: z.array(z.string().trim().min(1)).default([]),
  extraFeeXaf: z.coerce.number().int().min(0).max(5000000).default(0),
  extraDays: z.coerce.number().int().min(0).max(60).default(0),
  helperText: z.string().trim().max(200).optional().nullable().or(z.literal("")),
});

export const adminProductSchema = z.object({
  name: z.string().trim().min(2, "Nom requis").max(160),
  slug: z.string().trim().min(2, "Slug requis").max(180),
  sku: z.string().trim().min(2, "SKU requis").max(60),
  badge: z.string().trim().max(40).optional().or(z.literal("")),
  material: z.string().trim().min(2).max(100),
  shortDesc: z.string().trim().min(5).max(300),
  description: z.string().trim().min(10).max(5000),
  priceXaf: z.coerce.number().int().min(100),
  stockQty: z.coerce.number().int().min(0),
  stockLabel: z.string().trim().min(2).max(40),
  isNew: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  isCustomizable: z.boolean().default(true),
  isPublished: z.boolean().default(true),
  fabricationType: z
    .enum(["PRET_A_EXPEDIER", "GRAVURE_LASER", "IMPRESSION", "SUR_MESURE"])
    .default("PRET_A_EXPEDIER"),
  productionMinDays: z.coerce.number().int().min(0).max(90).default(0),
  productionMaxDays: z.coerce.number().int().min(0).max(90).default(0),
  engravingExtraDays: z.coerce.number().int().min(0).max(30).default(1),
  videoUrl: z.string().trim().max(500).optional().nullable().or(z.literal("")),
  videoThumbnailUrl: z.string().trim().max(500).optional().nullable().or(z.literal("")),
  videoDurationSec: z.coerce.number().int().min(1).max(3600).optional().nullable(),
  measurementGuideId: z.string().trim().optional().nullable().or(z.literal("")),
  metalColors: z.array(z.string().trim().min(1)).default([]),
  availableSizes: z.array(z.string().trim().min(1)).default([]),
  materialOptions: z.array(z.string().trim().min(1)).default([]),
  customFields: z.array(productCustomFieldSchema).max(20).optional().default([]),
  categoryId: z.string().min(1, "Catégorie requise"),
  professionId: z.string().optional().nullable().or(z.literal("")),
  seoTitle: z.string().trim().max(120).optional().or(z.literal("")),
  seoDescription: z.string().trim().max(300).optional().or(z.literal("")),
  images: z
    .array(
      z.object({
        url: z.string().min(1),
        alt: z.string().min(1),
      })
    )
    .min(1, "Ajoutez au moins une image"),
});

export const adminCategorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(120),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  imageUrl: z.string().trim().min(1),
  sortOrder: z.coerce.number().int().default(0),
  seoTitle: z.string().trim().max(120).optional().or(z.literal("")),
  seoDescription: z.string().trim().max(300).optional().or(z.literal("")),
});

export const adminProfessionSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(140),
  badgeLabel: z.string().trim().min(2).max(60),
  description: z.string().trim().min(5).max(600),
  imageUrl: z.string().trim().min(1),
  sortOrder: z.coerce.number().int().default(0),
  seoTitle: z.string().trim().max(120).optional().or(z.literal("")),
  seoDescription: z.string().trim().max(300).optional().or(z.literal("")),
});

export const adminCorporateCategorySchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(140),
  description: z.string().trim().min(5).max(600),
  minQty: z.coerce.number().int().min(1).max(10000),
  imageUrl: z.string().trim().min(1),
  sortOrder: z.coerce.number().int().default(0),
});

export const adminCorporateSampleSchema = z.object({
  title: z.string().trim().min(2).max(150),
  slug: z.string().trim().min(2).max(160),
  categoryLabel: z.string().trim().min(2).max(100),
  description: z.string().trim().min(10).max(2000),
  imageUrl: z.string().trim().min(1),
  samplePriceXaf: z.coerce.number().int().min(500).max(5000000),
  minSeriesQty: z.coerce.number().int().min(1).max(100000).default(20),
  productionDelayTxt: z.string().trim().min(2).max(100).default("7 à 14 jours ouvrés"),
  isDeductible: z.boolean().default(true),
  isPublished: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});

export const adminSettingsSchema = z.object({
  brandName: z.string().trim().min(2).max(120),
  logoUrl: z.string().trim().min(1).max(300),
  whatsappNumber: z.string().trim().min(6).max(30),
  contactEmail: z.string().trim().email(),
  contactPhone: z.string().trim().min(6).max(40),
  atelierCity: z.string().trim().min(2).max(120),
  deliveryNote: z.string().trim().min(5).max(300),
  rccmNumber: z.string().trim().max(120).optional().or(z.literal("")),
  niuNumber: z.string().trim().max(120).optional().or(z.literal("")),
  freeShippingThresholdXaf: z.coerce.number().int().min(0),
  defaultDeliveryFeeXaf: z.coerce.number().int().min(0),
  velvetBoxFeeXaf: z.coerce.number().int().min(0),
  giftBoxFeeXaf: z.coerce.number().int().min(0),
  gscVerification: z.string().trim().max(200).optional().or(z.literal("")),
  gaMeasurementId: z.string().trim().max(60).optional().or(z.literal("")),
  metaPixelId: z.string().trim().max(60).optional().or(z.literal("")),
  omMerchantCode: z.string().trim().max(60).optional().or(z.literal("")),
  omMerchantName: z.string().trim().max(120).optional().or(z.literal("")),
  omUssdTemplate: z.string().trim().max(80).optional(),
  momoMerchantCode: z.string().trim().max(60).optional().or(z.literal("")),
  momoMerchantName: z.string().trim().max(120).optional().or(z.literal("")),
  momoUssdTemplate: z.string().trim().max(80).optional(),
  paymentExpiryHours: z.coerce.number().int().min(1).max(168).optional(),
  engravingDepositPercent: z.coerce.number().int().min(10).max(100).optional(),
  requireDepositOnEngraving: z.boolean().optional(),
  orderCutoffHour: z.coerce.number().int().min(8).max(22).optional(),
  defaultLaserMinDays: z.coerce.number().int().min(0).max(30).optional(),
  defaultLaserMaxDays: z.coerce.number().int().min(0).max(30).optional(),
  defaultPrintMinDays: z.coerce.number().int().min(0).max(30).optional(),
  defaultPrintMaxDays: z.coerce.number().int().min(0).max(30).optional(),
  defaultBespokeMinDays: z.coerce.number().int().min(0).max(60).optional(),
  defaultBespokeMaxDays: z.coerce.number().int().min(0).max(60).optional(),
  smsProvider: z.string().trim().max(40).optional(),
  maintenanceMode: z.boolean().optional(),
  maintenanceTitle: z.string().trim().max(160).optional(),
  maintenanceMessage: z.string().trim().max(600).optional(),
});

export const deliveryZoneSchema = z.object({
  city: z.string().trim().min(2).max(100),
  feeXaf: z.coerce.number().int().min(0).max(500000),
  estimatedDelay: z.string().trim().min(2).max(80),
  minDays: z.coerce.number().int().min(1).max(30).default(1),
  maxDays: z.coerce.number().int().min(1).max(30).default(2),
  sortOrder: z.coerce.number().int().default(0),
});

export const createReviewSchema = z.object({
  productId: z.string().min(1),
  authorName: z.string().trim().min(2, "Indiquez votre nom ou prénom").max(80),
  authorCity: z.string().trim().max(60).optional().or(z.literal("")),
  orderReference: z.string().trim().max(60).optional().or(z.literal("")),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(8, "Partagez un court avis (8 caractères min.)").max(1000),
  photos: z.array(z.string().trim().min(1)).max(3).optional().default([]),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(6),
  newPassword: z.string().min(8, "Le nouveau mot de passe doit contenir au moins 8 caractères"),
});

export const createStaffSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  password: z.string().min(8, "Mot de passe : 8 caractères minimum"),
  role: z.enum(["ADMIN", "STAFF", "COMMERCIAL", "ATELIER", "LOGISTIQUE"]).default("STAFF"),
});
