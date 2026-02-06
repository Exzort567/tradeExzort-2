'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { User } from '@supabase/supabase-js';
import { CheckCircle2, X } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface LandingPageClientProps {
  user: User | null;
}

export default function LandingPageClient({ user }: LandingPageClientProps) {
  const router = useRouter();
  const heroRef = useRef<HTMLDivElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);
  const comparisonRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imagesLoaded, setImagesLoaded] = useState(false);

  useEffect(() => {
    // Preload image sequence
    const frameCount = 80;
    const images: HTMLImageElement[] = [];
    let loadedCount = 0;

    const imageSeq = {
      frame: 0
    };

    for (let i = 0; i < frameCount; i++) {
      const img = new window.Image();
      const frameNum = i.toString().padStart(3, '0');
      img.src = `/chartHero/chartHero_${frameNum}.jpg`;
      img.onload = () => {
        loadedCount++;
        if (loadedCount === frameCount) {
          setImagesLoaded(true);
        }
      };
      images.push(img);
    }

    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const context = canvas.getContext('2d', { alpha: false });
    
    if (!context) return;

    // Set canvas size with device pixel ratio for sharp rendering
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    
    context.scale(dpr, dpr);

    // Render function with cropping and quality improvements
    const render = () => {
      if (context && images[imageSeq.frame] && images[imageSeq.frame].complete) {
        context.clearRect(0, 0, canvas.width, canvas.height);
        
        // Disable smoothing for sharper images
        context.imageSmoothingEnabled = false;
        
        // Source dimensions (crop bottom 10% to remove watermark)
        const sourceX = 0;
        const sourceY = 0;
        const sourceWidth = images[imageSeq.frame].width;
        const sourceHeight = images[imageSeq.frame].height * 0.9; // Crop bottom 10%
        
        // Draw cropped and scaled image at actual canvas size
        context.drawImage(
          images[imageSeq.frame],
          sourceX, sourceY, sourceWidth, sourceHeight,
          0, 0, rect.width, rect.height
        );
      }
    };

    // Initial render with first frame
    const initialRender = setInterval(() => {
      if (images[0] && images[0].complete) {
        clearInterval(initialRender);
        render();
      }
    }, 100);

    const ctx = gsap.context(() => {
      // Scroll-triggered image sequence animation
      gsap.to(imageSeq, {
        frame: frameCount - 1,
        snap: 'frame',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: '+=300%',
          scrub: 0.5,
          pin: true,
          anticipatePin: 1,
          onUpdate: () => render(),
        },
      });

      // Hero text animations
      gsap.from('.hero-title', {
        opacity: 0,
        y: 50,
        duration: 1,
        ease: 'power3.out',
      });

      gsap.from('.hero-subtitle', {
        opacity: 0,
        y: 30,
        duration: 1,
        delay: 0.2,
        ease: 'power3.out',
      });

      gsap.from('.hero-cta', {
        opacity: 0,
        y: 20,
        duration: 0.8,
        delay: 0.4,
        ease: 'power3.out',
      });
    });

    return () => {
      ctx.revert();
      clearInterval(initialRender);
    };
  }, []);

  const handleGetStarted = () => {
    if (user) {
      router.push('/dashboard');
    } else {
      router.push('/register');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Navigation */}
      <nav className="border-b border-slate-800">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-white">
            TradeExzort
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm">
            <Link href="/" className="text-blue-400 hover:text-blue-300 transition-colors">
              Home
            </Link>
            <Link href="#features" className="text-slate-300 hover:text-white transition-colors">
              Features
            </Link>
            <Link href="#comparison" className="text-slate-300 hover:text-white transition-colors">
              Pricing
            </Link>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <button
                onClick={() => router.push('/dashboard')}
                className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-all"
              >
                Dashboard
              </button>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-5 py-2 rounded-lg border border-slate-700 hover:border-slate-600 text-white transition-all"
                >
                  Login
                </Link>
                <button
                  onClick={handleGetStarted}
                  className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-all"
                >
                  Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section with Scroll Animation */}
      <section ref={heroRef} className="relative h-screen">
        <div className="h-screen flex items-center justify-center overflow-hidden">
          {/* Canvas for image sequence */}
          <canvas
            ref={canvasRef}
            className="absolute top-0 left-0 w-full h-full object-cover"
            style={{
              imageRendering: 'crisp-edges',
            }}
          />
          
          {/* Hero Content Overlay */}
          <div className="relative z-10 container mx-auto px-6 text-center">
            <div className="max-w-3xl mx-auto">
              <h1 className="hero-title text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight text-white drop-shadow-2xl">
                Your Free Trading Journal
              </h1>
              <p className="hero-subtitle text-lg md:text-xl text-slate-100 mb-8 max-w-2xl mx-auto drop-shadow-lg">
                Track every trade, analyze your performance, and improve your consistency. 
                Completely free with no subscriptions. Your data stays on your device.
              </p>
              <div className="hero-cta flex flex-wrap justify-center gap-4">
                <button
                  onClick={handleGetStarted}
                  className="px-8 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-lg transition-all shadow-lg"
                >
                  Get Started
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dashboard Preview Section */}
      <section className="container mx-auto px-6 py-16">
        <div className="hero-image max-w-6xl mx-auto">
          <div className="relative rounded-xl overflow-hidden border border-slate-800 shadow-2xl">
            <Image
              src="/images/dashboard.png"
              alt="TradeExzort Dashboard"
              width={1200}
              height={700}
              className="w-full h-auto"
              priority
            />
          </div>
        </div>
      </section>

      {/* Features Badge Section */}
      <section ref={featuresRef} id="features" className="relative bg-slate-950 container mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-600/10 border border-blue-600/20 text-blue-400 text-sm font-medium mb-6">
            <span className="text-blue-600">★</span> Learn To Win
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            Everything You Need to Master Your Trading
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Professional-grade trading journal with all the features you need, minus the subscription fees.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          <div className="feature-item p-6 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all">
            <div className="w-12 h-12 rounded-lg bg-blue-600/10 flex items-center justify-center mb-4 text-2xl">
              📊
            </div>
            <h3 className="text-xl font-bold mb-2">Advanced Analytics</h3>
            <p className="text-slate-400">
              Detailed performance charts, win rate tracking, and comprehensive trade statistics.
            </p>
          </div>

          <div className="feature-item p-6 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all">
            <div className="w-12 h-12 rounded-lg bg-blue-600/10 flex items-center justify-center mb-4 text-2xl">
              📅
            </div>
            <h3 className="text-xl font-bold mb-2">Calendar View</h3>
            <p className="text-slate-400">
              Visualize your P&L on a calendar. Identify profitable days and patterns quickly.
            </p>
          </div>

          <div className="feature-item p-6 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all">
            <div className="w-12 h-12 rounded-lg bg-blue-600/10 flex items-center justify-center mb-4 text-2xl">
              📸
            </div>
            <h3 className="text-xl font-bold mb-2">Trade Screenshots</h3>
            <p className="text-slate-400">
              Attach unlimited screenshots to review your setups and improve your edge.
            </p>
          </div>

          <div className="feature-item p-6 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all">
            <div className="w-12 h-12 rounded-lg bg-blue-600/10 flex items-center justify-center mb-4 text-2xl">
              🔒
            </div>
            <h3 className="text-xl font-bold mb-2">100% Private</h3>
            <p className="text-slate-400">
              Your trades stay on your device. No cloud uploads. Complete data ownership.
            </p>
          </div>

          <div className="feature-item p-6 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all">
            <div className="w-12 h-12 rounded-lg bg-blue-600/10 flex items-center justify-center mb-4 text-2xl">
              💼
            </div>
            <h3 className="text-xl font-bold mb-2">Multiple Accounts</h3>
            <p className="text-slate-400">
              Track multiple trading accounts and strategies in one unified dashboard.
            </p>
          </div>

          <div className="feature-item p-6 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all">
            <div className="w-12 h-12 rounded-lg bg-blue-600/10 flex items-center justify-center mb-4 text-2xl">
              ⚡
            </div>
            <h3 className="text-xl font-bold mb-2">Lightning Fast</h3>
            <p className="text-slate-400">
              No server delays. Everything runs instantly on your device for maximum speed.
            </p>
          </div>
        </div>

        {/* Dashboard Preview */}
        <div className="dashboard-preview mt-16 max-w-5xl mx-auto">
          <div className="relative rounded-xl overflow-hidden border border-slate-800 shadow-2xl">
            <Image
              src="/images/account.png"
              alt="Account Management"
              width={1200}
              height={700}
              className="w-full h-auto"
            />
          </div>
        </div>
      </section>

      {/* Comparison Section */}
      <section ref={comparisonRef} id="comparison" className="container mx-auto px-6 py-20">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
              Why Choose TradeExzort?
            </h2>
            <p className="text-slate-400 text-lg">
              Compare us with paid alternatives - see the clear difference
            </p>
          </div>

          {/* Comparison Table */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden">
            {/* Header */}
            <div className="grid grid-cols-3 gap-4 p-6 bg-slate-900 border-b border-slate-800">
              <div className="font-bold">Feature</div>
              <div className="font-bold text-center text-blue-400">TradeExzort</div>
              <div className="font-bold text-center text-slate-400">Other Journals</div>
            </div>

            {/* Row 1 */}
            <div className="comparison-row grid grid-cols-3 gap-4 p-6 border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
              <div className="text-slate-300">Monthly Cost</div>
              <div className="text-center">
                <span className="inline-block px-3 py-1 rounded-full bg-blue-600/20 text-blue-400 font-bold text-sm">
                  FREE
                </span>
              </div>
              <div className="text-center text-slate-400">$29 - $99/month</div>
            </div>

            {/* Row 2 */}
            <div className="comparison-row grid grid-cols-3 gap-4 p-6 border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
              <div className="text-slate-300">Data Storage</div>
              <div className="text-center">
                <CheckCircle2 className="w-5 h-5 text-blue-400 mx-auto" />
                <p className="text-xs text-blue-400 mt-1">100% Local</p>
              </div>
              <div className="text-center">
                <p className="text-yellow-400 text-xs">Cloud Required</p>
              </div>
            </div>

            {/* Row 3 */}
            <div className="comparison-row grid grid-cols-3 gap-4 p-6 border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
              <div className="text-slate-300">Screenshot Storage</div>
              <div className="text-center">
                <CheckCircle2 className="w-5 h-5 text-blue-400 mx-auto" />
                <p className="text-xs text-blue-400 mt-1">Unlimited</p>
              </div>
              <div className="text-center">
                <X className="w-5 h-5 text-red-400 mx-auto" />
                <p className="text-xs text-red-400 mt-1">Limited/Extra Cost</p>
              </div>
            </div>

            {/* Row 4 */}
            <div className="comparison-row grid grid-cols-3 gap-4 p-6 border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
              <div className="text-slate-300">Advanced Analytics</div>
              <div className="text-center">
                <CheckCircle2 className="w-5 h-5 text-blue-400 mx-auto" />
                <p className="text-xs text-blue-400 mt-1">All Features</p>
              </div>
              <div className="text-center">
                <p className="text-yellow-400 text-xs">Premium Only</p>
              </div>
            </div>

            {/* Row 5 */}
            <div className="comparison-row grid grid-cols-3 gap-4 p-6 border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
              <div className="text-slate-300">Performance Speed</div>
              <div className="text-center">
                <CheckCircle2 className="w-5 h-5 text-blue-400 mx-auto" />
                <p className="text-xs text-blue-400 mt-1">Instant</p>
              </div>
              <div className="text-center">
                <p className="text-slate-400 text-xs">Server Delays</p>
              </div>
            </div>

            {/* Row 6 */}
            <div className="comparison-row grid grid-cols-3 gap-4 p-6 border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
              <div className="text-slate-300">Multiple Accounts</div>
              <div className="text-center">
                <CheckCircle2 className="w-5 h-5 text-blue-400 mx-auto" />
                <p className="text-xs text-blue-400 mt-1">Unlimited</p>
              </div>
              <div className="text-center">
                <p className="text-yellow-400 text-xs">Plan Limited</p>
              </div>
            </div>

            {/* Row 7 */}
            <div className="comparison-row grid grid-cols-3 gap-4 p-6 hover:bg-slate-800/30 transition-colors">
              <div className="text-slate-300">Setup Time</div>
              <div className="text-center">
                <CheckCircle2 className="w-5 h-5 text-blue-400 mx-auto" />
                <p className="text-xs text-blue-400 mt-1">Instant Start</p>
              </div>
              <div className="text-center">
                <p className="text-slate-400 text-xs">Account Setup</p>
              </div>
            </div>
          </div>

          {/* Note */}
          <div className="mt-8 p-5 rounded-xl bg-blue-500/10 border border-blue-500/20">
            <h4 className="font-bold text-blue-400 mb-2">📝 Important Note</h4>
            <p className="text-slate-300 text-sm">
              TradeExzort uses your browser's local storage to keep your data completely private and free. 
              Your trades are stored only on your device. Remember to export backups regularly if you clear 
              browser data or switch devices.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section ref={ctaRef} className="container mx-auto px-6 py-20">
        <div className="cta-section max-w-4xl mx-auto text-center bg-slate-900/60 border border-slate-800 rounded-2xl p-12 md:p-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            JOIN NOW & START WINNING
          </h2>
          <p className="text-slate-300 text-lg mb-8 max-w-2xl mx-auto">
            Every trade you don't track is a missed opportunity to improve. Start building your edge today.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={handleGetStarted}
              className="px-10 py-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-slate-950 font-bold text-lg transition-all shadow-lg"
            >
              Get Started
            </button>
            <Link
              href="/login"
              className="px-10 py-4 rounded-lg border border-slate-700 hover:border-slate-600 hover:bg-slate-900/50 text-white font-semibold text-lg transition-all"
            >
              Login
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-6 text-sm text-slate-400">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-400" />
              <span>No Credit Card</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-400" />
              <span>Forever Free</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-400" />
              <span>100% Private</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-12">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-xl font-bold mb-4">TradeExzort</h3>
              <p className="text-slate-400 text-sm">
                The free trading journal.
              </p>
            </div>
            
            <div>
              <h4 className="font-bold mb-4 text-sm">Menu</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><Link href="/" className="hover:text-white transition-colors">Home</Link></li>
                <li><Link href="#features" className="hover:text-white transition-colors">Features</Link></li>
                <li><Link href="#comparison" className="hover:text-white transition-colors">Pricing</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4 text-sm">Company</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link href="/terms" className="hover:text-white transition-colors">Terms & Conditions</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4 text-sm">Follow</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="https://www.tiktok.com/@Exzortsanity" className="hover:text-white transition-colors">Tiktok</a></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800 text-center text-slate-400 text-sm">
            <p>&copy; 2026 TradeExzort. All rights reserved.</p>
            <p className="mt-2 text-xs text-slate-500">
              Trading futures, currencies, and options carries significant risk and may not be suitable for all investors. 
              It is important to only use risk capital, funds you can afford to lose, when engaging in these markets.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
