import React, { useState } from 'react';
import { Task, TaskStatus } from '../types';
import TaskCard from './TaskCard';
import { Plus, Search, Flower2, Layers, CheckCircle2, ChevronRight, HelpCircle, PackageOpen } from 'lucide-react';

interface KanbanBoardProps {
  tasks: Task[];
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onStatusChange: (id: string, newStatus: TaskStatus) => void;
  onAddTaskClick: () => void;
}

export default function KanbanBoard({
  tasks,
  onEditTask,
  onDeleteTask,
  onStatusChange,
  onAddTaskClick,
}: KanbanBoardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [draggedOverColumn, setDraggedOverColumn] = useState<TaskStatus | null>(null);

  // Filter tasks based on search
  const filteredTasks = tasks.filter((task) => {
    const term = searchTerm.toLowerCase();
    return (
      task.title.toLowerCase().includes(term) ||
      task.customer_name.toLowerCase().includes(term) ||
      (task.flower_type && task.flower_type.toLowerCase().includes(term)) ||
      (task.description && task.description.toLowerCase().includes(term))
    );
  });

  const columns: { status: TaskStatus; label: string; countColor: string; borderHeader: string; textHeader: string }[] = [
    { 
      status: 'Não iniciado', 
      label: 'Não iniciado', 
      countColor: 'text-[#2D332D]/60',
      borderHeader: 'border-b-2 border-[#2D332D]',
      textHeader: 'text-[#2D332D]',
    },
    { 
      status: 'Em Andamento', 
      label: 'Em Andamento', 
      countColor: 'text-[#7D8C7B]',
      borderHeader: 'border-b-2 border-[#7D8C7B]',
      textHeader: 'text-[#7D8C7B]',
    },
    { 
      status: 'Finalizado', 
      label: 'Finalizado', 
      countColor: 'text-[#E8A7A7]',
      borderHeader: 'border-b-2 border-[#E8A7A7]',
      textHeader: 'text-[#E8A7A7]',
    },
  ];

  // Drag handlers
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    if (draggedOverColumn !== status) {
      setDraggedOverColumn(status);
    }
  };

  const handleDragLeave = () => {
    setDraggedOverColumn(null);
  };

  const handleDrop = (e: React.DragEvent, targetStatus: TaskStatus) => {
    e.preventDefault();
    setDraggedOverColumn(null);
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      onStatusChange(taskId, targetStatus);
    }
  };

  return (
    <div id="kanban-board-module" className="space-y-8">
      
      {/* Controls & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white p-5 border border-[#2D332D]/10 rounded-sm shadow-xs">
        {/* Search input with brand icon */}
        <div className="relative w-full sm:max-w-md">
          <span className="absolute left-3.5 top-3.5 text-neutral-450">
            <Search className="w-4 h-4" />
          </span>
          <input
            id="kanban-search-input"
            type="text"
            placeholder="Buscar por cliente, flor, observações..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#FAF9F6] pl-10 pr-4 py-3 rounded-none border border-[#2D332D]/10 text-xs text-[#2D332D] placeholder-neutral-400 focus:outline-none focus:border-[#2D332D] transition-all font-mono"
          />
        </div>

        {/* Add task button */}
        <button
          id="kanban-add-task-btn"
          onClick={onAddTaskClick}
          className="w-full sm:w-auto px-6 py-3.5 bg-[#2D332D] text-[#FAF9F6] text-xs font-bold uppercase tracking-widest hover:bg-[#3E473E] shadow-xs hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Criar Pedido de Flores</span>
        </button>
      </div>

      {/* Board Layout */}
      <div id="kanban-columns-container" className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {columns.map((col) => {
          const colTasks = filteredTasks.filter((task) => task.status === col.status);
          const isOver = draggedOverColumn === col.status;

          return (
            <div
              key={col.status}
              id={`column-${col.status.toLowerCase().replace(/\s+/g, '-')}`}
              onDragOver={(e) => handleDragOver(e, col.status)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, col.status)}
              className={`pb-6 rounded-none transition-all duration-205 flex flex-col min-h-[500px] ${
                isOver 
                  ? 'bg-[#F2EDE8] border-2 border-[#2D332D] scale-[1.01] shadow-xs' 
                  : 'bg-transparent border border-transparent'
              }`}
            >
              {/* Column Header - Styled strictly according to Bold Typography theme */}
              <div className={`pb-3 mb-6 flex justify-between items-baseline ${col.borderHeader}`}>
                <h2 className={`text-2xl sm:text-3xl font-serif font-bold italic tracking-tight ${col.textHeader}`}>
                  {col.label}
                </h2>
                <span className={`text-sm font-mono tracking-wider font-semibold ${col.countColor}`}>
                  {colTasks.length.toString().padStart(2, '0')}
                </span>
              </div>

              {/* Column Content / Tasks List */}
              <div className="space-y-5 flex-1 max-h-[70vh] overflow-y-auto pr-1">
                {colTasks.length > 0 ? (
                  colTasks.map((task) => (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, task.id)}
                      className="cursor-grab active:cursor-grabbing hover:scale-[1.005] transition-transform"
                    >
                      <TaskCard
                        task={task}
                        onEdit={onEditTask}
                        onDelete={onDeleteTask}
                        onStatusChange={onStatusChange}
                      />
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-16 text-center select-none text-neutral-400 h-full border border-dashed border-[#2D332D]/10 bg-white/40 p-6 rounded-sm">
                    <PackageOpen className="w-8 h-8 mb-2 text-neutral-300 stroke-[1.25]" />
                    <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">Sem pedidos nesta etapa</span>
                    {col.status === 'Não iniciado' && (
                      <button
                        onClick={onAddTaskClick}
                        className="text-[10px] uppercase tracking-widest text-[#7D8C7B] font-bold hover:underline mt-3 flex items-center gap-0.5"
                      >
                        [ Criar Pedido ]
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Helpful Hint */}
      <div col-span-full className="text-center bg-white border border-[#2D332D]/10 rounded-sm p-4 flex items-center justify-center gap-1.5 text-xs text-neutral-600">
        <HelpCircle className="w-4 h-4 text-[#7D8C7B]" />
        <span>Instrução técnica: Desloque os cartões utilizando <strong>arrastar e soltar (drag & drop)</strong> ou use os botões rápidos de avanço.</span>
      </div>
    </div>
  );
}
