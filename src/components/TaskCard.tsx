import { Task, TaskStatus } from '../types';
import { Calendar, Phone, DollarSign, Leaf, Trash, Edit, ChevronLeft, ChevronRight, Check } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, newStatus: TaskStatus) => void;
}

export default function TaskCard({ task, onEdit, onDelete, onStatusChange }: TaskCardProps) {
  // Format price helper
  const formatPrice = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  // Helper to get status classes
  const getStatusLabelClass = (status: TaskStatus) => {
    switch (status) {
      case 'Não iniciado':
        return 'bg-[#F2EDE8] text-[#2D332D] border-[#2D332D]/10';
      case 'Em Andamento':
        return 'bg-[#E8F0E8] text-[#7D8C7B] border-[#7D8C7B]/20';
      case 'Finalizado':
        return 'bg-[#F9EAEA] text-[#E8A7A7] border-[#E8A7A7]/20';
    }
  };

  // Get card layout style based on status
  const getCardClasses = (status: TaskStatus) => {
    switch (status) {
      case 'Não iniciado':
        return 'bg-white border border-[#2D332D]/10';
      case 'Em Andamento':
        return 'bg-white border-l-4 border-[#7D8C7B] border-r border-t border-b border-[#2D332D]/10 transform rotate-[-0.3deg] shadow-sm';
      case 'Finalizado':
        return 'bg-white opacity-70 grayscale-[0.35] border-l-4 border-[#E8A7A7] border-r border-t border-b border-[#2D332D]/10';
    }
  };

  return (
    <div 
      id={`task-card-${task.id}`}
      className={`rounded-sm shadow-xs hover:shadow-md transition-all duration-200 overflow-hidden relative group ${getCardClasses(task.status)}`}
    >
      <div className="p-4 sm:p-5">
        <div className="flex justify-between items-start mb-3 gap-2">
          <span className={`inline-flex items-center px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider border ${getStatusLabelClass(task.status)}`}>
            {task.status}
          </span>
          <span className="text-[10px] text-neutral-400 font-mono">
            {new Date(task.created_at).toLocaleDateString('pt-BR')}
          </span>
        </div>

        <h3 className="font-serif font-bold text-lg text-[#2D332D] mb-1 group-hover:text-[#7D8C7B] transition-colors leading-tight">
          {task.title}
        </h3>

        {task.flower_type && (
          <div className="flex items-center gap-1.5 text-[9px] uppercase tracking-wider text-[#7D8C7B] bg-[#E8F0E8] px-2 py-0.5 rounded-sm w-fit mb-3 font-mono font-bold">
            <Leaf className="w-3 h-3" />
            <span>{task.flower_type}</span>
          </div>
        )}

        {task.description && (
          <p className="text-xs text-neutral-600 line-clamp-2 mb-4 font-sans leading-relaxed">
            {task.description}
          </p>
        )}

        {/* Divider */}
        <div className="border-t border-[#2D332D]/10 my-3" />

        {/* Client Details */}
        <div className="space-y-2 text-xs text-[#2D332D]">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-[#F2EDE8] border border-[#2D332D]/10 flex items-center justify-center text-[10px] font-bold text-[#2D332D]">
              {task.customer_name.charAt(0).toUpperCase()}
            </div>
            <span className="font-bold truncate">{task.customer_name}</span>
          </div>

          {task.customer_phone && (
            <div className="flex items-center gap-2 text-[11px] text-neutral-500 font-mono">
              <Phone className="w-3 h-3 text-neutral-400" />
              <span>{task.customer_phone}</span>
            </div>
          )}

          <div className="flex justify-between items-center pt-2 gap-2 flex-wrap border-t border-[#2D332D]/5 mt-2">
            <div className="flex items-center gap-1 text-[11px] text-neutral-500 font-mono">
              <Calendar className="w-3 h-3 text-neutral-400" />
              <span className={new Date(task.delivery_date) < new Date() && task.status !== 'Finalizado' ? 'text-rose-600 font-bold' : ''}>
                {new Date(task.delivery_date + 'T12:00:00').toLocaleDateString('pt-BR')}
              </span>
            </div>

            <div className="flex items-center gap-0.5 text-[#2D332D] font-serif font-black italic text-sm">
              <span className="text-[10px] font-sans not-italic font-bold text-[#7D8C7B]">R$</span>
              <span>{formatPrice(task.price).replace('R$', '').trim()}</span>
            </div>
          </div>
        </div>

        {/* Delivery Address if it exists */}
        {task.delivery_address && (
          <div className="mt-3 text-[10px] bg-[#FAF9F6] border border-[#2D332D]/5 p-2 text-neutral-500 truncate font-mono">
            <span className="font-bold text-[#7D8C7B]">ENTREGA:</span> {task.delivery_address}
          </div>
        )}

        <div className="text-[9px] font-mono text-[#2D332D]/30 uppercase mt-3">
          ID: #FLR-{task.id.substring(0, 6)}
        </div>

        {/* Actions bar */}
        <div className="mt-4 pt-3 border-t border-[#2D332D]/10 flex items-center justify-between gap-2">
          {/* Status moves */}
          <div className="flex gap-1">
            {task.status !== 'Não iniciado' && (
              <button
                id={`btn-prev-status-${task.id}`}
                onClick={() => {
                  const targetStatus: TaskStatus = task.status === 'Finalizado' ? 'Em Andamento' : 'Não iniciado';
                  onStatusChange(task.id, targetStatus);
                }}
                className="p-1 px-2 hover:bg-[#F2EDE8] border border-transparent hover:border-[#2D332D]/10 text-neutral-600 hover:text-[#2D332D] transition text-[10px] uppercase font-bold tracking-wider"
                title="Mover para status anterior"
              >
                Voltar
              </button>
            )}

            {task.status !== 'Finalizado' && (
              <button
                id={`btn-next-status-${task.id}`}
                onClick={() => {
                  const targetStatus: TaskStatus = task.status === 'Não iniciado' ? 'Em Andamento' : 'Finalizado';
                  onStatusChange(task.id, targetStatus);
                }}
                className="p-1 px-2 hover:bg-[#FAF9F6] bg-transparent border border-[#2D332D]/20 text-[#2D332D] hover:text-[#7D8C7B] hover:border-[#7D8C7B] transition flex items-center gap-0.5 text-[10px] font-bold uppercase tracking-wider"
                title="Mover para o próximo status"
              >
                <span>Avançar</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex gap-1">
            <button
              id={`btn-edit-${task.id}`}
              onClick={() => onEdit(task)}
              className="p-1.5 hover:bg-[#FAF9F6] border border-transparent hover:border-[#2D332D]/10 text-[#2D332D] transition"
              title="Editar"
            >
              <Edit className="w-3.5 h-3.5" />
            </button>
            <button
              id={`btn-delete-${task.id}`}
              onClick={() => onDelete(task.id)}
              className="p-1.5 hover:bg-rose-50 border border-transparent hover:border-rose-200 text-rose-600 transition"
              title="Excluir"
            >
              <Trash className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
