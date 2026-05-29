import { useState, useEffect } from 'react';
import { Task, TaskStatus } from './types';
import { TaskService, isSupabaseConnected } from './supabaseClient';
import KanbanBoard from './components/KanbanBoard';
import TaskModal from './components/TaskModal';
import SupabaseHelp from './components/SupabaseHelp';
import StatsPanel from './components/StatsPanel';
import { Flower2, Cloud, Database, AlertCircle, Sparkles, Sprout, Heart, Leaf, RefreshCw } from 'lucide-react';

interface Toast {
  message: string;
  type: 'success' | 'error' | 'info';
  id: string;
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [dataSource, setDataSource] = useState<'supabase' | 'local'>('local');

  // Trigger toast alert helper
  const triggerToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = crypto.randomUUID();
    setToasts((current) => [...current, { id, message, type }]);
    
    // Automatically dismiss after 4 seconds
    setTimeout(() => {
      setToasts((current) => current.filter((t) => t.id !== id));
    }, 4000);
  };

  // Fetch tasks
  const loadTasks = async () => {
    setLoading(true);
    try {
      const result = await TaskService.getTasks();
      setTasks(result.data);
      setDataSource(result.source);
      
      if (result.error) {
        triggerToast(result.error, 'error');
      }
    } catch (e: any) {
      console.error('Falha ao buscar tarefas no App:', e);
      triggerToast('Erro inesperado ao carregar dados.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  // Save (Create or Update) task handler
  const handleSaveTask = async (taskPayload: Omit<Task, 'id' | 'created_at'> & { id?: string; created_at?: string }) => {
    try {
      const isEdit = !!taskPayload.id;
      const result = await TaskService.saveTask(taskPayload);
      
      if (result.error) {
        triggerToast(result.error, 'info');
      } else {
        triggerToast(
          isEdit 
            ? 'Pedido atualizado com sucesso!' 
            : 'Novo pedido de flores criado com sucesso!', 
          'success'
        );
      }
      
      // Reload task index from cache/database
      await loadTasks();
    } catch (e: any) {
      console.error('Falha ao gravar tarefa no App:', e);
      triggerToast('Falha crítica ao gravar as alterações.', 'error');
    }
  };

  // Delete task handler
  const handleDeleteTask = async (id: string) => {
    const taskToDelete = tasks.find(t => t.id === id);
    if (!taskToDelete) return;

    const confirmed = window.confirm(`Tem certeza que deseja excluir o pedido de "${taskToDelete.customer_name}"?`);
    if (!confirmed) return;

    try {
      const result = await TaskService.deleteTask(id);
      
      if (result.error) {
        triggerToast(result.error, 'error');
      } else {
        triggerToast('Pedido deletado com sucesso.', 'success');
      }
      
      await loadTasks();
    } catch (e: any) {
      console.error('Falha ao deletar tarefa no App:', e);
      triggerToast('Falha crítica ao excluir o pedido.', 'error');
    }
  };

  // Status transition handler
  const handleStatusChange = async (id: string, newStatus: TaskStatus) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    try {
      const updatedPayload = {
        ...task,
        status: newStatus
      };

      const result = await TaskService.saveTask(updatedPayload);
      
      if (result.error) {
        triggerToast(result.error, 'info');
      } else {
        triggerToast(`Status do pedido alterado para "${newStatus}"!`, 'success');
      }
      
      await loadTasks();
    } catch (e: any) {
      console.error('Falha ao atualizar status no App:', e);
      triggerToast('Erro de conexão ao alterar o status.', 'error');
    }
  };

  const handleOpenCreateModal = () => {
    setTaskToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setTaskToEdit(task);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#2D332D] flex flex-col font-sans selection:bg-[#E8A7A7]/30 selection:text-[#2D332D] transition-colors duration-200">
      
      {/* Top Banner Navigation bar - Bold Typography Style */}
      <header className="px-6 md:px-10 py-6 md:py-8 border-b border-[#2D332D]/10 bg-white/45 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          
          {/* Logo brand & bold headings */}
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#7D8C7B] mb-1">
              Sistema de Gestão Floral
            </span>
            <div className="flex items-center gap-3">
              <h1 className="text-4xl sm:text-6xl md:text-7xl font-serif font-black tracking-tighter leading-none italic text-[#2D332D]">
                FLORA CRM
              </h1>
              <span className="text-xs font-mono font-bold uppercase tracking-wider px-2 py-0.5 bg-[#F2EDE8] border border-[#2D332D]/10 text-[#2D332D] rounded mt-2 sm:mt-4">
                v1.2
              </span>
            </div>
          </div>

          {/* Sync mode status indicator & buttons */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-white/60 border border-[#2D332D]/10 px-3.5 py-2 rounded-lg">
              <div className={`w-2 h-2 rounded-full ${dataSource === 'supabase' ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)] animate-pulse' : 'bg-neutral-300'}`} />
              <span className="text-[11px] font-mono tracking-wider text-[#2D332D]/80 uppercase">
                {dataSource === 'supabase' ? 'Supabase: Conectado' : 'Modo Local'}
              </span>
            </div>

            {/* Manual refresh button */}
            <button
              id="refresh-data-btn"
              onClick={loadTasks}
              className="p-3 bg-white border border-[#2D332D]/10 hover:bg-[#F2EDE8] text-[#2D332D] hover:scale-105 active:scale-95 transition-all shadow-xs"
              title="Sincronizar e Recarregar Tarefas"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            {/* High prominence action button */}
            <button
              id="header-add-task-btn"
              onClick={handleOpenCreateModal}
              className="px-5 py-3 bg-[#2D332D] text-[#FAF9F6] text-xs font-bold uppercase tracking-widest hover:bg-[#3E473E] shadow-sm hover:shadow-md transition-all hidden sm:block"
            >
              + Novo Pedido
            </button>
          </div>

        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto px-6 md:px-10 py-8 w-full space-y-8">
        
        {/* Supabase connection instruction / settings panel */}
        <SupabaseHelp />

        {/* Dashboard Statistics Panel */}
        <StatsPanel tasks={tasks} />

        {/* Kanban Board Area */}
        {loading && tasks.length === 0 ? (
          <div className="bg-white border border-[#2D332D]/10 p-16 flex flex-col items-center justify-center text-center shadow-xs">
            <RefreshCw className="w-10 h-10 animate-spin text-[#7D8C7B]" />
            <h3 className="font-serif font-bold text-xl mt-4 italic text-[#2D332D]">Carregando CRM</h3>
            <p className="text-sm text-neutral-500 mt-1 max-w-xs">
              Sincronizando registros de pedidos com o banco de dados da floricultura...
            </p>
          </div>
        ) : (
          <KanbanBoard
            tasks={tasks}
            onEditTask={handleOpenEditModal}
            onDeleteTask={handleDeleteTask}
            onStatusChange={handleStatusChange}
            onAddTaskClick={handleOpenCreateModal}
          />
        )}
      </main>

      {/* Footer action bar / information */}
      <footer className="px-6 md:px-10 py-6 border-t border-[#2D332D]/5 bg-white/50 backdrop-blur-xs flex flex-col sm:flex-row items-center justify-between gap-4 text-[#2D332D] max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-1.5">
          <Sprout className="w-4 h-4 text-[#7D8C7B]" />
          <span className="font-serif font-bold italic tracking-wide">CRM Kanban de Atendimento da Floricultura Real</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            <div className="w-8 h-8 rounded-full bg-[#E8A7A7] border-2 border-white flex items-center justify-center text-[10px] font-bold text-[#faf9f6]">AM</div>
            <div className="w-8 h-8 rounded-full bg-[#7D8C7B] border-2 border-white flex items-center justify-center text-[10px] font-bold text-[#faf9f6]">FL</div>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold text-[#2D332D]">Equipe Dia & Tarde</p>
            <p className="text-[9px] opacity-40 uppercase tracking-wider font-mono">Loja Central</p>
          </div>
        </div>
      </footer>

      {/* Floating Modal for Add/Edit tasks */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTask}
        taskToEdit={taskToEdit}
      />

      {/* Toasts Notice Hub */}
      <div id="toast-hub" className="fixed bottom-5 right-5 space-y-2 z-[60] pointer-events-none max-w-md w-full sm:w-auto">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            id={`toast-${toast.id}`}
            className={`pointer-events-auto p-4 border text-xs font-mono uppercase tracking-wider flex items-center justify-between gap-3 animate-slide-in-right ${
              toast.type === 'success'
                ? 'bg-[#2D332D] border-[#2D332D] text-[#FAF9F6]'
                : toast.type === 'error'
                ? 'bg-rose-950 border-rose-500 text-rose-100'
                : 'bg-[#F2EDE8] border-[#2D332D]/20 text-[#2D332D]'
            }`}
          >
            <span>{toast.message}</span>
            <button
              onClick={() => setToasts((current) => current.filter((t) => t.id !== toast.id))}
              className="text-[10px] font-bold opacity-60 hover:opacity-100 px-1.5 py-0.5 rounded"
            >
              [X]
            </button>
          </div>
        ))}
      </div>

    </div>
  );
}
