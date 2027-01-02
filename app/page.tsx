
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";

export default function Login() {
  const router = useRouter();

  const [erro, setErro] = useState("");
  const [entrando, setEntrando] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);

  async function entrar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    const dados = new FormData(evento.currentTarget);
    const nome = String(dados.get("nome")).trim();
    const senha = String(dados.get("senha"));

    setErro("");
    setEntrando(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: `${nome.toLowerCase()}@example.com`,
      password: senha,
    });

    if (error) {
      setErro(
        error.status === 400
          ? "Usuário Não Autorizado"
          : "Sem conexão. Tente novamente."
      );
      setEntrando(false);
      return;
    }

    const { data: admin } = await supabase.rpc("eh_admin");

    if (!admin) {
      await supabase.auth.signOut();
      setErro("Usuário Não Autorizado");
      setEntrando(false);
      return;
    }

    sessionStorage.setItem("nome", nome);
    router.push("/inicio");
  }

  return (
    <main className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-[#242831] px-5 py-10 text-[#F4F6F9]">

      {/* Iluminação ambiente */}
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#FF702E]/10 blur-[110px]" />

      <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-[#20D68A]/5 blur-[110px]" />

      {/* Conteúdo */}
      <section className="relative z-10 w-full max-w-md">

        {/* Identidade */}
        <header className="mb-8 flex flex-col items-center text-center">

          <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full border border-white/[0.08] bg-gradient-to-br from-[#FF864E] to-[#FF702E] text-5xl font-bold text-[#26150D] shadow-[0_12px_30px_rgba(0,0,0,0.35),0_0_40px_rgba(255,112,46,0.20),inset_2px_2px_5px_rgba(255,255,255,0.30)]">
            $
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            Recebe<span className="text-[#FF702E]">Fácil</span>
          </h1>

          <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#A6AFBD]">
            Cobranças, despesas e empréstimos num só lugar.
          </p>
        </header>

        {/* Painel de acesso */}
        <div className="rounded-[28px] border border-white/[0.07] bg-gradient-to-br from-[#343B47] via-[#2C323D] to-[#252B35] p-6 shadow-[12px_12px_28px_rgba(0,0,0,0.38),-5px_-5px_18px_rgba(255,255,255,0.025),inset_1px_1px_2px_rgba(255,255,255,0.04)] sm:p-8">

          <div className="mb-7">
            <h2 className="text-xl font-bold text-[#F4F6F9]">
              Bem-vindo de volta!
            </h2>

            <p className="mt-2 text-sm text-[#A6AFBD]">
              Acesse sua conta para continuar.
            </p>
          </div>

          <form onSubmit={entrar} className="flex flex-col gap-5">

            {/* Nome */}
            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-[#DCE1E8]">
                Nome
              </span>

              <input
                name="nome"
                placeholder="Seu nome"
                autoComplete="username"
                required
                className="h-13 w-full rounded-xl border border-white/[0.06] bg-[#20252E] px-4 text-base text-white shadow-[inset_4px_4px_9px_rgba(0,0,0,0.35),inset_-2px_-2px_5px_rgba(255,255,255,0.025)] outline-none transition-all placeholder:text-[#788394] focus:border-[#FF702E]/70 focus:ring-2 focus:ring-[#FF702E]/15"
              />
            </label>

            {/* Senha */}
            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-[#DCE1E8]">
                Senha
              </span>

              <div className="relative">
                <input
                  name="senha"
                  type={mostrarSenha ? "text" : "password"}
                  placeholder="Sua senha"
                  autoComplete="current-password"
                  required
                  className="h-13 w-full rounded-xl border border-white/[0.06] bg-[#20252E] px-4 pr-20 text-base text-white shadow-[inset_4px_4px_9px_rgba(0,0,0,0.35),inset_-2px_-2px_5px_rgba(255,255,255,0.025)] outline-none transition-all placeholder:text-[#788394] focus:border-[#FF702E]/70 focus:ring-2 focus:ring-[#FF702E]/15"
                />

                <button
                  type="button"
                  onClick={() => setMostrarSenha(!mostrarSenha)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#39C9DF] hover:text-white"
                >
                  {mostrarSenha ? "Ocultar" : "Mostrar"}
                </button>
              </div>
            </label>

            {/* Erro */}
            {erro && (
              <p
                role="alert"
                className="rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-center text-sm font-semibold text-red-300"
              >
                {erro}
              </p>
            )}

            {/* Entrar */}
            <button
              type="submit"
              disabled={entrando}
              className="mt-2 h-14 w-full rounded-2xl border border-[#FF9A6D]/30 bg-gradient-to-br from-[#FF864E] to-[#FF702E] text-base font-bold text-white shadow-[5px_5px_14px_rgba(0,0,0,0.30),inset_1px_1px_3px_rgba(255,255,255,0.30)] transition-all duration-200 hover:brightness-110 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {entrando ? "Entrando..." : "Entrar"}
            </button>
          </form>

          {/* Separador */}
          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/[0.08]" />
            <span className="text-[10px] font-semibold tracking-[0.15em] text-[#788394]">
              OU
            </span>
            <div className="h-px flex-1 bg-white/[0.08]" />
          </div>

          {/* Simulação */}
          <button
            type="button"
            onClick={() =>
              alert("A simulação vem em uma próxima etapa.")
            }
            className="h-13 w-full rounded-2xl border border-white/[0.07] bg-gradient-to-br from-[#343B47] to-[#252B35] text-sm font-semibold text-[#DCE1E8] shadow-[5px_5px_12px_rgba(0,0,0,0.25),inset_1px_1px_2px_rgba(255,255,255,0.04)] transition-all hover:border-[#39C9DF]/30 hover:text-[#39C9DF] active:translate-y-0.5"
          >
            Ver simulação (sem entrar)
          </button>

        </div>

        {/* Rodapé */}
        <footer className="mt-7 text-center">
          <p className="text-xs text-[#788394]">
            Gestão financeira inteligente
          </p>

          <p className="mt-2 text-[10px] text-[#626D7D]">
            © 2027 RecebeFácil
          </p>
        </footer>

      </section>
    </main>
  );
}
