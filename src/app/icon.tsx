import { desenharIcone } from "@/lib/icone";

export const size = { width: 48, height: 48 };
export const contentType = "image/png";

export default function Icone() {
  return desenharIcone(size.width);
}
