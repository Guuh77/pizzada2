import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Lock, AlertCircle } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, senha);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background overflow-hidden animate-fadeIn">
      {/* 90%: Typographic Brutalism Area */}
      <div className="hidden md:flex flex-1 flex-col justify-between p-12 lg:p-24 relative overflow-hidden bg-background">
        <div className="absolute inset-0 z-0 opacity-[0.03] flex items-center justify-center pointer-events-none">
           <h1 className="text-[25vw] font-black tracking-tighter leading-none text-white select-none whitespace-nowrap">PIZZADA</h1>
        </div>
        
        <div className="z-10 relative">
          <div className="inline-block px-3 py-1 border-2 border-primary text-primary font-black tracking-widest text-[10px] uppercase mb-8 shadow-[2px_2px_0px_0px_var(--color-primary)] bg-background">
            SISTEMA OPERACIONAL
          </div>
          <h1 className="text-6xl lg:text-8xl font-black text-text-primary tracking-tight uppercase leading-none">
            PIZZADA<br/><span className="text-primary block mt-2">DO LELO</span>
          </h1>
          <p className="mt-8 text-lg text-text-secondary font-medium max-w-lg border-l-4 border-primary pl-4 bg-card/50 p-4">
            Acesso restrito à plataforma de pedidos. Identifique-se com suas credenciais organizacionais para prosseguir.
          </p>
        </div>
        
        <div className="z-10 flex items-center gap-4 bg-card px-4 py-2 w-max border border-border-color">
           <div className="w-3 h-3 bg-secondary rounded-full animate-pulse"></div>
           <span className="text-text-primary text-[10px] tracking-widest font-black uppercase">NÓ DO SISTEMA DE PEDIDOS: ATIVO</span>
        </div>
      </div>

      {/* 10%: Form Anchored Right */}
      <div className="w-full md:w-[450px] lg:w-[500px] flex flex-col justify-center p-8 lg:p-16 bg-card border-x-0 md:border-l-[8px] border-primary relative z-20 shadow-2xl min-h-screen">
        <div className="md:hidden mb-12">
          <div className="inline-block px-2 py-1 border-2 border-primary text-primary font-black tracking-widest text-[10px] uppercase mb-4 shadow-[2px_2px_0px_0px_var(--color-primary)] bg-background">
            SISTEMA OPERACIONAL
          </div>
          <h2 className="text-5xl font-black text-text-primary uppercase tracking-tight leading-none">PIZZADA<br/><span className="text-primary">DO LELO</span></h2>
        </div>
        
        <div className="mb-10">
          <h2 className="text-2xl font-black text-text-primary uppercase tracking-widest mb-3">Autenticação</h2>
          <div className="w-16 h-2 bg-primary"></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-primary/10 border-l-4 border-primary text-primary px-4 py-3 text-sm font-bold flex items-center gap-3">
              <AlertCircle size={20} />
              <span className="uppercase tracking-wide text-xs">{error}</span>
            </div>
          )}

          <div>
            <label className="label">Correio Eletrônico</label>
            <div className="relative group">
              <input
                type="email"
                className="input"
                placeholder="seu.email@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Mail className="absolute right-0 top-1/2 -translate-y-1/2 text-text-secondary group-focus-within:text-primary transition-colors pr-2" size={20} />
            </div>
          </div>

          <div>
            <label className="label">Código de Acesso</label>
            <div className="relative group">
              <input
                type="password"
                className="input"
                placeholder="••••••••"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
              />
              <Lock className="absolute right-0 top-1/2 -translate-y-1/2 text-text-secondary group-focus-within:text-primary transition-colors pr-2" size={20} />
            </div>
          </div>

          <div className="text-right pt-2">
            <Link to="/forgot-password" className="text-primary text-[10px] font-black uppercase tracking-widest hover:text-white transition-colors bg-background px-3 py-1 border border-primary/30 hover:border-primary">
              Falha na Memória?
            </Link>
          </div>

          <button
            type="submit"
            className="btn-primary w-full flex items-center justify-center gap-2 mt-8 text-sm tracking-widest uppercase"
            disabled={loading}
          >
            {loading ? 'Identificando...' : 'Acessar Sistema ::'}
          </button>
        </form>

        <div className="mt-16 pt-8 border-t-2 border-border-color">
          <p className="text-text-secondary text-xs uppercase tracking-widest font-bold">
            SEM CREDENCIAIS ATIVAS?<br/><br/>
            <Link to="/register" className="text-primary hover:text-white text-sm transition-colors group flex items-center gap-2">
              <span className="border-b-2 border-primary group-hover:border-white pb-1 tracking-widest">SOLICITAR ACESSO</span>
              <span className="text-lg">→</span>
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;