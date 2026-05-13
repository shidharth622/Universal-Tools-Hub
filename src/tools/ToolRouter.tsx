import { useEffect } from 'react';
import { tools } from '../data/tools';
import { useApp } from '../context/AppContext';
import { ArrowLeft, Heart, Share2 } from 'lucide-react';
import AdBanner from '../components/AdBanner';

// Calculator Tools
import {
  BasicCalculator, ScientificCalculator, BMICalculator, AgeCalculator, PercentageCalculator,
  SIPCalculator, EMICalculator, GSTCalculator, CompoundInterestCalculator,
  DiscountCalculator, FuelCalculator, ProfitLossCalculator, SalaryCalculator, TipCalculator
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
  HashtagGenerator, YouTubeTags, ThumbnailDownloader, InstagramBioGenerator,
  AICaptionGenerator, AIHashtagGenerator, AITitleGenerator, AIParaphraser, AISummarizer, AIEmailWriter,
  ComingSoonTool
} from './MiscTools';

const componentMap: Record<string, React.ComponentType> = {
  BasicCalculator, ScientificCalculator, BMICalculator, AgeCalculator, PercentageCalculator,
  SIPCalculator, EMICalculator, GSTCalculator, CompoundInterestCalculator,
  DiscountCalculator, FuelCalculator, ProfitLossCalculator, SalaryCalculator, TipCalculator,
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
  HashtagGenerator, YouTubeTags, ThumbnailDownloader, InstagramBioGenerator,
  AICaptionGenerator, AIHashtagGenerator, AITitleGenerator, AIParaphraser, AISummarizer, AIEmailWriter,
};

export function isToolComponentImplemented(componentName: string): boolean {
  return Object.prototype.hasOwnProperty.call(componentMap, componentName);
}

export default function ToolRouter() {
  const { activeToolId, setActivePage, setActiveToolId, darkMode, favorites, toggleFavorite, t, incrementToolUsage, addRecentTool } = useApp();

  useEffect(() => {
    if (!activeToolId) return;
    incrementToolUsage(activeToolId);
    addRecentTool(activeToolId);
  }, [activeToolId, incrementToolUsage, addRecentTool]);

  const tool = tools.find(t => t.id === activeToolId);
  if (!tool) return null;

  const Component = componentMap[tool.component];
  const isFav = favorites.includes(tool.id);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: tool.name, text: tool.description, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Breadcrumb */}
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => { setActivePage('tools'); setActiveToolId(null); }}
            className={`flex items-center gap-2 text-sm font-medium transition-colors ${darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'}`}>
            <ArrowLeft className="w-4 h-4" />
            {t('back')}
          </button>
          <div className="flex items-center gap-2">
            <button onClick={() => toggleFavorite(tool.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${isFav ? 'bg-red-100 text-red-600 dark:bg-red-900/30' : darkMode ? 'bg-gray-700 text-gray-400 hover:text-red-400' : 'bg-gray-100 text-gray-500 hover:text-red-500'}`}>
              <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
              {isFav ? t('removeFavorite') : t('addFavorite')}
            </button>
            <button onClick={handleShare}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${darkMode ? 'bg-gray-700 text-gray-400 hover:text-white' : 'bg-gray-100 text-gray-500 hover:text-gray-900'}`}>
              <Share2 className="w-3.5 h-3.5" /> {t('share')}
            </button>
          </div>
        </div>

        {/* Tool Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">{tool.icon}</span>
            <div>
              <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{tool.name}</h1>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{tool.description}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {tool.tags.map(tag => (
              <span key={tag} className={`px-2 py-0.5 rounded-md text-xs ${darkMode ? 'bg-gray-700 text-gray-400' : 'bg-gray-100 text-gray-500'}`}>
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Top Ad */}
        <AdBanner slot="1111111111" format="horizontal" className="mb-6" />

        {/* Tool Content */}
        {Component ? <Component /> : <ComingSoonTool name={tool.name} icon={tool.icon} />}

        {/* Bottom Ad */}
        <AdBanner slot="2222222222" format="rectangle" className="mt-6" />
      </div>
    </div>
  );
}
