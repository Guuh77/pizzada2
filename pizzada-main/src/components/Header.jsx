import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../contexts/SettingsContext';
import { LogOut, LayoutDashboard, User, Shield, DollarSign, Trophy, Menu, X } from 'lucide-react';

const Header = () => {
  const { user, logout, isAdmin } = useAuth();
  const { theme } = useSettings();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const NavLink = ({ to, icon: Icon, text }) => {
    const isActive = location.pathname.startsWith(to) && (to !== '/' || location.pathname === '/');
    return (
      <Link
        to={to}
        onClick={() => setMobileMenuOpen(false)}
        className={`flex items-center space-x-2 px-4 py-3 sm:py-2 border-2 transition-all uppercase font-black tracking-widest text-[10px] sm:text-xs 
          ${isActive 
            ? 'bg-primary text-white border-primary shadow-[4px_4px_0_0_var(--color-primary)] hover:translate-y-[2px] hover:translate-x-[2px] hover:shadow-[2px_2px_0_0_var(--color-primary)]' 
            : 'bg-transparent text-text-primary border-transparent hover:border-text-primary'}`}
      >
        <Icon size={16} strokeWidth={3} />
        <span>{text}</span>
      </Link>
    );
  };

  return (
    <header className="bg-background text-text-primary sticky top-0 z-50 border-b-[6px] border-primary">
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-12 py-4 shadow-[-10px_0_30px_rgba(0,0,0,0.5)]">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-4 group">
            <div className="relative">
              <div className="w-12 h-12 bg-primary flex items-center justify-center flex-shrink-0 border-2 border-primary group-hover:bg-text-primary transition-colors">
                <img src="/roger-avatar.jpg" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all opacity-80" alt="Avatar" />
              </div>
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-text-primary uppercase tracking-tighter leading-none group-hover:text-primary transition-colors">PIZZADA<br/>DO LELO</h1>
            </div>
          </Link>

          {/* Desktop Nav */}
          {user && (
            <div className="hidden xl:flex items-center space-x-4">
              <nav className="flex items-center space-x-2">
                <NavLink to="/dashboard" icon={LayoutDashboard} text="Dashboard" />
                <NavLink to="/ranking" icon={Trophy} text="Ranking" />
                <NavLink to="/pagamentos" icon={DollarSign} text="Caixa" />
                {isAdmin() && <NavLink to="/admin" icon={Shield} text="Admin" />}
                <NavLink to="/settings" icon={User} text="Perfil" />
              </nav>

              <div className="flex items-center space-x-4 border-l-4 border-primary pl-6 ml-2">
                <div className="text-right">
                  <p className="text-sm font-black uppercase tracking-tight max-w-[150px] truncate">{user.nome_completo}</p>
                  <p className="text-[10px] font-bold tracking-widest text-text-secondary uppercase">{user.setor}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-3 bg-card border-2 border-border-color hover:bg-primary hover:border-primary hover:text-white text-text-primary transition-colors"
                  title="Sair"
                >
                  <LogOut size={20} strokeWidth={3} />
                </button>
              </div>
            </div>
          )}

          {/* Mobile Nav Toggle */}
          {user && (
            <button 
              className="xl:hidden p-2 border-2 border-text-primary bg-text-primary text-background"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={24} strokeWidth={3} /> : <Menu size={24} strokeWidth={3} />}
            </button>
          )}
        </div>

        {/* Mobile Nav Dropdown */}
        {user && mobileMenuOpen && (
          <div className="xl:hidden mt-6 flex flex-col space-y-3 border-t-2 border-border-color pt-6 pb-2">
            <NavLink to="/dashboard" icon={LayoutDashboard} text="Dashboard" />
            <NavLink to="/ranking" icon={Trophy} text="Ranking" />
            <NavLink to="/pagamentos" icon={DollarSign} text="Caixa" />
            {isAdmin() && <NavLink to="/admin" icon={Shield} text="Administração" />}
            <NavLink to="/settings" icon={User} text="Opções de Perfil" />
            
            <button
              onClick={handleLogout}
              className="flex items-center justify-center space-x-2 px-4 py-4 border-2 border-primary bg-primary text-white uppercase font-black tracking-widest text-xs mt-6"
            >
              <LogOut size={16} strokeWidth={3} />
              <span>Desconectar Módulo</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;