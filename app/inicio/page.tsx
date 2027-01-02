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

const reais = (v: number) =>
  v.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

const soma = (valores: number[]) =>
  valores.reduce((total, v) => total + Number(v), 0);

const falta = (e: Emprestimo) =>
  Math.max(
    0,
    e.parcelas * e.valor_parcela -
      soma(
        e.pagamentos
          .filter((p) => p.tipo === "parcela")
          .map((p) => p.valor)
      )
  );

function situacao(e: Emprestimo, hoje: string) {
  if (e.proximo_vencimento < hoje)
    return {
      texto: "Atrasado",
      cor: "bg-red-500/15 text-[#ff8a8a]",
    };

  if (e.pagamentos.some((p) => p.tipo === "parcela"))
    return {
      texto: "Em dia",
      cor: "bg-[#20D68A]/15 text-[#20D68A]",
    };

  return {
    texto: "A vencer",
    cor: "bg-yellow-500/15 text-[#ffc266]",
  };
}

// Acabamento visual compartilhado
const relevo =
  "border border-white/[0.06] bg-linear-to-br from-[#303640] via-[#292e36] to-[#20242b] shadow-[8px_8px_18px_rgba(0,0,0,0.48),-5px_-5px_14px_rgba(255,255,255,0.045),inset_1px_1px_1px_rgba(255,255,255,0.035)]";

const titulo = "text-sm font-semibold text-[#F1F3F5]";

const menu = [
  {
    nome: "Início",
    icone: "M3 11l9-8 9 8v10h-6v-6H9v6H3z",
  },
  {
    nome: "A receber",
    icone:
      "M12 11a4 4 0 100-8 4 4 0 000 8zM4 21v-2a5 5 0 015-5h6a5 5 0 015 5v2",
  },
  {
    nome: "Novo",
    icone: "M12 5v14M5 12h14",
  },
  {
    nome: "Despesas",
    icone:
      "M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6",
  },
  {
    nome: "Empréstimos",
    icone:
      "M12 22a10 10 0 100-20 10 10 0 000 20zM15 9c-1-2-6-2-6 .5s6 1.500 6 4-5 3-6 1M12 6v12",
  },
];

