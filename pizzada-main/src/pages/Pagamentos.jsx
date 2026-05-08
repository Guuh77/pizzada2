import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { pagamentosService } from '../services/api';
import Header from '../components/Header';
import Loading from '../components/Loading';
import { Pizza, Calendar, DollarSign, AlertCircle, CheckCircle, CreditCard, Check } from 'lucide-react';

const Pagamentos = () => {
    const { user, isAdmin } = useAuth();
    const [historico, setHistorico] = useState([]);
    const [eventoSelecionado, setEventoSelecionado] = useState(null);
    const [relatorio, setRelatorio] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        loadHistorico();
    }, []);

    const loadHistorico = async () => {
        try {
            const response = await pagamentosService.getMeuHistorico();
            setHistorico(response.data);

            // Selecionar automaticamente o primeiro evento com pagamento disponível
            const eventoDisponivel = response.data.find(h => h.pagamento_disponivel && h.pedido.status !== 'PAGO');
            if (eventoDisponivel) {
                loadRelatorio(eventoDisponivel.evento.id);
            } else if (response.data.length > 0) {
                // Se não tem disponível, seleciona o primeiro
                if (response.data[0].pagamento_disponivel) {
                    loadRelatorio(response.data[0].evento.id);
                } else {
                    setEventoSelecionado(response.data[0].evento);
                }
            }

            setError('');
        } catch (err) {
            console.error('Erro ao carregar histórico:', err);
            setError('Erro ao carregar histórico de pedidos');
        } finally {
            setLoading(false);
        }
    };

    const loadRelatorio = async (eventoId) => {
        try {
            setLoading(true);
            const response = await pagamentosService.getRelatorio(eventoId);

            setRelatorio(response.data);
            setEventoSelecionado(response.data.evento);
            setError('');
            setSuccessMessage('');
        } catch (err) {
            console.error('Erro ao carregar relatório:', err);
            if (err.response?.status === 403) {
                setError('Pagamento ainda não disponível. O admin ainda não liberou os pagamentos deste evento.');
            } else {
                setError('Erro ao carregar relatório de pagamento');
            }
            setRelatorio(null);
        } finally {
            setLoading(false);
        }
    };

    const marcarComoPago = async (pedidoId, eventoId) => {
        try {
            await pagamentosService.marcarComoPago(eventoId, pedidoId);
            setSuccessMessage('Pagamento confirmado com sucesso! ✅');

            // Recarregar histórico e relatório
            await loadHistorico();
            await loadRelatorio(eventoId);

            // Limpar mensagem após 3 segundos
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (err) {
            console.error('Erro ao marcar como pago:', err);
            setError('Erro ao confirmar pagamento');
        }
    };

    const informarPagamento = async (pedidoId, eventoId) => {
        try {
            await pagamentosService.informarPagamento(eventoId, pedidoId);
            setSuccessMessage('Pagamento informado! Aguarde a confirmação do admin. 🕒');

            // Recarregar histórico e relatório
            await loadHistorico();
            await loadRelatorio(eventoId);

            // Limpar mensagem após 3 segundos
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (err) {
            console.error('Erro ao informar pagamento:', err);
            setError(err.response?.data?.detail || 'Erro ao informar pagamento');
        }
    };

    const renderHistorico = () => (
        <div className="mb-12 animate-fadeIn border-l-8 border-primary pl-6">
            <h2 className="text-3xl lg:text-4xl font-black mb-6 uppercase tracking-tighter text-text-primary flex items-center gap-3">
                <Calendar className="text-primary hidden sm:block" size={32} strokeWidth={3} />
                REGISTRO HISTÓRICO
            </h2>

            {historico.length === 0 ? (
                <div className="border-[4px] border-border-color border-dashed text-center py-12 bg-background">
                    <Pizza size={48} className="mx-auto mb-4 text-text-secondary opacity-50" strokeWidth={3} />
                    <p className="text-xs font-bold tracking-widest text-text-secondary uppercase">VAZIO. NENHUMA OPERAÇÃO ANTERIOR.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {historico.map(({ evento, pedido, pagamento_disponivel }) => (
                        <div
                            key={evento.id}
                            onClick={() => pagamento_disponivel && loadRelatorio(evento.id)}
                            className={`
                relative p-6 border-4 transition-all
                ${pagamento_disponivel
                                    ? 'cursor-pointer border-text-primary bg-background hover:bg-text-primary group'
                                    : 'border-border-color bg-card opacity-60'
                                }
                ${eventoSelecionado?.id === evento.id ? 'shadow-[6px_6px_0_0_var(--color-primary)] translate-x-[-2px] translate-y-[-2px] border-primary' : ''}
              `}
                        >
                            {pedido.status === 'PAGO' ? (
                                <div className="absolute top-0 right-0 bg-green-500 text-black px-2 py-1 text-[10px] font-black tracking-widest uppercase">
                                    LIQUIDADO
                                </div>
                            ) : pedido.status === 'CONFIRMADO' ? (
                                <div className="absolute top-0 right-0 bg-blue-500 text-white px-2 py-1 text-[10px] font-black tracking-widest uppercase">
                                    EM ANÁLISE
                                </div>
                            ) : pagamento_disponivel ? (
                                <div className="absolute top-0 right-0 bg-yellow-500 text-black px-2 py-1 text-[10px] font-black tracking-widest uppercase">
                                    DISPONÍVEL
                                </div>
                            ) : (
                                <div className="absolute top-0 right-0 bg-border-color text-text-secondary px-2 py-1 text-[10px] font-black tracking-widest uppercase">
                                    BLOQUEADO
                                </div>
                            )}

                            <h3 className={`font-black tracking-tight text-xl mb-4 ${pagamento_disponivel ? 'group-hover:text-background text-text-primary transition-colors' : 'text-text-primary'}`}>
                                {evento.nome || `PIZZADA DE LELO`}
                            </h3>

                            <div className={`space-y-2 text-xs font-bold uppercase tracking-widest ${pagamento_disponivel ? 'group-hover:text-background transition-colors' : 'text-text-secondary'}`}>
                                <p className="flex justify-between border-b-2 border-border-color border-dashed pb-1">
                                    <span className={pagamento_disponivel ? 'group-hover:text-background text-text-secondary transition-colors' : 'text-text-secondary'}>DATA:</span>
                                    <span>{new Date(evento.data_evento).toLocaleDateString('pt-BR')}</span>
                                </p>
                                <p className="flex justify-between border-b-2 border-border-color border-dashed pb-1">
                                    <span className={pagamento_disponivel ? 'group-hover:text-background text-text-secondary transition-colors' : 'text-text-secondary'}>VALOR:</span>
                                    <span className={pagamento_disponivel ? 'font-black group-hover:text-background text-primary transition-colors' : 'font-black text-primary'}>
                                        R$ {(pedido.valor_total + pedido.valor_frete).toFixed(2)}
                                    </span>
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );

    const renderRelatorio = () => {
        if (!relatorio) return null;

        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

        const getImageUrl = (path) => {
            if (!path) return '';
            const baseUrl = API_URL.endsWith('/') ? API_URL.slice(0, -1) : API_URL;
            const imagePath = path.startsWith('/') ? path : `/${path}`;
            return `${baseUrl}${imagePath}`;
        };

        return (
            <div className="animate-fadeIn border-[8px] border-text-primary bg-background shadow-[12px_12px_0_0_rgba(0,0,0,1)] relative mt-16 p-4 sm:p-8">
                {/* Header do Relatório */}
                <div className="absolute -top-6 left-6 bg-primary text-white border-4 border-text-primary px-4 py-2 flex items-center gap-3">
                    <CreditCard size={24} strokeWidth={3} className="hidden sm:block" />
                    <span className="text-sm sm:text-base font-black tracking-widest uppercase">FATURA DA PIZZADA</span>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mt-6 mb-12 border-b-8 border-border-color pb-6 gap-4">
                    <div className="flex items-center gap-4">
                        <Pizza className="text-primary hidden md:block" size={48} strokeWidth={3} />
                        <div>
                            <h1 className="text-4xl sm:text-5xl font-black text-text-primary uppercase tracking-tighter leading-none">PIZZADA<br/>DO LELO</h1>
                            <p className="text-xs font-bold tracking-widest text-text-secondary uppercase mt-2 bg-card inline-block px-2 py-1 border-2 border-border-color">
                                EVENTO EM {new Date(relatorio.evento.data_evento).toLocaleDateString('pt-BR')}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Imagens dos Chefs e Regras */}
                <div className="grid lg:grid-cols-[1fr_minmax(300px,2fr)_1fr] gap-6 items-start mb-12">
                    {/* Chef Esquerda */}
                    <div className="hidden lg:block border-4 border-text-primary p-2 bg-card">
                        <img
                            src={getImageUrl(relatorio.chef_esquerda_url)}
                            alt="Chef"
                            className="w-full grayscale hover:grayscale-0 transition-all border-2 border-text-primary filter contrast-125"
                            onError={(e) => e.target.parentElement.style.display = 'none'}
                        />
                    </div>

                    {/* Regras */}
                    <div className="bg-card border-l-8 border-secondary p-6 shadow-[6px_6px_0_0_var(--color-secondary)] relative">
                        <div className="absolute top-0 right-0 bg-secondary text-background font-black text-[10px] tracking-widest uppercase px-2 py-1">
                            PROTOCOLO
                        </div>
                        <h2 className="text-2xl font-black mb-6 text-text-primary uppercase tracking-tighter flex items-center gap-2">
                            <AlertCircle className="text-secondary" strokeWidth={3} size={24} />
                            REGRAS DA OPERAÇÃO
                        </h2>
                        <ul className="space-y-3 text-xs sm:text-sm font-bold tracking-wide text-text-primary uppercase">
                            {relatorio.regras.map((regra, index) => (
                                <li key={index} className={regra.startsWith('  ') ? 'ml-6 flex items-start gap-2 border-l-2 border-text-secondary pl-2 text-text-secondary' : 'flex items-start gap-2 pb-2 border-b-2 border-border-color border-dashed'}>
                                    {!regra.startsWith('  ') && <span className="text-secondary opacity-50 shrink-0">■</span>}
                                    <span className="flex-1 leading-snug">{regra.trim()}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Chef Direita */}
                    <div className="hidden lg:block border-4 border-text-primary p-2 bg-card">
                        <img
                            src={getImageUrl(relatorio.chef_direita_url)}
                            alt="Chef"
                            className="w-full grayscale hover:grayscale-0 transition-all border-2 border-text-primary filter contrast-125"
                            onError={(e) => e.target.parentElement.style.display = 'none'}
                        />
                    </div>
                </div>

                {/* Resumo do Pedido */}
                <div className="max-w-4xl mx-auto mb-16">
                    <div className="border-[6px] border-text-primary p-2 bg-text-primary relative group">
                        <div className="bg-background w-full h-full p-6">
                            <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 pb-4 border-b-4 border-text-primary gap-4">
                                <h2 className="text-2xl sm:text-3xl font-black text-text-primary flex items-center gap-3 tracking-tighter uppercase">
                                    <DollarSign className="text-background bg-text-primary" strokeWidth={3} size={32} />
                                    TRANSAÇÃO PENDENTE
                                </h2>

                                {/* Botão de informar pagamento */}
                                {relatorio.pedido.status === 'PENDENTE' && (
                                    <button
                                        onClick={() => informarPagamento(relatorio.pedido.id, relatorio.evento.id)}
                                        className="flex items-center gap-3 px-6 py-4 bg-primary text-white hover:bg-text-primary hover:text-white border-4 border-primary hover:border-text-primary font-black uppercase tracking-widest text-xs transition-all w-full md:w-auto justify-center"
                                    >
                                        <Check size={20} strokeWidth={3} />
                                        INFORMAR LIQUIDAÇÃO
                                    </button>
                                )}

                                {/* Badge */}
                                {relatorio.pedido.status === 'CONFIRMADO' && (
                                    <div className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white font-black uppercase tracking-widest text-[10px] border-2 border-text-primary shadow-[4px_4px_0_0_rgba(0,0,0,1)]">
                                        <CheckCircle size={16} strokeWidth={3} />
                                        EM ANÁLISE PELO LELO
                                    </div>
                                )}

                                {relatorio.pedido.status === 'PAGO' && (
                                    <div className="flex items-center gap-2 px-4 py-2 bg-green-500 text-black font-black uppercase tracking-widest text-[10px] border-2 border-text-primary shadow-[4px_4px_0_0_rgba(0,0,0,1)]">
                                        <CheckCircle size={16} strokeWidth={3} />
                                        LIQUIDADO E VERIFICADO
                                    </div>
                                )}
                            </div>

                            <div className="overflow-x-auto w-full border-4 border-border-color">
                                <table className="w-full text-left whitespace-nowrap">
                                    <thead className="bg-text-primary text-background">
                                        <tr>
                                            <th className="px-4 py-3 font-black text-[10px] sm:text-xs uppercase tracking-widest">Nº</th>
                                            <th className="px-4 py-3 font-black text-[10px] sm:text-xs uppercase tracking-widest hidden sm:table-cell">USUÁRIO</th>
                                            <th className="px-4 py-3 font-black text-[10px] sm:text-xs uppercase tracking-widest">SABOR</th>
                                            <th className="px-4 py-3 text-center font-black text-[10px] sm:text-xs uppercase tracking-widest relative"><span className="absolute -left-12 -top-8 text-4xl opacity-10 font-bold hidden sm:block">QTD</span>PED.</th>
                                            <th className="px-4 py-3 text-right font-black text-[10px] sm:text-xs uppercase tracking-widest">TOTAL</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm font-bold uppercase tracking-wide text-text-primary">
                                        {relatorio.pedido.itens.flatMap((item) => {
                                            const pizzaNums = item.pizza_numeros || [];
                                            const precoUnitario = item.quantidade > 0 ? item.subtotal / item.quantidade : 0;

                                            if (pizzaNums.length === 0) {
                                                return Array.from({ length: item.quantidade }).map((_, idx) => (
                                                    <tr key={`${item.id}-${idx}`} className="border-b-2 border-border-color border-dashed hover:bg-card">
                                                        <td className="px-4 py-3 text-primary">-</td>
                                                        <td className="px-4 py-3 text-text-secondary hidden sm:table-cell">{user?.nome_completo}</td>
                                                        <td className="px-4 py-3">{item.sabor_nome}</td>
                                                        <td className="px-4 py-3 text-center">1</td>
                                                        <td className="px-4 py-3 text-right">
                                                            {precoUnitario.toFixed(2).replace('.', ',')}
                                                        </td>
                                                    </tr>
                                                ));
                                            }

                                            return pizzaNums.map((pizzaNum, idx) => (
                                                <tr key={`${item.id}-${idx}`} className="border-b-2 border-border-color border-dashed hover:bg-card">
                                                    <td className="px-4 py-3 text-primary font-black text-lg w-12">{pizzaNum}</td>
                                                    <td className="px-4 py-3 text-text-secondary hidden sm:table-cell">{user?.nome_completo}</td>
                                                    <td className="px-4 py-3">{item.sabor_nome}</td>
                                                    <td className="px-4 py-3 text-center">1</td>
                                                    <td className="px-4 py-3 text-right">
                                                        {precoUnitario.toFixed(2).replace('.', ',')}
                                                    </td>
                                                </tr>
                                            ));
                                        })}

                                        {/* Subtotal */}
                                        <tr className="bg-card">
                                            <td colSpan="4" className="px-4 py-4 text-right text-text-secondary text-[10px] font-black uppercase tracking-widest invisible sm:visible">
                                                CUSTO DOS INSUMOS
                                            </td>
                                            <td className="px-4 py-4 text-right text-text-primary font-black sm:col-span-1 col-span-5">
                                                <span className="sm:hidden text-[10px] text-text-secondary block mr-2 mb-1">CUSTO:</span>
                                                R$ {relatorio.pedido.valor_total.toFixed(2).replace('.', ',')}
                                            </td>
                                        </tr>

                                        {/* Taxa de Entrega */}
                                        <tr className="bg-card border-t-2 border-border-color border-dashed">
                                            <td colSpan="4" className="px-4 py-4 text-right text-text-secondary text-[10px] font-black uppercase tracking-widest invisible sm:visible">
                                                TAXA LOGÍSTICA
                                            </td>
                                            <td className="px-4 py-4 text-right text-text-primary font-black sm:col-span-1 col-span-5">
                                                <span className="sm:hidden text-[10px] text-text-secondary block mr-2 mb-1">FRETE:</span>
                                                R$ {relatorio.taxa_entrega.toFixed(2).replace('.', ',')}
                                            </td>
                                        </tr>

                                        {/* Total Geral */}
                                        <tr className="bg-text-primary text-background">
                                            <td colSpan="4" className="px-4 py-6 text-right font-black text-xl lg:text-3xl uppercase tracking-tighter invisible sm:visible">
                                                TOTAL DA OP.
                                            </td>
                                            <td className="px-4 py-6 text-right text-primary font-black text-2xl lg:text-4xl tracking-tighter sm:col-span-1 col-span-5 flex sm:table-cell flex-wrap justify-between items-center">
                                                <span className="sm:hidden text-lg text-background opacity-80 mr-2">VALOR:</span>
                                                R$ {(relatorio.pedido.valor_total + relatorio.taxa_entrega).toFixed(2).replace('.', ',')}
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>

                {/* QR Code e Instruções de Pagamento */}
                <div className="grid md:grid-cols-2 gap-8 items-stretch mb-16">
                    {/* QR Code */}
                    <div className="bg-background border-4 border-text-primary p-6 shadow-[8px_8px_0_0_rgba(0,0,0,1)] relative flex flex-col h-full">
                        <div className="absolute -top-4 -right-4 bg-primary text-white font-black uppercase tracking-widest text-[10px] px-3 py-1 transform rotate-6 border-2 border-text-primary shadow-sm">
                            ESCANEIE O CÓDIGO
                        </div>
                        <h3 className="text-3xl font-black mb-6 text-text-primary uppercase tracking-tighter">TRANSFERÊNCIA PIX</h3>
                        <div className="border-[6px] border-text-primary p-4 bg-white mx-auto inline-block min-w-[200px] relative mb-6">
                            <img
                                src={getImageUrl(relatorio.qr_code_url)}
                                alt="QR Code PIX"
                                className="w-48 h-48 sm:w-64 sm:h-64 object-contain filter contrast-125"
                                onError={(e) => {
                                    e.target.style.display = 'none';
                                    e.target.nextSibling.style.display = 'flex';
                                }}
                            />
                            <div style={{ display: 'none' }} className="absolute inset-0 flex items-center justify-center bg-gray-100 text-gray-800 text-sm font-bold p-4 text-center uppercase border-4 border-dashed border-gray-300">
                                IMAGEM DO QR INDISPONÍVEL
                            </div>
                        </div>
                        <div className="mt-auto border-t-4 border-text-primary pt-4 text-center">
                            <p className="text-[10px] font-black uppercase tracking-widest text-text-primary">
                                POSICIONE A CÂMERA SOBRE O BLOCO ACIMA PARA LIQUIDAR A TRANSFERÊNCIA VIA PIX AUTOMÁTICO
                            </p>
                        </div>
                    </div>

                    {/* Instruções */}
                    <div className="bg-primary text-white border-4 border-text-primary p-6 shadow-[8px_8px_0_0_var(--color-text-primary)] relative flex flex-col justify-between h-full">
                        <div className="absolute flex top-0 right-0 p-4 opacity-50">
                            <AlertCircle size={64} strokeWidth={1} />
                        </div>
                        <div>
                            <h3 className="text-secondary text-[10px] font-black uppercase tracking-[0.3em] mb-2 relative z-10">MANDATÓRIO</h3>
                            <p className="text-white font-black text-2xl sm:text-3xl uppercase tracking-tighter leading-tight relative z-10 mb-8 border-b-4 border-text-primary pb-6">
                                É EXIGIDO O ENVIO DO COMPROVANTE BANCÁRIO AO RESPONSÁVEL (LELO) VIA TEAMS PARA VALIDAÇÃO.
                            </p>
                        </div>

                        <div className="mt-auto">
                            <div className="bg-background text-text-primary border-4 border-text-primary p-4 mb-4 relative z-10">
                                <p className="text-[10px] font-black uppercase tracking-widest text-text-secondary mb-1">BENEFICIÁRIO / RESPONSÁVEL</p>
                                <p className="text-xl font-black uppercase tracking-tight">{relatorio.nome_responsavel}</p>
                            </div>
                            <div className="text-center relative z-10 mt-6 pt-4 border-t-2 border-white/30 border-dashed">
                                <p className="text-xs font-bold uppercase tracking-widest mb-1 opacity-80">
                                    CONTATO / EMAIL TEAMS:
                                </p>
                                <p className="text-lg font-black tracking-widest underline decoration-2 underline-offset-4 break-words">
                                    rsantos14@tjsp.jus.br
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Mensagem Final */}
                <div className="text-center bg-background border-y-8 border-border-color py-12 px-4 shadow-sm relative overflow-hidden">
                    <p className="text-3xl sm:text-5xl font-black text-text-primary mb-2 uppercase tracking-tighter leading-none relative z-10">
                        OPERAÇÃO TOTALIZADA.
                    </p>
                    <p className="text-xl sm:text-2xl font-bold text-text-secondary uppercase tracking-widest relative z-10 mt-4">
                        ✨ A MATRIZ DE PEDIDOS O AGRADECE PELA PARTICIPAÇÃO. ✨
                    </p>
                    {/* Background stripes */}
                    <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,rgba(0,0,0,0.02),rgba(0,0,0,0.02)_20px,transparent_20px,transparent_40px)] pointer-events-none"></div>
                </div>
            </div>
        );
    };

    if (loading) return <Loading message="Carregando informações de pagamento..." />;

    return (
        <div className="min-h-screen bg-background pb-20">
            <Header />

            <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-8 py-12 lg:py-16">
                <div className="mb-16 pb-8 border-b-[8px] border-primary flex flex-col md:flex-row items-center justify-between gap-6">
                    <h1 className="text-5xl sm:text-6xl lg:text-8xl font-black text-text-primary uppercase tracking-tighter leading-none m-0 p-0 text-center md:text-left break-words w-full md:w-auto">
                        CENTRAL DE<br/>LIQUIDAÇÃO
                    </h1>
                    <div className="bg-card border-4 border-text-primary px-6 py-4 shadow-[4px_4px_0_0_rgba(0,0,0,1)] text-center w-full md:w-auto mt-4 md:mt-0">
                        <DollarSign size={32} strokeWidth={3} className="text-primary mx-auto md:mx-0 mb-2" />
                        <p className="text-[10px] sm:text-xs font-black tracking-widest uppercase text-text-secondary">
                            MÓDULO DE TRANSMISSÃO
                        </p>
                    </div>
                </div>

                {error && (
                    <div className="bg-background border-[6px] border-text-primary p-4 mb-8 relative">
                        <div className="absolute top-0 left-0 w-2 h-full bg-red-500"></div>
                        <div className="flex items-center gap-4 pl-4">
                            <AlertCircle className="text-red-500 shrink-0" strokeWidth={3} size={24} />
                            <p className="text-red-500 font-black uppercase tracking-widest text-xs sm:text-sm">{error}</p>
                        </div>
                    </div>
                )}

                {successMessage && (
                    <div className="bg-background border-[6px] border-text-primary p-4 mb-8 relative">
                        <div className="absolute top-0 left-0 w-2 h-full bg-green-500"></div>
                        <div className="flex items-center gap-4 pl-4">
                            <CheckCircle className="text-green-500 shrink-0" strokeWidth={3} size={24} />
                            <p className="text-green-500 font-black uppercase tracking-widest text-xs sm:text-sm">{successMessage}</p>
                        </div>
                    </div>
                )}

                {renderHistorico()}
                {renderRelatorio()}
            </div>
        </div>
    );
};

export default Pagamentos;
