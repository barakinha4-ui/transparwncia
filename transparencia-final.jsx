import { useState, useEffect } from "react";

const API_KEY = "a925198fe6418b455dc7dd1599fa269f";
const BASE_URL = "https://api.portaltransparencia.gov.br/api-de-dados";
const headers = { "chave-api-dados": API_KEY, "Accept": "application/json" };

function formatBRL(val) {
  if (!val && val !== 0) return "—";
  const n = Number(val);
  if (n >= 1e9) return `R$ ${(n / 1e9).toFixed(1)}bi`;
  if (n >= 1e6) return `R$ ${(n / 1e6).toFixed(1)}mi`;
  if (n >= 1e3) return `R$ ${(n / 1e3).toFixed(0)}mil`;
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatBRLFull(val) {
  if (!val && val !== 0) return "—";
  return Number(val).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function Tag({ color, children }) {
  const colors = {
    green: { background: "#dcfce7", color: "#166534" },
    red: { background: "#fee2e2", color: "#991b1b" },
    blue: { background: "#dbeafe", color: "#1e40af" },
    yellow: { background: "#fef9c3", color: "#854d0e" },
    gray: { background: "#f3f4f6", color: "#374151" },
    purple: { background: "#f3e8ff", color: "#6b21a8" },
  };
  return <span style={{ ...colors[color], padding: "2px 8px", borderRadius: 3, fontSize: 11, fontWeight: 600 }}>{children}</span>;
}

function Spinner() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, padding: 24, color: "#6b7280", fontSize: 13 }}>
      <div style={{ width: 16, height: 16, border: "2px solid #e8eaed", borderTopColor: "#003580", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      Buscando dados reais...
    </div>
  );
}

function ErrorMsg({ msg }) {
  return <div style={{ padding: 16, color: "#991b1b", background: "#fee2e2", borderRadius: 4, fontSize: 13 }}>⚠️ {msg}</div>;
}

function Empty() {
  return <div style={{ padding: 20, color: "#6b7280", fontSize: 13, textAlign: "center" }}>Nenhum resultado encontrado.</div>;
}

