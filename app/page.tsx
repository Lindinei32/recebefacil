"use client";

import { useRouter } from "next/navigation";

export default function Login() {
  const router = useRouter();

  // Dados fictícios: qualquer nome e senha entram
  function entrar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const nome = new FormData(evento.currentTarget).get("nome");
    sessionStorage.setItem("nome", String(nome).trim());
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
        <button type="submit" className="botao botao-laranja mt-2">Entrar</button>
      </form>

      <button type="button" className="botao botao-escuro" onClick={() => alert("A simulação vem em uma próxima etapa.")}>
        Ver simulação (sem entrar)
      </button>
    </main>
  );
}
