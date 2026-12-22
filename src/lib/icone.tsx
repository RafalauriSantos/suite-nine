import { ImageResponse } from "next/og";

/** O ícone do app (o mesmo prédio da marca), desenhado no tamanho pedido. */
export function desenharIcone(lado: number) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0f766e" }}>
        <svg width={lado} height={lado} viewBox="0 0 36 36">
          <path d="M11 27V10h14v17M15 15h2M19 15h2M15 19h2M19 19h2M16 27v-4h4v4" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>
    ),
    { width: lado, height: lado },
  );
}