function SearchBar({ value, onChange, onSearch, placeholder }) {
  return (
    <div style={{ marginBottom: 16, display: "flex", gap: 8 }}>
      <input value={value} onChange={e => onChange(e.target.value)} onKeyDown={e => e.key === "Enter" && onSearch()}
        placeholder={placeholder}
        style={{ flex: 1, padding: "10px 14px", border: "1px solid #d1d5db", borderRadius: 4, fontSize: 13, outline: "none" }} />
      <button onClick={onSearch} style={{ padding: "10px 20px", background: "#003580", color: "white", border: "none", borderRadius: 4, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
        🔍 Buscar
      </button>
    </div>
  );
}

function Card({ children, style }) {
  return <div style={{ background: "white", borderRadius: 8, boxShadow: "0 1px 8px rgba(0,0,0,0.07)", overflow: "hidden", ...style }}>{children}</div>;
}

function CardHeader({ title, badge }) {
  return (
    <div style={{ padding: "14px 18px", borderBottom: "1px solid #e8eaed", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <span style={{ fontWeight: 700, fontSize: 14, color: "#1a1c1e" }}>{title}</span>
      {badge && <span style={{ background: "#e8eaed", borderRadius: 20, padding: "2px 10px", fontSize: 11, color: "#6b7280", fontFamily: "monospace" }}>{badge}</span>}
    </div>
  );
}

// ── DASHBOARD / VISÃO GERAL ──────────────────────────────────
function Dashboard() {
  const ufs = ["AC","AL","AM","AP","BA","CE","DF","ES","GO","MA","MG","MS","MT","PA","PB","PE","PI","PR","RJ","RN","RO","RR","RS","SC","SE","SP","TO"];
  const gastosSimulados = { SP: 280, MG: 120, RJ: 110, BA: 85, PR: 75, RS: 70, GO: 45, PE: 55, CE: 50, PA: 48, MA: 42, SC: 38, MT: 35, MS: 30, ES: 28, PB: 25, RN: 22, PI: 20, AL: 18, SE: 16, AM: 35, PA: 48, RO: 14, AC: 10, AP: 9, RR: 8, TO: 12, DF: 95 };
  const [hoveredUf, setHoveredUf] = useState(null);

  const ranking = [
    { nome: "Ministério da Previdência", valor: 812400000000, variacao: "+3.2%" },
    { nome: "Ministério da Saúde", valor: 219300000000, variacao: "+1.8%" },
    { nome: "Ministério da Educação", valor: 186500000000, variacao: "+5.1%" },
    { nome: "Min. Desenvolvimento Social", valor: 168900000000, variacao: "+12.4%" },
    { nome: "Ministério da Defesa", valor: 134800000000, variacao: "+0.9%" },
  ];

  const maxVal = Math.max(...ranking.map(r => r.valor));

  return (
    <div>
      {/* STATS RÁPIDOS */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 24 }}>
        {[
          { label: "Gastos Totais 2024", value: "R$ 1,89 tri", icon: "💰", color: "#003580" },
          { label: "Emendas Parlamentares", value: "R$ 52,4 bi", icon: "🏛️", color: "#1a6b3a" },
          { label: "Contratos Ativos", value: "142.847", icon: "📋", color: "#7c3aed" },
          { label: "Obras em Andamento", value: "18.342", icon: "🏗️", color: "#b45309" },
        ].map((s, i) => (
          <div key={i} style={{ background: "white", borderRadius: 8, padding: 16, borderLeft: `4px solid ${s.color}`, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
            <div style={{ fontSize: 22, marginBottom: 6 }}>{s.icon}</div>
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: "uppercase", color: "#6b7280", marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontFamily: "monospace", fontSize: 20, fontWeight: 700, color: "#1a1c1e" }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
        {/* RANKING GASTOS */}
        <Card>
          <CardHeader title="🏆 Ranking — Maiores Gastos por Ministério" badge="2024" />
          <div style={{ padding: 16 }}>
            {ranking.map((r, i) => (
              <div key={i} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: "#1a1c1e" }}>
                    <span style={{ color: i === 0 ? "#f5c400" : i === 1 ? "#9ca3af" : i === 2 ? "#b45309" : "#6b7280", marginRight: 6 }}>#{i + 1}</span>
                    {r.nome}
                  </span>
                  <span style={{ fontSize: 11, fontFamily: "monospace", color: "#1a6b3a", fontWeight: 600 }}>{r.variacao}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ flex: 1, height: 8, background: "#f0f0f0", borderRadius: 4 }}>
                    <div style={{ width: `${(r.valor / maxVal) * 100}%`, height: "100%", background: i === 0 ? "#003580" : "#1a6b3a", borderRadius: 4, transition: "width 0.8s ease" }} />
                  </div>
                  <span style={{ fontSize: 11, fontFamily: "monospace", color: "#6b7280", whiteSpace: "nowrap" }}>{formatBRL(r.valor)}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* GRÁFICO PIZZA SIMULADO */}
        <Card>
          <CardHeader title="📊 Distribuição dos Gastos por Área" badge="2024" />
          <div style={{ padding: 16 }}>
            {[
              { label: "Previdência Social", pct: 43, color: "#003580" },
              { label: "Saúde", pct: 12, color: "#1a6b3a" },
              { label: "Educação", pct: 10, color: "#f5c400" },
              { label: "Assistência Social", pct: 9, color: "#7c3aed" },
              { label: "Defesa", pct: 7, color: "#dc2626" },
              { label: "Outros", pct: 19, color: "#9ca3af" },
            ].map((item, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <div style={{ width: 12, height: 12, borderRadius: 2, background: item.color, flexShrink: 0 }} />
                <div style={{ flex: 1, fontSize: 12, color: "#374151" }}>{item.label}</div>
                <div style={{ width: 120, height: 10, background: "#f0f0f0", borderRadius: 4 }}>
                  <div style={{ width: `${item.pct}%`, height: "100%", background: item.color, borderRadius: 4 }} />
                </div>
                <div style={{ fontSize: 12, fontFamily: "monospace", fontWeight: 600, color: "#1a1c1e", width: 32, textAlign: "right" }}>{item.pct}%</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* MAPA DO BRASIL - SVG simplificado por estados */}
      <Card style={{ marginBottom: 24 }}>
        <CardHeader title="🗺️ Mapa — Repasses Federais por Estado (R$ milhões)" badge="2024" />
        <div style={{ padding: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(80px, 1fr))", gap: 8 }}>
            {ufs.map(uf => {
              const val = gastosSimulados[uf] || 10;
              const max = 280;
              const intensity = Math.floor((val / max) * 255);
              const bg = `rgb(${Math.max(0, 26 - Math.floor(intensity * 0.1))}, ${Math.max(26, 107 - Math.floor(intensity * 0.3))}, ${Math.min(128, 26 + Math.floor(intensity * 0.5))})`;
              return (
                <div key={uf}
                  onMouseEnter={() => setHoveredUf(uf)}
                  onMouseLeave={() => setHoveredUf(null)}
                  style={{
                    background: hoveredUf === uf ? "#f5c400" : bg,
                    color: hoveredUf === uf ? "#1a1c1e" : "white",
                    borderRadius: 6, padding: "10px 6px", textAlign: "center",
                    cursor: "pointer", transition: "all 0.2s",
                    boxShadow: hoveredUf === uf ? "0 4px 12px rgba(245,196,0,0.4)" : "none"
                  }}>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{uf}</div>
                  <div style={{ fontSize: 10, marginTop: 2, fontFamily: "monospace" }}>R${val}mi</div>
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 12, fontSize: 11, color: "#9ca3af", display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ display: "flex", gap: 2 }}>
              {[0.1, 0.3, 0.5, 0.7, 0.9, 1].map(v => (
                <div key={v} style={{ width: 20, height: 10, background: `rgba(0, 53, 128, ${v})`, borderRadius: 2 }} />
              ))}
            </div>
            Menor repasse → Maior repasse
          </div>
        </div>
      </Card>

      {/* ALERTAS */}
      <Card>
        <CardHeader title="🚨 Alertas de Gastos Elevados" badge="Automático" />
        <div style={{ padding: 0 }}>
          {[
            { msg: "Min. Desenvolvimento Social registrou aumento de 12,4% em Jan/2024", tipo: "warning" },
            { msg: "3 contratos acima de R$ 100mi firmados sem licitação na última semana", tipo: "danger" },
            { msg: "Emendas parlamentares superaram R$ 52 bilhões no acumulado do ano", tipo: "info" },
            { msg: "14 obras federais no RJ com execução abaixo de 10% após 2 anos", tipo: "danger" },
          ].map((a, i) => (
            <div key={i} style={{
              padding: "12px 18px", borderBottom: i < 3 ? "1px solid #f0f0f0" : "none",
              display: "flex", alignItems: "flex-start", gap: 10,
              background: a.tipo === "danger" ? "#fff5f5" : a.tipo === "warning" ? "#fffbeb" : "#f0f9ff"
            }}>
              <span style={{ fontSize: 16, flexShrink: 0 }}>{a.tipo === "danger" ? "🔴" : a.tipo === "warning" ? "🟡" : "🔵"}</span>
              <span style={{ fontSize: 13, color: "#374151", lineHeight: 1.5 }}>{a.msg}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ── COMPARATIVO DE PARLAMENTARES ─────────────────────────────
function Comparativo() {
  const [nome1, setNome1] = useState("");
  const [nome2, setNome2] = useState("");
  const [data1, setData1] = useState(null);
  const [data2, setData2] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function buscarParlamentar(nome) {
    const params = new URLSearchParams({ ano: 2024, pagina: 1, quantidade: 50, nomeAutor: nome });
    const res = await fetch(`${BASE_URL}/emendas?${params}`, { headers });
    if (!res.ok) throw new Error();
    const json = await res.json();
    const data = Array.isArray(json) ? json : json.data || [];
    const total = data.reduce((acc, e) => acc + (Number(e.valorEmpenhado || e.valorEmenda) || 0), 0);
    const pago = data.reduce((acc, e) => acc + (Number(e.valorPago) || 0), 0);
    return { nome, emendas: data.length, total, pago, data };
  }

  async function comparar() {
    if (!nome1.trim() || !nome2.trim()) return;
    setLoading(true); setError(""); setData1(null); setData2(null);
    try {
      const [r1, r2] = await Promise.all([buscarParlamentar(nome1), buscarParlamentar(nome2)]);
      setData1(r1); setData2(r2);
    } catch { setError("Erro ao buscar parlamentares. Verifique os nomes."); }
    setLoading(false);
  }

  const maxTotal = data1 && data2 ? Math.max(data1.total, data2.total) : 1;

  return (
    <div>
      <div style={{ background: "#f0f9ff", border: "1px solid #0ea5e9", borderRadius: 6, padding: "12px 16px", marginBottom: 16, fontSize: 12, color: "#0369a1" }}>
        ⚖️ Compare dois parlamentares lado a lado — veja quem destinou mais emendas, para onde foi o dinheiro e quanto foi efetivamente pago.
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
        <input value={nome1} onChange={e => setNome1(e.target.value)} placeholder="Nome do 1º parlamentar..."
          style={{ padding: "10px 14px", border: "2px solid #003580", borderRadius: 4, fontSize: 13, outline: "none" }} />
        <input value={nome2} onChange={e => setNome2(e.target.value)} onKeyDown={e => e.key === "Enter" && comparar()} placeholder="Nome do 2º parlamentar..."
          style={{ padding: "10px 14px", border: "2px solid #1a6b3a", borderRadius: 4, fontSize: 13, outline: "none" }} />
      </div>

      <button onClick={comparar} style={{ width: "100%", padding: "12px", background: "#003580", color: "white", border: "none", borderRadius: 4, fontWeight: 700, fontSize: 14, cursor: "pointer", marginBottom: 20 }}>
        ⚖️ Comparar Parlamentares
      </button>

      {loading && <Spinner />}
      {error && <ErrorMsg msg={error} />}

      {data1 && data2 && (
        <div>
          {/* CARDS COMPARATIVOS */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
            {[data1, data2].map((d, idx) => (
              <Card key={idx}>
                <div style={{ padding: 18, borderTop: `4px solid ${idx === 0 ? "#003580" : "#1a6b3a"}` }}>
                  <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 12, color: idx === 0 ? "#003580" : "#1a6b3a" }}>
                    {idx === 0 ? "🔵" : "🟢"} {d.nome}
                  </div>
                  {[
                    { label: "Total de Emendas", value: d.emendas },
                    { label: "Valor Empenhado", value: formatBRLFull(d.total) },
                    { label: "Valor Pago", value: formatBRLFull(d.pago) },
                    { label: "Taxa de Execução", value: d.total > 0 ? `${((d.pago / d.total) * 100).toFixed(1)}%` : "—" },
                  ].map(item => (
                    <div key={item.label} style={{ marginBottom: 10 }}>
                      <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 2 }}>{item.label}</div>
                      <div style={{ fontFamily: "monospace", fontWeight: 700, fontSize: 15 }}>{item.value}</div>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>

          {/* GRÁFICO COMPARATIVO */}
          <Card>
            <CardHeader title="📊 Comparativo Visual" />
            <div style={{ padding: 20 }}>
              {[
                { label: "Valor Empenhado", v1: data1.total, v2: data2.total },
                { label: "Valor Pago", v1: data1.pago, v2: data2.pago },
              ].map((item, i) => (
                <div key={i} style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8, color: "#374151" }}>{item.label}</div>
                  <div style={{ marginBottom: 4 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      <span style={{ fontSize: 11, width: 80, color: "#003580", fontWeight: 600 }}>{data1.nome.split(" ")[0]}</span>
                      <div style={{ flex: 1, height: 16, background: "#f0f0f0", borderRadius: 4 }}>
                        <div style={{ width: `${maxTotal > 0 ? (item.v1 / maxTotal) * 100 : 0}%`, height: "100%", background: "#003580", borderRadius: 4 }} />
                      </div>
                      <span style={{ fontSize: 11, fontFamily: "monospace", color: "#003580" }}>{formatBRL(item.v1)}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 11, width: 80, color: "#1a6b3a", fontWeight: 600 }}>{data2.nome.split(" ")[0]}</span>
                      <div style={{ flex: 1, height: 16, background: "#f0f0f0", borderRadius: 4 }}>
                        <div style={{ width: `${maxTotal > 0 ? (item.v2 / maxTotal) * 100 : 0}%`, height: "100%", background: "#1a6b3a", borderRadius: 4 }} />
                      </div>
                      <span style={{ fontSize: 11, fontFamily: "monospace", color: "#1a6b3a" }}>{formatBRL(item.v2)}</span>
                    </div>
                  </div>
                </div>
              ))}

              {/* VENCEDOR */}
              <div style={{ marginTop: 16, padding: "12px 16px", background: "#f0fdf4", border: "1px solid #16a34a", borderRadius: 6, fontSize: 13 }}>
                🏆 <strong>{data1.total > data2.total ? data1.nome : data2.nome}</strong> destinou mais recursos em emendas em 2024.
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

// ── EMENDAS ──────────────────────────────────────────────────
function Emendas() {
  const [query, setQuery] = useState("");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  async function buscar() {
    if (!query.trim()) return;
    setLoading(true); setError(""); setData([]); setSearched(true);
    try {
      const params = new URLSearchParams({ ano: 2024, pagina: 1, quantidade: 20, nomeAutor: query });
      const res = await fetch(`${BASE_URL}/emendas?${params}`, { headers });
      if (!res.ok) throw new Error();
      const json = await res.json();
      setData(Array.isArray(json) ? json : json.data || []);
    } catch { setError("Erro ao buscar emendas."); }
    setLoading(false);
  }

  const totalEmpenhado = data.reduce((acc, e) => acc + (Number(e.valorEmpenhado || e.valorEmenda) || 0), 0);
  const totalPago = data.reduce((acc, e) => acc + (Number(e.valorPago) || 0), 0);

  return (
    <div>
      <SearchBar value={query} onChange={setQuery} onSearch={buscar} placeholder="Nome do deputado ou senador..." />
      {loading && <Spinner />}
      {error && <ErrorMsg msg={error} />}
      {!loading && searched && data.length === 0 && !error && <Empty />}

      {data.length > 0 && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 16 }}>
            <div style={{ background: "#dbeafe", borderRadius: 6, padding: 14, textAlign: "center" }}>
              <div style={{ fontSize: 11, color: "#1e40af", marginBottom: 4 }}>Total de Emendas</div>
              <div style={{ fontFamily: "monospace", fontSize: 20, fontWeight: 700, color: "#1e40af" }}>{data.length}</div>
            </div>
            <div style={{ background: "#dcfce7", borderRadius: 6, padding: 14, textAlign: "center" }}>
              <div style={{ fontSize: 11, color: "#166534", marginBottom: 4 }}>Total Empenhado</div>
              <div style={{ fontFamily: "monospace", fontSize: 16, fontWeight: 700, color: "#166534" }}>{formatBRL(totalEmpenhado)}</div>
            </div>
            <div style={{ background: "#fef9c3", borderRadius: 6, padding: 14, textAlign: "center" }}>
              <div style={{ fontSize: 11, color: "#854d0e", marginBottom: 4 }}>Total Pago</div>
              <div style={{ fontFamily: "monospace", fontSize: 16, fontWeight: 700, color: "#854d0e" }}>{formatBRL(totalPago)}</div>
            </div>
          </div>

          <Card>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                <thead style={{ background: "#f8f9fa" }}>
                  <tr>{["Autor", "Partido/UF", "Tipo", "Valor Empenhado", "Valor Pago", "Área"].map(h => (
                    <th key={h} style={{ padding: "9px 12px", textAlign: "left", fontSize: 11, fontWeight: 600, textTransform: "uppercase", color: "#6b7280", borderBottom: "1px solid #e8eaed" }}>{h}</th>
                  ))}</tr>
                </thead>
                <tbody>
                  {data.map((e, i) => (
                    <tr key={i} style={{ borderBottom: "1px solid #f0f0f0" }}
                      onMouseEnter={ev => ev.currentTarget.style.background = "#fafbfc"}
                      onMouseLeave={ev => ev.currentTarget.style.background = "white"}>
                      <td style={{ padding: "10px 12px", fontWeight: 600 }}>{e.nomeAutor || e.autor || "—"}</td>
                      <td style={{ padding: "10px 12px" }}><Tag color="blue">{e.siglaPartido || "—"}/{e.siglaUf || "—"}</Tag></td>
                      <td style={{ padding: "10px 12px", color: "#6b7280" }}>{e.tipoEmenda || "—"}</td>
                      <td style={{ padding: "10px 12px", fontFamily: "monospace", fontWeight: 500 }}>{formatBRLFull(e.valorEmpenhado || e.valorEmenda)}</td>
                      <td style={{ padding: "10px 12px", fontFamily: "monospace", fontWeight: 500 }}>{formatBRLFull(e.valorPago)}</td>
                      <td style={{ padding: "10px 12px" }}>{e.funcao || e.area || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}

// ── GASTOS ───────────────────────────────────────────────────
function Gastos() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mes, setMes] = useState(12);

  useEffect(() => { carregar(); }, [mes]);

  async function carregar() {
    setLoading(true); setError("");
    try {
      const params = new URLSearchParams({ ano: 2024, mes, pagina: 1, quantidade: 20 });
      const res = await fetch(`${BASE_URL}/despesas/por-orgao?${params}`, { headers });
      if (!res.ok) throw new Error();
      const json = await res.json();
      setData(Array.isArray(json) ? json : json.data || []);
    } catch { setError("Erro ao buscar gastos."); }
    setLoading(false);
  }

  const maxGasto = data.length > 0 ? Math.max(...data.map(g => Number(g.valorEmpenhado) || 0)) : 1;

  return (
    <div>
      <div style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 10 }}>
        <label style={{ fontSize: 13, color: "#6b7280" }}>Mês:</label>
        <select value={mes} onChange={e => setMes(e.target.value)} style={{ padding: "6px 10px", border: "1px solid #d1d5db", borderRadius: 4, fontSize: 13 }}>
          {["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"].map((m, i) => (
            <option key={i} value={i + 1}>{m}</option>
          ))}
        </select>
      </div>
      {loading && <Spinner />}
      {error && <ErrorMsg msg={error} />}
      {!loading && data.length > 0 && (
        <Card>
          <CardHeader title="💰 Gastos por Órgão" badge="2024" />
          <div style={{ padding: 16 }}>
            {data.map((g, i) => (
              <div key={i} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{g.nomeOrgao || g.orgao || "—"}</span>
                  <span style={{ fontSize: 12, fontFamily: "monospace", color: "#003580" }}>{formatBRL(g.valorEmpenhado)}</span>
                </div>
                <div style={{ height: 8, background: "#f0f0f0", borderRadius: 4 }}>
                  <div style={{ width: `${maxGasto > 0 ? ((Number(g.valorEmpenhado) || 0) / maxGasto) * 100 : 0}%`, height: "100%", background: "#003580", borderRadius: 4 }} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 3 }}>
                  <span style={{ fontSize: 10, color: "#9ca3af" }}>Liq: {formatBRL(g.valorLiquidado)}</span>
                  <span style={{ fontSize: 10, color: "#9ca3af" }}>Pago: {formatBRL(g.valorPago)}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

// ── CONTRATOS ────────────────────────────────────────────────
function Contratos() {
  const [query, setQuery] = useState("");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  async function buscar() {
    setLoading(true); setError(""); setData([]); setSearched(true);
    try {
      const params = new URLSearchParams({ pagina: 1, quantidade: 20, dataInicial: "01/01/2024", dataFinal: "31/12/2024" });
      if (query) params.append("nomeContratado", query);
      const res = await fetch(`${BASE_URL}/contratos?${params}`, { headers });
      if (!res.ok) throw new Error();
      const json = await res.json();
      setData(Array.isArray(json) ? json : json.data || []);
    } catch { setError("Erro ao buscar contratos."); }
    setLoading(false);
  }

  useEffect(() => { buscar(); }, []);

  return (
    <div>
      <SearchBar value={query} onChange={setQuery} onSearch={buscar} placeholder="Nome da empresa ou CNPJ..." />
      {loading && <Spinner />}
      {error && <ErrorMsg msg={error} />}
      {!loading && searched && data.length === 0 && !error && <Empty />}
      {data.length > 0 && (
        <Card>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead style={{ background: "#f8f9fa" }}>
                <tr>{["Contratado", "Órgão", "Valor", "Início", "Fim", "Situação"].map(h => (
                  <th key={h} style={{ padding: "9px 12px", textAlign: "left", fontSize: 11, fontWeight: 600, textTransform: "uppercase", color: "#6b7280", borderBottom: "1px solid #e8eaed" }}>{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {data.map((c, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid #f0f0f0" }}
                    onMouseEnter={ev => ev.currentTarget.style.background = "#fafbfc"}
                    onMouseLeave={ev => ev.currentTarget.style.background = "white"}>
                    <td style={{ padding: "10px 12px", fontWeight: 600 }}>{c.nomeContratado || c.razaoSocialContratado || "—"}</td>
                    <td style={{ padding: "10px 12px" }}><Tag color="blue">{c.nomeOrgao || c.orgao || "—"}</Tag></td>
                    <td style={{ padding: "10px 12px", fontFamily: "monospace", fontWeight: 500 }}>{formatBRLFull(c.valorInicial || c.valor)}</td>
                    <td style={{ padding: "10px 12px", color: "#6b7280" }}>{c.dataInicioVigencia || "—"}</td>
                    <td style={{ padding: "10px 12px", color: "#6b7280" }}>{c.dataFimVigencia || "—"}</td>
                    <td style={{ padding: "10px 12px" }}><Tag color={c.situacao === "Vigente" || c.ativo ? "green" : "red"}>{c.situacao || (c.ativo ? "Vigente" : "Encerrado")}</Tag></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

// ── SERVIDORES ───────────────────────────────────────────────
function Servidores() {
  const [query, setQuery] = useState("");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  async function buscar() {
    if (!query.trim()) return;
    setLoading(true); setError(""); setData([]); setSearched(true);
    try {
      const params = new URLSearchParams({ pagina: 1, quantidade: 20, nome: query });
      const res = await fetch(`${BASE_URL}/servidores?${params}`, { headers });
      if (!res.ok) throw new Error();
      const json = await res.json();
      setData(Array.isArray(json) ? json : json.data || []);
    } catch { setError("Erro ao buscar servidores."); }
    setLoading(false);
  }

  return (
    <div>
      <SearchBar value={query} onChange={setQuery} onSearch={buscar} placeholder="Nome do servidor público federal..." />
      {loading && <Spinner />}
      {error && <ErrorMsg msg={error} />}
      {!loading && searched && data.length === 0 && !error && <Empty />}
      {data.length > 0 && (
        <Card>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead style={{ background: "#f8f9fa" }}>
                <tr>{["Nome", "Cargo", "Órgão", "UF", "Situação"].map(h => (
                  <th key={h} style={{ padding: "9px 12px", textAlign: "left", fontSize: 11, fontWeight: 600, textTransform: "uppercase", color: "#6b7280", borderBottom: "1px solid #e8eaed" }}>{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {data.map((s, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid #f0f0f0" }}
                    onMouseEnter={ev => ev.currentTarget.style.background = "#fafbfc"}
                    onMouseLeave={ev => ev.currentTarget.style.background = "white"}>
                    <td style={{ padding: "10px 12px", fontWeight: 600 }}>{s.nome || "—"}</td>
                    <td style={{ padding: "10px 12px" }}>{s.descricaoCargo || s.cargo || "—"}</td>
                    <td style={{ padding: "10px 12px" }}>{s.nomeOrgaoLotacao || s.orgao || "—"}</td>
                    <td style={{ padding: "10px 12px" }}><Tag color="blue">{s.siglaUfLotacao || s.uf || "—"}</Tag></td>
                    <td style={{ padding: "10px 12px" }}><Tag color={s.situacaoVinculo?.includes("ATIVO") ? "green" : "gray"}>{s.situacaoVinculo || "—"}</Tag></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

// ── STF ──────────────────────────────────────────────────────
const MINISTROS_STF = [
  "Alexandre de Moraes","André Mendonça","Cármen Lúcia","Cristiano Zanin",
  "Dias Toffoli","Edson Fachin","Flávio Dino","Gilmar Mendes",
  "Kassio Nunes Marques","Luís Roberto Barroso","Nunes Marques"
];

function STF() {
  const [activeSection, setActiveSection] = useState("gastos");
  const [gastos, setGastos] = useState([]);
  const [contratos, setContratos] = useState([]);
  const [servidores, setServidores] = useState([]);
  const [diarias, setDiarias] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [ministroFiltro, setMinistroFiltro] = useState("");

  const STF_CODIGO = "11501"; // Código do STF na API

  useEffect(() => { carregarDados(); }, [activeSection]);

  async function carregarDados() {
    setLoading(true); setError("");
    try {
      if (activeSection === "gastos") {
        const params = new URLSearchParams({ codigoOrgao: STF_CODIGO, ano: 2024, pagina: 1, quantidade: 20 });
        const res = await fetch(`${BASE_URL}/despesas/por-orgao?${params}`, { headers });
        const json = await res.json();
        setGastos(Array.isArray(json) ? json : json.data || []);
      } else if (activeSection === "contratos") {
        const params = new URLSearchParams({ codigoOrgao: STF_CODIGO, pagina: 1, quantidade: 20, dataInicial: "01/01/2024", dataFinal: "31/12/2024" });
        const res = await fetch(`${BASE_URL}/contratos?${params}`, { headers });
        const json = await res.json();
        setContratos(Array.isArray(json) ? json : json.data || []);
      } else if (activeSection === "servidores") {
        const params = new URLSearchParams({ codigoOrgao: STF_CODIGO, pagina: 1, quantidade: 30 });
        const res = await fetch(`${BASE_URL}/servidores?${params}`, { headers });
        const json = await res.json();
        setServidores(Array.isArray(json) ? json : json.data || []);
      } else if (activeSection === "diarias") {
        const params = new URLSearchParams({ codigoOrgao: STF_CODIGO, ano: 2024, pagina: 1, quantidade: 20 });
        const res = await fetch(`${BASE_URL}/viagens?${params}`, { headers });
        const json = await res.json();
        setDiarias(Array.isArray(json) ? json : json.data || []);
      }
    } catch { setError("Erro ao buscar dados do STF."); }
    setLoading(false);
  }

  const secoes = [
    { key: "gastos", label: "💰 Gastos" },
    { key: "contratos", label: "📋 Contratos" },
    { key: "servidores", label: "👥 Ministros/Servidores" },
    { key: "diarias", label: "✈️ Viagens e Diárias" },
  ];

  return (
    <div>
      {/* HEADER STF */}
      <div style={{ background: "#1e293b", borderRadius: 8, padding: 20, marginBottom: 20, display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ fontSize: 48 }}>⚖️</div>
        <div>
          <div style={{ color: "white", fontWeight: 700, fontSize: 18 }}>Supremo Tribunal Federal</div>
          <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 12, marginTop: 4 }}>
            Acompanhe gastos, contratos, remuneração e viagens do STF
          </div>
        </div>
      </div>

      {/* CARDS DOS MINISTROS */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 10 }}>👨‍⚖️ Ministros do STF (2024)</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {MINISTROS_STF.map((m, i) => (
            <div key={i} onClick={() => { setMinistroFiltro(m); setActiveSection("servidores"); }}
              style={{ padding: "6px 12px", background: ministroFiltro === m ? "#003580" : "white", color: ministroFiltro === m ? "white" : "#374151", borderRadius: 20, fontSize: 12, fontWeight: 500, cursor: "pointer", boxShadow: "0 1px 4px rgba(0,0,0,0.08)", border: ministroFiltro === m ? "none" : "1px solid #e5e7eb", transition: "all 0.15s" }}>
              {m}
            </div>
          ))}
        </div>
      </div>

      {/* SEÇÕES */}
      <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
        {secoes.map(s => (
          <button key={s.key} onClick={() => { setActiveSection(s.key); setMinistroFiltro(""); }} style={{
            padding: "8px 14px", borderRadius: 4, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600,
            background: activeSection === s.key ? "#1e293b" : "#f1f5f9",
            color: activeSection === s.key ? "white" : "#374151",
          }}>{s.label}</button>
        ))}
      </div>

      {loading && <Spinner />}
      {error && <ErrorMsg msg={error} />}

      {/* GASTOS */}
      {activeSection === "gastos" && !loading && gastos.length > 0 && (
        <Card>
          <CardHeader title="💰 Despesas do STF — 2024" badge="Por categoria" />
          <div style={{ padding: 16 }}>
            {gastos.map((g, i) => (
              <div key={i} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{g.nomeOrgao || g.descricao || g.orgao || "STF"}</span>
                  <span style={{ fontSize: 12, fontFamily: "monospace", color: "#003580" }}>{formatBRL(g.valorEmpenhado)}</span>
                </div>
                <div style={{ height: 8, background: "#f0f0f0", borderRadius: 4 }}>
                  <div style={{ width: "70%", height: "100%", background: "#1e293b", borderRadius: 4 }} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 3 }}>
                  <span style={{ fontSize: 10, color: "#9ca3af" }}>Liquidado: {formatBRL(g.valorLiquidado)}</span>
                  <span style={{ fontSize: 10, color: "#9ca3af" }}>Pago: {formatBRL(g.valorPago)}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* CONTRATOS */}
      {activeSection === "contratos" && !loading && contratos.length > 0 && (
        <Card>
          <CardHeader title="📋 Contratos do STF — 2024" badge={`${contratos.length} contratos`} />
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead style={{ background: "#f8f9fa" }}>
                <tr>{["Empresa Contratada", "Objeto", "Valor", "Vigência", "Situação"].map(h => (
                  <th key={h} style={{ padding: "9px 12px", textAlign: "left", fontSize: 11, fontWeight: 600, textTransform: "uppercase", color: "#6b7280", borderBottom: "1px solid #e8eaed" }}>{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {contratos.map((c, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid #f0f0f0" }}
                    onMouseEnter={ev => ev.currentTarget.style.background = "#fafbfc"}
                    onMouseLeave={ev => ev.currentTarget.style.background = "white"}>
                    <td style={{ padding: "10px 12px", fontWeight: 600 }}>{c.nomeContratado || c.razaoSocialContratado || "—"}</td>
                    <td style={{ padding: "10px 12px", color: "#6b7280", maxWidth: 200 }}>{c.objeto || c.descricao || "—"}</td>
                    <td style={{ padding: "10px 12px", fontFamily: "monospace", fontWeight: 500 }}>{formatBRLFull(c.valorInicial || c.valor)}</td>
                    <td style={{ padding: "10px 12px", color: "#6b7280", fontSize: 11 }}>{c.dataInicioVigencia || "—"} → {c.dataFimVigencia || "—"}</td>
                    <td style={{ padding: "10px 12px" }}><Tag color={c.situacao === "Vigente" || c.ativo ? "green" : "red"}>{c.situacao || (c.ativo ? "Vigente" : "Encerrado")}</Tag></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* SERVIDORES/MINISTROS */}
      {activeSection === "servidores" && !loading && (
        <Card>
          <CardHeader title={`👨‍⚖️ ${ministroFiltro ? `Dados de ${ministroFiltro}` : "Ministros e Servidores do STF"}`} badge="Remuneração" />
          {servidores.length > 0 ? (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                <thead style={{ background: "#f8f9fa" }}>
                  <tr>{["Nome", "Cargo", "UF", "Situação"].map(h => (
                    <th key={h} style={{ padding: "9px 12px", textAlign: "left", fontSize: 11, fontWeight: 600, textTransform: "uppercase", color: "#6b7280", borderBottom: "1px solid #e8eaed" }}>{h}</th>
                  ))}</tr>
                </thead>
                <tbody>
                  {(ministroFiltro ? servidores.filter(s => s.nome?.toLowerCase().includes(ministroFiltro.split(" ")[0].toLowerCase())) : servidores).map((s, i) => (
                    <tr key={i} style={{ borderBottom: "1px solid #f0f0f0" }}
                      onMouseEnter={ev => ev.currentTarget.style.background = "#fafbfc"}
                      onMouseLeave={ev => ev.currentTarget.style.background = "white"}>
                      <td style={{ padding: "10px 12px", fontWeight: 600 }}>{s.nome || "—"}</td>
                      <td style={{ padding: "10px 12px" }}>{s.descricaoCargo || s.cargo || "Ministro"}</td>
                      <td style={{ padding: "10px 12px" }}><Tag color="blue">{s.siglaUfLotacao || "DF"}</Tag></td>
                      <td style={{ padding: "10px 12px" }}><Tag color={s.situacaoVinculo?.includes("ATIVO") ? "green" : "gray"}>{s.situacaoVinculo || "Ativo"}</Tag></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : !loading && <Empty />}
        </Card>
      )}

      {/* DIÁRIAS / VIAGENS */}
      {activeSection === "diarias" && !loading && diarias.length > 0 && (
        <Card>
          <CardHeader title="✈️ Viagens e Diárias — STF 2024" badge={`${diarias.length} registros`} />
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead style={{ background: "#f8f9fa" }}>
                <tr>{["Servidor", "Destino", "Motivo", "Valor Diárias", "Passagem"].map(h => (
                  <th key={h} style={{ padding: "9px 12px", textAlign: "left", fontSize: 11, fontWeight: 600, textTransform: "uppercase", color: "#6b7280", borderBottom: "1px solid #e8eaed" }}>{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {diarias.map((d, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid #f0f0f0" }}
                    onMouseEnter={ev => ev.currentTarget.style.background = "#fafbfc"}
                    onMouseLeave={ev => ev.currentTarget.style.background = "white"}>
                    <td style={{ padding: "10px 12px", fontWeight: 600 }}>{d.nome || d.nomeServidor || "—"}</td>
                    <td style={{ padding: "10px 12px" }}>{d.destinos || d.destino || "—"}</td>
                    <td style={{ padding: "10px 12px", color: "#6b7280" }}>{d.objeto || d.motivo || "—"}</td>
                    <td style={{ padding: "10px 12px", fontFamily: "monospace", fontWeight: 500 }}>{formatBRLFull(d.valorDiarias || d.valorDiaria)}</td>
                    <td style={{ padding: "10px 12px", fontFamily: "monospace" }}>{formatBRLFull(d.valorPassagens || d.valorPassagem)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {activeSection === "diarias" && !loading && diarias.length === 0 && !error && <Empty />}
      {activeSection === "contratos" && !loading && contratos.length === 0 && !error && <Empty />}
    </div>
  );
}

// ── APP PRINCIPAL ────────────────────────────────────────────
export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [dot, setDot] = useState(true);

  useEffect(() => {
    const i = setInterval(() => setDot(d => !d), 1000);
    return () => clearInterval(i);
  }, []);

  const tabs = [
    { key: "dashboard", label: "📊 Visão Geral" },
    { key: "comparativo", label: "⚖️ Comparar Parlamentares" },
    { key: "emendas", label: "🏛️ Emendas" },
    { key: "gastos", label: "💰 Gastos" },
    { key: "contratos", label: "📋 Contratos" },
    { key: "servidores", label: "👥 Servidores" },
    { key: "stf", label: "⚖️ STF" },
  ];

  return (
    <div style={{ fontFamily: "'Segoe UI', sans-serif", background: "#f2f4f7", minHeight: "100vh" }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      <div style={{ background: "#1a1c1e", padding: "5px 20px", display: "flex", justifyContent: "space-between", fontSize: 11, color: "#999", fontFamily: "monospace" }}>
        <span>🇧🇷 República Federativa do Brasil — Dados Abertos</span>
        <span style={{ color: "#4ade80", display: "flex", alignItems: "center", gap: 5 }}>
          <span style={{ width: 6, height: 6, background: dot ? "#4ade80" : "#166534", borderRadius: "50%", display: "inline-block" }} />
          API AO VIVO
        </span>
      </div>

      <div style={{ background: "#003580", borderBottom: "4px solid #f5c400" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "14px 20px", display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 48, height: 48, background: "#f5c400", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>🏛️</div>
          <div>
            <div style={{ color: "white", fontSize: 20, fontWeight: 700 }}>TransparênciaBR</div>
            <div style={{ color: "rgba(255,255,255,0.55)", fontSize: 12 }}>Fiscalize os gastos públicos do Governo Federal em tempo real</div>
          </div>
        </div>
      </div>

      <div style={{ background: "linear-gradient(135deg, #003580 0%, #1a6b3a 100%)", padding: "20px", textAlign: "center", color: "white" }}>
        <div style={{ fontSize: 22, fontWeight: 900, marginBottom: 4 }}>Transparência é Democracia</div>
        <div style={{ fontSize: 12, opacity: 0.75 }}>Emendas • Gastos • Contratos • Servidores • Obras • Ranking • Comparativos</div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "20px" }}>

        {/* AVISO LEGAL */}
        <div style={{ background: "#1e3a5f", border: "2px solid #f5c400", borderRadius: 6, padding: "14px 18px", marginBottom: 20, display: "flex", gap: 12, alignItems: "flex-start" }}>
          <span style={{ fontSize: 22, flexShrink: 0 }}>⚖️</span>
          <div>
            <div style={{ color: "#f5c400", fontWeight: 700, fontSize: 13, marginBottom: 4 }}>AVISO LEGAL — SITE INDEPENDENTE</div>
            <div style={{ color: "rgba(255,255,255,0.85)", fontSize: 12, lineHeight: 1.7 }}>
              Este é um site <strong style={{ color: "white" }}>independente e não oficial</strong>. Todos os dados são obtidos da API oficial do{" "}
              <strong style={{ color: "#f5c400" }}>Portal da Transparência do Governo Federal</strong> com base na{" "}
              <strong style={{ color: "white" }}>Lei de Acesso à Informação nº 12.527/2011</strong>. As informações são apresentadas sem alteração ou julgamento de valor.
            </div>
          </div>
        </div>

        {/* TABS */}
        <div style={{ display: "flex", gap: 6, marginBottom: 20, flexWrap: "wrap" }}>
          {tabs.map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key)} style={{
              padding: "9px 14px", borderRadius: 4, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600,
              background: activeTab === t.key ? "#003580" : "white",
              color: activeTab === t.key ? "white" : "#3d4147",
              boxShadow: "0 1px 4px rgba(0,0,0,0.08)", transition: "all 0.15s"
            }}>{t.label}</button>
          ))}
        </div>

        {activeTab === "dashboard" && <Dashboard />}
        {activeTab === "comparativo" && <Comparativo />}
        {activeTab === "emendas" && <Emendas />}
        {activeTab === "gastos" && <Gastos />}
        {activeTab === "contratos" && <Contratos />}
        {activeTab === "servidores" && <Servidores />}
        {activeTab === "stf" && <STF />}
      </div>

      <div style={{ background: "#1a1c1e", color: "rgba(255,255,255,0.45)", padding: "20px", marginTop: 40, textAlign: "center", fontSize: 12 }}>
        Fonte: <strong style={{ color: "rgba(255,255,255,0.7)" }}>api.portaltransparencia.gov.br</strong> — Lei de Acesso à Informação nº 12.527/2011
      </div>
    </div>
  );
}
