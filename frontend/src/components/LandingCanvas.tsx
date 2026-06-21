import React from 'react';
import { Sparkles } from 'lucide-react';

export const LandingCanvas: React.FC = () => {
  return (
    <div className="flex-1 w-full h-full flex flex-col items-center justify-center bg-background px-4">
      <div className="flex flex-col items-center text-center max-w-2xl">
        <Sparkles size={48} className="text-gray-400 mb-6" strokeWidth={1.5} />
        <h1 className="text-4xl font-semibold text-gray-900 mb-8">
          Build your ideas with Gemini
        </h1>
        <div className="bg-white border border-border rounded-xl p-6 shadow-sm w-full">
          <p className="text-gray-600">
            Describe an app and let Gemini do the rest
          </p>
        </div>
      </div>
    </div>
  );
};
