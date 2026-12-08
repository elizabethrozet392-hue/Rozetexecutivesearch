import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface NotFoundPageProps {
  onNavigate: (path: string) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onNavigate }) => {
  return (
    <section className="bg-[#F7F5F0] min-h-[70vh] flex items-center">
      <div className="max-w-[760px] mx-auto px-6 py-24 text-center">
        <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#C3A477] mb-4 tabular-nums">
          404 · Page Not Found
        </p>
        <h1 className="font-serif text-4xl md:text-5xl font-medium text-[#14243A] mb-5 text-balance">
          The page you requested could not be found.
        </h1>
        <p className="text-base text-[#737B86] leading-relaxed max-w-lg mx-auto mb-9">
          Please return to the ERozet Executive Search homepage or contact Elizabeth Rozet directly
          for assistance.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#14243A] text-white text-sm font-semibold hover:bg-[#1E3350] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return Home</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/contact')}
            className="inline-flex items-center gap-2 px-6 py-3 border border-[#14243A]/25 text-[#14243A] text-sm font-medium hover:border-[#C3A477] transition-colors cursor-pointer"
          >
            <span>Contact Elizabeth</span>
          </button>
        </div>
      </div>
    </section>
  );
};
