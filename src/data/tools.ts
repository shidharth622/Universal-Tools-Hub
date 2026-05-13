export interface Tool {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  tags: string[];
  isNew?: boolean;
  isTrending?: boolean;
  isFeatured?: boolean;
  component: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
}

export const categories: Category[] = [
  { id: 'calculator', name: 'Calculators', icon: '🧮', color: 'from-purple-500 to-indigo-600', description: 'Math, finance & everyday calculators' },
  { id: 'currency', name: 'Currency', icon: '💱', color: 'from-green-500 to-emerald-600', description: 'Real-time currency & crypto converters' },
  { id: 'pdf', name: 'PDF Tools', icon: '📄', color: 'from-red-500 to-rose-600', description: 'Edit, merge, split & convert PDFs' },
  { id: 'image', name: 'Image Tools', icon: '🖼️', color: 'from-pink-500 to-fuchsia-600', description: 'Compress, resize & convert images' },
  { id: 'text', name: 'Text Tools', icon: '✍️', color: 'from-yellow-500 to-amber-600', description: 'Word count, case convert & more' },
  { id: 'ai', name: 'AI Tools', icon: '🤖', color: 'from-cyan-500 to-blue-600', description: 'AI-powered writing & content tools' },
  { id: 'seo', name: 'SEO Tools', icon: '🔍', color: 'from-teal-500 to-green-600', description: 'Optimize your site for search engines' },
  { id: 'developer', name: 'Developer', icon: '💻', color: 'from-slate-500 to-gray-700', description: 'JSON, HTML, CSS & JS tools' },
  { id: 'social', name: 'Social Media', icon: '📱', color: 'from-blue-500 to-cyan-600', description: 'Hashtags, captions & bio generators' },
  { id: 'converter', name: 'File Converter', icon: '🔄', color: 'from-orange-500 to-amber-600', description: 'Convert between file formats' },
  { id: 'time', name: 'Time & Date', icon: '⏰', color: 'from-violet-500 to-purple-600', description: 'Clocks, timers & timezone tools' },
  { id: 'education', name: 'Education', icon: '🎓', color: 'from-indigo-500 to-blue-600', description: 'GPA, math & science tools' },
  { id: 'finance', name: 'Finance', icon: '📈', color: 'from-emerald-500 to-teal-600', description: 'Stocks, taxes & savings planners' },
  { id: 'health', name: 'Health', icon: '❤️', color: 'from-rose-500 to-pink-600', description: 'BMI, calories & health calculators' },
];

