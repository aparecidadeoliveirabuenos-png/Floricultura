import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Task, TaskStatus } from './types';

// Standard local storage key
const STORAGE_KEY = 'crm_floricultura_tasks';
const CONFIG_KEY = 'crm_floricultura_supabase_config';

// Retrieve credentials from environmental variables, otherwise try local storage
const getInitialConfig = () => {
  const envUrl = (import.meta as any).env.VITE_SUPABASE_URL;
  const envKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY;

  if (envUrl && envKey) {
    return { url: envUrl, anonKey: envKey, isFromEnv: true };
  }

  try {
    const saved = localStorage.getItem(CONFIG_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.url && parsed.anonKey) {
        return { url: parsed.url, anonKey: parsed.anonKey, isFromEnv: false };
      }
    }
  } catch (e) {
    console.error('Erro ao carregar configurações de Supabase do localStorage:', e);
  }

  return { url: '', anonKey: '', isFromEnv: false };
};

export const currentConfig = getInitialConfig();

let supabaseInstance: SupabaseClient | null = null;

if (currentConfig.url && currentConfig.anonKey) {
  try {
    supabaseInstance = createClient(currentConfig.url, currentConfig.anonKey);
  } catch (e) {
    console.error('Falha ao inicializar cliente do Supabase:', e);
  }
}

export function getSupabaseClient(): SupabaseClient | null {
  return supabaseInstance;
}

export function isSupabaseConnected(): boolean {
  return supabaseInstance !== null;
}

// Save custom settings to localStorage and re-initialize
export function saveSupabaseConfig(url: string, anonKey: string): boolean {
  if (!url || !anonKey) {
    localStorage.removeItem(CONFIG_KEY);
    window.location.reload();
    return true;
  }
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify({ url, anonKey }));
    window.location.reload();
    return true;
  } catch (e) {
    console.error('Erro ao salvar configurações do Supabase:', e);
    return false;
  }
}

export function clearSupabaseConfig() {
  localStorage.removeItem(CONFIG_KEY);
  window.location.reload();
}

// Task manager that automatically syncs with Supabase if connected, otherwise falls back to localStorage
export const TaskService = {
  // Get all tasks
  async getTasks(): Promise<{ data: Task[]; source: 'supabase' | 'local'; error?: string }> {
    const supabase = getSupabaseClient();
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('tasks')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          throw error;
        }

        if (data) {
          // Map database structure if needed to match Task interface
          const mapped: Task[] = data.map((item: any) => ({
            id: item.id,
            title: item.title || '',
            description: item.description || '',
            customer_name: item.customer_name || '',
            customer_phone: item.customer_phone || '',
            flower_type: item.flower_type || '',
            price: Number(item.price || 0),
            delivery_date: item.delivery_date || '',
            delivery_address: item.delivery_address || '',
            status: (item.status as TaskStatus) || 'Não iniciado',
            created_at: item.created_at || new Date().toISOString(),
          }));
          return { data: mapped, source: 'supabase' };
        }
      } catch (err: any) {
        console.error('Erro ao buscar dados do Supabase, usando local storage como fallback:', err);
        const localTasks = this.getLocalTasks();
        return { 
          data: localTasks, 
          source: 'local', 
          error: `Falha ao conectar ao Supabase: ${err.message || err}. Usando armazenamento local.` 
        };
      }
    }

    return { data: this.getLocalTasks(), source: 'local' };
  },

  // Save a single task (creates or updates)
  async saveTask(task: Omit<Task, 'id' | 'created_at'> & { id?: string; created_at?: string }): Promise<{ data: Task; error?: string }> {
    const supabase = getSupabaseClient();
    const id = task.id || crypto.randomUUID();
    const created_at = task.created_at || new Date().toISOString();
    
    const taskToSave: Task = {
      ...task,
      id,
      created_at,
    };

    if (supabase) {
      try {
        const dbPayload = {
          id: taskToSave.id,
          title: taskToSave.title,
          description: taskToSave.description,
          customer_name: taskToSave.customer_name,
          customer_phone: taskToSave.customer_phone,
          flower_type: taskToSave.flower_type,
          price: taskToSave.price,
          delivery_date: taskToSave.delivery_date,
          delivery_address: taskToSave.delivery_address,
          status: taskToSave.status,
          created_at: taskToSave.created_at,
        };

        const { error } = await supabase
          .from('tasks')
          .upsert(dbPayload, { onConflict: 'id' });

        if (error) {
          throw error;
        }

        // Also update local cache for consistency and resilience
        this.saveToLocalCache(taskToSave);
        return { data: taskToSave };
      } catch (err: any) {
        console.error('Erro ao salvar no Supabase, salvando localmente:', err);
        this.saveToLocalCache(taskToSave);
        return { 
          data: taskToSave, 
          error: `Erro ao sincronizar com Supabase: ${err.message || err}. Salvo localmente.` 
        };
      }
    }

    this.saveToLocalCache(taskToSave);
    return { data: taskToSave };
  },

  // Delete a task
  async deleteTask(id: string): Promise<{ success: boolean; error?: string }> {
    const supabase = getSupabaseClient();
    this.deleteFromLocalCache(id);

    if (supabase) {
      try {
        const { error } = await supabase
          .from('tasks')
          .delete()
          .eq('id', id);

        if (error) {
          throw error;
        }
        return { success: true };
      } catch (err: any) {
        console.error('Erro ao deletar no Supabase, removido localmente:', err);
        return { 
          success: true, 
          error: `Erro ao remover no Supabase: ${err.message || err}. Removido localmente.` 
        };
      }
    }

    return { success: true };
  },

  // Helper functions for local state
  getLocalTasks(): Task[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('Erro ao ler tarefas do localStorage:', e);
      return [];
    }
  },

  saveToLocalCache(task: Task) {
    try {
      const current = this.getLocalTasks();
      const index = current.findIndex(t => t.id === task.id);
      if (index >= 0) {
        current[index] = task;
      } else {
        current.unshift(task);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    } catch (e) {
      console.error('Erro ao salvar tarefa no localStorage:', e);
    }
  },

  deleteFromLocalCache(id: string) {
    try {
      const current = this.getLocalTasks();
      const filtered = current.filter(t => t.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    } catch (e) {
      console.error('Erro ao deletar tarefa do localStorage:', e);
    }
  }
};
