export interface ToolRelationshipRule {
  related: string[];
  tips: string[];
  nextActions: string[];
  combo?: string;
}

export const toolRelationshipRules: Record<string, ToolRelationshipRule> = {
  'pdf-merge': {
    related: ['pdf-split', 'jpg-to-pdf', 'pdf-to-jpg', 'pdf-watermark', 'pdf-rotate'],
    tips: [
      'Arrange files in the right order before merging.',
      'Use PDF Split if you only need selected pages.',
      'Add a watermark before sharing public documents.',
    ],
    nextActions: ['Merge files', 'Split pages', 'Add watermark'],
    combo: 'pdf-merger',
  },
  'pdf-split': {
    related: ['pdf-merge', 'pdf-rotate', 'pdf-watermark', 'pdf-to-jpg'],
    tips: [
      'Check page ranges before extracting pages.',
      'Merge selected pages back into a clean document.',
      'Rotate pages after splitting if scans are sideways.',
    ],
    nextActions: ['Extract pages', 'Merge output', 'Rotate PDF'],
    combo: 'pdf-tool',
  },
  'jpg-to-pdf': {
    related: ['pdf-merge', 'pdf-to-jpg', 'image-compressor', 'image-resizer'],
    tips: [
      'Resize large images before making a PDF.',
      'Compress images first for a smaller PDF.',
      'Merge PDFs if you create several documents.',
    ],
    nextActions: ['Convert images', 'Compress images', 'Merge PDFs'],
    combo: 'pdf-tool',
  },
  'pdf-to-jpg': {
    related: ['jpg-to-pdf', 'image-compressor', 'image-resizer', 'image-converter'],
    tips: [
      'Use image compression after extracting pages.',
      'Convert extracted images if you need WebP or PNG.',
      'Check image quality before publishing.',
    ],
    nextActions: ['Extract images', 'Compress images', 'Resize output'],
    combo: 'pdf-to-word',
  },
  'image-compressor': {
    related: ['image-resizer', 'image-converter', 'image-cropper', 'image-to-webp'],
    tips: [
      'Compress before uploading images to websites.',
      'Resize images first when exact dimensions matter.',
      'Use WebP for faster web delivery when supported.',
    ],
    nextActions: ['Compress image', 'Resize image', 'Convert to WebP'],
    combo: 'image-compressor',
  },
  'image-resizer': {
    related: ['image-compressor', 'image-cropper', 'image-converter', 'instagram-story-size-resizer'],
    tips: [
      'Keep aspect ratio on for natural-looking images.',
      'Use cropper when the final frame must be exact.',
      'Compress resized files before publishing.',
    ],
    nextActions: ['Resize image', 'Crop image', 'Compress image'],
    combo: 'image-resizer',
  },
  'image-converter': {
    related: ['image-compressor', 'image-resizer', 'image-to-webp', 'jpg-to-png'],
    tips: [
      'Use PNG when transparency matters.',
      'Use WebP for fast-loading web assets.',
      'Compress converted files before uploading.',
    ],
    nextActions: ['Convert format', 'Compress image', 'Resize image'],
    combo: 'image-tool',
  },
  'ifsc-code-finder': {
    related: ['ifsc-code-validator', 'bank-details-from-ifsc', 'emi-calculator', 'gst-calculator'],
    tips: [
      'Verify branch details before sending money.',
      'Check IFSC carefully before payment.',
      'Use EMI Calculator for loan planning.',
    ],
    nextActions: ['Find branch', 'Validate IFSC', 'Try EMI Calculator'],
    combo: 'ifsc-finder',
  },
  'ifsc-code-validator': {
    related: ['ifsc-code-finder', 'bank-details-from-ifsc', 'upi-id-validator'],
    tips: [
      'Validate the IFSC format before using it.',
      'Confirm bank and branch details separately.',
      'Avoid sharing sensitive banking credentials.',
    ],
    nextActions: ['Validate IFSC', 'Find branch', 'Check UPI ID'],
    combo: 'banking-tool',
  },
  'bank-details-from-ifsc': {
    related: ['ifsc-code-finder', 'ifsc-code-validator', 'upi-id-validator'],
    tips: [
      'Match the bank name and branch before payment.',
      'Use the validator if an IFSC looks unusual.',
      'Never enter OTP, PIN, CVV, or passwords here.',
    ],
    nextActions: ['Check bank details', 'Validate IFSC', 'Verify UPI'],
    combo: 'banking-tool',
  },
  'upi-id-validator': {
    related: ['upi-payment-link-generator', 'upi-qr-code-generator', 'ifsc-code-finder'],
    tips: [
      'Validate the UPI ID before asking someone to pay.',
      'Double-check the handle after the @ symbol.',
      'Create a payment link only after details are correct.',
    ],
    nextActions: ['Validate UPI', 'Create payment link', 'Generate UPI QR'],
    combo: 'banking-tool',
  },
  'emi-calculator': {
    related: ['loan-calculator', 'gst-calculator', 'currency-converter', 'fd-calculator'],
    tips: [
      'Double-check principal, rate, and tenure before using the result.',
      'Compare EMI with total interest, not monthly payment alone.',
      'Try loan tools for deeper repayment planning.',
    ],
    nextActions: ['Calculate EMI', 'Compare loan', 'Try GST Calculator'],
    combo: 'emi-calculator',
  },
  'gst-calculator': {
    related: ['tax-calculator', 'emi-calculator', 'currency-converter'],
    tips: [
      'Choose inclusive or exclusive GST carefully.',
      'Check the rate before using the final amount.',
      'Use tax tools for broader planning.',
    ],
    nextActions: ['Calculate GST', 'Check tax', 'Convert currency'],
    combo: 'gst-calculator',
  },
  'meta-tag-generator': {
    related: ['keyword-density', 'open-graph-generator', 'sitemap-generator', 'robots-txt-generator'],
    tips: [
      'Use a keyword-rich title that still reads naturally.',
      'Write a unique description for each page.',
      'Preview social sharing with Open Graph tags.',
    ],
    nextActions: ['Generate meta tags', 'Check keywords', 'Create Open Graph tags'],
    combo: 'meta-generator',
  },
  'keyword-density': {
    related: ['meta-tag-generator', 'open-graph-generator', 'sitemap-generator'],
    tips: [
      'Use keywords naturally instead of repeating them.',
      'Check headings and meta text after density analysis.',
      'Pair this with the meta generator for better snippets.',
    ],
    nextActions: ['Analyze text', 'Generate meta tags', 'Create sitemap'],
    combo: 'keyword-tool',
  },
  'json-formatter': {
    related: ['base64-encoder', 'html-formatter', 'url-encoder', 'regex-tester'],
    tips: [
      'Validate JSON before using it in production.',
      'Format first, then copy the clean output.',
      'Use Base64 or URL tools when moving data between systems.',
    ],
    nextActions: ['Format JSON', 'Copy output', 'Try Base64 Encoder'],
    combo: 'json-formatter',
  },
  'base64-encoder': {
    related: ['json-formatter', 'url-encoder', 'md5-generator'],
    tips: [
      'Decode and review output before using it.',
      'Do not paste secrets or private keys.',
      'Use URL Encoder for safe link parameters.',
    ],
    nextActions: ['Encode text', 'Decode text', 'Try URL Encoder'],
    combo: 'base64-tool',
  },
  'ai-caption': {
    related: ['ai-hashtag', 'ai-title', 'ai-paraphraser', 'hashtag-generator'],
    tips: [
      'Use a clear prompt for more useful captions.',
      'Rewrite the best version before publishing.',
      'Pair captions with hashtags for better reach.',
    ],
    nextActions: ['Generate caption', 'Try hashtag tool', 'Rewrite caption'],
    combo: 'caption-generator',
  },
  'ai-summarizer': {
    related: ['ai-paraphraser', 'word-counter', 'case-converter'],
    tips: [
      'Review summaries before sharing or citing.',
      'Summarize in smaller sections for long text.',
      'Use Word Counter to check final length.',
    ],
    nextActions: ['Summarize text', 'Rewrite summary', 'Count words'],
    combo: 'summarizer',
  },
  'ai-paraphraser': {
    related: ['ai-summarizer', 'ai-caption', 'word-counter'],
    tips: [
      'Keep meaning intact after rewriting.',
      'Compare tone options before copying.',
      'Use summarizer for long source text.',
    ],
    nextActions: ['Rewrite text', 'Summarize text', 'Count words'],
    combo: 'rewriter',
  },
  'hashtag-generator': {
    related: ['instagram-hashtag-generator', 'instagram-caption-generator', 'ai-caption'],
    tips: [
      'Mix broad and niche hashtags.',
      'Pair hashtags with a strong caption.',
      'Avoid unrelated tags that may hurt engagement.',
    ],
    nextActions: ['Generate hashtags', 'Create caption', 'Try Instagram tools'],
    combo: 'hashtag-generator',
  },
};

export const categorySuggestionTips: Record<string, string[]> = {
  pdf: ['Merge, split, rotate, and convert PDFs without changing your workflow.', 'Use related PDF tools to finish document tasks faster.'],
  image: ['Resize and compress before uploading images to a website.', 'Convert to the best format for your publishing target.'],
  seo: ['Start with keywords, then create meta tags and social previews.', 'Check robots and sitemap tools before launch.'],
  'banking-payment-tools': ['Verify banking identifiers carefully before payment.', 'Never enter OTP, PIN, CVV, passwords, or private banking secrets.'],
  calculator: ['Double-check numbers before using calculator results.', 'Try related finance calculators for planning.'],
  developer: ['Validate output before using it in production.', 'Format, encode, and test data before sharing.'],
  ai: ['Use clear prompts and review AI output before publishing.', 'Pair generators with summarizer or rewriter tools.'],
  social: ['Pair captions with hashtags and image tools for better posts.', 'Use platform-specific tools when possible.'],
};
