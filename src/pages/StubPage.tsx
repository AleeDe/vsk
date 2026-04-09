// Simple stub pages — full implementations follow in later phases
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';

// ─── Shared "coming soon" stub ─────────────────────────────────────────────────
const Stub: React.FC<{ title: string; emoji: string; desc: string }> = ({ title, emoji, desc }) => (
  <div className="min-h-screen flex items-center justify-center pt-20 bg-gray-50">
    <div className="text-center max-w-md">
      <div className="text-6xl mb-6">{emoji}</div>
      <h1 className="font-display font-bold text-2xl text-gray-900 mb-3">{title}</h1>
      <p className="text-gray-500 text-sm mb-8">{desc}</p>
      <div className="flex gap-3 justify-center">
        <Link to="/"><Button variant="primary">Go Home</Button></Link>
        <Link to="/services"><Button variant="secondary">Browse Services</Button></Link>
      </div>
    </div>
  </div>
);

// ProductDetailPage will be a full component, stub for now
export const StubPage: React.FC<{ title?: string }> = ({ title = 'Page' }) => (
  <Stub title={title} emoji="🚧" desc="This page is under development. Full implementation coming soon!" />
);
