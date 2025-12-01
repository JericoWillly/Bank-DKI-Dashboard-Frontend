import { useState, useEffect } from 'react';
import { LogOut, Menu, Calendar, FileText, Sparkles, ArrowRight } from 'lucide-react';

export default function Dashboard() {
  const [user, setUser] = useState({ name: 'User' });
  const [isLoaded, setIsLoaded] = useState(false);
  const [hoveredCard, setHoveredCard] = useState(null);

  useEffect(() => {
    // Check token
    const token = 'dummy_token'; // Simulated for demo
    if (!token) {
      // navigate('/login');
    }
    
    // Beautiful loading animation
    setTimeout(() => setIsLoaded(true), 200);
  }, []);

  const planners = [
    {
      title: 'Menu Product Management',
      description: 'Organize your menus and structure your projects with intelligent workflows',
      icon: Menu,
      gradient: 'from-orange-500 to-red-500',
      hoverGradient: 'from-orange-600 to-red-600',
      particles: '🍽️',
      onClick: () => {
        window.location.href = '/menus';
      },
    },
    {
      title: 'Task Timeline',
      description: 'Visualize your project timeline with powerful analytics and insights',
      icon: Calendar,
      gradient: 'from-orange-400 to-orange-600',
      hoverGradient: 'from-orange-500 to-orange-700',
      particles: '📊',
      onClick: () => {
        window.location.href = '/calendar';
      },
    },
    {
      title: 'Notes',
      description: 'Create and manage your notes with smart organization and quick access',
      icon: FileText,
      gradient: 'from-yellow-500 to-orange-500',
      hoverGradient: 'from-yellow-600 to-orange-600',
      particles: '📝',
      onClick: () => {
        window.location.href = '/notes';
      },
    },
  ];

  const handleLogout = async () => {
    try {
      // localStorage.removeItem('token');
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout gagal:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 relative overflow-hidden">
      {/* Topographic Background Pattern */}
      <div className="absolute inset-0 opacity-20">
        <svg width="100%" height="100%" viewBox="0 0 1200 800" className="w-full h-full">
          <defs>
            <pattern id="topo" x="0" y="0" width="200" height="200" patternUnits="userSpaceOnUse">
              <path d="M50,50 Q100,20 150,50 Q120,80 100,120 Q80,100 50,80 Z" fill="none" stroke="#ff6b35" strokeWidth="1.5"/>
              <path d="M20,100 Q60,70 100,100 Q80,130 60,150 Q40,130 20,120 Z" fill="none" stroke="#ff6b35" strokeWidth="1"/>
              <path d="M120,30 Q160,10 180,40 Q160,70 140,80 Q120,60 120,40 Z" fill="none" stroke="#ff6b35" strokeWidth="1"/>
              <path d="M10,180 Q40,160 70,180 Q50,200 30,190 Z" fill="none" stroke="#ff6b35" strokeWidth="0.8"/>
              <path d="M150,150 Q180,130 190,160 Q170,180 150,170 Z" fill="none" stroke="#ff6b35" strokeWidth="0.8"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#topo)"/>
        </svg>
      </div>

      {/* Header */}
      <header className="relative z-20 bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center shadow-lg">
                  <div className="w-5 h-5 bg-white rounded-sm transform rotate-12 shadow-inner"></div>
                </div>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full animate-bounce"></div>
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  Product Management
                </h1>
                <p className="text-gray-500 text-sm">Welcome back, {user.name}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="group flex items-center space-x-2 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-4 py-2 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md transform hover:scale-105"
            >
              <LogOut className="w-4 h-4 group-hover:rotate-12 transition-transform duration-300" />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 py-16">
        {/* Welcome Section */}
        <div className={`text-center mb-12 transform transition-all duration-1000 ${
          isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
        }`}>
          <h2 className="text-4xl font-bold text-gray-900 mb-3">
            Your Creative Workspace
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Unleash your productivity with beautiful, intelligent tools designed for modern creators
          </p>
        </div>

        {/* Enhanced Planners Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {planners.map((planner, idx) => {
            const Icon = planner.icon;
            return (
              <div
                key={idx}
                onClick={planner.onClick}
                onMouseEnter={() => setHoveredCard(idx)}
                onMouseLeave={() => setHoveredCard(null)}
                className={`group cursor-pointer transform transition-all duration-700 hover:scale-105 ${
                  isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'
                }`}
                style={{ transitionDelay: `${400 + idx * 200}ms` }}
              >
                <div className="relative overflow-hidden rounded-2xl bg-white shadow-lg hover:shadow-xl border border-gray-100 hover:border-orange-200 transition-all duration-500 group-hover:border-orange-300">
                  {/* Enhanced Orange Header */}
                  <div className={`h-32 bg-gradient-to-br ${planner.gradient} relative overflow-hidden`}>
                    {/* Shimmer Effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transform translate-x-[-100%] group-hover:translate-x-[100%] transition-all duration-1000"></div>
                    
                    {/* Floating Icon */}
                    <div className="absolute top-4 right-4 p-2 rounded-xl bg-white/20 backdrop-blur-sm transform group-hover:scale-110 group-hover:rotate-12 transition-all duration-300">
                      <Icon className="w-6 h-6 text-white" />
                    </div>

                    {/* Particles */}
                    <div className="absolute bottom-4 left-4 text-2xl group-hover:animate-bounce">
                      {planner.particles}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="relative p-6">
                    {/* Title */}
                    <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-gray-800 transition-colors duration-300">
                      {planner.title}
                    </h3>

                    {/* Description */}
                    <p className="text-gray-600 text-sm leading-relaxed mb-4 group-hover:text-gray-700 transition-colors duration-300">
                      {planner.description}
                    </p>

                    {/* Action Button */}
                    <div className="flex items-center text-orange-500 group-hover:text-orange-600 transition-all duration-300">
                      <span className="font-semibold mr-2 text-sm">Get Started</span>
                      <ArrowRight className="w-4 h-4 transform group-hover:translate-x-2 transition-transform duration-300" />
                    </div>

                    {/* Floating Particles */}
                    {hoveredCard === idx && (
                      <div className="absolute inset-0 pointer-events-none">
                        {[...Array(4)].map((_, i) => (
                          <div
                            key={i}
                            className="absolute w-1.5 h-1.5 bg-orange-400/60 rounded-full animate-ping"
                            style={{
                              left: `${20 + Math.random() * 60}%`,
                              top: `${20 + Math.random() * 60}%`,
                              animationDelay: `${Math.random() * 1}s`,
                              animationDuration: `${1 + Math.random()}s`
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Bottom Orange Bar */}
      <div className="fixed bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-orange-400 to-red-500 z-30">
        <div className="h-full bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse"></div>
      </div>
    </div>
  );
}