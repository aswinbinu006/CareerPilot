import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import Hero from '../components/home/Hero';
import ProductOverview from '../components/home/ProductOverview';
import WhyCareerPilot from '../components/home/WhyCareerPilot';
import HowItWorks from '../components/home/HowItWorks';
import CareerCategories from '../components/home/CareerCategories';
import FAQ from '../components/home/FAQ';
import FinalCTA from '../components/home/FinalCTA';

export default function LandingPage() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const timer = setTimeout(() => {
        const el =
          document.querySelector(location.hash) ||
          (location.hash === '#how-it-works' ? document.querySelector('#methodology') : null);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [location.hash]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-textPrimary">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <ProductOverview />
        <WhyCareerPilot />
        <HowItWorks />
        <CareerCategories />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
