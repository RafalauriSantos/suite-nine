import type { MetadataRoute } from "next";

// permite "Adicionar à tela inicial" no celular e abrir como app
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Suite Nine",
    short_name: "Suite Nine",
    description: "Reservas e pagamentos para hotéis",
    lang: "pt-BR",
    start_url: "/quartos",
    display: "standalone",
    background_color: "#f6f8f8",
    theme_color: "#0b2b28",
    icons: ["192", "512"].map((lado) => ({ src: `/icone/${lado}`, sizes: `${lado}x${lado}`, type: "image/png", purpose: "any" })),
  };
}
