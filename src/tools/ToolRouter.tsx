import { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { getRelatedPublicTools, usePublicData } from '../context/PublicDataContext';
import { ArrowLeft, Heart, Share2 } from 'lucide-react';
import AdBanner from '../components/AdBanner';
import ToolSeoContent from '../components/ToolSeoContent';
import AIPowerAssistant from '../components/AIPowerAssistant';
import { isPriorityGeminiTool } from '../config/toolAiRegistry';
import { trackEvent } from '../utils/analytics';
import { getToolStatus } from '../utils/toolPlatform';
import ToolCard from '../components/ToolCard';

// Calculator Tools
import {
  BasicCalculator, ScientificCalculator, BMICalculator, AgeCalculator, PercentageCalculator,
  SIPCalculator, EMICalculator, GSTCalculator, CompoundInterestCalculator,
  DiscountCalculator, FuelCalculator, ProfitLossCalculator, SalaryCalculator, TipCalculator,
  DateDifferenceCalculator, AreaVolumeCalculator, TimeDurationCalculator
} from './CalculatorTools';

// Currency Tools
import { CurrencyConverter, CryptoConverter, ForexCalculator } from './CurrencyTools';

// Text Tools
import {
  WordCounter, CaseConverter, PasswordGenerator, QRGenerator,
  TextCompare, LoremIpsum, FancyText, TextReverser, DuplicateRemover
} from './TextTools';

// Developer Tools
import {
  JSONFormatter, Base64Encoder, HTMLFormatter, CSSMinifier,
  JSMinifier, RegexTester, MD5Generator, URLEncoder, ColorPickerDev
} from './DeveloperTools';

// SEO Tools
import {
  MetaTagGenerator, KeywordDensity, SitemapGenerator, RobotsTxtGenerator, OpenGraphGenerator
} from './SEOTools';

// PDF & Image Tools
import {
  PDFMerge, PDFSplit, ImageToPDF, PDFToImage, PDFWatermark, PDFRotate,
  ImageCompressor, ImageResizer, ImageConverter, ImageCropper, ColorPicker,
  MemeGenerator, TwitterHeader, ImageToWebP, JPGtoPNG, SVGConverter
} from './PdfImageTools';

// Misc Tools
import {
  WorldClock, Stopwatch, CountdownTimer, TimezoneConverter, UnixTimestamp,
  UnitConverter, NumberConverter, GPACalculator, RomanNumerals, EquationSolver,
  CaloriesCalculator, WaterIntake, PregnancyCalculator, BodyFatCalculator,
  TaxCalculator, LoanCalculator, SavingsPlanner, RetirementCalculator, CryptoTracker,
  HashtagGenerator, YouTubeTags, YouTubeTagFinder, ThumbnailDownloader, InstagramBioGenerator,
  AICaptionGenerator, AIHashtagGenerator, AITitleGenerator, AIParaphraser, AISummarizer, AIEmailWriter,
  ComingSoonTool
} from './MiscTools';

import {
  InstagramUsernameGenerator,
  InstagramCaptionGenerator,
  InstagramHashtagGenerator,
  InstagramEngagementCalculator,
  InstagramReelCaptionGenerator,
  InstagramUsernameChecker,
  InstagramGiveawayPicker,
  InstagramFontGenerator,
  InstagramStorySizeResizer,
} from './InstagramTools';

import {
  YouTubeTitleGenerator,
  YouTubeDescriptionGenerator,
  YouTubeThumbnailPreview,
  YouTubeEarningsCalculator,
  YouTubeKeywordFinder,
  YouTubeScriptGenerator,
  YouTubeShortsCaptionGenerator,
  YouTubeSEOScoreChecker,
} from './YouTubeTools';

import {
  TikTokViralCaptionGenerator,
  TikTokUsernameGenerator,
  TikTokHashtagGenerator,
  TikTokTrendFinder,
  TikTokEarningsCalculator,
} from './TikTokTools';

import {
  FacebookBioGenerator,
  FacebookCaptionGenerator,
  FacebookAdCopyGenerator,
  FacebookEngagementCalculator,
} from './FacebookTools';

import {
  TwitterTweetGenerator,
  TwitterViralTweetGenerator,
  TwitterThreadGenerator,
  TwitterBioGenerator,
} from './TwitterTools';

import {
  LinkedInHeadlineGenerator,
  LinkedInProfileOptimizer,
  LinkedInPostGenerator,
} from './LinkedInTools';

import {
  WhatsAppLinkGenerator,
  WhatsAppQRGenerator,
  WhatsAppClickToChatGenerator,
  TelegramUsernameGenerator,
  TelegramBioGenerator,
} from './MessagingTools';

import {
  ViralHookGenerator,
  AIPostGenerator,
  MemeCaptionGenerator,
  AIScriptGenerator,
  ContentRepurposeTool,
  ContentIdeaGenerator,
} from './AIToolsExtra';

import {
  IngredientQuantityCalculator,
  CookingUnitConverter,
  RecipeCaloriesCalculator,
  RecipeCostCalculator,
  GroceryListGenerator,
  MealPlanner,
  LeftoverRecipeGenerator,
  IngredientSubstituteFinder,
  TiffinRecipeIdeas,
  BakingMeasurementConverter,
  SpiceMixCalculator,
  FoodExpiryPlanner,
  KitchenInventoryTracker,
  RecipeStepFormatter,
  IndianRecipeNameGenerator,
} from './RecipeFoodTools';

import {
  ResumeBuilder,
  CVMaker,
  CoverLetterGenerator,
  ATSResumeChecker,
  ResumeSummaryGenerator,
  ResumeBulletPointGenerator,
  LinkedInHeadlineGenerator as LinkedInHeadlineGeneratorCareer,
  LinkedInAboutGenerator,
  JobDescriptionGenerator,
  InterviewQuestionsGenerator,
  InterviewAnswerGenerator,
  SalaryNegotiationScriptGenerator,
  ResignationLetterGenerator,
  JobApplicationEmailGenerator,
  CareerPathFinder,
  SkillGapAnalyzer,
  PortfolioProjectIdeaGenerator,
  FreelanceProfileGenerator,
  JobTracker,
  ResumeKeywordExtractor,
  ATSKeywordMatchChecker,
  ProfessionalBioGenerator,
  InternshipApplicationGenerator,
  PromotionRequestLetterGenerator,
} from './ResumeCareerTools';

import {
  BusinessPlanGenerator,
  StartupIdeaGenerator,
  BusinessNameGenerator,
  SloganGenerator,
  PitchDeckOutlineGenerator,
  SWOTAnalysisGenerator,
  BusinessModelCanvasGenerator,
  CompetitorAnalysisTemplate,
  ProductPricingCalculator,
  ProfitMarginCalculator as ProfitMarginCalculatorBusiness,
  BreakEvenCalculator,
  StartupCostCalculator,
  MonthlyRecurringRevenueCalculator,
  CustomerAcquisitionCostCalculator,
  CustomerLifetimeValueCalculator,
  ROICalculator as ROICalculatorBusiness,
  CashFlowPlanner,
  InvoiceGenerator as InvoiceGeneratorBusiness,
  QuotationGenerator,
  ReceiptGenerator,
  MarketingPlanGenerator,
  BuyerPersonaGenerator,
  SalesScriptGenerator,
  ElevatorPitchGenerator,
  BrandPositioningGenerator,
  MissionVisionGenerator,
  StartupLaunchChecklist,
  FundingPitchEmailGenerator,
  CoFounderAgreementChecklist,
  AgencyProposalGenerator,
} from './BusinessStartupTools';

import {
  PrivacyPolicyGenerator,
  TermsAndConditionsGenerator,
  RefundPolicyGenerator,
  DisclaimerGenerator,
  CookiePolicyGenerator,
  ShippingPolicyGenerator,
  ReturnPolicyGenerator,
  RentAgreementGenerator,
  LeaseAgreementGenerator,
  NDAGenerator,
  FreelanceContractGenerator,
  ServiceAgreementGenerator,
  BusinessAgreementGenerator,
  PartnershipAgreementGenerator,
  CoFounderAgreementGenerator,
  EmploymentContractGenerator,
  OfferLetterGenerator,
  ExperienceLetterGenerator,
  RelievingLetterGenerator,
  ResignationAcceptanceLetterGenerator,
  InvoiceTermsGenerator,
  PaymentAgreementGenerator,
  LoanAgreementGenerator,
  DemandLetterGenerator,
  CeaseAndDesistLetterGenerator,
  AuthorizationLetterGenerator,
  ConsentLetterGenerator,
  AffidavitTemplateGenerator,
  LegalNoticeGenerator,
  PowerOfAttorneyChecklist,
} from './LegalDocumentTools';

import {
  ProductDescriptionGenerator,
  ProductTitleGenerator,
  ProductSEOGenerator,
  AmazonListingGenerator,
  ShopifyProductDescriptionGenerator,
  FlipkartListingGenerator,
  EtsyListingGenerator,
  EbayListingGenerator,
  ProductBulletPointsGenerator,
  ProductSpecificationGenerator,
  ProductImageAltTextGenerator,
  ProductFAQGenerator,
  EcommerceProfitCalculator,
  DropshippingProfitCalculator,
  EcommerceProductPricingCalculator,
  ShippingCostCalculator,
  EcommerceDiscountCalculator,
  CouponCodeGenerator,
  BundlePricingCalculator,
  BreakEvenProductCalculator,
  ReturnRateCalculator,
  InventoryReorderCalculator,
  StockProfitPlanner,
  ReviewResponseGenerator,
  NegativeReviewReplyGenerator,
  CustomerSupportReplyGenerator,
  EcommerceReturnPolicyGenerator,
  EcommerceShippingPolicyGenerator,
  ProductLaunchChecklist,
  EcommerceStoreAuditChecklist,
  MarketplaceFeeCalculator,
  ProductTagGenerator,
  MetaTitleDescriptionGenerator,
  ProductComparisonTableGenerator,
  SellerInvoiceGenerator,
} from './EcommerceSellerTools';

import {
  HomeLoanEMICalculator,
  MortgageCalculatorRealEstate,
  RentVsBuyCalculator,
  PropertyROICalculator,
  RentalYieldCalculator,
  StampDutyCalculator,
  RegistrationFeeCalculator,
  PropertyAffordabilityCalculator,
  DownPaymentCalculator,
  LoanEligibilityCalculator,
  HomeLoanPrepaymentCalculator,
  PropertyTaxEstimator,
  ConstructionCostCalculator,
  HouseBuildingCostCalculator,
  PaintCostCalculator,
  FlooringCostCalculator,
  TileCalculator,
  BrickCalculator,
  CementConcreteCalculator,
  LandAreaConverter,
  CarpetBuiltupSuperBuiltupCalculator,
  RoomAreaCalculator,
  RentIncreaseCalculator,
  SecurityDepositCalculator,
  BrokerageCalculator,
  PropertyListingDescriptionGenerator,
  RealEstateAdCopyGenerator,
  PropertyTitleGenerator,
  PropertyInspectionChecklist,
  MovingCostCalculator,
  TenantScreeningChecklist,
  LandlordRentReceiptGenerator,
  LeaseRenewalLetterGenerator,
  PropertyMaintenanceCostPlanner,
  RealEstateInvestmentComparison,
} from './RealEstateTools';

import {
  MarketingPlanGeneratorMarketing,
  AdCopyGenerator,
  GoogleAdsHeadlineGenerator,
  FacebookAdsCopyGenerator,
  InstagramAdCaptionGenerator,
  TikTokAdScriptGenerator,
  YouTubeAdScriptGenerator,
  LandingPageCopyGenerator,
  EmailSubjectLineGenerator,
  EmailCampaignGenerator,
  CTAGenerator,
  CampaignNameGenerator,
  BuyerPersonaGeneratorMarketing,
  CustomerAvatarGenerator,
  MarketingCalendarGenerator,
  ContentCalendarGenerator,
  SocialMediaCampaignPlanner,
  LeadMagnetIdeaGenerator,
  SalesFunnelGenerator,
  ABTestIdeaGenerator,
  UTMBuilder,
  ROASCalculator,
  CPACalculator,
  CPMCalculator,
  CTRCalculator,
  ConversionRateCalculator,
  LeadConversionCalculator,
  AdBudgetCalculator,
  MarketingROICalculator,
  InfluencerCampaignCalculator,
  BrandVoiceGenerator,
  ValuePropositionGenerator,
  OfferGenerator,
  PromoMessageGenerator,
  PressReleaseGenerator,
} from './MarketingTools';

import {
  WeddingInvitationTextGenerator,
  SaveTheDateMessageGenerator,
  WeddingCardContentGenerator,
  WeddingWebsiteContentGenerator,
  RSVPFormGenerator,
  GuestListManager,
  WeddingBudgetCalculator,
  WeddingEventScheduleGenerator,
  WeddingHashtagGenerator,
  CoupleNameLogoTextGenerator,
  WeddingCountdownGenerator,
  WeddingTimelineGenerator,
  InvitationLinkNamePersonalizer,
  WeddingQRCodeGenerator,
  WeddingThankYouMessageGenerator,
  WeddingWhatsAppMessageGenerator,
  WeddingEmailInvitationGenerator,
  WeddingSMSInvitationGenerator,
  WeddingVenueChecklist,
  WeddingVendorChecklist,
  WeddingPhotographyShotList,
  WeddingPackingChecklist,
  WeddingPlanningChecklist,
  WeddingMenuPlanner,
  WeddingSeatingPlanHelper,
  WeddingExpenseSplitCalculator,
  WeddingGiftTracker,
  InvitationCardSizeGuide,
  WeddingColorPaletteGenerator,
  WeddingThemeIdeaGenerator,
  WeddingPhotoPromptGenerator,
  CoupleStoryGenerator,
  WeddingVowsGenerator,
  WeddingProgramGenerator,
  WeddingLocationMapLinkGenerator,
} from './WeddingInvitationTools';

import {
  TripBudgetCalculator,
  TravelItineraryPlanner,
  PackingListGenerator,
  FuelCostCalculator,
  RoadTripCostCalculator,
  TravelExpenseSplitter,
  HotelChecklistGenerator,
  VisaDocumentChecklist,
  HoneymoonPlanner,
  WeekendTripPlanner,
  DestinationIdeaGenerator,
  TravelRoutePlanner,
  TravelCountdownGenerator,
  TravelSavingsPlanner,
  TravelCurrencyCalculator,
  TravelInsuranceChecklist,
  FlightPackingChecklist,
  TrainTravelChecklist,
  InternationalTravelChecklist,
  FamilyTripPlanner,
  CoupleTripPlanner,
  SoloTravelPlanner,
  BusinessTravelChecklist,
  TravelDocumentOrganizer,
  EmergencyContactCardGenerator,
  TravelJournalPromptGenerator,
  TravelCaptionGenerator,
  TravelHashtagGenerator,
  TravelPhotoShotList,
  CampingChecklistGenerator,
  BeachTripChecklist,
  MountainTripChecklist,
  PilgrimageTripPlanner,
  TravelMealPlanner,
  TravelMapLinkGenerator,
} from './TravelTools';

import {
  DomainNameGenerator,
  DomainAvailabilityChecker,
  WhoisLookup,
  DnsLookup,
  NameserverChecker,
  IpLookup,
  ReverseIpLookup,
  SslCertificateChecker,
  SslExpiryChecker,
  UptimeChecker,
  WebsiteStatusChecker,
  HttpHeaderChecker,
  RedirectChecker,
  DomainAgeChecker,
  DomainExpiryChecker,
  HostingCostCalculator,
  CloudHostingCostEstimator,
  BandwidthCalculator,
  StorageCalculator,
  WebsiteMigrationChecklist,
  WordpressMigrationChecklist,
  HostingRequirementCalculator,
  ServerPortChecker,
  EmailDnsChecker,
  MxRecordChecker,
  SpfRecordGenerator,
  DkimRecordGuide,
  DmarcRecordGenerator,
  CnameRecordGenerator,
  ARecordGuide,
  SubdomainPlanner,
  DomainRenewalCostCalculator,
  WebsiteLaunchChecklist,
  HostingComparisonTableGenerator,
  WebsiteBackupPlanner,
} from './DomainHostingTools';
import { BankingPaymentTool } from './BankingPaymentTools';
import { AIImageStudioTool } from './AIImageStudioTools';
import { AIVideoStudioTool } from './AIVideoStudioTools';
import { ImageGenerationTool } from './ImageGenerationTools';
import { VideoGenerationTool } from './VideoGenerationTools';

const componentMap: Record<string, React.ComponentType> = {
  BankingPaymentTool,
  AIImageStudioTool,
  AIVideoStudioTool,
  ImageGenerationTool,
  VideoGenerationTool,
  BasicCalculator, ScientificCalculator, BMICalculator, AgeCalculator, PercentageCalculator,
  SIPCalculator, EMICalculator, GSTCalculator, CompoundInterestCalculator,
  DiscountCalculator, FuelCalculator, ProfitLossCalculator, SalaryCalculator, TipCalculator,
  DateDifferenceCalculator, AreaVolumeCalculator, TimeDurationCalculator,
  CurrencyConverter, CryptoConverter, ForexCalculator,
  WordCounter, CaseConverter, PasswordGenerator, QRGenerator,
  TextCompare, LoremIpsum, FancyText, TextReverser, DuplicateRemover,
  JSONFormatter, Base64Encoder, HTMLFormatter, CSSMinifier,
  JSMinifier, RegexTester, MD5Generator, URLEncoder, ColorPickerDev,
  MetaTagGenerator, KeywordDensity, SitemapGenerator, RobotsTxtGenerator, OpenGraphGenerator,
  PDFMerge, PDFSplit, ImageToPDF, PDFToImage, PDFWatermark, PDFRotate,
  ImageCompressor, ImageResizer, ImageConverter, ImageCropper, ColorPicker,
  MemeGenerator, TwitterHeader, ImageToWebP, JPGtoPNG, SVGConverter,
  WorldClock, Stopwatch, CountdownTimer, TimezoneConverter, UnixTimestamp,
  UnitConverter, NumberConverter, GPACalculator, RomanNumerals, EquationSolver,
  CaloriesCalculator, WaterIntake, PregnancyCalculator, BodyFatCalculator,
  TaxCalculator, LoanCalculator, SavingsPlanner, RetirementCalculator, CryptoTracker,
  HashtagGenerator, YouTubeTags, YouTubeTagFinder, ThumbnailDownloader, InstagramBioGenerator,
  AICaptionGenerator, AIHashtagGenerator, AITitleGenerator, AIParaphraser, AISummarizer, AIEmailWriter,
  InstagramUsernameGenerator,
  InstagramCaptionGenerator,
  InstagramHashtagGenerator,
  InstagramEngagementCalculator,
  InstagramReelCaptionGenerator,
  InstagramUsernameChecker,
  InstagramGiveawayPicker,
  InstagramFontGenerator,
  InstagramStorySizeResizer,
  YouTubeTitleGenerator,
  YouTubeDescriptionGenerator,
  YouTubeThumbnailPreview,
  YouTubeEarningsCalculator,
  YouTubeKeywordFinder,
  YouTubeScriptGenerator,
  YouTubeShortsCaptionGenerator,
  YouTubeSEOScoreChecker,
  TikTokViralCaptionGenerator,
  TikTokUsernameGenerator,
  TikTokHashtagGenerator,
  TikTokTrendFinder,
  TikTokEarningsCalculator,
  FacebookBioGenerator,
  FacebookCaptionGenerator,
  FacebookAdCopyGenerator,
  FacebookEngagementCalculator,
  TwitterTweetGenerator,
  TwitterViralTweetGenerator,
  TwitterThreadGenerator,
  TwitterBioGenerator,
  LinkedInHeadlineGenerator,
  LinkedInProfileOptimizer,
  LinkedInPostGenerator,
  WhatsAppLinkGenerator,
  WhatsAppQRGenerator,
  WhatsAppClickToChatGenerator,
  TelegramUsernameGenerator,
  TelegramBioGenerator,
  ViralHookGenerator,
  AIPostGenerator,
  MemeCaptionGenerator,
  AIScriptGenerator,
  ContentRepurposeTool,
  ContentIdeaGenerator,
  IngredientQuantityCalculator,
  CookingUnitConverter,
  RecipeCaloriesCalculator,
  RecipeCostCalculator,
  GroceryListGenerator,
  MealPlanner,
  LeftoverRecipeGenerator,
  IngredientSubstituteFinder,
  TiffinRecipeIdeas,
  BakingMeasurementConverter,
  SpiceMixCalculator,
  FoodExpiryPlanner,
  KitchenInventoryTracker,
  RecipeStepFormatter,
  IndianRecipeNameGenerator,
  ResumeBuilder,
  CVMaker,
  CoverLetterGenerator,
  ATSResumeChecker,
  ResumeSummaryGenerator,
  ResumeBulletPointGenerator,
  LinkedInHeadlineGeneratorCareer,
  LinkedInAboutGenerator,
  JobDescriptionGenerator,
  InterviewQuestionsGenerator,
  InterviewAnswerGenerator,
  SalaryNegotiationScriptGenerator,
  ResignationLetterGenerator,
  JobApplicationEmailGenerator,
  CareerPathFinder,
  SkillGapAnalyzer,
  PortfolioProjectIdeaGenerator,
  FreelanceProfileGenerator,
  JobTracker,
  ResumeKeywordExtractor,
  ATSKeywordMatchChecker,
  ProfessionalBioGenerator,
  InternshipApplicationGenerator,
  PromotionRequestLetterGenerator,
  BusinessPlanGenerator,
  StartupIdeaGenerator,
  BusinessNameGenerator,
  SloganGenerator,
  PitchDeckOutlineGenerator,
  SWOTAnalysisGenerator,
  BusinessModelCanvasGenerator,
  CompetitorAnalysisTemplate,
  ProductPricingCalculator,
  ProfitMarginCalculatorBusiness,
  BreakEvenCalculator,
  StartupCostCalculator,
  MonthlyRecurringRevenueCalculator,
  CustomerAcquisitionCostCalculator,
  CustomerLifetimeValueCalculator,
  ROICalculatorBusiness,
  CashFlowPlanner,
  InvoiceGeneratorBusiness,
  QuotationGenerator,
  ReceiptGenerator,
  MarketingPlanGenerator,
  BuyerPersonaGenerator,
  SalesScriptGenerator,
  ElevatorPitchGenerator,
  BrandPositioningGenerator,
  MissionVisionGenerator,
  StartupLaunchChecklist,
  FundingPitchEmailGenerator,
  CoFounderAgreementChecklist,
  AgencyProposalGenerator,
  PrivacyPolicyGenerator,
  TermsAndConditionsGenerator,
  RefundPolicyGenerator,
  DisclaimerGenerator,
  CookiePolicyGenerator,
  ShippingPolicyGenerator,
  ReturnPolicyGenerator,
  RentAgreementGenerator,
  LeaseAgreementGenerator,
  NDAGenerator,
  FreelanceContractGenerator,
  ServiceAgreementGenerator,
  BusinessAgreementGenerator,
  PartnershipAgreementGenerator,
  CoFounderAgreementGenerator,
  EmploymentContractGenerator,
  OfferLetterGenerator,
  ExperienceLetterGenerator,
  RelievingLetterGenerator,
  ResignationAcceptanceLetterGenerator,
  InvoiceTermsGenerator,
  PaymentAgreementGenerator,
  LoanAgreementGenerator,
  DemandLetterGenerator,
  CeaseAndDesistLetterGenerator,
  AuthorizationLetterGenerator,
  ConsentLetterGenerator,
  AffidavitTemplateGenerator,
  LegalNoticeGenerator,
  PowerOfAttorneyChecklist,
  ProductDescriptionGenerator,
  ProductTitleGenerator,
  ProductSEOGenerator,
  AmazonListingGenerator,
  ShopifyProductDescriptionGenerator,
  FlipkartListingGenerator,
  EtsyListingGenerator,
  EbayListingGenerator,
  ProductBulletPointsGenerator,
  ProductSpecificationGenerator,
  ProductImageAltTextGenerator,
  ProductFAQGenerator,
  EcommerceProfitCalculator,
  DropshippingProfitCalculator,
  EcommerceProductPricingCalculator,
  ShippingCostCalculator,
  EcommerceDiscountCalculator,
  CouponCodeGenerator,
  BundlePricingCalculator,
  BreakEvenProductCalculator,
  ReturnRateCalculator,
  InventoryReorderCalculator,
  StockProfitPlanner,
  ReviewResponseGenerator,
  NegativeReviewReplyGenerator,
  CustomerSupportReplyGenerator,
  EcommerceReturnPolicyGenerator,
  EcommerceShippingPolicyGenerator,
  ProductLaunchChecklist,
  EcommerceStoreAuditChecklist,
  MarketplaceFeeCalculator,
  ProductTagGenerator,
  MetaTitleDescriptionGenerator,
  ProductComparisonTableGenerator,
  SellerInvoiceGenerator,
  HomeLoanEMICalculator,
  MortgageCalculatorRealEstate,
  RentVsBuyCalculator,
  PropertyROICalculator,
  RentalYieldCalculator,
  StampDutyCalculator,
  RegistrationFeeCalculator,
  PropertyAffordabilityCalculator,
  DownPaymentCalculator,
  LoanEligibilityCalculator,
  HomeLoanPrepaymentCalculator,
  PropertyTaxEstimator,
  ConstructionCostCalculator,
  HouseBuildingCostCalculator,
  PaintCostCalculator,
  FlooringCostCalculator,
  TileCalculator,
  BrickCalculator,
  CementConcreteCalculator,
  LandAreaConverter,
  CarpetBuiltupSuperBuiltupCalculator,
  RoomAreaCalculator,
  RentIncreaseCalculator,
  SecurityDepositCalculator,
  BrokerageCalculator,
  PropertyListingDescriptionGenerator,
  RealEstateAdCopyGenerator,
  PropertyTitleGenerator,
  PropertyInspectionChecklist,
  MovingCostCalculator,
  TenantScreeningChecklist,
  LandlordRentReceiptGenerator,
  LeaseRenewalLetterGenerator,
  PropertyMaintenanceCostPlanner,
  RealEstateInvestmentComparison,
  MarketingPlanGeneratorMarketing,
  AdCopyGenerator,
  GoogleAdsHeadlineGenerator,
  FacebookAdsCopyGenerator,
  InstagramAdCaptionGenerator,
  TikTokAdScriptGenerator,
  YouTubeAdScriptGenerator,
  LandingPageCopyGenerator,
  EmailSubjectLineGenerator,
  EmailCampaignGenerator,
  CTAGenerator,
  CampaignNameGenerator,
  BuyerPersonaGeneratorMarketing,
  CustomerAvatarGenerator,
  MarketingCalendarGenerator,
  ContentCalendarGenerator,
  SocialMediaCampaignPlanner,
  LeadMagnetIdeaGenerator,
  SalesFunnelGenerator,
  ABTestIdeaGenerator,
  UTMBuilder,
  ROASCalculator,
  CPACalculator,
  CPMCalculator,
  CTRCalculator,
  ConversionRateCalculator,
  LeadConversionCalculator,
  AdBudgetCalculator,
  MarketingROICalculator,
  InfluencerCampaignCalculator,
  BrandVoiceGenerator,
  ValuePropositionGenerator,
  OfferGenerator,
  PromoMessageGenerator,
  PressReleaseGenerator,
  WeddingInvitationTextGenerator,
  SaveTheDateMessageGenerator,
  WeddingCardContentGenerator,
  WeddingWebsiteContentGenerator,
  RSVPFormGenerator,
  GuestListManager,
  WeddingBudgetCalculator,
  WeddingEventScheduleGenerator,
  WeddingHashtagGenerator,
  CoupleNameLogoTextGenerator,
  WeddingCountdownGenerator,
  WeddingTimelineGenerator,
  InvitationLinkNamePersonalizer,
  WeddingQRCodeGenerator,
  WeddingThankYouMessageGenerator,
  WeddingWhatsAppMessageGenerator,
  WeddingEmailInvitationGenerator,
  WeddingSMSInvitationGenerator,
  WeddingVenueChecklist,
  WeddingVendorChecklist,
  WeddingPhotographyShotList,
  WeddingPackingChecklist,
  WeddingPlanningChecklist,
  WeddingMenuPlanner,
  WeddingSeatingPlanHelper,
  WeddingExpenseSplitCalculator,
  WeddingGiftTracker,
  InvitationCardSizeGuide,
  WeddingColorPaletteGenerator,
  WeddingThemeIdeaGenerator,
  WeddingPhotoPromptGenerator,
  CoupleStoryGenerator,
  WeddingVowsGenerator,
  WeddingProgramGenerator,
  WeddingLocationMapLinkGenerator,
  TripBudgetCalculator,
  TravelItineraryPlanner,
  PackingListGenerator,
  FuelCostCalculator,
  RoadTripCostCalculator,
  TravelExpenseSplitter,
  HotelChecklistGenerator,
  VisaDocumentChecklist,
  HoneymoonPlanner,
  WeekendTripPlanner,
  DestinationIdeaGenerator,
  TravelRoutePlanner,
  TravelCountdownGenerator,
  TravelSavingsPlanner,
  TravelCurrencyCalculator,
  TravelInsuranceChecklist,
  FlightPackingChecklist,
  TrainTravelChecklist,
  InternationalTravelChecklist,
  FamilyTripPlanner,
  CoupleTripPlanner,
  SoloTravelPlanner,
  BusinessTravelChecklist,
  TravelDocumentOrganizer,
  EmergencyContactCardGenerator,
  TravelJournalPromptGenerator,
  TravelCaptionGenerator,
  TravelHashtagGenerator,
  TravelPhotoShotList,
  CampingChecklistGenerator,
  BeachTripChecklist,
  MountainTripChecklist,
  PilgrimageTripPlanner,
  TravelMealPlanner,
  TravelMapLinkGenerator,
  DomainNameGenerator,
  DomainAvailabilityChecker,
  WhoisLookup,
  DnsLookup,
  NameserverChecker,
  IpLookup,
  ReverseIpLookup,
  SslCertificateChecker,
  SslExpiryChecker,
  UptimeChecker,
  WebsiteStatusChecker,
  HttpHeaderChecker,
  RedirectChecker,
  DomainAgeChecker,
  DomainExpiryChecker,
  HostingCostCalculator,
  CloudHostingCostEstimator,
  BandwidthCalculator,
  StorageCalculator,
  WebsiteMigrationChecklist,
  WordpressMigrationChecklist,
  HostingRequirementCalculator,
  ServerPortChecker,
  EmailDnsChecker,
  MxRecordChecker,
  SpfRecordGenerator,
  DkimRecordGuide,
  DmarcRecordGenerator,
  CnameRecordGenerator,
  ARecordGuide,
  SubdomainPlanner,
  DomainRenewalCostCalculator,
  WebsiteLaunchChecklist,
  HostingComparisonTableGenerator,
  WebsiteBackupPlanner,
};

export function isToolComponentImplemented(componentName: string): boolean {
  return Object.prototype.hasOwnProperty.call(componentMap, componentName);
}

export default function ToolRouter() {
  const { activeToolId, goBack, darkMode, favorites, toggleFavorite, t, incrementToolUsage, addRecentTool, superAdminTestBypassActive } = useApp();
  const { publicTools, publicCategories } = usePublicData();

  useEffect(() => {
    if (!activeToolId) return;
    incrementToolUsage(activeToolId);
    addRecentTool(activeToolId);
    trackEvent('tool_open', { tool_id: activeToolId });
  }, [activeToolId]);

  const tool = publicTools.find(t => t.id === activeToolId || t.slug === activeToolId);
  if (!tool) return null;

  const Component = componentMap[tool.component];
  const isFav = favorites.includes(tool.id);
  const category = publicCategories.find(cat => cat.id === tool.category || cat.slug === tool.categorySlug);
  const toolStatus = getToolStatus(tool);
  const relatedTools = getRelatedPublicTools(tool, publicTools, publicCategories, 4);
  const statusText = toolStatus === 'api-ready' ? 'API-ready frontend' : toolStatus === 'local-working' ? 'Local working tool' : 'Browser-ready tool';

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: tool.name, text: tool.description, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  return (
    <div className="three-d-page tool-detail-page min-h-screen pt-20 pb-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Breadcrumb */}
        <div className="flex items-center justify-between mb-6">
          <button onClick={goBack}
            className={`btn-3d tilt-touch flex items-center gap-2 text-sm font-medium transition-colors ${darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'}`}>
            <ArrowLeft className="w-4 h-4" />
            {t('back')}
          </button>
          <div className="flex items-center gap-2">
            <button onClick={() => toggleFavorite(tool.id)}
              className={`btn-3d tilt-touch flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${isFav ? 'bg-red-100 text-red-600 dark:bg-red-900/30' : darkMode ? 'bg-gray-700 text-gray-400 hover:text-red-400' : 'bg-gray-100 text-gray-500 hover:text-red-500'}`}>
              <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
              {isFav ? t('removeFavorite') : t('addFavorite')}
            </button>
            <button onClick={handleShare}
              className={`btn-3d tilt-touch flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${darkMode ? 'bg-gray-700 text-gray-400 hover:text-white' : 'bg-gray-100 text-gray-500 hover:text-gray-900'}`}>
              <Share2 className="w-3.5 h-3.5" /> {t('share')}
            </button>
          </div>
        </div>

        {/* Tool Header */}
        <div className="tool-hero-3d panel-3d tilt-touch mb-6 p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <span className={`tool-hero-icon-3d flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-lg border text-3xl ${darkMode ? 'border-white/10 bg-white/[0.07]' : 'border-slate-200 bg-slate-50'}`}>{tool.icon}</span>
              <div>
                {category && (
                  <div className={`mb-1 text-xs font-black uppercase ${darkMode ? 'text-cyan-300' : 'text-blue-600'}`}>{category.name}</div>
                )}
                <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>{tool.name}</h1>
                <p className={`mt-1 text-sm leading-6 ${darkMode ? 'text-gray-400' : 'text-slate-500'}`}>{tool.description}</p>
              </div>
            </div>
            <div className="flex flex-shrink-0 flex-col gap-2 text-xs font-black">
              <div className={`status-chip-3d px-3 py-2 ${toolStatus === 'api-ready' ? darkMode ? 'text-amber-100' : 'text-amber-700' : darkMode ? 'text-cyan-100' : 'text-blue-700'}`}>
                {statusText}
              </div>
              <div className={`rounded-xl px-3 py-2 text-center ${darkMode ? 'bg-white/[0.06] text-slate-300' : 'bg-slate-50 text-slate-600'}`}>
                {tool.estimatedTime || 'Instant'}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {tool.tags.map(tag => (
              <span key={tag} className={`tag-3d px-2 py-0.5 rounded-md text-xs ${darkMode ? 'bg-white/[0.06] text-gray-400' : 'bg-slate-50 text-slate-500'}`}>
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Top Ad */}
        <AdBanner slot="1111111111" format="horizontal" className="mb-6" />

        {tool.requiresApi && (
          <div className={`mb-6 rounded-3xl border p-4 text-sm ${
            darkMode ? 'border-amber-300/20 bg-amber-300/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}>
            {superAdminTestBypassActive
              ? 'Super admin test bypass is active. You can test this API-ready UI with clearly labeled demo previews when backend/API keys are missing; real live results still require configured provider keys.'
              : 'This tool has an API-ready interface. Live/API results require backend integration and configured environment variables; no fake live result is shown.'}
          </div>
        )}

        {isPriorityGeminiTool(tool) && <AIPowerAssistant tool={tool} />}

        {/* Tool Content */}
        <div className="tool-stage-3d">
          {Component ? <Component /> : <ComingSoonTool name={tool.name} icon={tool.icon} />}
        </div>

        <ToolSeoContent tool={tool} />

        {relatedTools.length > 0 && (
          <section className="mt-8">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className={`text-xl font-black ${darkMode ? 'text-white' : 'text-slate-950'}`}>Related tools</h2>
              <span className={`text-xs font-bold uppercase tracking-[0.16em] ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>Dynamic discovery</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {relatedTools.map(item => <ToolCard key={item.id} tool={item} compact />)}
            </div>
          </section>
        )}

        {/* Bottom Ad */}
        <AdBanner slot="2222222222" format="rectangle" className="mt-6" />
      </div>
    </div>
  );
}
