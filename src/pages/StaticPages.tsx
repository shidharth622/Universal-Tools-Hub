import { useApp } from '../context/AppContext';
import { Mail, Phone, Globe } from 'lucide-react';

function PageWrapper({ title, emoji, children }: { title: string; emoji: string; children: React.ReactNode }) {
  const { darkMode } = useApp();
  return (
    <div className="min-h-screen pt-20 pb-8">
      <div className="max-w-3xl mx-auto px-4">
        <div className="mb-8">
          <h1 className={`text-3xl font-extrabold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{emoji} {title}</h1>
        </div>
        <div className={`rounded-2xl border p-6 ${darkMode ? 'bg-gray-800 border-gray-700 text-gray-300' : 'bg-white border-gray-200 text-gray-600'} space-y-4 text-sm leading-relaxed`}>
          {children}
        </div>
      </div>
    </div>
  );
}

function Heading({ children }: { children: React.ReactNode }) {
  const { darkMode } = useApp();
  return <h2 className={`text-base font-bold mt-6 mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{children}</h2>;
}

export function AboutPage() {
  return (
    <PageWrapper title="About Universal Tools Hub" emoji="ℹ️">
      <p>
        <strong>Universal Tools Hub</strong> is a comprehensive online platform offering 100+ free tools for everyone — students, developers, designers, business owners, and more. Our mission is to make powerful tools accessible to everyone, anywhere in the world, for free.
      </p>
      <Heading>Our Mission</Heading>
      <p>We believe that powerful tools should be free and accessible to everyone. Whether you're a student doing homework, a developer building apps, or a business owner managing finances, we have the tools you need.</p>
      <Heading>What We Offer</Heading>
      <ul className="list-disc pl-5 space-y-1">
        <li>100+ free online tools across 14+ categories</li>
        <li>Multi-language support for 12+ languages</li>
        <li>Automatic currency and country detection</li>
        <li>Mobile-first responsive design</li>
        <li>Real-time currency exchange rates</li>
        <li>No login or account required</li>
      </ul>
      <Heading>Our Technology</Heading>
      <p>Built with modern web technologies including React, TypeScript, and Tailwind CSS. All calculations and processing happen locally in your browser — your data never leaves your device.</p>
      <Heading>Team</Heading>
      <p>We are a passionate team of developers and designers committed to building the best online tools platform. We continuously add new tools and improve existing ones based on user feedback.</p>
    </PageWrapper>
  );
}

export function ContactPage() {
  const { darkMode } = useApp();
  return (
    <PageWrapper title="Contact Us" emoji="📧">
      <p>We'd love to hear from you! Whether you have a question, suggestion, or want to report a bug, feel free to reach out.</p>
      <Heading>Contact Information</Heading>
      <div className="space-y-3">
        {[
          { icon: <Mail className="w-4 h-4" />, label: 'Email', value: 'hello@universaltoolshub.com' },
          { icon: <Globe className="w-4 h-4" />, label: 'Website', value: 'universaltoolshub.com' },
          { icon: <Phone className="w-4 h-4" />, label: 'Support Hours', value: 'Monday–Friday, 9AM–6PM UTC' },
        ].map(({ icon, label, value }) => (
          <div key={label} className={`flex items-center gap-3 p-3 rounded-xl ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
            <div className="text-purple-500">{icon}</div>
            <div>
              <div className="font-medium text-xs text-gray-400">{label}</div>
              <div className={darkMode ? 'text-white' : 'text-gray-900'}>{value}</div>
            </div>
          </div>
        ))}
      </div>
      <Heading>Send us a Message</Heading>
      <div className="space-y-3">
        <input type="text" placeholder="Your Name" className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        <input type="email" placeholder="Your Email" className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        <select className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'}`}>
          <option>Subject</option>
          <option>Tool Bug Report</option>
          <option>Feature Request</option>
          <option>Advertise with Us</option>
          <option>Partnership</option>
          <option>General Inquiry</option>
        </select>
        <textarea rows={4} placeholder="Your message..." className={`w-full px-3 py-2.5 rounded-xl border outline-none text-sm focus:ring-2 focus:ring-purple-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'}`} />
        <button className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:opacity-90 transition-all">
          Send Message
        </button>
      </div>
    </PageWrapper>
  );
}

export function PrivacyPage() {
  return (
    <PageWrapper title="Privacy Policy" emoji="🔒">
      <p className="text-xs text-gray-400">Last updated: January 1, 2024</p>
      <p>At Universal Tools Hub, we take your privacy seriously. This Privacy Policy explains how we collect, use, and protect your information when you use our website.</p>
      <Heading>Information We Collect</Heading>
      <p>We collect minimal information to provide you with the best experience:</p>
      <ul className="list-disc pl-5 space-y-1">
        <li><strong>Usage Data:</strong> Anonymous usage statistics (pages visited, tools used)</li>
        <li><strong>Local Storage:</strong> Your preferences (dark mode, language, currency) stored locally on your device</li>
        <li><strong>IP Address:</strong> Used for automatic country/currency detection (not stored)</li>
        <li><strong>Cookies:</strong> Used by Google AdSense for relevant advertisements</li>
      </ul>
      <Heading>How We Use Your Information</Heading>
      <ul className="list-disc pl-5 space-y-1">
        <li>To provide and improve our services</li>
        <li>To personalize your experience (language, currency)</li>
        <li>To display relevant advertisements via Google AdSense</li>
        <li>To analyze usage patterns and improve tools</li>
      </ul>
      <Heading>Data Storage & Security</Heading>
      <p>All tool calculations happen locally in your browser. We do not store any data you enter into our tools on our servers. Your preferences are saved in your browser's local storage only.</p>
      <Heading>Third-Party Services</Heading>
      <ul className="list-disc pl-5 space-y-1">
        <li><strong>Google AdSense:</strong> For displaying advertisements</li>
        <li><strong>Exchange Rate API:</strong> For currency conversion data</li>
        <li><strong>ipapi.co:</strong> For country detection (no data stored)</li>
      </ul>
      <Heading>Your Rights</Heading>
      <p>You can clear all locally stored preferences by clearing your browser's local storage. You can opt out of personalized ads through Google's Ad Settings.</p>
      <Heading>Contact Us</Heading>
      <p>For privacy concerns, contact us at privacy@universaltoolshub.com</p>
    </PageWrapper>
  );
}

export function TermsPage() {
  return (
    <PageWrapper title="Terms of Service" emoji="📜">
      <p className="text-xs text-gray-400">Last updated: January 1, 2024</p>
      <p>By using Universal Tools Hub, you agree to these Terms of Service. Please read them carefully.</p>
      <Heading>Acceptance of Terms</Heading>
      <p>By accessing and using Universal Tools Hub, you accept and agree to be bound by these terms. If you do not agree, please do not use our services.</p>
      <Heading>Use of Services</Heading>
      <ul className="list-disc pl-5 space-y-1">
        <li>Our tools are provided for personal and commercial use</li>
        <li>You must not use our services for any illegal or unauthorized purpose</li>
        <li>You must not attempt to disrupt or overload our services</li>
        <li>You are responsible for ensuring results meet your needs before relying on them</li>
      </ul>
      <Heading>Accuracy of Information</Heading>
      <p>While we strive for accuracy, our tools are provided "as is" without warranty. Always verify critical calculations with professional advice. We are not responsible for decisions made based on our tool results.</p>
      <Heading>Intellectual Property</Heading>
      <p>All content, tools, and code on Universal Tools Hub is protected by copyright. You may use our tools but may not copy, distribute, or create derivative works without permission.</p>
      <Heading>Limitation of Liability</Heading>
      <p>Universal Tools Hub shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of our services.</p>
      <Heading>Changes to Terms</Heading>
      <p>We reserve the right to modify these terms at any time. Continued use of our services after changes constitutes acceptance of the new terms.</p>
      <Heading>Contact</Heading>
      <p>For questions about these terms, contact legal@universaltoolshub.com</p>
    </PageWrapper>
  );
}

export function AdPolicyPage() {
  return (
    <PageWrapper title="Advertising Policy" emoji="📢">
      <p>Universal Tools Hub displays advertisements to keep our tools free for everyone. This policy explains how advertising works on our platform.</p>
      <Heading>Our Advertising Partner</Heading>
      <p>We partner with Google AdSense to display relevant advertisements. Google uses cookies to serve ads based on your browsing history and preferences.</p>
      <Heading>Types of Ads</Heading>
      <ul className="list-disc pl-5 space-y-1">
        <li>Display ads (banner ads)</li>
        <li>Text ads</li>
        <li>Responsive ads that adapt to your screen</li>
      </ul>
      <Heading>Ad Placement</Heading>
      <p>Ads are placed in designated areas that do not interfere with tool functionality. We clearly mark all advertising content.</p>
      <Heading>Opt Out of Personalized Ads</Heading>
      <p>You can opt out of personalized advertising by visiting Google's <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="text-purple-500 hover:underline">Ad Settings</a>. You can also use browser extensions like uBlock Origin.</p>
      <Heading>Report Inappropriate Ads</Heading>
      <p>If you see an inappropriate ad, please report it to ads@universaltoolshub.com with a screenshot and the page URL.</p>
      <Heading>Why We Show Ads</Heading>
      <p>Advertising revenue allows us to maintain and expand our free tool library. We do not charge for any tools and have no premium tier — ads are our only revenue source.</p>
    </PageWrapper>
  );
}