function Icone({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}

function Card(p: {
  nome: string;
  legenda: string;
  valor: number;
  parte: number;
  cor: string;
}) {
  return (
    <section
      className={`flex items-center justify-between gap-3 rounded-[28px] p-5 ${relevo}`}
    >
      <div>
        <p className={titulo}>{p.nome}</p>

        <p className="mt-1 text-2xl font-bold text-[#F1F3F5]">
          {reais(p.valor)}
        </p>
      </div>

      <div className="relative h-24 w-24 shrink-0">
        <svg
          viewBox="0 0 100 100"
          className="h-full w-full -rotate-90"
          style={{
            filter: `drop-shadow(0 0 7px ${p.cor}99)`,
          }}
        >
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="#22252b"
            strokeWidth="8"
          />

          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke={p.cor}
            strokeWidth="8"
            strokeLinecap="round"
            pathLength="100"
            strokeDasharray={`${p.parte} 100`}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-base font-semibold">
            {p.parte}%
          </span>

          <span className="text-[9px] text-[#A5ABB5]">
            {p.legenda}
          </span>
        </div>
      </div>
    </section>
  );
}

function Quadro({
  nome,
  numero,
  cor,
}: {
  nome: string;
  numero: number;
  cor: string;
}) {
  return (
    <section
      className={`flex flex-col items-center justify-between gap-2 rounded-3xl p-4 text-center ${relevo}`}
    >
      <p className={titulo}>{nome}</p>

      <p className={`text-2xl font-semibold ${cor}`}>
        {numero}
      </p>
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

      setNome(
        sessionStorage.getItem("nome") ??
          sessao.session.user.email!.split("@")[0]
      );

      const { data, error } = await supabase
        .from("emprestimos")
        .select(
          "id, parcelas, valor_parcela, proximo_vencimento, clientes(nome), pagamentos(tipo, valor)"
        )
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

  const recebido = soma(
    lista.flatMap((e) => e.pagamentos.map((p) => p.valor))
  );

  const total = aReceber + recebido;

  const parte = total
    ? Math.round((recebido / total) * 100)
    : 0;

  const agora = new Date();

  const hoje = agora.toLocaleDateString("en-CA");

  const amanha = new Date(
    agora.getFullYear(),
    agora.getMonth(),
    agora.getDate() + 1
  ).toLocaleDateString("en-CA");

  const mes = agora.toLocaleDateString("pt-BR", {
    month: "long",
  });

  const data = `${agora.getDate()} de ${mes[0].toUpperCase()}${mes.slice(1)} de ${agora.getFullYear()}`;

  const abertos = lista.filter((e) => falta(e) > 0);

  return (
    <div
      className={`${fonte.className} min-h-dvh w-full overflow-x-hidden bg-[#242831]`}
    >
      <main className="mx-auto flex w-full max-w-md flex-col gap-4 p-5 pb-[calc(8rem+env(safe-area-inset-bottom))]">
        <header className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#A5ABB5]">
              {data}
            </p>

            <h1 className="mt-2 text-2xl font-semibold">
              Olá,{" "}
              <span className="capitalize">{nome}</span>
            </h1>
          </div>

          <button
            type="button"
            onClick={sair}
            aria-label="Sair"
            className={`rounded-full p-3 ${relevo}`}
          >
            <Icone d="M9 4H4v16h5M15 8l4 4-4 4M19 12H9" />
          </button>
        </header>

        <Card
          nome="A receber"
          legenda="a receber"
          valor={aReceber}
          parte={total ? 100 - parte : 0}
          cor="#FF702E"
        />

        <Card
          nome="Recebido"
          legenda="recebido"
          valor={recebido}
          parte={parte}
          cor="#20D68A"
        />

        <div className="grid grid-cols-2 gap-4">
          <Quadro
            nome="Vencem amanhã"
            cor="text-[#20BFD0]"
            numero={
              abertos.filter(
                (e) => e.proximo_vencimento === amanha
              ).length
            }
          />

          <Quadro
            nome="Em atraso"
            cor="text-[#ff8a8a]"
            numero={
              abertos.filter(
                (e) => e.proximo_vencimento < hoje
              ).length
            }
          />
        </div>

        <h2 className="mt-1 text-base font-semibold text-[#F1F3F5]">
          Próximos vencimentos
        </h2>

        {abertos.map((e) => {
          const s = situacao(e, hoje);

          return (
            <div
              key={e.id}
              className={`flex items-center justify-between rounded-3xl p-4 ${relevo}`}
            >
              <div>
                <p className="text-sm font-semibold">
                  {e.clientes.nome}
                </p>

                <p className="text-xs text-[#A5ABB5]">
                  {e.proximo_vencimento
                    .split("-")
                    .reverse()
                    .join("/")}
                </p>
              </div>

              <div className="flex flex-col items-end gap-1">
                <p className="text-sm font-bold text-[#FF702E]">
                  {reais(Number(e.valor_parcela))}
                </p>

                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${s.cor}`}
                >
                  {s.texto}
                </span>
              </div>
            </div>
          );
        })}
      </main>

      <div className="fixed inset-x-0 bottom-[env(safe-area-inset-bottom)] px-5 pb-3">
        <nav
          className={`mx-auto grid w-full max-w-[408px] grid-cols-5 rounded-3xl p-1 ${relevo}`}
        >
          {menu.map((item) => (
            <button
              key={item.nome}
              type="button"
              onClick={() =>
                item.nome !== "Início" &&
                alert("Esta tela vem em uma próxima etapa.")
              }
              className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[10px] font-semibold tracking-tight ${
                item.nome === "Início"
                  ? "text-[#FF702E] shadow-[inset_3px_3px_8px_rgba(0,0,0,0.45)]"
                  : item.nome === "Novo"
                    ? "text-[#FF702E]"
                    : "text-[#A5ABB5]"
              }`}
            >
              {item.nome === "Novo" ? (
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-full ${relevo}`}
                >
                  <Icone d={item.icone} />
                </span>
              ) : (
                <Icone d={item.icone} />
              )}

              {item.nome}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
