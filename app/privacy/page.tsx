// ============================================
// PRIVACY POLICY PAGE
// ============================================

import Link from 'next/link';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Navigation */}
      <nav className="border-b border-slate-800">
        <div className="container mx-auto px-6 py-4">
          <Link href="/" className="text-2xl font-bold text-white">
            TradeExzort
          </Link>
        </div>
      </nav>

      {/* Content */}
      <div className="container mx-auto px-6 py-16 max-w-4xl">
        <h1 className="text-4xl md:text-5xl font-bold mb-8">Privacy Policy</h1>
        <p className="text-slate-400 mb-8">Last updated: February 6, 2026</p>

        <div className="prose prose-invert max-w-none space-y-8 text-slate-300">
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Introduction</h2>
            <p>
              Welcome to TradeExzort. We are committed to protecting your privacy and being transparent 
              about how we handle your data. This Privacy Policy explains our approach to data collection, 
              storage, and usage.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Data Storage</h2>
            <p className="mb-4">
              TradeExzort is designed with privacy as a core principle. We use <strong>local storage </strong> 
              technology to store your trading data directly on your device. This means:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Your trade data, screenshots, and analytics are stored only on your device</li>
              <li>We do not upload your trading data to our servers</li>
              <li>We do not have access to your trading information</li>
              <li>Your data remains completely under your control</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Information We Collect</h2>
            <p className="mb-4">
              Because TradeExzort uses local storage, we collect minimal information:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Account Information:</strong> If you create an account, we collect your email address for authentication purposes only</li>
              <li><strong>Usage Analytics:</strong> We may collect anonymous usage statistics to improve the application (e.g., feature usage, page views)</li>
              <li><strong>Technical Data:</strong> Browser type, device information, and error logs to ensure compatibility and fix bugs</li>
            </ul>
            <p className="mt-4">
              <strong>We do NOT collect:</strong> Your trading data, trade details, screenshots, P&L information, 
              or any personal trading strategies.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">How We Use Your Information</h2>
            <p className="mb-4">The minimal information we collect is used for:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Providing and maintaining the service</li>
              <li>Authenticating your account (email only)</li>
              <li>Improving user experience and fixing technical issues</li>
              <li>Communicating important updates or changes to the service</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Data Security</h2>
            <p>
              Since your trading data is stored locally on your device, its security depends on your 
              device's security measures. We recommend:
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-4">
              <li>Using strong passwords for your device</li>
              <li>Keeping your browser and operating system updated</li>
              <li>Regularly backing up your data using our export feature</li>
              <li>Being cautious when using public or shared computers</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Third-Party Services</h2>
            <p className="mb-4">
              TradeExzort may use third-party services for:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Authentication (Supabase Auth)</li>
              <li>Analytics (anonymized usage data)</li>
              <li>Hosting and infrastructure</li>
            </ul>
            <p className="mt-4">
              These services have their own privacy policies, and we ensure they do not have access 
              to your trading data since it's stored locally.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Cookies and Local Storage</h2>
            <p>
              We use browser local storage and cookies for:
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-4">
              <li>Storing your trading data locally on your device</li>
              <li>Maintaining your login session</li>
              <li>Remembering your preferences and settings</li>
            </ul>
            <p className="mt-4 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
              <strong>Important:</strong> Clearing your browser data or cookies will delete your 
              locally stored trades. Always export your data before clearing browser storage.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Your Rights</h2>
            <p className="mb-4">You have complete control over your data:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Access all your data at any time through the application</li>
              <li>Export your data in standard formats</li>
              <li>Delete your data by clearing browser storage or deleting your account</li>
              <li>Request deletion of any account information we store</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Children's Privacy</h2>
            <p>
              TradeExzort is not intended for use by individuals under 18 years of age. We do not 
              knowingly collect information from children. Trading involves financial risk and is 
              only appropriate for adults.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. We will notify you of any changes 
              by posting the new policy on this page and updating the "Last updated" date.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Contact Us</h2>
            <p>
              If you have any questions about this Privacy Policy or our data practices, please contact us at:
            </p>
            <p className="mt-4 text-green-400">
              Email: zackanalysis@gmail.com
            </p>
          </section>

          <section className="mt-12 pt-8 border-t border-slate-800">
            <p className="text-slate-400 text-sm">
              By using TradeExzort, you agree to this Privacy Policy. If you do not agree with any part 
              of this policy, please do not use our service.
            </p>
          </section>
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/"
            className="inline-block px-8 py-3 rounded-lg border border-slate-700 hover:border-slate-600 hover:bg-slate-900/50 text-white transition-all"
          >
            Back to Home
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8 mt-16">
        <div className="container mx-auto px-6 text-center text-slate-400 text-sm">
          <p>&copy; 2026 TradeExzort. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
