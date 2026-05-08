import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { User, Mail, Lock, Briefcase, AlertCircle, Clock } from 'lucide-react';

const Register = () => {
  const [nomeCompleto, setNomeCompleto] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [setor, setSetor] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [cadastroPendente, setCadastroPendente] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (senha !== confirmarSenha) {
      setError('As senhas não coincidem');
      return;
    }
    if (senha.length < 6) {
      setError('A senha deve ter no mínimo 6 caracteres');
      return;
    }

    setLoading(true);

    try {
      const result = await register(nomeCompleto, email, senha, setor);

      if (result.success && result.pendente) {
        setCadastroPendente(true);
      } else if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Erro inesperado ao tentar registrar.');
    }

    setLoading(false);
  };

  // Tela de cadastro pendente
  if (cadastroPendente) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-[0.03] flex items-center justify-center pointer-events-none">
           <h1 className="text-[25vw] font-black tracking-tighter leading-none text-white select-none whitespace-nowrap">STATUS</h1>
        </div>
        <div className="w-full max-w-md animate-fadeIn relative z-10">
          <div className="card text-center border-t-8 border-secondary">
            <div className="flex justify-center mb-6">
              <div className="w-24 h-24 bg-background border-4 border-secondary flex items-center justify-center shadow-[4px_4px_0px_0px_var(--color-secondary)]">
                <Clock size={48} className="text-secondary" />
              </div>
            </div>
            <h1 className="text-3xl font-black text-text-primary mb-2 uppercase tracking-wide">Cadastro Enviado</h1>
            <p className="text-text-secondary mb-8 font-medium">
              Sua solicitação de ingresso na plataforma operacional foi registrada.
            </p>
            <div className="bg-secondary/10 border-l-4 border-secondary p-5 mb-8 text-left">
              <div className="flex items-center gap-3 text-secondary mb-2">
                <AlertCircle size={20} />
                <span className="font-black uppercase tracking-widest text-xs">AGUARDANDO APROVAÇÃO</span>
              </div>
              <p className="text-text-primary text-sm">
                Um administrador central (Roger) irá validar suas credenciais organizacionais antes de liberar o acesso.
              </p>
            </div>
            <Link to="/login" className="btn-secondary inline-block w-full text-center uppercase tracking-widest text-sm">
              Voltar ao Login ::
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background overflow-hidden animate-fadeIn">
      {/* 90%: Typographic Brutalism Area */}
      <div className="hidden md:flex flex-1 flex-col justify-between p-12 lg:p-24 relative overflow-hidden bg-background">
        <div className="absolute inset-0 z-0 opacity-[0.03] flex items-center justify-center pointer-events-none">
           <h1 className="text-[25vw] font-black tracking-tighter leading-none text-white select-none whitespace-nowrap">CADASTRO</h1>
        </div>
        
        <div className="z-10 relative">
          <div className="inline-block px-3 py-1 border-2 border-secondary text-secondary font-black tracking-widest text-[10px] uppercase mb-8 shadow-[2px_2px_0px_0px_var(--color-secondary)] bg-background">
            SISTEMA OPERACIONAL
          </div>
          <h1 className="text-6xl lg:text-8xl font-black text-text-primary tracking-tight uppercase leading-none">
            SOLICITAR<br/><span className="text-secondary block mt-2">ACESSO</span>
          </h1>
          <p className="mt-8 text-lg text-text-secondary font-medium max-w-lg border-l-4 border-secondary pl-4 bg-card/50 p-4">
            Registre suas credenciais para solicitar entrada no ecossistema da Pizzada do Lelo. Acesso sujeito à aprovação.
          </p>
        </div>
        
        <div className="z-10 flex items-center gap-4 bg-card px-4 py-2 w-max border border-border-color">
           <div className="w-3 h-3 bg-primary rounded-full animate-pulse"></div>
           <span className="text-text-primary text-[10px] tracking-widest font-black uppercase">STATUS DE REGISTRO: ABERTO</span>
        </div>
      </div>

      {/* 10%: Form Anchored Right */}
      <div className="w-full md:w-[450px] lg:w-[500px] flex flex-col justify-center p-8 lg:p-12 h-screen overflow-y-auto bg-card border-x-0 md:border-l-[8px] border-secondary relative z-20 shadow-2xl">
        <div className="md:hidden mb-8">
          <div className="inline-block px-2 py-1 border-2 border-secondary text-secondary font-black tracking-widest text-[10px] uppercase mb-4 shadow-[2px_2px_0px_0px_var(--color-secondary)] bg-background">
            SISTEMA OPERACIONAL
          </div>
          <h2 className="text-4xl font-black text-text-primary uppercase tracking-tight leading-none">SOLICITAR<br/><span className="text-secondary">ACESSO</span></h2>
        </div>
        
        <div className="mb-8">
          <h2 className="text-xl font-black text-text-primary uppercase tracking-widest mb-3">Novas Credenciais</h2>
          <div className="w-16 h-2 bg-secondary"></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="bg-primary/10 border-l-4 border-primary text-primary px-4 py-3 text-sm font-bold flex items-center gap-3">
              <AlertCircle size={20} />
              <span className="uppercase tracking-wide text-xs">{error}</span>
            </div>
          )}

          <div>
            <label className="label">Nome Completo</label>
            <div className="relative group">
              <input
                type="text"
                className="input"
                placeholder="SEU NOME"
                value={nomeCompleto}
                onChange={(e) => setNomeCompleto(e.target.value)}
                required
              />
              <User className="absolute right-0 top-1/2 -translate-y-1/2 text-text-secondary group-focus-within:text-secondary transition-colors pr-2" size={20} />
            </div>
          </div>

          <div>
            <label className="label">Correio Eletrônico</label>
            <div className="relative group">
              <input
                type="email"
                className="input"
                placeholder="NOME@TJ.SP.GOV.BR"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Mail className="absolute right-0 top-1/2 -translate-y-1/2 text-text-secondary group-focus-within:text-secondary transition-colors pr-2" size={20} />
            </div>
          </div>

          <div>
            <label className="label">Setor / Departamento</label>
            <div className="relative group border-b-2 border-border-color focus-within:border-secondary transition-colors">
              <select
                className="w-full px-4 py-3 bg-transparent text-text-primary focus:outline-none appearance-none font-medium cursor-pointer"
                value={setor}
                onChange={(e) => setSetor(e.target.value)}
                required
              >
                <option value="" disabled className="bg-card text-text-secondary"># SELECIONAR SETOR</option>
                <option value="STI" className="bg-card font-bold">» STI</option>
                <option value="SGS" className="bg-card font-bold">» SGS</option>
              </select>
              <Briefcase className="absolute right-0 top-1/2 -translate-y-1/2 text-text-secondary group-focus-within:text-secondary transition-colors pr-2 pointer-events-none" size={20} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="label">Senha</label>
              <div className="relative group">
                <input
                  type="password"
                  className="input"
                  placeholder="••••••••"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  required
                />
                <Lock className="absolute right-0 top-1/2 -translate-y-1/2 text-text-secondary group-focus-within:text-secondary transition-colors pr-2" size={18} />
              </div>
            </div>
            <div>
              <label className="label">Confirmar Senha</label>
              <div className="relative group">
                <input
                  type="password"
                  className="input"
                  placeholder="••••••••"
                  value={confirmarSenha}
                  onChange={(e) => setConfirmarSenha(e.target.value)}
                  required
                />
                <Lock className="absolute right-0 top-1/2 -translate-y-1/2 text-text-secondary group-focus-within:text-secondary transition-colors pr-2" size={18} />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="btn-secondary w-full flex items-center justify-center gap-2 mt-8 text-sm tracking-widest uppercase"
            disabled={loading}
          >
            {loading ? 'Processando...' : 'Registrar Solicitação ::'}
          </button>
        </form>

        <div className="mt-10 pt-6 border-t-2 border-border-color">
          <p className="text-text-secondary text-xs uppercase tracking-widest font-bold">
            JÁ POSSUI ACESSO?<br/><br/>
            <Link to="/login" className="text-secondary hover:text-white text-sm transition-colors group flex items-center gap-2">
              <span className="text-lg">←</span>
              <span className="border-b-2 border-secondary group-hover:border-white pb-1 tracking-widest">VOLTAR PARA LOGIN</span>
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;