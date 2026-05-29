export type TaskStatus = 'Não iniciado' | 'Em Andamento' | 'Finalizado';

export interface Task {
  id: string;
  title: string;
  description: string;
  customer_name: string;
  customer_phone: string;
  flower_type: string;
  price: number;
  delivery_date: string;
  delivery_address?: string;
  status: TaskStatus;
  created_at: string;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}
