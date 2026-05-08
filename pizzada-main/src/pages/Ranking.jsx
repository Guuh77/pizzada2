import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Loading from '../components/Loading';
import { rankingService } from '../services/api';
import { Trophy, TrendingUp, Users, Pizza } from 'lucide-react';

const Ranking = () => {
    const [ranking, setRanking] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadRanking();
    }, []);

    const loadRanking = async () => {
        try {
            const res = await rankingService.getRanking();
            setRanking(res.data);
        } catch (err) {
            console.error('Erro ao carregar ranking:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <Loading />;

    const top3 = ranking.slice(0, 3);
    const rest = ranking.slice(3);
    const maxPedacos = ranking.length > 0 ? ranking[0].total_pedacos : 1;

    const podiumOrder = [top3[1], top3[0], top3[2]]; // 2nd, 1st, 3rd

    const getMedalColor = (pos) => {
        if (pos === 1) return 'bg-yellow-500 text-black';
        if (pos === 2) return 'bg-gray-300 text-black';
        if (pos === 3) return 'bg-amber-700 text-white';
        return 'bg-border-color text-text-primary';
    };

    const getMedalEmoji = (pos) => {
        if (pos === 1) return '🥇';
        if (pos === 2) return '🥈';
        if (pos === 3) return '🥉';
        return `#${pos}`;
    };

    const getPodiumHeight = (pos) => {
        if (pos === 1) return 'h-40';
        if (pos === 2) return 'h-28';
        if (pos === 3) return 'h-20';
        return 'h-12';
    };

    return (
        <div className="min-h-screen bg-background">
            <Header />
            <div className="container mx-auto px-4 sm:px-8 py-12 max-w-5xl">
                <div className="mb-16 text-center lg:text-left border-b-[8px] border-primary pb-8 animate-fadeIn flex flex-col lg:flex-row items-center justify-between gap-6">
                    <h1 className="text-5xl sm:text-6xl lg:text-8xl font-black text-text-primary uppercase tracking-tighter leading-none flex items-center lg:items-start justify-center lg:justify-start gap-4">
                        <Trophy className="text-primary hidden sm:block" size={64} strokeWidth={3} />
                        RANKING<br/>GLOBAL
                    </h1>
                    <div className="bg-text-primary text-background px-6 py-4 border-4 border-text-primary shadow-[6px_6px_0_0_var(--color-primary)]">
                        <p className="text-[10px] sm:text-xs font-black tracking-widest uppercase">HALL DA FAMA DOS SABORES</p>
                    </div>
                </div>

                {ranking.length === 0 ? (
                    <div className="border-[6px] border-border-color border-dashed text-center py-20 animate-fadeIn">
                        <Pizza size={64} className="mx-auto text-text-secondary mb-6 opacity-30" strokeWidth={3} />
                        <h3 className="text-3xl font-black text-text-primary mb-2 uppercase tracking-tight">REGISTRO VAZIO</h3>
                        <p className="text-xs font-bold tracking-widest uppercase text-text-secondary">NENHUMA OPERAÇÃO DETECTADA. INICIE A PIZZADA.</p>
                    </div>
                ) : (
                    <>
                        {/* Podium */}
                        {top3.length >= 3 && (
                            <div className="mb-16 animate-fadeIn">
                                <div className="flex items-end justify-center gap-2 sm:gap-6 pt-8 pb-4 border-b-4 border-border-color">
                                    {podiumOrder.map((item, idx) => {
                                        if (!item) return null;
                                        const position = item.posicao;

                                        return (
                                            <div key={item.sabor_id} className="flex flex-col items-center flex-1 max-w-[200px]">
                                                <span className={`${position === 1 ? 'text-6xl mb-4' : 'text-4xl mb-2'}`}>{getMedalEmoji(position)}</span>
                                                <p className="text-sm lg:text-base font-black uppercase text-text-primary text-center tracking-tight leading-tight mb-2 h-10 truncate w-full px-2">
                                                    {item.nome}
                                                </p>
                                                <p className="text-[10px] font-black tracking-[0.2em] text-text-secondary mb-4">{item.total_pedacos} PED.</p>
                                                <div className={`w-full ${getPodiumHeight(position)} ${getMedalColor(position)} border-4 border-text-primary flex items-start justify-center pt-4 shadow-[4px_4px_0_0_rgba(0,0,0,1)] relative overflow-hidden`}>
                                                    <span className="text-3xl font-black drop-shadow-md z-10">{position}°</span>
                                                    {/* Fake scanlines on metallic blocks */}
                                                    <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent,transparent_4px,rgba(0,0,0,0.1)_4px,rgba(0,0,0,0.1)_8px)] pointer-events-none"></div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Full ranking table */}
                        <div className="animate-fadeIn relative" style={{ animationDelay: '0.2s' }}>
                            <div className="absolute top-0 left-0 px-2 py-1 bg-text-primary text-background text-[10px] font-black uppercase tracking-widest -translate-y-1/2 ml-4">
                                CLASSIFICAÇÃO COMPLETA
                            </div>
                            <div className="border-[6px] border-text-primary bg-background p-4 sm:p-8 shadow-[8px_8px_0_0_var(--color-primary)] pt-12">
                                <div className="space-y-4">
                                    {ranking.map((item) => (
                                        <div
                                            key={item.sabor_id}
                                            className="group flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 p-4 border-b-4 border-border-color hover:border-primary transition-colors hover:bg-white/5 relative"
                                        >
                                            <div className="w-12 text-center shrink-0">
                                                {item.posicao <= 3 ? (
                                                    <span className="text-3xl">{getMedalEmoji(item.posicao)}</span>
                                                ) : (
                                                    <span className="text-2xl font-black text-text-secondary">#{item.posicao}</span>
                                                )}
                                            </div>

                                            <div className="flex-1 min-w-0 w-full">
                                                <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-2 gap-2">
                                                    <span className="text-2xl lg:text-3xl font-black text-text-primary uppercase tracking-tight truncate group-hover:text-primary transition-colors leading-none">
                                                        {item.nome}
                                                    </span>
                                                    <span className="text-xl font-black text-primary whitespace-nowrap leading-none shrink-0">
                                                        {item.total_pedacos} PED.
                                                    </span>
                                                </div>
                                                <div className="w-full bg-border-color h-3 mb-3 border border-text-primary relative overflow-hidden">
                                                    <div
                                                        className={`h-full transition-all duration-1000 ${item.posicao === 1
                                                                ? 'bg-yellow-500'
                                                                : item.posicao <= 3
                                                                    ? 'bg-primary'
                                                                    : 'bg-text-secondary'
                                                            }`}
                                                        style={{ width: `${Math.max((item.total_pedacos / maxPedacos) * 100, 3)}%` }}
                                                    />
                                                    <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_5px,rgba(0,0,0,0.2)_5px,rgba(0,0,0,0.2)_10px)] pointer-events-none"></div>
                                                </div>
                                                <div className="flex flex-wrap gap-4 mt-2">
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-text-secondary flex items-center gap-1 border-2 border-border-color px-2 py-1 bg-card">
                                                        <Pizza size={12} strokeWidth={3} /> {item.total_pedidos} REG.
                                                    </span>
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-text-secondary flex items-center gap-1 border-2 border-border-color px-2 py-1 bg-card">
                                                        <Users size={12} strokeWidth={3} /> {item.total_participantes} USUÁRIOS
                                                    </span>
                                                    {item.tipo === 'DOCE' && (
                                                        <span className="text-[10px] font-black uppercase tracking-widest bg-secondary text-background px-2 py-1 border-2 border-secondary shadow-[2px_2px_0_0_rgba(0,0,0,1)]">
                                                            MÓDULO: DOCE
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default Ranking;
