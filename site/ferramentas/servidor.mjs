// Serve a pasta do site só para esta máquina: as cenas 3D são módulos, e módulo não carrega de file://.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";

const TIPOS = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".json": "application/json", ".mp4": "video/mp4", ".webm": "video/webm" };
export const GRAFICOS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];

export async function servir(site) {
  const servidor = createServer(async (pedido, resposta) => {
    let caminho = path.join(site, decodeURIComponent(new URL(pedido.url, "http://x").pathname));
    if (caminho.endsWith("/") || !path.extname(caminho)) caminho = path.join(caminho, "index.html");
    try {
      const corpo = await readFile(caminho);
      resposta.writeHead(200, { "content-type": TIPOS[path.extname(caminho)] ?? "application/octet-stream" }).end(corpo);
    } catch { resposta.writeHead(404).end(); }
  });
  await new Promise((pronto) => servidor.listen(0, "127.0.0.1", pronto));
  return { servidor, raiz: `http://127.0.0.1:${servidor.address().port}/` };
}
