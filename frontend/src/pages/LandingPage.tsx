import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import authBg from '@/assets/auth-bg.png';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div
      className="relative min-h-screen overflow-hidden bg-gradient-to-br from-purple-100 via-white to-violet-50"
      style={{
        backgroundImage: `url(${authBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      {/* Overlay - light for violet theme */}
      <div className="absolute inset-0 bg-white/40 backdrop-blur-sm" />

      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <header className="flex items-center justify-between px-8 py-6 md:px-16">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 overflow-hidden rounded-full ring-2 ring-violet-400/50">
              <img src="/adyapan-logo.png" alt="Adyapan" className="h-full w-full object-cover" />
            </div>
            <span className="text-lg font-black tracking-wider text-gray-800">ADYAPAN</span>
          </div>

          <nav className="hidden gap-12 md:flex">
            <a href="#" className="text-sm font-semibold text-gray-700 hover:text-violet-700 transition">FEATURES</a>
            <a href="#" className="text-sm font-semibold text-gray-700 hover:text-violet-700 transition">SOLUTIONS</a>
            <a href="#" className="text-sm font-semibold text-gray-700 hover:text-violet-700 transition">SECURITY</a>
          </nav>

          <button
            onClick={() => navigate('/login')}
            className="rounded-full bg-violet-600 px-7 py-2.5 text-sm font-bold text-white hover:bg-violet-700 transition shadow-lg"
          >
            GET STARTED
          </button>
        </header>

        {/* Hero Section */}
        <div className="flex min-h-[calc(100vh-100px)] flex-col lg:flex-row items-center justify-between px-8 py-12 md:px-16 gap-12">
          
          {/* Left: Main Text */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="flex-1 max-w-2xl"
          >
            {/* First line with badge */}
            <div className="mb-6 flex items-center gap-4 flex-wrap">
              <span className="text-6xl md:text-8xl font-black text-violet-400">Modern</span>
              
              {/* Growth Badge */}
              <motion.div
                initial={{ rotate: -8, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                transition={{ delay: 0.3, type: 'spring' }}
                className="rounded-3xl bg-gradient-to-r from-violet-500 to-violet-600 px-6 py-3 text-white shadow-xl transform -rotate-3"
              >
                <div className="text-xs font-bold uppercase tracking-widest">Growth</div>
                <div className="text-2xl font-black">+32,460.78</div>
              </motion.div>
            </div>

            {/* Main heading */}
            <h1 className="text-5xl md:text-7xl font-black leading-tight text-gray-900 mb-8">
              Financial
              <br />
              Solutions for Growing
              <br />
              <span className="text-violet-600">Businesses</span>
            </h1>

            {/* Description */}
            <p className="text-lg text-gray-700 leading-relaxed mb-10 max-w-lg">
              Empower your business with secure, intelligent, and scalable financial solutions that streamline operations, optimize cash flow, and drive sustainable growth.
            </p>

            {/* CTA Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/login')}
              className="flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-violet-700 px-8 py-4 text-sm font-bold text-white hover:shadow-2xl transition shadow-xl"
            >
              EXPLORE AI FEATURES
              <ChevronRight size={18} />
            </motion.button>
          </motion.div>

          {/* Right: Feature Showcase */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="hidden lg:flex flex-col gap-8 flex-1"
          >
            {/* Intelligent Finance Assistant */}
            <div className="rounded-3xl bg-white/70 backdrop-blur-xl border border-violet-200 p-8 shadow-2xl">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Intelligent Finance Assistant</h3>
              
              <div className="flex flex-col items-center gap-6">
                {/* Center Node */}
                <div className="h-16 w-16 rounded-full bg-gradient-to-br from-violet-500 to-violet-700 flex items-center justify-center text-3xl shadow-lg">
                  ✨
                </div>

                {/* Main item */}
                <div className="w-full rounded-full bg-gradient-to-r from-violet-500 to-violet-600 px-6 py-3 text-center font-bold text-white shadow-lg">
                  AI Financial Assistant
                </div>

                {/* Sub items */}
                <div className="flex gap-4 w-full text-sm">
                  <div className="flex-1 rounded-full bg-violet-100 px-4 py-3 text-center font-bold text-violet-700 border-2 border-violet-300">
                    Generate Reports
                  </div>
                  <div className="flex-1 rounded-full bg-violet-100 px-4 py-3 text-center font-bold text-violet-700 border-2 border-violet-300">
                    Financial Guidance
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="rounded-3xl bg-gradient-to-br from-violet-600 to-violet-700 p-8 shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-white">Recent Activity</h3>
                <button className="text-xs font-bold text-white bg-white/25 px-4 py-2 rounded-full hover:bg-white/35 transition">
                  Last 30 Days ▼
                </button>
              </div>

              <div className="space-y-4 text-sm">
                {[
                  { inv: 'INV_060066', client: 'Elevato Ventures', amt: '$450.20', date: '10 June, 2026', status: 'Complete' },
                  { inv: 'INV_060058', client: 'Sterling Capital', amt: '$250.00', date: '09 June, 2026', status: 'In Progress' },
                  { inv: 'INV_060003', client: 'PrimeLedger', amt: '$305.99', date: '07 June, 2026', status: 'Pending' },
                  { inv: 'INV_060064', client: 'BluePeak Enterprises', amt: '$150.40', date: '08 June, 2026', status: 'Pending' },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 py-3 border-b border-white/20 last:border-0">
                    <input type="checkbox" className="w-4 h-4 rounded" />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-white">{item.inv}</p>
                      <p className="text-xs text-white/70">{item.client}</p>
                    </div>
                    <span className="text-violet-100 font-semibold whitespace-nowrap">{item.amt}</span>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap ${
                      item.status === 'Complete' ? 'bg-green-500/40 text-green-100' :
                      item.status === 'In Progress' ? 'bg-blue-500/40 text-blue-100' :
                      'bg-orange-500/40 text-orange-100'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
