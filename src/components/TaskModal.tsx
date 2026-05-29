import React, { useState, useEffect } from 'react';
import { Task, TaskStatus } from '../types';
import { X, Calendar, DollarSign, Leaf, User, Phone, MapPin, Tag } from 'lucide-react';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Omit<Task, 'id' | 'created_at'> & { id?: string; created_at?: string }) => void;
  taskToEdit?: Task | null;
}

export default function TaskModal({ isOpen, onClose, onSave, taskToEdit }: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [flowerType, setFlowerType] = useState('');
  const [description, setDescription] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [price, setPrice] = useState<number>(0);
  const [status, setStatus] = useState<TaskStatus>('Não iniciado');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reset or load task when modal opens or edits changes
  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title);
      setFlowerType(taskToEdit.flower_type || '');
      setDescription(taskToEdit.description || '');
      setCustomerName(taskToEdit.customer_name);
      setCustomerPhone(taskToEdit.customer_phone || '');
      setDeliveryDate(taskToEdit.delivery_date);
      setDeliveryAddress(taskToEdit.delivery_address || '');
      setPrice(taskToEdit.price);
      setStatus(taskToEdit.status);
    } else {
      // Clear form for creation
      setTitle('');
      setFlowerType('');
      setDescription('');
      setCustomerName('');
      setCustomerPhone('');
      // Default to today
      const today = new Date().toISOString().split('T')[0];
      setDeliveryDate(today);
      setDeliveryAddress('');
      setPrice(0);
      setStatus('Não iniciado');
    }
    setErrors({});
  }, [taskToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate
    const newErrors: Record<string, string> = {};
    if (!title.trim()) newErrors.title = 'Nome do pedido é obrigatório';
    if (!customerName.trim()) newErrors.customerName = 'Nome do cliente é obrigatório';
    if (!deliveryDate) newErrors.deliveryDate = 'Data de entrega é obrigatória';
    if (price <= 0) newErrors.price = 'O valor deve ser maior que R$ 0,00';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSave({
      id: taskToEdit?.id,
      created_at: taskToEdit?.created_at,
      title: title.trim(),
      flower_type: flowerType.trim(),
      description: description.trim(),
      customer_name: customerName.trim(),
      customer_phone: customerPhone.trim(),
      delivery_date: deliveryDate,
      delivery_address: deliveryAddress.trim(),
      price: Number(price),
      status,
    });
    
    onClose();
  };

  return (
    <div id="task-modal-overlay" className="fixed inset-0 bg-[#2D332D]/55 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto animate-fade-in">
      <div 
        id="task-modal-container"
        className="bg-[#FAF9F6] w-full max-w-2xl rounded-sm shadow-xl overflow-hidden border-2 border-[#2D332D]"
      >
        {/* Modal Header */}
        <div className="flex justify-between items-center border-b border-[#2D332D]/10 bg-white p-6">
          <div>
            <h2 className="text-2xl font-serif font-black italic tracking-tight text-[#2D332D]">
              {taskToEdit ? 'Editar Pedido' : 'Novo Pedido de Flores'}
            </h2>
            <p className="text-[10px] uppercase font-mono tracking-wider text-[#7D8C7B] mt-1">
              {taskToEdit ? 'Atualize as especificações técnicas do arranjo.' : 'Registre as informações de produção física para a loja.'}
            </p>
          </div>
          <button 
            id="task-modal-close-btn"
            onClick={onClose} 
            className="p-2 border border-[#2D332D]/10 hover:bg-[#FAF9F6] text-[#2D332D]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto bg-white/60">
          {/* Section: Product Info */}
          <div className="space-y-4">
            <h3 className="text-[10px] font-mono font-black uppercase tracking-[0.1em] text-[#7D8C7B] border-b border-[#2D332D]/5 pb-1 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" /> Informações de Produção
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-[10px] uppercase font-bold tracking-[0.1em] text-[#2D332D] mb-1">
                  Nome do Pedido ou Arranjo Constituinte *
                </label>
                <input
                  id="task-title-input"
                  type="text"
                  placeholder="Ex: Buquê de 12 Rosas Vermelhas, Arranjo Imperial"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={`w-full p-3 rounded-none border bg-[#FAF9F6] text-xs font-mono text-[#2D332D] focus:outline-none focus:border-[#2D332D] transition ${
                    errors.title ? 'border-rose-400 focus:border-rose-500' : 'border-[#2D332D]/10'
                  }`}
                />
                {errors.title && <p className="text-[10px] font-mono text-rose-500 mt-1">{errors.title}</p>}
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold tracking-[0.1em] text-[#2D332D] mb-1">
                  Família Floral / Flores Base
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-neutral-450">
                    <Leaf className="w-4 h-4" />
                  </span>
                  <input
                    id="task-flowertype-input"
                    type="text"
                    placeholder="Ex: Rosas Vermelhas, Astréia"
                    value={flowerType}
                    onChange={(e) => setFlowerType(e.target.value)}
                    className="w-full p-3 pl-10 rounded-none border border-[#2D332D]/10 bg-[#FAF9F6] text-xs font-mono text-[#2D332D] focus:outline-none focus:border-[#2D332D] transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold tracking-[0.1em] text-[#2D332D] mb-1">
                  Preço do Lote de Pedido (R$) *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-neutral-450">
                    <DollarSign className="w-4 h-4" />
                  </span>
                  <input
                    id="task-price-input"
                    type="number"
                    step="0.01"
                    placeholder="250.00"
                    value={price || ''}
                    onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                    className={`w-full p-3 pl-10 rounded-none border bg-[#FAF9F6] text-xs font-mono text-[#2D332D] focus:outline-none focus:border-[#2D332D] transition ${
                      errors.price ? 'border-rose-455 focus:border-rose-500' : 'border-[#2D332D]/10'
                    }`}
                  />
                </div>
                {errors.price && <p className="text-[10px] font-mono text-rose-500 mt-1">{errors.price}</p>}
              </div>
            </div>
          </div>

          {/* Section: Client & Contact Info */}
          <div className="pt-4 border-t border-[#2D332D]/10 space-y-4">
            <h3 className="text-[10px] font-mono font-black uppercase tracking-[0.1em] text-[#7D8C7B] border-b border-[#2D332D]/5 pb-1 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" /> Informações de Destino & Cliente
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-[0.1em] text-[#2D332D] mb-1">
                  Nome Completo do Cliente *
                </label>
                <input
                  id="task-clientname-input"
                  type="text"
                  placeholder="Nome de quem solicita"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className={`w-full p-3 rounded-none border bg-[#FAF9F6] text-xs font-mono text-[#2D332D] focus:outline-none focus:border-[#2D332D] transition ${
                    errors.customerName ? 'border-[#E8A7A7] focus:border-[#E8A7A7]' : 'border-[#2D332D]/10'
                  }`}
                />
                {errors.customerName && <p className="text-[10px] font-mono text-rose-500 mt-1">{errors.customerName}</p>}
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold tracking-[0.1em] text-[#2D332D] mb-1">
                  Contato Telefônico
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-neutral-450">
                    <Phone className="w-4 h-4" />
                  </span>
                  <input
                    id="task-clientphone-input"
                    type="text"
                    placeholder="(11) 99999-9999"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full p-3 pl-10 rounded-none border border-[#2D332D]/10 bg-[#FAF9F6] text-xs font-mono text-[#2D332D] focus:outline-none focus:border-[#2D332D] transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold tracking-[0.1em] text-[#2D332D] mb-1">
                  Data Limite de Entrega *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-neutral-450">
                    <Calendar className="w-4 h-4" />
                  </span>
                  <input
                    id="task-deliverydate-input"
                    type="date"
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className={`w-full p-3 pl-10 rounded-none border bg-[#FAF9F6] text-xs font-mono text-[#2D332D] focus:outline-none focus:border-[#2D332D] transition ${
                      errors.deliveryDate ? 'border-rose-455 focus:border-rose-500' : 'border-[#2D332D]/10'
                    }`}
                  />
                </div>
                {errors.deliveryDate && <p className="text-[10px] font-mono text-rose-500 mt-1">{errors.deliveryDate}</p>}
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold tracking-[0.1em] text-[#2D332D] mb-1">
                  Endereço Logístico de Destino
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-neutral-450">
                    <MapPin className="w-4 h-4" />
                  </span>
                  <input
                    id="task-address-input"
                    type="text"
                    placeholder="Deixe em branco para retirada da loja"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full p-3 pl-10 rounded-none border border-[#2D332D]/10 bg-[#FAF9F6] text-xs font-mono text-[#2D332D] focus:outline-none focus:border-[#2D332D] transition"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section: Status & Details */}
          <div className="pt-4 border-t border-[#2D332D]/10 space-y-4">
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-[0.1em] text-[#2D332D] mb-2">
                Status na Esteira de Atendimento *
              </label>
              <div className="grid grid-cols-3 gap-3">
                {(['Não iniciado', 'Em Andamento', 'Finalizado'] as TaskStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatus(st)}
                    className={`p-3 text-xs uppercase tracking-wider font-bold rounded-none border text-center transition ${
                      status === st
                        ? 'bg-[#2D332D] text-[#FAF9F6] border-[#2D332D]'
                        : 'bg-[#FAF9F6] text-neutral-600 border-[#2D332D]/10 hover:bg-[#F2EDE8]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold tracking-[0.1em] text-[#2D332D] mb-1">
                Ficha Técnica / Dedicatória a Escrever
              </label>
              <textarea
                id="task-description-input"
                rows={3}
                placeholder="Explicite as embalagens, fitas, dedicatória no mini-envelope..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-3 rounded-none border border-[#2D332D]/10 bg-[#FAF9F6] text-xs font-mono text-[#2D332D] focus:outline-none focus:border-[#2D332D] transition"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-6 border-t border-[#2D332D]/10 flex items-center justify-end gap-3 bg-white">
            <button
              id="task-cancel-btn"
              type="button"
              onClick={onClose}
              className="px-5 py-3 border border-[#2D332D]/20 text-[#2D332D] text-xs font-bold uppercase tracking-widest hover:bg-[#FAF9F6]"
            >
              Cancelar
            </button>
            <button
              id="task-save-btn"
              type="submit"
              className="px-6 py-3 bg-[#2D332D] hover:bg-[#3E473E] text-[#FAF9F6] text-xs font-bold uppercase tracking-widest transition shadow-xs"
            >
              Preservar Pedido
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
