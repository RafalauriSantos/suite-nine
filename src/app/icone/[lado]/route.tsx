import { desenharIcone } from "@/lib/icone";

const LADOS = ["192", "512"];

export const generateStaticParams = () => LADOS.map((lado) => ({ lado }));

export async function GET(_pedido: Request, { params }: RouteContext<"/icone/[lado]">) {
  const { lado } = await params;
  return LADOS.includes(lado) ? desenharIcone(Number(lado)) : new Response("Não encontrado", { status: 404 });
}
