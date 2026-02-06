// ============================================
// TERMS AND CONDITIONS PAGE
// ============================================

import Link from 'next/link';

export default function TermsPage() {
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
        <h1 className="text-4xl md:text-5xl font-bold mb-8">Terms and Conditions</h1>
        <p className="text-slate-400 mb-8">Last updated: February 6, 2026</p>

        <div className="prose prose-invert max-w-none space-y-8 text-slate-300">
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Agreement to Terms</h2>
            <p>
              By accessing and using TradeExzort, you agree to be bound by these Terms and Conditions. 
              If you disagree with any part of these terms, you may not use our service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Description of Service</h2>
            <p className="mb-4">
              TradeExzort is a free trading journal application that allows users to:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Track and record trading activities</li>
              <li>Analyze trading performance through charts and metrics</li>
              <li>Store trade screenshots and notes locally on their device</li>
              <li>Manage multiple trading accounts</li>
              <li>Export and backup trading data</li>
            </ul>
            <p className="mt-4">
              The service is provided free of charge and stores all trading data locally in your browser.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">User Responsibilities</h2>
            <p className="mb-4">As a user of TradeExzort, you agree to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Provide accurate information when creating an account</li>
              <li>Maintain the security of your account credentials</li>
              <li>Be responsible for all activities under your account</li>
              <li>Regularly backup your data using our export features</li>
              <li>Not use the service for any illegal or unauthorized purpose</li>
              <li>Not attempt to gain unauthorized access to any part of the service</li>
              <li>Not interfere with or disrupt the service or servers</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Data Storage and Responsibility</h2>
            <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg mb-4">
              <p className="font-bold text-yellow-400 mb-2">Important Notice:</p>
              <p>
                TradeExzort uses browser local storage to keep your data on your device. You are solely 
                responsible for backing up your data. We are not liable for any data loss that may occur 
                due to:
              </p>
            </div>
            <ul className="list-disc pl-6 space-y-2">
              <li>Browser data clearing or cache deletion</li>
              <li>Device failure or loss</li>
              <li>Browser updates or changes</li>
              <li>Switching devices or browsers</li>
              <li>Any other circumstances beyond our control</li>
            </ul>
            <p className="mt-4">
              Always export and backup your trading data regularly. We strongly recommend exporting your 
              data at least weekly.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">No Financial Advice</h2>
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
              <p className="font-bold text-red-400 mb-2">Disclaimer:</p>
              <p>
                TradeExzort is a tool for recording and analyzing your trading activity only. We do not 
                provide financial, investment, or trading advice. The service does not recommend, endorse, 
                or advise on any trading strategies, securities, or financial instruments.
              </p>
              <p className="mt-4">
                Trading involves substantial risk of loss and is not suitable for all investors. Past 
                performance is not indicative of future results. You should carefully consider your 
                financial situation and consult with a qualified financial advisor before making any 
                trading decisions.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Limitation of Liability</h2>
            <p className="mb-4">
              To the maximum extent permitted by law, TradeExzort and its creators shall not be liable for:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Any direct, indirect, incidental, special, or consequential damages</li>
              <li>Loss of profits, revenue, data, or business opportunities</li>
              <li>Any trading losses incurred based on data or analytics from the service</li>
              <li>Service interruptions, errors, or bugs</li>
              <li>Data loss or corruption</li>
              <li>Unauthorized access to your account or data</li>
            </ul>
            <p className="mt-4">
              The service is provided "as is" without warranties of any kind, either express or implied.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Intellectual Property</h2>
            <p className="mb-4">
              All content, features, and functionality of TradeExzort, including but not limited to:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Software code and design</li>
              <li>User interface and graphics</li>
              <li>Logos and trademarks</li>
              <li>Text, images, and other materials</li>
            </ul>
            <p className="mt-4">
              are owned by TradeExzort and protected by copyright, trademark, and other intellectual 
              property laws. Your trading data belongs to you and remains your property.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Account Termination</h2>
            <p className="mb-4">We reserve the right to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Suspend or terminate your account at any time for any reason</li>
              <li>Refuse service to anyone for any reason</li>
              <li>Modify or discontinue the service without notice</li>
            </ul>
            <p className="mt-4">
              You may delete your account at any time through the application settings. Upon account 
              deletion, your locally stored data will remain on your device until you clear your browser data.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Privacy</h2>
            <p>
              Your use of TradeExzort is also governed by our Privacy Policy. Please review our{' '}
              <Link href="/privacy" className="text-green-400 hover:text-green-300 underline">
                Privacy Policy
              </Link>{' '}
              to understand how we handle your information.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Changes to Terms</h2>
            <p>
              We reserve the right to modify these Terms and Conditions at any time. We will notify 
              users of any material changes by updating the "Last updated" date at the top of this page. 
              Your continued use of the service after changes constitutes acceptance of the updated terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Governing Law</h2>
            <p>
              These Terms shall be governed by and construed in accordance with applicable laws, without 
              regard to conflict of law provisions. Any disputes arising from these Terms or your use of 
              the service shall be resolved through binding arbitration.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Severability</h2>
            <p>
              If any provision of these Terms is found to be unenforceable or invalid, that provision 
              shall be limited or eliminated to the minimum extent necessary, and the remaining provisions 
              shall remain in full force and effect.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Contact Information</h2>
            <p>
              If you have any questions about these Terms and Conditions, please contact us at:
            </p>
            <p className="mt-4 text-green-400">
              Email: zackanalysis@gmail.com
            </p>
          </section>

          <section className="mt-12 pt-8 border-t border-slate-800">
            <p className="text-slate-400 text-sm">
              By using TradeExzort, you acknowledge that you have read, understood, and agree to be bound 
              by these Terms and Conditions. If you do not agree, please discontinue use of the service immediately.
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