export const tools: Tool[] = [
  // CALCULATOR TOOLS
  { id: 'basic-calculator', name: 'Basic Calculator', description: 'Perform basic arithmetic operations with a clean interface', category: 'calculator', icon: '🧮', tags: ['math', 'arithmetic', 'calculator'], isFeatured: true, component: 'BasicCalculator' },
  { id: 'scientific-calculator', name: 'Scientific Calculator', description: 'Advanced scientific calculator with trigonometry and logarithms', category: 'calculator', icon: '🔬', tags: ['science', 'math', 'trigonometry'], isTrending: true, component: 'ScientificCalculator' },
  { id: 'bmi-calculator', name: 'BMI Calculator', description: 'Calculate your Body Mass Index and get health insights', category: 'calculator', icon: '⚖️', tags: ['health', 'bmi', 'fitness'], isTrending: true, component: 'BMICalculator' },
  { id: 'age-calculator', name: 'Age Calculator', description: 'Calculate exact age in years, months, days, hours and minutes', category: 'calculator', icon: '🎂', tags: ['age', 'birthday', 'date'], isFeatured: true, component: 'AgeCalculator' },
  { id: 'percentage-calculator', name: 'Percentage Calculator', description: 'Calculate percentages, increases, decreases and ratios', category: 'calculator', icon: '%', tags: ['percentage', 'math', 'ratio'], component: 'PercentageCalculator' },
  { id: 'sip-calculator', name: 'SIP Calculator', description: 'Calculate returns on Systematic Investment Plans (SIP)', category: 'calculator', icon: '💰', tags: ['sip', 'investment', 'mutual fund'], isTrending: true, component: 'SIPCalculator' },
  { id: 'emi-calculator', name: 'EMI Calculator', description: 'Calculate Equated Monthly Installments for loans', category: 'calculator', icon: '🏦', tags: ['emi', 'loan', 'bank'], isTrending: true, component: 'EMICalculator' },
  { id: 'gst-calculator', name: 'GST Calculator', description: 'Calculate GST inclusive and exclusive amounts', category: 'calculator', icon: '🧾', tags: ['gst', 'tax', 'india'], component: 'GSTCalculator' },
  { id: 'compound-interest', name: 'Compound Interest', description: 'Calculate compound interest and investment growth over time', category: 'calculator', icon: '📊', tags: ['interest', 'investment', 'savings'], component: 'CompoundInterestCalculator' },
  { id: 'discount-calculator', name: 'Discount Calculator', description: 'Find sale prices and savings with discount percentages', category: 'calculator', icon: '🏷️', tags: ['discount', 'sale', 'shopping'], component: 'DiscountCalculator' },
  { id: 'fuel-calculator', name: 'Fuel Calculator', description: 'Calculate fuel cost, mileage and efficiency for trips', category: 'calculator', icon: '⛽', tags: ['fuel', 'mileage', 'car'], component: 'FuelCalculator' },
  { id: 'profit-loss', name: 'Profit & Loss Calculator', description: 'Calculate profit, loss and profit percentage for business', category: 'calculator', icon: '📉', tags: ['profit', 'loss', 'business'], component: 'ProfitLossCalculator' },
  { id: 'salary-calculator', name: 'Salary Calculator', description: 'Calculate take-home salary after taxes and deductions', category: 'calculator', icon: '💵', tags: ['salary', 'tax', 'income'], isTrending: true, component: 'SalaryCalculator' },
  { id: 'tip-calculator', name: 'Tip Calculator', description: 'Calculate tip amount and split bills between people', category: 'calculator', icon: '🍽️', tags: ['tip', 'restaurant', 'bill'], component: 'TipCalculator' },

  // CURRENCY TOOLS
  { id: 'currency-converter', name: 'Currency Converter', description: 'Convert between 170+ world currencies with live rates', category: 'currency', icon: '💱', tags: ['currency', 'forex', 'exchange'], isFeatured: true, isTrending: true, component: 'CurrencyConverter' },
  { id: 'crypto-converter', name: 'Crypto Converter', description: 'Convert between major cryptocurrencies and fiat currencies', category: 'currency', icon: '₿', tags: ['crypto', 'bitcoin', 'ethereum'], isTrending: true, component: 'CryptoConverter' },
  { id: 'forex-calculator', name: 'Forex Calculator', description: 'Calculate pip values and profits for forex trading', category: 'currency', icon: '📈', tags: ['forex', 'trading', 'pip'], component: 'ForexCalculator' },

  // PDF TOOLS
  { id: 'pdf-merge', name: 'PDF Merge', description: 'Combine multiple PDF files into one document', category: 'pdf', icon: '📎', tags: ['pdf', 'merge', 'combine'], isFeatured: true, component: 'PDFMerge' },
  { id: 'pdf-split', name: 'PDF Split', description: 'Split PDF into multiple files or extract pages', category: 'pdf', icon: '✂️', tags: ['pdf', 'split', 'extract'], component: 'PDFSplit' },
  { id: 'jpg-to-pdf', name: 'JPG to PDF', description: 'Convert JPG, PNG, and other images to PDF format', category: 'pdf', icon: '🖼️', tags: ['jpg', 'pdf', 'convert'], isTrending: true, component: 'ImageToPDF' },
  { id: 'pdf-to-jpg', name: 'PDF to JPG', description: 'Extract pages from PDF and save as JPG images', category: 'pdf', icon: '📸', tags: ['pdf', 'jpg', 'convert'], component: 'PDFToImage' },
  { id: 'pdf-watermark', name: 'PDF Watermark', description: 'Add text or image watermarks to PDF documents', category: 'pdf', icon: '🔏', tags: ['pdf', 'watermark', 'stamp'], isNew: true, component: 'PDFWatermark' },
  { id: 'pdf-rotate', name: 'PDF Rotate', description: 'Rotate PDF pages to the correct orientation', category: 'pdf', icon: '🔃', tags: ['pdf', 'rotate', 'orientation'], component: 'PDFRotate' },

  // IMAGE TOOLS
  { id: 'image-compressor', name: 'Image Compressor', description: 'Compress images up to 80% without losing quality', category: 'image', icon: '🗜️', tags: ['image', 'compress', 'optimize'], isFeatured: true, isTrending: true, component: 'ImageCompressor' },
  { id: 'image-resizer', name: 'Image Resizer', description: 'Resize images to any dimension while maintaining aspect ratio', category: 'image', icon: '📐', tags: ['image', 'resize', 'dimensions'], isTrending: true, component: 'ImageResizer' },
  { id: 'image-converter', name: 'Image Converter', description: 'Convert images between JPG, PNG, WebP, GIF formats', category: 'image', icon: '🔄', tags: ['image', 'convert', 'format'], component: 'ImageConverter' },
  { id: 'image-cropper', name: 'Image Cropper', description: 'Crop images to custom dimensions or aspect ratios', category: 'image', icon: '✂️', tags: ['image', 'crop', 'edit'], component: 'ImageCropper' },
  { id: 'color-picker', name: 'Color Picker', description: 'Pick colors from images and get HEX, RGB, HSL codes', category: 'image', icon: '🎨', tags: ['color', 'hex', 'rgb'], isNew: true, component: 'ColorPicker' },
  { id: 'meme-generator', name: 'Meme Generator', description: 'Create funny memes with custom text on popular templates', category: 'image', icon: '😂', tags: ['meme', 'funny', 'social'], isTrending: true, component: 'MemeGenerator' },

  // TEXT TOOLS
  { id: 'word-counter', name: 'Word Counter', description: 'Count words, characters, sentences, and paragraphs in text', category: 'text', icon: '📝', tags: ['word', 'count', 'text'], isFeatured: true, component: 'WordCounter' },
  { id: 'case-converter', name: 'Case Converter', description: 'Convert text to uppercase, lowercase, title case and more', category: 'text', icon: 'Aa', tags: ['case', 'uppercase', 'lowercase'], isTrending: true, component: 'CaseConverter' },
  { id: 'password-generator', name: 'Password Generator', description: 'Generate strong, secure random passwords instantly', category: 'text', icon: '🔐', tags: ['password', 'security', 'random'], isFeatured: true, isTrending: true, component: 'PasswordGenerator' },
  { id: 'qr-generator', name: 'QR Code Generator', description: 'Create QR codes for URLs, text, contacts and more', category: 'text', icon: '⬛', tags: ['qr', 'barcode', 'scan'], isTrending: true, component: 'QRGenerator' },
  { id: 'text-compare', name: 'Text Compare', description: 'Compare two texts and highlight differences side by side', category: 'text', icon: '🔀', tags: ['compare', 'diff', 'text'], component: 'TextCompare' },
  { id: 'lorem-ipsum', name: 'Lorem Ipsum Generator', description: 'Generate placeholder lorem ipsum text for designs', category: 'text', icon: '📄', tags: ['lorem', 'placeholder', 'dummy'], component: 'LoremIpsum' },
  { id: 'fancy-text', name: 'Fancy Text Generator', description: 'Generate cool fancy text styles for social media bios', category: 'text', icon: '✨', tags: ['fancy', 'unicode', 'social'], isTrending: true, component: 'FancyText' },
  { id: 'text-reverser', name: 'Text Reverser', description: 'Reverse text, words, or letters instantly', category: 'text', icon: '🔁', tags: ['reverse', 'text', 'flip'], component: 'TextReverser' },
  { id: 'duplicate-remover', name: 'Duplicate Line Remover', description: 'Remove duplicate lines from text lists instantly', category: 'text', icon: '🗑️', tags: ['duplicate', 'remove', 'unique'], component: 'DuplicateRemover' },

  // AI TOOLS
  { id: 'ai-caption', name: 'AI Caption Generator', description: 'Generate engaging social media captions with AI', category: 'ai', icon: '🤖', tags: ['ai', 'caption', 'social'], isFeatured: true, isTrending: true, isNew: true, component: 'AICaptionGenerator' },
  { id: 'ai-hashtag', name: 'AI Hashtag Generator', description: 'Generate trending hashtags for your posts with AI', category: 'ai', icon: '#️⃣', tags: ['hashtag', 'social', 'ai'], isTrending: true, isNew: true, component: 'AIHashtagGenerator' },
  { id: 'ai-title', name: 'AI Title Generator', description: 'Create catchy titles for blogs, videos and content', category: 'ai', icon: '📌', tags: ['title', 'blog', 'ai'], isNew: true, component: 'AITitleGenerator' },
  { id: 'ai-paraphraser', name: 'AI Paraphraser', description: 'Rewrite text in a new way while keeping the meaning', category: 'ai', icon: '📝', tags: ['paraphrase', 'rewrite', 'ai'], isNew: true, component: 'AIParaphraser' },
  { id: 'ai-summarizer', name: 'AI Summarizer', description: 'Summarize long articles and documents instantly', category: 'ai', icon: '📋', tags: ['summary', 'article', 'ai'], isNew: true, component: 'AISummarizer' },
  { id: 'ai-email-writer', name: 'AI Email Writer', description: 'Write professional emails for any situation with AI', category: 'ai', icon: '📧', tags: ['email', 'professional', 'ai'], isNew: true, component: 'AIEmailWriter' },

  // SEO TOOLS
  { id: 'meta-tag-generator', name: 'Meta Tag Generator', description: 'Generate perfect meta tags for better SEO rankings', category: 'seo', icon: '🏷️', tags: ['meta', 'seo', 'html'], isFeatured: true, component: 'MetaTagGenerator' },
  { id: 'keyword-density', name: 'Keyword Density Checker', description: 'Analyze keyword density and frequency in your content', category: 'seo', icon: '🔍', tags: ['keyword', 'seo', 'density'], component: 'KeywordDensity' },
  { id: 'sitemap-generator', name: 'Sitemap Generator', description: 'Generate XML sitemaps for your website', category: 'seo', icon: '🗺️', tags: ['sitemap', 'xml', 'seo'], component: 'SitemapGenerator' },
  { id: 'robots-txt', name: 'Robots.txt Generator', description: 'Create robots.txt file for search engine crawlers', category: 'seo', icon: '🤖', tags: ['robots', 'seo', 'crawl'], component: 'RobotsTxtGenerator' },
  { id: 'og-generator', name: 'Open Graph Generator', description: 'Generate Open Graph tags for social media sharing', category: 'seo', icon: '📊', tags: ['opengraph', 'social', 'seo'], isNew: true, component: 'OpenGraphGenerator' },

  // DEVELOPER TOOLS
  { id: 'json-formatter', name: 'JSON Formatter', description: 'Format, validate, and beautify JSON data instantly', category: 'developer', icon: '{ }', tags: ['json', 'format', 'validate'], isFeatured: true, isTrending: true, component: 'JSONFormatter' },
  { id: 'base64-encoder', name: 'Base64 Encoder/Decoder', description: 'Encode and decode text and files to Base64 format', category: 'developer', icon: '🔡', tags: ['base64', 'encode', 'decode'], component: 'Base64Encoder' },
  { id: 'html-formatter', name: 'HTML Formatter', description: 'Beautify and format HTML code for readability', category: 'developer', icon: '📐', tags: ['html', 'format', 'beautify'], component: 'HTMLFormatter' },
  { id: 'css-minifier', name: 'CSS Minifier', description: 'Minify CSS code to reduce file size', category: 'developer', icon: '🗜️', tags: ['css', 'minify', 'compress'], component: 'CSSMinifier' },
  { id: 'js-minifier', name: 'JS Minifier', description: 'Minify JavaScript code to reduce file size', category: 'developer', icon: '⚡', tags: ['javascript', 'minify', 'compress'], component: 'JSMinifier' },
  { id: 'regex-tester', name: 'Regex Tester', description: 'Test and debug regular expressions with live matches', category: 'developer', icon: '🔎', tags: ['regex', 'pattern', 'test'], component: 'RegexTester' },
  { id: 'md5-generator', name: 'MD5 Hash Generator', description: 'Generate MD5 hash from any text string', category: 'developer', icon: '#️⃣', tags: ['md5', 'hash', 'encrypt'], component: 'MD5Generator' },
  { id: 'url-encoder', name: 'URL Encoder/Decoder', description: 'Encode and decode URLs for safe transmission', category: 'developer', icon: '🔗', tags: ['url', 'encode', 'decode'], component: 'URLEncoder' },
  { id: 'color-picker-dev', name: 'Color Picker', description: 'Advanced color picker with HEX, RGB, HSL and CMYK', category: 'developer', icon: '🎨', tags: ['color', 'hex', 'rgb', 'design'], component: 'ColorPickerDev' },

  // SOCIAL MEDIA TOOLS
  { id: 'hashtag-generator', name: 'Hashtag Generator', description: 'Generate trending hashtags for Instagram, Twitter & TikTok', category: 'social', icon: '#️⃣', tags: ['hashtag', 'instagram', 'twitter'], isTrending: true, component: 'HashtagGenerator' },
  { id: 'youtube-tags', name: 'YouTube Tags Generator', description: 'Generate the best tags for your YouTube videos', category: 'social', icon: '▶️', tags: ['youtube', 'tags', 'video'], isTrending: true, component: 'YouTubeTags' },
  { id: 'instagram-bio', name: 'Instagram Bio Generator', description: 'Create a perfect Instagram bio that gets followers', category: 'social', icon: '📸', tags: ['instagram', 'bio', 'profile'], component: 'InstagramBioGenerator' },
  { id: 'thumbnail-downloader', name: 'YouTube Thumbnail Downloader', description: 'Download YouTube video thumbnails in all resolutions', category: 'social', icon: '⬇️', tags: ['youtube', 'thumbnail', 'download'], component: 'ThumbnailDownloader' },
  { id: 'twitter-header', name: 'Twitter Header Generator', description: 'Generate professional Twitter/X headers and banners', category: 'social', icon: '🐦', tags: ['twitter', 'header', 'banner'], isNew: true, component: 'TwitterHeader' },

  // FILE CONVERTER
  { id: 'image-to-webp', name: 'Image to WebP Converter', description: 'Convert images to WebP format for faster web loading', category: 'converter', icon: '🔄', tags: ['webp', 'image', 'convert'], isNew: true, component: 'ImageToWebP' },
  { id: 'jpg-to-png', name: 'JPG to PNG Converter', description: 'Convert JPG images to PNG format with transparency', category: 'converter', icon: '🖼️', tags: ['jpg', 'png', 'convert'], component: 'JPGtoPNG' },
  { id: 'svg-converter', name: 'SVG Converter', description: 'Convert SVG to PNG, JPG and other image formats', category: 'converter', icon: '📐', tags: ['svg', 'convert', 'vector'], component: 'SVGConverter' },

  // TIME & DATE
  { id: 'world-clock', name: 'World Clock', description: 'Check current time in any city or timezone worldwide', category: 'time', icon: '🌍', tags: ['clock', 'timezone', 'world'], isFeatured: true, component: 'WorldClock' },
  { id: 'timezone-converter', name: 'Timezone Converter', description: 'Convert time between different timezones globally', category: 'time', icon: '🕐', tags: ['timezone', 'convert', 'time'], isTrending: true, component: 'TimezoneConverter' },
  { id: 'countdown-timer', name: 'Countdown Timer', description: 'Set countdown timers for events and deadlines', category: 'time', icon: '⏳', tags: ['countdown', 'timer', 'event'], component: 'CountdownTimer' },
  { id: 'stopwatch', name: 'Stopwatch', description: 'Precise stopwatch with lap times and split timing', category: 'time', icon: '⏱️', tags: ['stopwatch', 'lap', 'timing'], component: 'Stopwatch' },
  { id: 'unix-timestamp', name: 'Unix Timestamp Converter', description: 'Convert Unix timestamps to human-readable dates', category: 'time', icon: '🔢', tags: ['unix', 'timestamp', 'date'], component: 'UnixTimestamp' },

  // EDUCATION
  { id: 'unit-converter', name: 'Unit Converter', description: 'Convert between length, weight, temperature and more units', category: 'education', icon: '📏', tags: ['unit', 'convert', 'measurement'], isFeatured: true, component: 'UnitConverter' },
  { id: 'gpa-calculator', name: 'GPA Calculator', description: 'Calculate GPA, CGPA and academic grades', category: 'education', icon: '🎓', tags: ['gpa', 'grades', 'academic'], component: 'GPACalculator' },
  { id: 'number-converter', name: 'Number System Converter', description: 'Convert between binary, octal, decimal and hexadecimal', category: 'education', icon: '🔢', tags: ['binary', 'hex', 'number'], component: 'NumberConverter' },
  { id: 'roman-numerals', name: 'Roman Numeral Converter', description: 'Convert between Arabic numbers and Roman numerals', category: 'education', icon: 'Ⅷ', tags: ['roman', 'numeral', 'convert'], component: 'RomanNumerals' },
  { id: 'math-solver', name: 'Equation Solver', description: 'Solve linear and quadratic equations step by step', category: 'education', icon: '📐', tags: ['math', 'equation', 'solve'], isNew: true, component: 'EquationSolver' },

  // FINANCE
  { id: 'tax-calculator', name: 'Income Tax Calculator', description: 'Calculate income tax based on slabs for any country', category: 'finance', icon: '💼', tags: ['tax', 'income', 'finance'], isTrending: true, component: 'TaxCalculator' },
  { id: 'savings-planner', name: 'Savings Planner', description: 'Plan your savings and reach your financial goals', category: 'finance', icon: '🏦', tags: ['savings', 'plan', 'goal'], component: 'SavingsPlanner' },
  { id: 'crypto-tracker', name: 'Crypto Price Tracker', description: 'Track live cryptocurrency prices and market trends', category: 'finance', icon: '📊', tags: ['crypto', 'price', 'bitcoin'], isTrending: true, isNew: true, component: 'CryptoTracker' },
  { id: 'loan-calculator', name: 'Loan Calculator', description: 'Calculate loan payments, interest and amortization schedule', category: 'finance', icon: '🏠', tags: ['loan', 'mortgage', 'interest'], isTrending: true, component: 'LoanCalculator' },
  { id: 'retirement-calculator', name: 'Retirement Calculator', description: 'Plan your retirement and calculate the corpus needed', category: 'finance', icon: '👴', tags: ['retirement', 'plan', 'corpus'], component: 'RetirementCalculator' },

  // HEALTH
  { id: 'calories-calculator', name: 'Calories Calculator', description: 'Calculate daily calorie needs based on activity level', category: 'health', icon: '🍎', tags: ['calories', 'diet', 'health'], isTrending: true, component: 'CaloriesCalculator' },
  { id: 'water-intake', name: 'Water Intake Calculator', description: 'Calculate how much water you should drink daily', category: 'health', icon: '💧', tags: ['water', 'hydration', 'health'], component: 'WaterIntake' },
  { id: 'body-fat', name: 'Body Fat Calculator', description: 'Calculate body fat percentage using multiple methods', category: 'health', icon: '💪', tags: ['body fat', 'fitness', 'health'], component: 'BodyFatCalculator' },
  { id: 'pregnancy-calculator', name: 'Pregnancy Calculator', description: 'Calculate due date and pregnancy week tracker', category: 'health', icon: '🤰', tags: ['pregnancy', 'due date', 'health'], component: 'PregnancyCalculator' },
];

