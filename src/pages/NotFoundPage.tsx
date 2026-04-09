import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '../components/ui/Button';

const NotFoundPage: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50 pt-16">
    <div className="text-center px-4">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 10 }}>
        <span className="text-8xl">🧭</span>
      </motion.div>
      <motion.h1
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="font-display font-black text-6xl text-gray-900 mt-6 mb-3"
      >
        404
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="text-gray-500 text-lg mb-8"
      >
        Oops! This page seems to have wandered off the trail.
      </motion.p>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
        className="flex gap-4 justify-center"
      >
        <Link to="/"><Button variant="primary" size="lg">Back to Home</Button></Link>
        <Link to="/services"><Button variant="secondary" size="lg">Explore Services</Button></Link>
      </motion.div>
    </div>
  </div>
);

export default NotFoundPage;
