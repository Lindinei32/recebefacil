"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";

export default function Login() {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [entrando, setEntrando] = useState(false);

  async function entrar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    const nome = String(dados.get("nome")).trim();
    const senha = String(dados.get("senha"));
    setErro("");
    setEntrando(true);

    // O Supabase exige e-mail: o app completa por trás
    const { error } = await supabase.auth.signInWithPassword({
      email: `${nome.toLowerCase()}@example.com`,
      password: senha,
    });

    if (error) {
      setErro(error.status === 400 ? "Usuário Não Autorizado" : "Sem conexão. Tente novamente.");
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
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-5 p-5">
      <header className="mb-3 flex flex-col items-center gap-3 text-center">
        <div className="flex h-22 w-22 items-center justify-center rounded-full bg-linear-to-br from-[#ff9548] to-[#ff4a12] text-4xl font-bold text-[#210d04] shadow-[0_0_44px_rgba(255,90,30,0.65)]">
          $
        </div>
        <h1 className="text-3xl font-bold">RecebeFácil</h1>
        <p className="text-sm text-gray-400">Cobranças, despesas e empréstimos num só lugar</p>
      </header>

      <form onSubmit={entrar} className="flex flex-col gap-4">
        <label className="flex flex-col gap-2 text-sm">
          Nome
          <input name="nome" className="campo" placeholder="Seu nome" autoComplete="username" required />
        </label>
        <label className="flex flex-col gap-2 text-sm">
          Senha
          <input name="senha" type="password" className="campo" placeholder="Sua senha" autoComplete="current-password" required />
        </label>
        {erro && <p role="alert" className="text-center text-sm font-bold text-red-400">{erro}</p>}
        <button type="submit" disabled={entrando} className="botao botao-laranja mt-2">
          {entrando ? "Entrando..." : "Entrar"}
        </button>
      </form>

      <button type="button" className="botao botao-escuro" onClick={() => alert("A simulação vem em uma próxima etapa.")}>
        Ver simulação (sem entrar)
      </button>
    </main>
  );
}
