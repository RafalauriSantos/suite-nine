"use client";

import { useState, type InputHTMLAttributes } from "react";

/** Campo de senha com botão para mostrar o que foi digitado. */
export function CampoSenha({ className = "", ...campo }: InputHTMLAttributes<HTMLInputElement>) {
  const [visivel, setVisivel] = useState(false);
  return (
    <span className="relative flex w-full">
      <input {...campo} type={visivel ? "text" : "password"} autoCapitalize="none" spellCheck={false} className={`${className} w-full pr-12`} />
      <button
        type="button"
        onClick={() => setVisivel(!visivel)}
        aria-label={visivel ? "Esconder senha" : "Mostrar senha"}
        aria-pressed={visivel}
        className="absolute inset-y-0 right-0 flex w-12 cursor-pointer items-center justify-center text-[#4c5a55]"
      >
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
          {visivel && <path d="M4 4l16 16" />}
        </svg>
      </button>
    </span>
  );
}
