import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import Button from '../components/common/Button';
import { ArrowLeft, Home } from 'lucide-react';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-background text-textPrimary">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-5 py-20">
        <div className="max-w-md w-full text-center space-y-4">
          <p className="text-[13px] font-mono font-medium text-accent">404</p>
          <h1 className="text-[32px] sm:text-[38px] font-semibold tracking-[-0.03em] text-textPrimary leading-tight">
            Page not found
          </h1>
          <p className="text-[15px] text-textSecondary leading-relaxed pb-2">
            The page you’re looking for doesn’t exist or may have moved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link to="/">
              <Button variant="primary" icon={Home} size="md">
                Return home
              </Button>
            </Link>
            <Button variant="secondary" icon={ArrowLeft} size="md" onClick={() => navigate(-1)}>
              Go back
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