export const blogPosts = [
  { id: '1', title: '10 Best Online Tools for Developers in 2024', category: 'Tech', readTime: '5 min', date: '2024-01-15', excerpt: 'Discover the most powerful online tools that every developer needs in their toolkit...' },
  { id: '2', title: 'How AI is Revolutionizing Content Creation', category: 'AI', readTime: '8 min', date: '2024-01-12', excerpt: 'Artificial intelligence is changing how we create, optimize and distribute content...' },
  { id: '3', title: 'Top SEO Tools for Better Google Rankings', category: 'SEO', readTime: '6 min', date: '2024-01-10', excerpt: 'These SEO tools can help you climb the Google rankings and get more organic traffic...' },
  { id: '4', title: 'Currency Trading Tips for Beginners', category: 'Finance', readTime: '7 min', date: '2024-01-08', excerpt: 'Start your forex journey with these essential tips and tools for currency trading...' },
  { id: '5', title: 'Best Free Image Tools Online in 2024', category: 'Online tools', readTime: '4 min', date: '2024-01-05', excerpt: 'Compress, convert and edit images for free with these amazing online tools...' },
  { id: '6', title: 'How to Grow Your Social Media Following Fast', category: 'Social media growth', readTime: '9 min', date: '2024-01-03', excerpt: 'Use these proven strategies and tools to grow your Instagram, YouTube and TikTok...' },
];
