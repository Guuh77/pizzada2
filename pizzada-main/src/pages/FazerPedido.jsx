import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { saboresService, eventosService, pedidosService } from '../services/api';
import Header from '../components/Header';
import Loading from '../components/Loading';
import { Plus, Minus, ShoppingCart, AlertCircle, Edit, Star } from 'lucide-react';

const FazerPedido = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [sabores, setSabores] = useState([]);
  const [eventosAtivos, setEventosAtivos] = useState([]);
  const [eventoSelecionado, setEventoSelecionado] = useState(null);
  const [carrinho, setCarrinho] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [modoEdicao, setModoEdicao] = useState(false);
  const [pedidoEditando, setPedidoEditando] = useState(null);
  const [favoritos, setFavoritos] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [saboresRes, eventosRes, favoritosRes] = await Promise.all([
        saboresService.getAll(true),
        eventosService.getAtivos(),
        pedidosService.getMeusFavoritos().catch(() => ({ data: [] }))
      ]);
      setFavoritos(favoritosRes.data);

      setSabores(saboresRes.data);
      const eventos = eventosRes.data;
      setEventosAtivos(eventos);

      if (eventos.length === 0) {
        setError('Não há evento ativo no momento');
        setLoading(false);
        return;
      }

      // Seleciona o evento vindo do state ou o primeiro da lista
      let eventoInicial = eventos[0];
      if (location.state?.eventoId) {
        const evt = eventos.find(e => e.id === location.state.eventoId);
        if (evt) eventoInicial = evt;
      }
      setEventoSelecionado(eventoInicial);

      if (location.state?.editando && location.state?.pedidoId) {
        setModoEdicao(true);
        const pedidoRes = await pedidosService.getById(location.state.pedidoId);
        setPedidoEditando(pedidoRes.data);

        // Selecionar o evento correto do pedido sendo editado
        const eventoDoPedido = eventos.find(e => e.id === pedidoRes.data.evento_id);
        if (eventoDoPedido) {
          setEventoSelecionado(eventoDoPedido);
        }

        const carrinhoExistente = {};
        pedidoRes.data.itens.forEach(item => {
          carrinhoExistente[item.sabor_id] = item.quantidade;
        });
        setCarrinho(carrinhoExistente);
      }
    } catch (err) {
      setError('Erro ao carregar dados ou não há evento ativo');
    } finally {
      setLoading(false);
    }
  };

  const adicionarPedaco = (saborId) => {
    setCarrinho(prev => {
      const qtdAtual = prev[saborId] || 0;
      if (qtdAtual >= 8) return prev;
      return {
        ...prev,
        [saborId]: qtdAtual + 1
      };
    });
  };

  const removerPedaco = (saborId) => {
    setCarrinho(prev => {
      const novo = { ...prev };
      if (novo[saborId] > 0) {
        novo[saborId]--;
        if (novo[saborId] === 0) delete novo[saborId];
      }
      return novo;
    });
  };

  const calcularTotal = () => {
    let total = 1.00; // Frete
    sabores.forEach(sabor => {
      if (carrinho[sabor.id]) {
        total += sabor.preco_pedaco * carrinho[sabor.id];
      }
    });
    return total;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const totalPedacos = Object.values(carrinho).reduce((a, b) => a + b, 0);
    if (totalPedacos === 0) {
      setError('Adicione pelo menos um pedaço ao carrinho');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const itens = Object.entries(carrinho).map(([saborId, quantidade]) => ({
        sabor_id: parseInt(saborId),
        quantidade: quantidade
      }));

      const pedidoData = {
        evento_id: eventoSelecionado.id,
        itens: itens
      };

      if (modoEdicao) {
        await pedidosService.editar(pedidoEditando.id, pedidoData);
        alert('Pedido atualizado com sucesso!');
      } else {
        await pedidosService.create(pedidoData);
        alert('Pedido realizado com sucesso!');
      }

      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || `Erro ao ${modoEdicao ? 'atualizar' : 'fazer'} pedido`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loading />;

  const totalCarrinho = Object.values(carrinho).reduce((a, b) => a + b, 0);
  const isComplete = totalCarrinho === 8; // "Peak End" rule trigger

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <div className="flex-1 max-w-[1600px] w-full mx-auto flex flex-col lg:flex-row relative">
        {/* LADO ESQUERDO / CORRENTE DE ITENS */}
        <div className="flex-1 p-6 lg:p-12 pb-32 lg:pb-12 bg-background">
          
          {/* Seletor de Eventos */}
          {eventosAtivos.length > 1 && (
            <div className="bg-card border-2 border-border-color p-8 relative mb-16 shadow-[4px_4px_0px_0px_var(--color-primary)]">
              <div className="absolute top-0 left-0 px-3 py-1 bg-primary text-white text-[10px] font-black uppercase tracking-widest -translate-y-1/2 ml-6">
                PARÂMETRO OBRIGATÓRIO
              </div>
              <label className="block text-xs font-black tracking-widest uppercase text-text-secondary mb-4 mt-2">
                {modoEdicao ? 'EVENTO VINCULADO (TRAVADO)' : 'SELECIONE O EVENTO ATIVO'}
              </label>
              <div className="relative border-b-2 border-primary focus-within:border-white transition-colors">
                <select
                  className="w-full bg-transparent text-text-primary text-xl font-bold uppercase tracking-tight py-3 appearance-none focus:outline-none cursor-pointer disabled:opacity-50"
                  value={eventoSelecionado?.id || ''}
                  disabled={modoEdicao}
                  onChange={(e) => {
                    const evt = eventosAtivos.find(ev => ev.id === parseInt(e.target.value));
                    setEventoSelecionado(evt);
                  }}
                >
                  {eventosAtivos.map(evt => (
                    <option key={evt.id} value={evt.id} className="bg-card text-base">
                      {evt.tipo === 'RELAMPAGO' ? '⚡ ' : ''}
                      {evt.nome || `Pizzada - ${new Date(evt.data_evento).toLocaleDateString('pt-BR')}`}
                      {' (ATÉ ' + new Date(evt.data_limite).toLocaleString('pt-BR') + ')'}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div className="mb-16">
             <div className="inline-block px-2 py-1 bg-primary text-white font-black tracking-widest text-[10px] uppercase mb-4 shadow-[2px_2px_0px_0px_var(--color-text-primary)]">
               MÓDULO DE SELEÇÃO
             </div>
             <h1 className="text-5xl lg:text-7xl font-black text-text-primary uppercase tracking-tighter leading-none flex items-center gap-4">
               {modoEdicao && <Edit className="text-primary hidden md:block" size={56} />}
               {modoEdicao ? 'ALTERAÇÃO DE\nDADOS' : 'NOVA\nOPERAÇÃO'}
             </h1>
          </div>

          {error && (
            <div className="bg-primary/10 border-l-[8px] border-primary text-primary p-6 mb-10 font-bold flex items-start gap-4 uppercase tracking-widest text-sm shadow-[4px_4px_0px_0px_var(--color-primary)]">
              <AlertCircle size={24} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {modoEdicao && (
            <div className="bg-secondary/10 border-l-[8px] border-secondary text-secondary p-4 mb-10 font-bold uppercase tracking-widest text-xs">
              » MODO DE EDIÇÃO ATIVADO. FAÇA AS ALTERAÇÕES E REENVIE O LOTE.
            </div>
          )}

          <div className="space-y-16">
            
            {/* FAVORITOS */}
            {favoritos.length > 0 && (
              <div>
                <h2 className="text-3xl font-black text-text-primary uppercase tracking-tight mb-6 flex items-center gap-4 border-b-4 border-yellow-500 pb-2">
                   AQUISIÇÕES FREQUENTES <Star size={24} className="text-yellow-500 fill-yellow-500" />
                </h2>
                <div className="flex flex-col border-y-2 border-border-color divide-y-2 divide-border-color">
                  {favoritos.map(fav => {
                    const sabor = sabores.find(s => s.id === fav.sabor_id);
                    if (!sabor) return null;
                    const qtd = carrinho[sabor.id] || 0;
                    
                    return (
                      <div key={`fav-${sabor.id}`} className="group flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 hover:bg-yellow-500 transition-colors duration-150">
                        <div className="flex-1 mb-4 sm:mb-0">
                          <h3 className="text-2xl font-black uppercase tracking-tight group-hover:text-black text-text-primary flex items-center gap-2">
                            {sabor.nome}
                          </h3>
                          {sabor.descricao && (
                            <p className="text-[11px] tracking-widest uppercase font-bold group-hover:text-black/80 text-text-secondary mt-1">{sabor.descricao}</p>
                          )}
                          <p className="text-sm font-black group-hover:text-black mt-2 text-yellow-500">R$ {sabor.preco_pedaco.toFixed(2)} / FRAGMENTO</p>
                        </div>
                        <div className="flex items-center space-x-2 bg-background p-1 border-2 border-border-color group-hover:border-black transition-colors">
                          <button
                            onClick={() => removerPedaco(sabor.id)}
                            className="p-3 bg-card hover:bg-text-secondary text-text-primary hover:text-white transition-colors disabled:opacity-50"
                            disabled={qtd === 0}
                          >
                            <Minus size={20} strokeWidth={3} />
                          </button>
                          <span className="text-3xl font-black w-14 text-center text-text-primary">
                            {qtd}
                          </span>
                          <button
                            onClick={() => adicionarPedaco(sabor.id)}
                            className="p-3 bg-yellow-500 text-black hover:bg-white transition-colors disabled:opacity-50"
                            disabled={qtd >= 8}
                          >
                            <Plus size={20} strokeWidth={3} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SALGADAS */}
            <div>
              <h2 className="text-3xl font-black text-text-primary uppercase tracking-tight mb-6 flex items-center justify-between border-b-4 border-primary pb-2">
                 <span>ACERVO PRINCIPAL</span>
                 <span className="text-[10px] bg-primary text-white px-3 py-1 tracking-widest hidden sm:block">SABORES DE ORIGEM</span>
              </h2>
              <div className="flex flex-col border-y-2 border-border-color divide-y-2 divide-border-color">
                {sabores.filter(s => s.tipo !== 'DOCE').map(sabor => {
                  const qtd = carrinho[sabor.id] || 0;
                  return (
                    <div key={sabor.id} className="group flex flex-col md:flex-row items-start md:items-center justify-between p-6 hover:bg-primary transition-colors duration-150 relative">
                      {qtd > 0 && <div className="absolute left-0 top-0 bottom-0 w-2 bg-primary group-hover:bg-white"></div>}
                      <div className="flex-1 mb-6 md:mb-0 pl-2">
                        <h3 className="text-2xl font-black uppercase tracking-tight group-hover:text-white text-text-primary">
                          {sabor.nome}
                        </h3>
                        {sabor.descricao && (
                          <p className="text-[11px] tracking-widest uppercase font-bold group-hover:text-white/80 text-text-secondary mt-1 max-w-lg">{sabor.descricao}</p>
                        )}
                        <p className="text-sm font-black group-hover:text-white mt-2 text-primary">R$ {sabor.preco_pedaco.toFixed(2)} / FRAGMENTO</p>
                      </div>
                      
                      <div className="flex items-center space-x-2 bg-background p-1 border-2 border-border-color group-hover:border-white transition-colors self-start md:self-auto">
                        <button
                          onClick={() => removerPedaco(sabor.id)}
                          className="p-3 bg-card hover:bg-text-secondary text-text-primary hover:text-white transition-colors disabled:opacity-20"
                          disabled={qtd === 0}
                        >
                          <Minus size={20} strokeWidth={3} />
                        </button>
                        <span className="text-3xl font-black w-14 text-center text-text-primary select-none">
                          {qtd}
                        </span>
                        <button
                          onClick={() => adicionarPedaco(sabor.id)}
                          className="p-3 bg-primary text-white hover:bg-white hover:text-primary transition-colors disabled:opacity-20"
                          disabled={qtd >= 8}
                        >
                          <Plus size={20} strokeWidth={3} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* DOCES */}
            {sabores.some(s => s.tipo === 'DOCE') && (
              <div>
                <h2 className="text-3xl font-black text-text-primary uppercase tracking-tight mb-6 flex items-center justify-between border-b-4 border-secondary pb-2">
                   <span>MÓDULO ADICIONAL (DOCES)</span>
                </h2>
                <div className="flex flex-col border-y-2 border-border-color divide-y-2 divide-border-color">
                  {sabores.filter(s => s.tipo === 'DOCE').map(sabor => {
                    const qtd = carrinho[sabor.id] || 0;
                    return (
                      <div key={sabor.id} className="group flex flex-col md:flex-row items-start md:items-center justify-between p-6 hover:bg-secondary transition-colors duration-150 relative">
                        {qtd > 0 && <div className="absolute left-0 top-0 bottom-0 w-2 bg-secondary group-hover:bg-black"></div>}
                        <div className="flex-1 mb-6 md:mb-0 pl-2">
                          <h3 className="text-2xl font-black uppercase tracking-tight group-hover:text-black text-text-primary">
                            {sabor.nome}
                          </h3>
                          {sabor.descricao && (
                            <p className="text-[11px] tracking-widest uppercase font-bold group-hover:text-black/80 text-text-secondary mt-1 max-w-lg">{sabor.descricao}</p>
                          )}
                          <p className="text-sm font-black group-hover:text-black mt-2 text-secondary">R$ {sabor.preco_pedaco.toFixed(2)} / FRAGMENTO</p>
                        </div>
                        
                        <div className="flex items-center space-x-2 bg-background p-1 border-2 border-border-color group-hover:border-black transition-colors self-start md:self-auto">
                          <button
                            onClick={() => removerPedaco(sabor.id)}
                            className="p-3 bg-card hover:bg-text-secondary text-text-primary hover:text-white transition-colors disabled:opacity-20"
                            disabled={qtd === 0}
                          >
                            <Minus size={20} strokeWidth={3} />
                          </button>
                          <span className="text-3xl font-black w-14 text-center text-text-primary select-none">
                            {qtd}
                          </span>
                          <button
                            onClick={() => adicionarPedaco(sabor.id)}
                            className="p-3 bg-secondary text-black hover:bg-white transition-colors disabled:opacity-20"
                            disabled={qtd >= 8}
                          >
                            <Plus size={20} strokeWidth={3} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            
          </div>
        </div>

        {/* LADO DIREITO / PAINEL BRUTALISTA DE STATUS OPERACIONAL */}
        <div className="w-full lg:w-[450px] flex-shrink-0 lg:border-l-[12px] border-primary bg-card/50 lg:bg-card z-30 lg:min-h-screen relative shadow-[-10px_0_30px_rgba(0,0,0,0.5)]">
          <div className="sticky top-0 p-8 lg:p-10 lg:pt-24 flex flex-col h-full lg:h-screen">
            
            <div className="absolute top-0 right-0 p-4 bg-primary text-white flex items-center justify-center pointer-events-none w-16 h-16 shadow-[-4px_4px_0_0_rgba(0,0,0,1)]">
              <ShoppingCart size={28} strokeWidth={3} />
            </div>

            <h2 className="text-3xl font-black text-text-primary uppercase tracking-tighter mb-2 pr-12">STATUS DA<br/>OPERAÇÃO</h2>
            <div className="w-full h-2 bg-border-color mb-8 flex">
               <div className="h-full bg-primary transition-all duration-500 ease-out" style={{ width: `${(totalCarrinho / 8) * 100}%` }}></div>
            </div>

            <div className="flex justify-between items-end mb-8">
              <span className="text-[10px] font-black tracking-[0.2em] text-text-secondary uppercase">CAPACIDADE</span>
              <span className="text-5xl font-black tracking-tighter tabular-nums">
                <span className={totalCarrinho > 0 ? 'text-primary' : 'text-text-secondary'}>{totalCarrinho}</span>
                <span className="text-text-secondary text-2xl">/8</span>
              </span>
            </div>

            {totalCarrinho === 0 ? (
              <div className="flex-1 border-y-2 border-dashed border-border-color flex items-center justify-center p-8">
                <p className="text-text-secondary text-xs tracking-widest uppercase font-bold text-center">
                  AGUARDANDO<br/>INSERÇÃO DE DADOS
                </p>
              </div>
            ) : (
              <div className="flex-1 flex flex-col">
                <div className="flex-1 overflow-y-auto pr-4 space-y-4 mb-6 relative">
                  {Object.entries(carrinho).map(([saborId, qtd]) => {
                    if (qtd === 0) return null;
                    const sabor = sabores.find(s => s.id === parseInt(saborId));
                    if (!sabor) return null;

                    return (
                      <div key={saborId} className="flex justify-between items-start text-sm group border-b border-border-color/50 pb-2">
                        <span className="text-text-primary font-black uppercase tracking-tight max-w-[70%]">
                          <span className="text-primary mr-2">{qtd}x</span> {sabor.nome}
                        </span>
                        <span className="text-text-secondary font-mono tracking-tighter">R$ {(sabor.preco_pedaco * qtd).toFixed(2)}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t-4 border-text-primary pt-6 space-y-3 mt-auto">
                  <div className="flex justify-between items-center text-sm font-bold uppercase tracking-widest text-text-secondary">
                    <span>Taxa (Frete)</span>
                    <span className="font-mono">R$ 1.00</span>
                  </div>

                  <div className="flex justify-between items-end text-3xl font-black text-text-primary pt-2">
                    <span className="tracking-tighter uppercase text-xl">TOTAL</span>
                    <span className="font-mono text-primary tracking-tighter bg-primary/10 px-2 py-1">R$ {calcularTotal().toFixed(2)}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-10 space-y-4">
              <button
                onClick={handleSubmit}
                className={`w-full py-5 font-black uppercase tracking-[0.1em] text-sm transition-all duration-300 relative overflow-hidden group border-2 ${isComplete ? 'bg-primary text-white border-primary shadow-[6px_6px_0_0_var(--color-primary)] opacity-100 hover:-translate-y-1 hover:-translate-x-1 hover:shadow-[8px_8px_0_0_var(--color-primary)] scale-[1.02]' : 'bg-card text-text-primary border-border-color opacity-50 cursor-not-allowed'}`}
                disabled={submitting || totalCarrinho === 0}
              >
                {/* Peak End Effect Background sweep */}
                <span className="absolute inset-0 w-0 bg-white/20 transition-all duration-300 ease-out group-hover:w-full"></span>
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {submitting ? 'PROCESSANDO...' : (modoEdicao ? 'ATUALIZAR DADOS' : (isComplete ? 'EXECUTAR PEDIDO 🚀' : 'REGISTRAR OPERAÇÃO'))}
                </span>
              </button>

              {modoEdicao && (
                <button
                  onClick={() => navigate('/dashboard')}
                  className="w-full py-3 font-bold uppercase tracking-widest text-xs border-2 border-text-secondary text-text-secondary hover:bg-text-secondary hover:text-background transition-colors"
                >
                  ABORTAR EDIÇÃO
                </button>
              )}
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default FazerPedido;