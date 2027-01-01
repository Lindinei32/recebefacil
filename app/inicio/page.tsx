"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Space_Grotesk } from "next/font/google";
import { supabase } from "../../lib/supabase";

const fonte = Space_Grotesk({ subsets: ["latin"] });

type Emprestimo = {
  id: number;
  parcelas: number;
  valor_parcela: number;
  proximo_vencimento: string;
  clientes: { nome: string };
  pagamentos: { tipo: "parcela" | "juros"; valor: number }[];
};

const reais = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const soma = (valores: number[]) => valores.reduce((total, v) => total + Number(v), 0);
const falta = (e: Emprestimo) =>
  Math.max(0, e.parcelas * e.valor_parcela -
    soma(e.pagamentos.filter((p) => p.tipo === "parcela").map((p) => p.valor)));

const relevo = "border border-white/5 bg-linear-to-br from-[#373c47] to-[#262a31] shadow-[12px_14px_28px_rgba(0,0,0,0.6),-8px_-8px_20px_rgba(255,255,255,0.07),inset_1px_1px_1px_rgba(255,255,255,0.1)]";

const menu = [
  { nome: "Início", icone: "M3 11l9-8 9 8v10h-6v-6H9v6H3z" },
  { nome: "A receber", icone: "M12 11a4 4 0 100-8 4 4 0 000 8zM4 21v-2a5 5 0 015-5h6a5 5 0 015 5v2" },
  { nome: "Novo", icone: "M12 5v14M5 12h14" },
  { nome: "Despesas", icone: "M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6" },
  { nome: "Empréstimos", icone: "M12 22a10 10 0 100-20 10 10 0 000 20zM15 9c-1-2-6-2-6 .5s6 1.500 6 4-5 3-6 1M12 6v12" },
];

function Icone({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

function Card(p: { titulo: string; legenda: string; valor: number; total: number; parte: number; cor: string }) {
  return (
    <section className={`flex items-center justify-between gap-2 rounded-[28px] p-5 ${relevo}`}>
      <div>
        <p className="text-gray-400">{p.titulo}</p>
        <p className="my-2 text-[28px] font-bold">{reais(p.valor)}</p>
        <p className="text-sm text-gray-400">{p.parte}% de {reais(p.total)}</p>
      </div>
      <div className="relative h-24 w-24 shrink-0">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" style={{ filter: `drop-shadow(0 0 8px ${p.cor})` }}>
          <circle cx="50" cy="50" r="42" fill="none" stroke="#1d2025" strokeWidth="9" />
          <circle cx="50" cy="50" r="42" fill="none" stroke={p.cor} strokeWidth="9" strokeLinecap="round"
            pathLength="100" strokeDasharray={`${p.parte} 100`} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold">{p.parte}%</span>
          <span className="text-[11px] text-gray-400">{p.legenda}</span>
        </div>
      </div>
    </section>
  );
}

export default function Inicio() {
  const router = useRouter();
  const [lista, setLista] = useState<Emprestimo[] | null>(null);
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState("");

  useEffect(() => {
    async function carregar() {
      const { data: sessao } = await supabase.auth.getSession();
      if (!sessao.session) {
        router.replace("/");
        return;
      }
      setNome(sessionStorage.getItem("nome") ?? sessao.session.user.email!.split("@")[0]);

      const { data, error } = await supabase
        .from("emprestimos")
        .select("id, parcelas, valor_parcela, proximo_vencimento, clientes(nome), pagamentos(tipo, valor)")
        .order("proximo_vencimento");

      if (error) setErro("Não foi possível carregar os dados.");
      else setLista(data as unknown as Emprestimo[]);
    }
    carregar();
  }, [router]);

  async function sair() {
    await supabase.auth.signOut();
    sessionStorage.clear();
    router.replace("/");
  }

  if (erro) return <main className="p-5">{erro}</main>;
  if (!lista) return <main className="p-5">Carregando...</main>;

  const aReceber = soma(lista.map(falta));
  const recebido = soma(lista.flatMap((e) => e.pagamentos.map((p) => p.valor)));
  const total = aReceber + recebido;
  const parte = total ? Math.round((recebido / total) * 100) : 0;

  const agora = new Date();
  const hoje = agora.toLocaleDateString("en-CA");
  const amanha = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1).toLocaleDateString("en-CA");
  const mes = agora.toLocaleDateString("pt-BR", { month: "long" });
  const data = `${agora.getDate()} de ${mes[0].toUpperCase()}${mes.slice(1)} de ${agora.getFullYear()}`;
  const abertos = lista.filter((e) => falta(e) > 0);

  return (
    <div className={`${fonte.className} min-h-dvh bg-[#2c3038]`}>
      <main className="mx-auto flex max-w-md flex-col gap-6 p-5 pb-32">
        <header className="flex items-center justify-between gap-3">
          <div>
            <p className="text-lg font-bold">{data}</p>
            <h1 className="mt-5 text-3xl font-bold">Olá, <span className="capitalize">{nome}</span></h1>
          </div>
          <button type="button" onClick={sair} aria-label="Sair" className={`rounded-full p-4 ${relevo}`}>
            <Icone d="M9 4H4v16h5M15 8l4 4-4 4M19 12H9" />
          </button>
        </header>

        <Card titulo="A receber" legenda="a receber" valor={aReceber} total={total} parte={total ? 100 - parte : 0} cor="#ff7a3d" />
        <Card titulo="Recebido" legenda="recebido" valor={recebido} total={total} parte={parte} cor="#1ed96b" />

        <div className="grid grid-cols-2 gap-5">
          <section className={`rounded-3xl p-5 ${relevo}`}>
            <p className="text-gray-400">Vencem amanhã</p>
            <p className="text-3xl font-bold text-[#ffc266]">{abertos.filter((e) => e.proximo_vencimento === amanha).length}</p>
          </section>
          <section className={`rounded-3xl p-5 ${relevo}`}>
            <p className="text-gray-400">Em atraso</p>
            <p className="text-3xl font-bold text-[#ff8a8a]">{abertos.filter((e) => e.proximo_vencimento < hoje).length}</p>
          </section>
        </div>

        <h2 className="text-[23px] text-gray-400">Próximos vencimentos</h2>
        {abertos.map((e) => (
          <div key={e.id} className={`flex items-center justify-between rounded-2xl p-4 ${relevo}`}>
            <div>
              <p className="font-bold">{e.clientes.nome}</p>
              <p className={`text-sm ${e.proximo_vencimento < hoje ? "text-[#ff8a8a]" : "text-gray-400"}`}>
                {e.proximo_vencimento.split("-").reverse().join("/")}
                {e.proximo_vencimento < hoje && " · em atraso"}
              </p>
            </div>
            <p className="font-bold text-[#ff8a3d]">{reais(Number(e.valor_parcela))}</p>
          </div>
        ))}
      </main>

      <nav className={`fixed inset-x-3 bottom-3 mx-auto flex max-w-md justify-between rounded-[32px] p-2 ${relevo}`}>
        {menu.map((item) => (
          <button key={item.nome} type="button"
            onClick={() => item.nome !== "Início" && alert("Esta tela vem em uma próxima etapa.")}
            className={`flex flex-1 flex-col items-center gap-1 rounded-3xl py-3 text-[11px] font-bold ${
              item.nome === "Início" ? "text-[#ff8a5c] shadow-[inset_4px_4px_10px_rgba(0,0,0,0.5)]"
              : item.nome === "Novo" ? "text-[#ff8a5c]" : "text-gray-400"}`}>
            <Icone d={item.icone} />
            {item.nome}
          </button>
        ))}
      </nav>
    </div>
  );
}
