import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronRight, Zap, BarChart3, Shield, ArrowRight } from 'lucide-react';
import authBg from '@/assets/auth-bg.png';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div
      className="relative min-h-screen overflow-hidden"
      style={{
        backgroundImage: `url(${authBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/30" />

      {/* Content */}
      <div className="relative z-10 flex min-h-screen flex-col">
        {/* Header */}
        <header className="flex items-center justify-between px-8 py-6 md:px-12">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 overflow-hidden rounded-full ring-2 ring-violet-300/50">
              <img src="/adyapan-logo.png" alt="Adyapan" className="h-full w-full object-cover" />
            </div>
            <span className="text-xl font-black tracking-widest text-white drop-shadow">ADYAPAN</span>
          </div>

          <nav className="hidden gap-8 md:flex">
            <a href="#features" className="text-sm font-semibold text-white/80 hover:text-white transition">FEATURES</a>
            <a href="#solutions" className="text-sm font-semibold text-white/80 hover:text-white transition">SOLUTIONS</a>
            <a href="#security" className="text-sm font-semibold text-white/80 hover:text-white transition">SECURITY</a>
          </nav>

          <button
            onClick={() => navigate('/login')}
            className="rounded-full bg-violet-500/80 px-6 py-2.5 text-sm font-semibold text-white backdrop-blur-sm hover:bg-violet-600 transition shadow-lg"
          >
            GET STARTED
          </button>
        </header>

        {/* Hero Section */}
        <div className="flex flex-1 items-center justify-between gap-12 px-8 py-16 md:px-12 lg:px-20">
          {/* Left: Main Text */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="flex-1"
          >
            <div className="mb-8 flex items-center gap-3">
              <span className="text-5xl md:text-7xl font-black text-violet-300">Modern</span>
              
              {/* Badge */}
              <motion.div
                initial={{ rotate: -5, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="rounded-2xl bg-violet-600/70 px-4 py-2 text-xs font-bold text-white backdrop-blur-sm shadow-lg"
              >
                <div>Growth</div>
                <div className="text-violet-200">+32,460.78</div>
              </motion.div>
            </div>

            <h1 className="text-5xl md:text-7xl font-black leading-tight text-white drop-shadow-lg mb-8">
              <span className="text-violet-300">Financial</span>
              <br />
              Solutions for Growing
              <br />
              <span className="text-violet-300">Businesses</span>
            </h1>

            <p className="max-w-md text-lg text-white/90 leading-relaxed mb-10">
              Empower your business with secure, intelligent, and scalable financial solutions that streamline operations, optimize cash flow, and drive sustainable growth.
            </p>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/login')}
              className="flex items-center gap-2 rounded-full bg-violet-600/80 px-8 py-3.5 text-sm font-bold text-white backdrop-blur-sm hover:bg-violet-700 transition shadow-xl"
            >
              EXPLORE AI FEATURES
              <ChevronRight size={16} />
            </motion.button>
          </motion.div>

          {/* Right: Features Section */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="hidden lg:flex flex-col gap-8 flex-1"
          >
            {/* Feature Card 1 */}
            <div className="rounded-3xl bg-white/12 backdrop-blur-2xl border border-white/20 p-6 shadow-xl hover:shadow-2xl hover:bg-white/15 transition">
              <h3 className="text-lg font-bold text-white mb-4">Intelligent Finance Assistant</h3>
              
              <div className="flex flex-col gap-4">
                {/* Center Node */}
                <div className="flex justify-center">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-violet-500 to-violet-700 flex items-center justify-center text-white font-bold shadow-lg">
                    ✨
                  </div>
                </div>

                {/* Sub features */}
                <div className="flex gap-4 text-sm">
                  <div className="flex-1 rounded-full bg-violet-500/70 px-4 py-2 text-center font-semibold text-white backdrop-blur-sm">
                    AI Financial Assistant
                  </div>
                  <div className="flex-1 rounded-full bg-violet-600/70 px-4 py-2 text-center font-semibold text-white backdrop-blur-sm">
                    Generate Reports
                  </div>
                </div>

                <div className="flex gap-4 text-sm">
                  <div className="flex-1 rounded-full bg-violet-500/70 px-4 py-2 text-center font-semibold text-white backdrop-blur-sm">
                    Financial Guidance
                  </div>
                </div>
              </div>
            </div>

            {/* Feature Card 2 - Recent Activity */}
            <div className="rounded-3xl bg-violet-700/60 backdrop-blur-2xl border border-violet-500/30 p-6 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white">Recent Activity</h3>
                <button className="text-xs font-semibold text-white/80 bg-white/20 px-3 py-1 rounded-full hover:bg-white/30 transition">
                  Last 30 Days
                </button>
              </div>

              <div className="space-y-3 text-sm">
                {[
                  { inv: 'INV_060066', client: 'Elevato Ventures', amt: '$450.20', date: '10 June, 2026', status: 'Completed' },
                  { inv: 'INV_060058', client: 'Sterling Capital', amt: '$250.00', date: '09 June, 2026', status: 'In Progress' },
                  { inv: 'INV_060003', client: 'Pricef Ledger', amt: '$305.99', date: '07 June, 2026', status: 'Pending' },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 py-2 border-b border-white/10 last:border-0">
                    <input type="checkbox" className="w-4 h-4" />
                    <div className="flex-1">
                      <p className="font-semibold text-white">{item.inv}</p>
                      <p className="text-xs text-white/60">{item.client}</p>
                    </div>
                    <span className="text-violet-200">{item.amt}</span>
                    <span className="text-xs text-white/50">{item.date}</span>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                      item.status === 'Completed' ? 'bg-green-500/30 text-green-200' :
                      item.status === 'In Progress' ? 'bg-blue-500/30 text-blue-200' :
                      'bg-orange-500/30 text-orange-200'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Features Grid - Mobile/Tablet */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="px-8 py-12 md:px-12 lg:hidden"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Zap, title: 'Smart Invoicing', desc: 'GST Reports & Tracking' },
              { icon: BarChart3, title: 'Analytics', desc: 'Real-time Insights' },
              { icon: Shield, title: 'Secure', desc: 'Enterprise Security' },
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -5 }}
                className="rounded-2xl bg-white/12 backdrop-blur-xl border border-white/20 p-6 text-center hover:bg-white/15 transition"
              >
                <feature.icon size={32} className="mx-auto mb-3 text-violet-400" />
                <h4 className="font-bold text-white mb-1">{feature.title}</h4>
                <p className="text-xs text-white/70">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
