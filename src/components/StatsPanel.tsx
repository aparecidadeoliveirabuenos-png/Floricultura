import { Task } from '../types';
import { DollarSign, ClipboardCheck, Clock, CalendarDays, TrendingUp } from 'lucide-react';

interface StatsPanelProps {
  tasks: Task[];
}

export default function StatsPanel({ tasks }: StatsPanelProps) {
  // Calculations
  const totalOrders = tasks.length;
  
  const activeOrders = tasks.filter(t => t.status !== 'Finalizado').length;
  const completedOrders = tasks.filter(t => t.status === 'Finalizado').length;
  
  const activeRevenue = tasks
    .filter(t => t.status !== 'Finalizado')
    .reduce((sum, current) => sum + current.price, 0);

  const completedRevenue = tasks
    .filter(t => t.status === 'Finalizado')
    .reduce((sum, current) => sum + current.price, 0);

  // Get next upcoming delivery date
  const upcomingDeliveries = tasks
    .filter(t => t.status !== 'Finalizado' && t.delivery_date)
    .map(t => new Date(t.delivery_date + 'T12:00:00'))
    .sort((a, b) => a.getTime() - b.getTime());
    
  const nextDeliveryDate = upcomingDeliveries.length > 0 
    ? upcomingDeliveries[0].toLocaleDateString('pt-BR') 
    : 'Sem entregas pendentes';

  // Format helper
  const formatBRL = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <div id="stats-panel" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      
      {/* Box 1: Active revenue */}
      <div className="bg-white border border-[#2D332D]/10 rounded-sm p-5 flex items-center justify-between shadow-xs transition-shadow hover:shadow-md">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-[0.1em] text-[#7D8C7B] block mb-1">
            Faturamento Pendente
          </span>
          <span className="text-2xl sm:text-3xl font-serif font-black italic text-[#2D332D] leading-tight block">
            {formatBRL(activeRevenue)}
          </span>
          <span className="text-[10px] font-mono uppercase tracking-wider text-amber-700 font-medium flex items-center gap-1 mt-2.5 bg-amber-50 px-2 py-0.5 border border-amber-200/55 rounded">
            <TrendingUp className="w-3 h-3" />
            <span>{activeOrders} pedidos ativos</span>
          </span>
        </div>
        <div className="bg-[#FAF9F6] border border-[#2D332D]/5 p-3 rounded text-[#7D8C7B]">
          <DollarSign className="w-6 h-6" />
        </div>
      </div>

      {/* Box 2: Completed Revenue */}
      <div className="bg-white border border-[#2D332D]/10 rounded-sm p-5 flex items-center justify-between shadow-xs transition-shadow hover:shadow-md">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-[0.1em] text-[#7D8C7B] block mb-1">
            Faturamento Concluído
          </span>
          <span className="text-2xl sm:text-3xl font-serif font-black italic text-[#2D332D] leading-tight block">
            {formatBRL(completedRevenue)}
          </span>
          <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-800 font-medium mt-2.5 block bg-emerald-50 px-2 py-0.5 border border-emerald-200/55 rounded">
            {completedOrders} finalizados com sucesso
          </span>
        </div>
        <div className="bg-[#FAF9F6] border border-[#2D332D]/5 p-3 rounded text-emerald-600">
          <ClipboardCheck className="w-6 h-6" />
        </div>
      </div>

      {/* Box 3: Active deliveries count */}
      <div className="bg-white border border-[#2D332D]/10 rounded-sm p-5 flex items-center justify-between shadow-xs transition-shadow hover:shadow-md">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-[0.1em] text-[#7D8C7B] block mb-1">
            Pedidos Ativos
          </span>
          <span className="text-2xl sm:text-3xl font-serif font-black italic text-[#2D332D] leading-tight block">
            {activeOrders}
          </span>
          <span className="text-[10px] text-neutral-500 font-mono uppercase mt-2.5 block">
            Total {totalOrders} cadastrados
          </span>
        </div>
        <div className="bg-[#FAF9F6] border border-[#2D332D]/5 p-3 rounded text-sky-600">
          <Clock className="w-6 h-6" />
        </div>
      </div>

      {/* Box 4: Next delivery */}
      <div className="bg-white border border-[#2D332D]/10 rounded-sm p-5 flex items-center justify-between shadow-xs transition-shadow hover:shadow-md">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-[0.1em] text-[#7D8C7B] block mb-1">
            Próxima Entrega
          </span>
          <span className="text-lg font-serif font-bold italic text-[#2D332D] max-w-[180px] leading-tight block truncate py-1">
            {nextDeliveryDate}
          </span>
          <span className="text-[10px] text-rose-600 font-mono uppercase tracking-wide mt-1 bg-rose-50 px-2 py-0.5 border border-rose-150 rounded block w-fit">
            Escala de produção
          </span>
        </div>
        <div className="bg-[#FAF9F6] border border-[#2D332D]/5 p-3 rounded text-[#E8A7A7]">
          <CalendarDays className="w-6 h-6" />
        </div>
      </div>

    </div>
  );
}
