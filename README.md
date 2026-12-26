# Consultor de Preços — Puppeteer (Excel `.xlsx`)

Projeto em **Node.js + Puppeteer** que consulta o preço de um ou mais produtos nas principais lojas brasileiras e gera automaticamente uma planilha **Excel (`.xlsx`)** ordenada do **mais barato ao mais caro**, com descrição e link clicável para cada oferta.

## Lojas incluídas
- **Amazon Brasil** (`amazon.com.br`) — ✅ testada e funcionando
- **KaBuM!** (`kabum.com.br`) — ✅ testada e funcionando
- **Mercado Livre** (`mercadolivre.com.br`) — ⚠️ pode exigir login/verificação de conta em navegação automatizada
- **Magazine Luiza** (`magazineluiza.com.br`) — ⚠️ pode retornar HTTP 403 em modo headless

*(Arquitetura modular em `src/stores/` — fácil de adicionar ou atualizar lojas.)*

---

## Como instalar e consultar

```powershell
git clone https://github.com/TonMoreira/consultor-precos-puppeteer.git
cd consultor-precos-puppeteer
npm install
```

### Opção A — Vários produtos via `src/produtos.js`
Edite a lista em `src/produtos.js` e execute:
```powershell
npm start
```

### Opção B — Um produto direto pelo terminal
```powershell
npm start -- "Mouse Logitech G203"
```

### Opção C — Modo visível (ver o navegador executando)
```powershell
npm run start:visible
```

---

## Resultado em Excel (`.xlsx`)

A planilha é salva na pasta `output/` com duas abas:
- **`Comparativo de Preços`**: ranking do **mais barato ao mais caro**, destaque verde no menor preço, formato `R$ #,##0.00`, descrição, **link clicável (`Abrir oferta`)** e filtros automáticos.
- **`Resumo por Loja`**: quantidade de ofertas, menor e maior preço por loja.

---

## Exemplo real de execução

```text
>>> Buscando: "Mouse Logitech G203"
    [Mercado Livre] Aviso: a loja redirecionou para verificação/login de conta.
    [Mercado Livre] 0 oferta(s) encontrada(s).
    [Amazon Brasil] 8 oferta(s) encontrada(s).
    [Magazine Luiza] Aviso: acesso bloqueado pela loja (HTTP 403).
    [Magazine Luiza] 0 oferta(s) encontrada(s).
    [KaBuM!] 8 oferta(s) encontrada(s).

Total de ofertas válidas (sem duplicatas): 15
Top 5 mais baratos:
  1. R$ 106,66 — [Amazon Brasil] Mouse Gamer Logitech G203 LIGHTSYNC RGB... - Preto
  2. R$ 108,51 — [Amazon Brasil] Mouse Gamer Logitech G203 LIGHTSYNC RGB... - Branco
  3. R$ 109,99 — [KaBuM!] Mouse Gamer Logitech G203 LIGHTSYNC RGB..., Branco
  4. R$ 109,99 — [KaBuM!] Mouse Gamer Logitech G203 LIGHTSYNC RGB..., Azul
  5. R$ 119,99 — [KaBuM!] Mouse Gamer Logitech G203 LIGHTSYNC RGB..., Preto
```

---

> **Aviso:** projeto destinado exclusivamente a uso pessoal/educacional e consulta pontual de preços. Respeite os termos de uso de cada plataforma.
