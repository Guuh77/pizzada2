import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { eventosService, dashboardService, pedidosService, saboresService, votacoesService } from '../services/api';
import Header from '../components/Header';
import Loading from '../components/Loading';
import PizzaProgress, { MeiaPizzaProgress } from '../components/PizzaProgress';
import {
  Pizza, Users, DollarSign, Calendar, TrendingUp, AlertCircle,
  Edit, Trash2, Zap, BarChart2, PieChart, Vote, Check
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [eventosAtivos, setEventosAtivos] = useState([]);
  const [eventoSelecionado, setEventoSelecionado] = useState(null);
  const selectedEventIdRef = useRef(null);

  const [dashboardData, setDashboardData] = useState(null);
  const [agrupamento, setAgrupamento] = useState(null);
  const [oportunidades, setOportunidades] = useState(null);
  const [meuPedido, setMeuPedido] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('resumo');
  const [flavorTypes, setFlavorTypes] = useState({});

  // Estados para Votações
  const [votacoesAtivas, setVotacoesAtivas] = useState([]);
  const [votacoesResultados, setVotacoesResultados] = useState([]);
  const [votando, setVotando] = useState(null);

  useEffect(() => {
    selectedEventIdRef.current = eventoSelecionado?.id;
  }, [eventoSelecionado]);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [eventosRes, pedidosRes, saboresRes, votacoesAtivasRes, votacoesResultadosRes] = await Promise.all([
        eventosService.getAtivos(),
        pedidosService.getMeusPedidos().catch(() => ({ data: [] })),
        saboresService.getAll(false).catch(() => ({ data: [] })),
        votacoesService.listarAtivas().catch(() => ({ data: [] })),
        votacoesService.listarResultadosVisiveis().catch(() => ({ data: [] }))
      ]);

      setVotacoesAtivas(votacoesAtivasRes.data);
      setVotacoesResultados(votacoesResultadosRes.data);

      const typeMap = {};
      saboresRes.data.forEach(s => {
        typeMap[s.nome] = s.tipo;
      });
      setFlavorTypes(typeMap);

      const eventos = eventosRes.data;
      setEventosAtivos(eventos);

      if (eventos.length === 0) {
        setError('Não há evento ativo no momento. Aguarde o próximo!');
        setLoading(false);
        return;
      }
      let eventoAtual;
      const currentId = selectedEventIdRef.current;

      if (currentId) {
        eventoAtual = eventos.find(e => e.id === currentId);
        if (!eventoAtual) {
          eventoAtual = eventos[0];
        }
      } else {
        eventoAtual = eventos[0];
      }
      setEventoSelecionado(eventoAtual);

      const pedidoEvento = pedidosRes.data.find(p => p.evento_id === eventoAtual.id);
      setMeuPedido(pedidoEvento || null);

      const [dashboardRes, agrupamentoRes, oportunidadesRes] = await Promise.all([
        dashboardService.getEvento(eventoAtual.id),
        dashboardService.getAgrupamentoInteligente(eventoAtual.id),
        dashboardService.getOportunidades(eventoAtual.id)
      ]);

      setDashboardData(dashboardRes.data);
      setAgrupamento(agrupamentoRes.data);
      setOportunidades(oportunidadesRes.data);

      setError('');
    } catch (err) {
      if (err.response?.status === 404) {
        setError('Não há evento ativo no momento. Aguarde o próximo!');
      } else {
        console.error("Erro ao carregar dados:", err);
        setError('Erro ao carregar dados do dashboard');
      }
    } finally {
      setLoading(false);
    }
  };

  const changeEvento = async (evento) => {
    try {
      setEventoSelecionado(evento);
      selectedEventIdRef.current = evento.id;
      setMeuPedido(null);
      setLoading(true);

      const [dashboardRes, agrupamentoRes, oportunidadesRes, pedidosRes] = await Promise.all([
        dashboardService.getEvento(evento.id),
        dashboardService.getAgrupamentoInteligente(evento.id),
        dashboardService.getOportunidades(evento.id),
        pedidosService.getMeusPedidos()
      ]);

      setDashboardData(dashboardRes.data);
      setAgrupamento(agrupamentoRes.data);
      setOportunidades(oportunidadesRes.data);

      const pedidoEvento = pedidosRes.data.find(p => p.evento_id === evento.id);
      setMeuPedido(pedidoEvento || null);
    } catch (err) {
      console.error("Erro ao trocar evento:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleEditarPedido = () => {
    navigate('/fazer-pedido', { state: { editando: true, pedidoId: meuPedido.id } });
  };

  const handleCancelarPedido = async () => {
    if (!confirm('Deseja realmente cancelar seu pedido?')) return;

    try {
      await pedidosService.cancel(meuPedido.id);
      alert('Pedido cancelado com sucesso!');
      loadData();
    } catch (err) {
      alert('Erro ao cancelar pedido');
    }
  };

  // Handler para votar
  const handleVotar = async (votacaoId, escolhaId) => {
    setVotando(votacaoId);
    try {
      await votacoesService.votar(votacaoId, escolhaId);
      // Recarregar votações
      const [ativasRes, resultadosRes] = await Promise.all([
        votacoesService.listarAtivas(),
        votacoesService.listarResultadosVisiveis()
      ]);
      setVotacoesAtivas(ativasRes.data);
      setVotacoesResultados(resultadosRes.data);
    } catch (err) {
      alert(err.response?.data?.detail || 'Erro ao votar');
    } finally {
      setVotando(null);
    }
  };

  const renderLoading = () => <Loading message="Carregando dashboard..." />;

  const renderError = () => (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <div className="card text-center animate-fadeIn border-red-500/30 bg-red-500/10 backdrop-blur-md">
          <div className="flex justify-center animate-pulse text-primary mb-4">
            <Pizza size={64} />
          </div>
          <h2 className="text-2xl font-bold mb-2 text-white">Ops!</h2>
          <p className="text-text-secondary">{error}</p>
        </div>

        {/* Votações aparecem mesmo sem evento ativo */}
        {renderVotacoes()}
      </div>
    </div>
  );

  const StatCard = ({ title, value, icon: Icon, delay }) => (
    <div
      className={`border-[4px] border-text-primary bg-background p-6 relative overflow-hidden group animate-fadeIn`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="absolute top-0 right-0 w-16 h-16 bg-text-primary text-background flex items-center justify-center -translate-y-1/2 translate-x-1/2 group-hover:scale-[2] transition-transform duration-500">
        <Icon size={24} strokeWidth={3} className="ml-[-10px] mt-[10px]" />
      </div>
      <div className="relative z-10">
        <p className="text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] text-text-secondary mb-2">{title}</p>
        <p className="text-4xl sm:text-5xl lg:text-7xl font-black tracking-tighter text-text-primary group-hover:text-primary transition-colors">{value}</p>
      </div>
      <div className="absolute bottom-0 left-0 w-full h-2 bg-text-primary group-hover:bg-primary transition-colors"></div>
    </div>
  );

  const renderStatsCards = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-12">
      <StatCard
        title="PARTICIPANTES"
        value={dashboardData?.total_participantes || 0}
        icon={Users}
        delay={100}
      />
      <StatCard
        title="PIZZAS CHEIAS"
        value={agrupamento?.total_pizzas_completas || 0}
        icon={Pizza}
        delay={200}
      />
      <StatCard
        title="OPERAÇÕES"
        value={dashboardData?.total_pedidos || 0}
        icon={TrendingUp}
        delay={300}
      />
      {isAdmin() && (
        <StatCard
          title="RECEITA"
          value={`R$ ${(dashboardData?.valor_total_evento ?? 0).toFixed(2)}`}
          icon={DollarSign}
          delay={400}
        />
      )}
    </div>
  );

  const renderMeuPedido = () => (
    <div className="bg-card border-[6px] lg:border-[8px] border-primary p-6 lg:p-8 mt-8 lg:mt-0 animate-fadeIn shadow-[8px_8px_0_0_rgba(0,0,0,1)] relative">
      <div className="absolute top-0 right-0 px-2 py-1 bg-primary text-white font-black text-[10px] tracking-widest uppercase">
        OPERAÇÃO ATUAL
      </div>
      {meuPedido ? (
        <div>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 border-b-4 border-border-color pb-4">
            <h2 className="text-3xl lg:text-4xl font-black text-text-primary uppercase tracking-tighter flex items-center gap-3">
              MEU PEDIDO
            </h2>
            <div className="flex space-x-3 w-full sm:w-auto mt-4 sm:mt-0">
              <button
                onClick={handleEditarPedido}
                className="flex-1 sm:flex-none border-2 border-text-primary bg-background text-text-primary hover:bg-text-primary hover:text-white font-black tracking-widest text-xs uppercase px-4 py-3 sm:py-2 transition-colors flex items-center justify-center space-x-2"
              >
                <Edit size={16} strokeWidth={3} />
                <span>EDITAR</span>
              </button>
              <button
                onClick={handleCancelarPedido}
                className="flex-1 sm:flex-none border-2 border-primary bg-background text-primary hover:bg-primary hover:text-white font-black tracking-widest text-xs uppercase px-4 py-3 sm:py-2 transition-colors flex items-center justify-center space-x-2"
              >
                <Trash2 size={16} strokeWidth={3} />
                <span>ABORTAR</span>
              </button>
            </div>
          </div>
          <div className="bg-background border-2 border-border-color p-4 lg:p-6 relative">
            <div className="absolute -top-3 left-4 bg-background px-2 text-primary text-[10px] font-black tracking-[0.2em]">
              STATUS: CONFIRMADO
            </div>
            <div className="space-y-3 mt-2">
              {meuPedido.itens.map((item, index) => (
                <div key={index} className="flex justify-between text-sm sm:text-base border-b-2 border-border-color border-dashed pb-2 last:border-0 uppercase font-black">
                  <span className="text-text-secondary"><span className="text-primary mr-2">{item.quantidade}X</span> <span className="text-text-primary">{item.sabor_nome}</span></span>
                  <span className="text-text-primary">R$ {item.subtotal.toFixed(2)}</span>
                </div>
              ))}
              <div className="pt-6 mt-4 border-t-4 border-text-primary">
                <div className="flex justify-between text-xs sm:text-sm font-bold uppercase tracking-widest mb-2">
                  <span className="text-text-secondary">TAXA LOGÍSTICA (FRETE)</span>
                  <span className="text-text-primary">R$ {meuPedido.valor_frete.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-black text-3xl sm:text-4xl lg:text-5xl text-text-primary uppercase tracking-tighter pt-2">
                  <span>TOTAL</span>
                  <span className="text-primary">R$ {(meuPedido.valor_total + meuPedido.valor_frete).toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-border-color flex items-center justify-center mx-auto mb-6 transform -rotate-12 border-4 border-text-primary">
            <Pizza size={48} className="text-text-primary" strokeWidth={3} />
          </div>
          <h2 className="text-4xl lg:text-5xl font-black mb-4 text-text-primary uppercase tracking-tighter leading-none">VINCULAR<br/>OPERAÇÃO</h2>
          <p className="text-xs sm:text-sm text-text-secondary mb-8 font-bold tracking-widest uppercase px-4">
            REGISTRO AINDA NÃO EFETIVADO.
          </p>
          <button
            onClick={() => navigate('/fazer-pedido', { state: { eventoId: eventoSelecionado?.id } })}
            className="w-full sm:w-auto bg-primary text-white border-4 border-primary hover:bg-text-primary hover:border-text-primary text-lg lg:text-xl font-black tracking-widest uppercase px-8 py-4 transition-all shadow-[6px_6px_0_0_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
          >
            INICIAR PEDIDO GLOBLAL
          </button>
        </div>
      )}
    </div>
  );

  const renderOportunidades = () => (
    <div className="bg-card border-[6px] lg:border-[8px] border-secondary p-6 lg:p-8 animate-fadeIn shadow-[8px_8px_0_0_var(--color-secondary)] relative">
      <div className="absolute top-0 left-0 px-2 py-1 bg-secondary text-background font-black text-[10px] tracking-widest uppercase">
        VULNERABILIDADES NO LOTE
      </div>
      <h2 className="text-3xl lg:text-4xl font-black mb-2 flex items-center space-x-3 text-text-primary uppercase tracking-tighter mt-4">
        <span>OPORTUNIDADES DE FECHAMENTO</span>
      </h2>
      <p className="text-[10px] sm:text-xs font-black tracking-widest uppercase text-text-secondary mb-8 border-b-4 border-border-color pb-4">
        ATUE NOS FRAGMENTOS RESTANTES E OTIMIZE A OPERAÇÃO
      </p>
      {oportunidades && oportunidades.oportunidades.length > 0 ? (
        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
          {oportunidades.oportunidades.map(op => (
            <div key={op.sabor_id} className="group relative bg-background border-2 border-border-color hover:border-text-primary transition-colors">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center relative z-10 p-4 lg:p-6">
                <div className="mb-4 sm:mb-0">
                  <p className="font-black text-xl lg:text-2xl text-text-primary uppercase tracking-tight group-hover:text-secondary transition-colors leading-none mb-1">{op.sabor_nome}</p>
                  <p className="text-xs font-bold uppercase tracking-widest text-text-secondary">
                    RESTAM <span className="text-lg lg:text-xl font-black text-secondary">{op.pedacos_para_completar}</span> PED.
                  </p>
                </div>
                <button
                  onClick={() => {
                    if (meuPedido) {
                      navigate('/fazer-pedido', {
                        state: {
                          editando: true,
                          pedidoId: meuPedido.id,
                          eventoId: eventoSelecionado?.id
                        }
                      });
                    } else {
                      navigate('/fazer-pedido', {
                        state: {
                          eventoId: eventoSelecionado?.id
                        }
                      });
                    }
                  }}
                  className="w-full sm:w-auto bg-text-primary text-background hover:bg-secondary border-2 border-transparent font-black tracking-widest uppercase text-[10px] sm:text-xs px-6 py-3 transition-colors"
                >
                  PREENCHER VAGA
                </button>
              </div>
              {/* Progress Bar Background */}
              <div
                className="absolute bottom-0 left-0 h-1 sm:h-2 bg-secondary transition-all duration-1000 opacity-50 group-hover:opacity-100"
                style={{ width: `${(op.total_pedacos_atual / 8) * 100}%` }}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-background border-2 border-dashed border-border-color">
          <p className="text-text-secondary font-bold tracking-widest uppercase text-xs">
            {oportunidades?.mensagem || "NENHUMA BRECHA DETECTADA NO MOMENTO."}
          </p>
        </div>
      )}
    </div>
  );

  // Componente de Votação
  const VotingCard = ({ votacao, isResult = false }) => {
    const [alterandoVoto, setAlterandoVoto] = useState(false);
    const jaVotou = votacao.usuario_votou || isResult;
    const podeAlterar = jaVotou && !isResult; // Votou mas votação ainda aberta

    const mostrarOpcoes = (!jaVotou && !isResult) || alterandoVoto;

    return (
      <div className="card animate-fadeIn border-l-4 border-blue-500">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 text-text-primary">
          <Vote className="text-blue-400" />
          {votacao.titulo}
        </h2>

        {isResult && (
          <div className="text-sm text-text-secondary mb-4">
            Votação encerrada • Resultado até {new Date(votacao.data_resultado_ate).toLocaleString('pt-BR')}
          </div>
        )}

        {mostrarOpcoes ? (
          // Opções para votar (ou alterar voto)
          <div className="space-y-3">
            <p className="text-text-secondary mb-4">
              {alterandoVoto
                ? 'Selecione a nova opção para alterar seu voto:'
                : 'Escolha uma opção abaixo para votar:'}
            </p>
            {votacao.escolhas?.map((escolha) => {
              const isMyVote = escolha.id === votacao.escolha_usuario;
              return (
                <button
                  key={escolha.id}
                  onClick={() => {
                    handleVotar(votacao.id, escolha.id);
                    setAlterandoVoto(false);
                  }}
                  disabled={votando === votacao.id}
                  className={`w-full p-4 text-left border rounded-xl transition-all flex justify-between items-center group disabled:opacity-50 ${isMyVote && alterandoVoto
                    ? 'bg-blue-500/20 border-blue-500'
                    : 'bg-white/5 hover:bg-blue-500/20 border-border-color hover:border-blue-500'
                    }`}
                >
                  <span className="font-medium text-text-primary group-hover:text-blue-400 flex items-center gap-2">
                    {escolha.texto}
                    {isMyVote && alterandoVoto && <span className="text-xs bg-blue-500/20 px-2 py-0.5 rounded-full text-blue-400">Voto atual</span>}
                  </span>
                  <Check size={20} className="text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              );
            })}
            <div className="flex items-center justify-between mt-2">
              <p className="text-xs text-text-secondary">
                Limite: {new Date(votacao.data_limite).toLocaleString('pt-BR')}
              </p>
              {alterandoVoto && (
                <button
                  onClick={() => setAlterandoVoto(false)}
                  className="text-xs text-text-secondary hover:text-text-primary transition-colors"
                >
                  Cancelar
                </button>
              )}
            </div>
          </div>
        ) : (
          // Resultados
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-green-400 text-sm">
                <Check size={16} />
                <span>Você já votou! Total: {votacao.total_votos} votos</span>
              </div>
              {podeAlterar && (
                <button
                  onClick={() => setAlterandoVoto(true)}
                  className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors bg-blue-500/10 hover:bg-blue-500/20 px-3 py-1.5 rounded-full border border-blue-500/30"
                >
                  <Edit size={12} />
                  Alterar Voto
                </button>
              )}
            </div>
            {podeAlterar && (
              <p className="text-xs text-text-secondary -mt-2">
                Você pode alterar seu voto até {new Date(votacao.data_limite).toLocaleString('pt-BR')}
              </p>
            )}
            {votacao.escolhas?.map((escolha) => {
              const isMyVote = escolha.id === votacao.escolha_usuario;
              return (
                <div key={escolha.id} className="relative">
                  <div className={`flex justify-between items-center mb-1 ${isMyVote ? 'text-blue-400' : 'text-text-primary'}`}>
                    <span className="font-medium flex items-center gap-2">
                      {escolha.texto}
                      {isMyVote && <span className="text-xs bg-blue-500/20 px-2 py-0.5 rounded-full">Seu voto</span>}
                    </span>
                    <span className="font-bold">{escolha.porcentagem}%</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${isMyVote ? 'bg-blue-500' : 'bg-primary'}`}
                      style={{ width: `${escolha.porcentagem}%` }}
                    />
                  </div>
                  <span className="text-xs text-text-secondary">{escolha.votos} votos</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderVotacoes = () => {
    // Combinar votações ativas (que o usuário ainda não votou ou votou)
    // com resultados visíveis de votações encerradas
    const todasVotacoes = [
      ...votacoesAtivas.map(v => ({ ...v, isResult: false })),
      ...votacoesResultados.filter(r => !votacoesAtivas.find(a => a.id === r.id)).map(v => ({ ...v, isResult: true }))
    ];

    if (todasVotacoes.length === 0) return null;

    return (
      <div className="mt-8 space-y-6">
        {todasVotacoes.map(votacao => (
          <VotingCard key={votacao.id} votacao={votacao} isResult={votacao.isResult} />
        ))}
      </div>
    );
  };

  const renderPizzasEmTempoReal = () => {
    if (!agrupamento || (
      agrupamento.pizzas_inteiras.length === 0 &&
      agrupamento.pizzas_meio_a_meio.length === 0 &&
      agrupamento.pedacos_avulsos.length === 0
    )) {
      return (
        <div className="card text-center py-16 animate-fadeIn">
          <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
            <Pizza size={48} className="text-gray-500" />
          </div>
          <h3 className="text-2xl font-bold text-text-primary mb-2">Nenhum pedido ainda</h3>
          <p className="text-text-secondary">Seja o pioneiro desta Pizzada!</p>
        </div>
      );
    }

    const pizzasPorSabor = {};

    agrupamento.pizzas_inteiras.forEach(pizza => {
      if (!pizzasPorSabor[pizza.sabor]) {
        pizzasPorSabor[pizza.sabor] = { inteiras: 0, avulsos: 0 };
      }
      pizzasPorSabor[pizza.sabor].inteiras += pizza.quantidade;
    });

    agrupamento.pedacos_avulsos.forEach(avulso => {
      if (!pizzasPorSabor[avulso.sabor]) {
        pizzasPorSabor[avulso.sabor] = { inteiras: 0, avulsos: 0 };
      }
      pizzasPorSabor[avulso.sabor].avulsos = avulso.pedacos;
    });

    return (
      <div className="animate-fadeIn space-y-10">
        {agrupamento.pizzas_meio_a_meio.length > 0 && (
          <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
            <h2 className="text-2xl font-bold mb-6 text-text-primary flex items-center gap-2">
              <span className="w-2 h-8 bg-secondary rounded-full"></span>
              Pizzas Meio a Meio
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
              {agrupamento.pizzas_meio_a_meio.map((pizza, idx) => {
                const type1 = flavorTypes[pizza.sabor1] || 'SALGADA';
                const type2 = flavorTypes[pizza.sabor2] || 'SALGADA';

                let color1 = "#FACC15"; // Yellow
                let color2 = "#EF4444"; // Red

                if (type1 === 'DOCE') color1 = "#5D4037"; // Brown
                if (type2 === 'DOCE') color2 = "#5D4037"; // Brown

                // Special case: both sweet
                if (type1 === 'DOCE' && type2 === 'DOCE') {
                  color1 = "#D946EF"; // Neon Purple
                  color2 = "#5D4037"; // Brown
                }

                return (
                  <div key={`meia-${idx}`} className="transform hover:scale-105 transition-transform duration-300">
                    <MeiaPizzaProgress
                      sabor1={pizza.sabor1}
                      sabor2={pizza.sabor2}
                      color1={color1}
                      color2={color2}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {Object.keys(pizzasPorSabor).sort().map(sabor => {
          const type = flavorTypes[sabor] || 'SALGADA';
          const color = type === 'DOCE' ? "#5D4037" : "#FACC15";

          return (
            <div key={sabor} className="bg-white/5 rounded-2xl p-6 border border-white/10">
              <h2 className="text-2xl font-bold mb-6 text-text-primary flex items-center gap-2">
                <span className="w-2 h-8 bg-primary rounded-full"></span>
                {sabor}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                {Array.from({ length: pizzasPorSabor[sabor].inteiras }).map((_, i) => (
                  <div key={`inteira-${sabor}-${i}`} className="transform hover:scale-105 transition-transform duration-300">
                    <PizzaProgress
                      sabor={`${sabor} (${i + 1})`}
                      total_pedacos={8}
                      color={color}
                    />
                  </div>
                ))}

                {pizzasPorSabor[sabor].avulsos > 0 && (
                  <div className="transform hover:scale-105 transition-transform duration-300">
                    <PizzaProgress
                      sabor={sabor}
                      total_pedacos={pizzasPorSabor[sabor].avulsos}
                      color={color}
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  if (loading) return renderLoading();
  if (error) return renderError();

  return (
    <div className="min-h-screen pb-24 bg-background">
      <Header />

      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-12 py-8 lg:py-16">
        {/* Seletor de Eventos */}
        {eventosAtivos.length > 1 && (
          <div className="mb-12 flex flex-wrap gap-4 border-b-[4px] border-border-color pb-6">
            {eventosAtivos.map(evt => (
              <button
                key={evt.id}
                onClick={() => changeEvento(evt)}
                className={`px-6 py-3 lg:py-4 transition-all font-black uppercase tracking-widest text-[10px] sm:text-xs border-2 ${eventoSelecionado?.id === evt.id
                  ? 'bg-text-primary text-background border-text-primary shadow-[4px_4px_0_0_var(--color-primary)] translate-x-[-2px] translate-y-[-2px]'
                  : 'bg-background hover:bg-border-color text-text-primary border-border-color hover:border-text-primary'
                  }`}
              >
                {evt.tipo === 'RELAMPAGO' && '⚡ '}
                NÓ DE EXECUÇÃO: {evt.nome || new Date(evt.data_evento).toLocaleDateString('pt-BR')}
              </button>
            ))}
          </div>
        )}

        <div className="mb-12 lg:mb-16 animate-fadeIn">
          <div className="flex flex-col lg:flex-row items-center lg:items-end justify-between border-b-[8px] border-primary pb-6 mb-8 gap-6">
            <div className="flex items-center justify-center lg:justify-start space-x-4">
              <h1 className="text-5xl sm:text-6xl lg:text-8xl xl:text-9xl font-black text-text-primary uppercase tracking-tighter leading-none break-words text-center lg:text-left">
                {eventoSelecionado.nome || `PIZZADA\nDO LELO`}
              </h1>
              {eventoSelecionado.tipo === 'RELAMPAGO' && (
                <span className="text-4xl sm:text-6xl animate-pulse bg-primary text-white p-2">⚡</span>
              )}
            </div>
            <div className="flex items-center space-x-3 bg-background border-4 border-text-primary px-6 py-4 shadow-[4px_4px_0_0_rgba(0,0,0,1)] shrink-0">
              <Calendar size={24} strokeWidth={3} className="text-primary hidden sm:block" />
              <div className="flex flex-col text-center lg:text-right">
                <span className="text-[10px] font-black tracking-[0.2em] uppercase text-text-secondary mb-1">
                  DEADLINE OPERACIONAL
                </span>
                <span className="text-sm sm:text-lg font-black tracking-widest text-text-primary">
                  {new Date(eventoSelecionado.data_limite).toLocaleString('pt-BR')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {renderStatsCards()}

        <div className="mb-12">
          <div className="flex flex-col sm:flex-row border-b-4 border-border-color">
            <button
              onClick={() => setActiveTab('resumo')}
              className={`flex-1 flex justify-center items-center space-x-3 py-6 px-4 sm:px-8 font-black text-sm lg:text-base uppercase tracking-widest transition-colors
                ${activeTab === 'resumo'
                  ? 'bg-text-primary text-background border-b-4 border-primary'
                  : 'bg-background text-text-secondary hover:bg-border-color hover:text-text-primary border-b-4 border-transparent'
                }`}
            >
              <BarChart2 size={24} strokeWidth={3} className={activeTab === 'resumo' ? 'hidden sm:block' : 'hidden'} />
              <span>DASHBOARD GLOBAL</span>
            </button>
            <button
              onClick={() => setActiveTab('pizzas')}
              className={`flex-1 flex justify-center items-center space-x-3 py-6 px-4 sm:px-8 font-black text-sm lg:text-base uppercase tracking-widest transition-colors
                ${activeTab === 'pizzas'
                  ? 'bg-text-primary text-background border-b-4 border-secondary'
                  : 'bg-background text-text-secondary hover:bg-border-color hover:text-text-primary border-b-4 border-transparent'
                }`}
            >
              <PieChart size={24} strokeWidth={3} className={activeTab === 'pizzas' ? 'hidden sm:block' : 'hidden'} />
              <span>RADAR DE PIZZAS (LIVE)</span>
            </button>
          </div>
        </div>

        {activeTab === 'resumo' ? (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 lg:gap-12 items-start">
            {renderOportunidades()}
            {renderMeuPedido()}
          </div>
        ) : (
          renderPizzasEmTempoReal()
        )}

        {/* Votações - aparecem abaixo do conteúdo principal */}
        <div className="mt-16">
           {renderVotacoes()}
        </div>

      </div>
    </div>
  );
};

export default Dashboard;