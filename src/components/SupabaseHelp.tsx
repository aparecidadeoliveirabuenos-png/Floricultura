import React, { useState } from 'react';
import { currentConfig, getSupabaseClient, isSupabaseConnected, saveSupabaseConfig, clearSupabaseConfig } from '../supabaseClient';
import { Database, HelpCircle, Check, Copy, SquareTerminal, RefreshCw, AlertCircle, Sparkles } from 'lucide-react';

export default function SupabaseHelp() {
  const [isOpen, setIsOpen] = useState(false);
  const [urlInput, setUrlInput] = useState(currentConfig.url);
  const [keyInput, setKeyInput] = useState(currentConfig.anonKey);
  const [copied, setCopied] = useState(false);

  const connected = isSupabaseConnected();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveSupabaseConfig(urlInput.trim(), keyInput.trim());
  };

  const handleClear = () => {
    clearSupabaseConfig();
  };

  const sqlQuery = `
-- Célula SQL para criar a tabela de pedidos da floricultura no seu Supabase
-- Execute esta query no 'SQL Editor' do seu projeto Supabase

create table if not exists tasks (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text,
  customer_name text not null,
  customer_phone text,
  flower_type text,
  price numeric(10,2) default 0.00,
  delivery_date text not null,
  delivery_address text,
  status text not null default 'Não iniciado',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Ativar RLS (Opcional, se quiser proteger, ou desativar para testes simples rápidos)
alter table tasks enable row level security;

-- Habilitar política de acesso livre anon para todas as operações enquanto testa
create policy "Acesso Público Integral" on tasks 
  for all using (true) with check (true);
`.trim();

  const handleCopySql = () => {
    navigator.clipboard.writeText(sqlQuery);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="supabase-help-container" className="bg-white border border-[#2D332D]/10 rounded-sm p-5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Status indicator */}
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-none bg-[#FAF9F6] border border-[#2D332D]/5 text-[#7D8C7B]">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-serif font-bold text-base italic text-[#2D332D]">
                Sincronização de Dados (Supabase)
              </h4>
              <span className={`inline-block w-2.5 h-2.5 rounded-full ${connected ? 'bg-amber-500 animate-pulse' : 'bg-neutral-300'}`} />
            </div>
            <p className="text-xs text-neutral-500 mt-0.5">
              {connected 
                ? `Modulo sincronizado na Nuvem (${currentConfig.isFromEnv ? 'Identidade Segura' : 'Configuração Manual'})`
                : 'Salvo localmente no Cache do Navegador (Sem nuvem ativa).'
              }
            </p>
          </div>
        </div>

        {/* Toggle details action */}
        <div className="flex items-center gap-3">
          {!connected && (
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-700 px-2.5 py-1 bg-amber-50 rounded border border-amber-250 flex items-center gap-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
              <AlertCircle className="w-3.5 h-3.5" /> Armazenando Localmente
            </span>
          )}
          <button
            id="toggle-supabase-settings-btn"
            onClick={() => setIsOpen(!isOpen)}
            className="text-[10px] tracking-widest font-bold uppercase px-4 py-2.5 bg-white border border-[#2D332D]/10 hover:bg-[#FAF9F6] text-[#2D332D] transition-colors flex items-center gap-1.5"
          >
            <SquareTerminal className="w-3.5 h-3.5" />
            {isOpen ? 'Ocultar' : 'Configurar'}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="mt-6 pt-6 border-t border-[#2D332D]/10 grid grid-cols-1 md:grid-cols-2 gap-8 animate-slide-down">
          
          {/* Column 1: Config Form */}
          <div className="space-y-4">
            <div>
              <h5 className="font-serif font-black italic text-base text-[#2D332D] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#7D8C7B]" /> Chaves de Conexão Supabase
              </h5>
              <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
                Adicione suas chaves do Supabase. Alternativamente, defina <code className="bg-neutral-100 px-1.5 py-0.5 font-mono text-[10px] text-neutral-600">VITE_SUPABASE_URL</code> e <code className="bg-neutral-100 px-1.5 py-0.5 font-mono text-[10px] text-neutral-600">VITE_SUPABASE_ANON_KEY</code> no seu painel de segredos do ambiente AI Studio.
              </p>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-[0.1em] text-[#2D332D] mb-1">
                  SUPABASE URL (Ex: https://xxxx.supabase.co)
                </label>
                <input
                  id="supabase-url-config"
                  type="url"
                  required
                  placeholder="https://sua-url-do-supabase.supabase.co"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  className="w-full p-3 font-mono text-xs rounded-none border border-[#2D332D]/10 bg-[#FAF9F6] focus:outline-none focus:border-[#2D332D] text-[#2D332D]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold tracking-[0.1em] text-[#2D332D] mb-1">
                  SUPABASE ANON KEY (Chave pública cliente)
                </label>
                <input
                  id="supabase-key-config"
                  type="password"
                  required
                  placeholder="Chave secreta de autenticação pública"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  className="w-full p-3 font-mono text-xs rounded-none border border-[#2D332D]/10 bg-[#FAF9F6] focus:outline-none focus:border-[#2D332D] text-[#2D332D]"
                />
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  id="save-supabase-config-btn"
                  type="submit"
                  className="px-5 py-3 bg-[#2D332D] hover:bg-[#3E473E] text-[#FAF9F6] text-xs font-bold uppercase tracking-widest transition"
                >
                  Confirmar Conexão
                </button>
                
                {(!currentConfig.isFromEnv && (currentConfig.url || currentConfig.anonKey)) && (
                  <button
                    id="clear-supabase-config-btn"
                    type="button"
                    onClick={handleClear}
                    className="px-4 py-2.5 bg-white border border-[#2D332D]/10 text-neutral-600 text-xs font-bold uppercase tracking-wider hover:bg-[#FAF9F6] transition"
                  >
                    Desconectar
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Column 2: SQL Scripts Instruction */}
          <div className="space-y-3 bg-[#FAF9F6] border border-[#2D332D]/10 p-5 rounded-none">
            <div className="flex items-center justify-between">
              <h5 className="font-serif font-bold italic text-base text-[#2D332D] flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-[#7D8C7B]" /> Script SQL da Estrutura
              </h5>
              <button
                id="copy-sql-btn"
                onClick={handleCopySql}
                className="text-[10px] font-bold uppercase tracking-wider text-[#2D332D] bg-white border border-[#2D332D]/10 px-3 py-1.5 flex items-center gap-1 hover:shadow-xs transition"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copiado!' : 'Copiar'}
              </button>
            </div>
            
            <p className="text-xs text-neutral-500 leading-relaxed">
              Execute o script de modelagem SQL no painel de consultas (SQL Editor) do seu projeto Supabase para habilitar a tabela:
            </p>

            <pre className="text-[9px] font-mono bg-white text-neutral-600 p-3 border border-[#2D332D]/5 overflow-x-auto max-h-[170px] cursor-pointer" onClick={handleCopySql}>
              {sqlQuery}
            </pre>
          </div>

        </div>
      )}
    </div>
  );
}
