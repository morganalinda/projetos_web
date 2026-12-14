const TOTAL_VAGAS = 20;

const PRECOS = {
  carro: { nome: "Carro", fixo: 12, extra: 3 },
  moto: { nome: "Moto", fixo: 7, extra: 2 },
  caminhao: { nome: "Caminhão", fixo: 25, extra: 5 }
};

let registros = [];
let faturamento = 0;
let saidas = 0;

const form = document.getElementById("formVaga");
const placaInput = document.getElementById("placa");
const tipoSelect = document.getElementById("tipo");
const vagaSelect = document.getElementById("vaga");
const horasInput = document.getElementById("horas");
const btnReset = document.getElementById("btnReset");

const prevFixo = document.getElementById("prevFixo");
const prevExtra = document.getElementById("prevExtra");
const prevTotal = document.getElementById("prevTotal");

const vagasLivresEl = document.getElementById("vagasLivres");
const vagasTotalEl = document.getElementById("vagasTotal");
const veiculosGuardadosEl = document.getElementById("veiculosGuardados");
const tiposResumoEl = document.getElementById("tiposResumo");
const valoresObtidosEl = document.getElementById("valoresObtidos");
const saidasResumoEl = document.getElementById("saidasResumo");

const listaVagasEl = document.getElementById("listaVagas");
const tabelaCorpoEl = document.getElementById("tabelaCorpo");

function moeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function calcular(tipo, horas) {
  const regra = PRECOS[tipo] || PRECOS.carro;
  const h = Math.max(0.5, Number(horas) || 0.5);
  const horasExtras = h > 2 ? Number((h - 2).toFixed(2)) : 0;
  const valorExtra = Number((horasExtras * regra.extra).toFixed(2));
  const total = Number((regra.fixo + valorExtra).toFixed(2));
  return { fixo: regra.fixo, horasExtras, valorExtra, total };
}

function atualizarPrevia() {
  const calc = calcular(tipoSelect.value, horasInput.value);
  prevFixo.textContent = moeda(calc.fixo);
  prevExtra.textContent = `${calc.horasExtras}h (${moeda(calc.valorExtra)})`;
  prevTotal.textContent = moeda(calc.total);
}

function atualizarSelect() {
  const ocupadas = new Set(
    registros.filter((r) => r.estado === "no_patio").map((r) => r.vaga)
  );

  vagaSelect.innerHTML = "";
  for (let i = 1; i <= TOTAL_VAGAS; i++) {
    if (!ocupadas.has(i)) {
      const opt = document.createElement("option");
      opt.value = String(i);
      opt.textContent = `Vaga ${String(i).padStart(2, "0")}`;
      vagaSelect.appendChild(opt);
    }
  }

  if (vagaSelect.options.length === 0) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "Sem vagas livres";
    vagaSelect.appendChild(opt);
    vagaSelect.disabled = true;
  } else {
    vagaSelect.disabled = false;
  }
}

function atualizarContadores() {
  const ativos = registros.filter((r) => r.estado === "no_patio");
  const livres = TOTAL_VAGAS - ativos.length;

  const carros = ativos.filter((r) => r.tipo === "carro").length;
  const motos = ativos.filter((r) => r.tipo === "moto").length;
  const caminhoes = ativos.filter((r) => r.tipo === "caminhao").length;

  vagasLivresEl.textContent = String(livres);
  vagasTotalEl.textContent = `de ${TOTAL_VAGAS} vagas`;
  veiculosGuardadosEl.textContent = String(ativos.length);
  tiposResumoEl.textContent = `Carro: ${carros} · Moto: ${motos} · Caminhão: ${caminhoes}`;
  valoresObtidosEl.textContent = moeda(faturamento);
  saidasResumoEl.textContent = `${saidas} ${saidas === 1 ? "saída" : "saídas"}`;
}

function atualizarVagas() {
  const mapa = new Map();
  registros
    .filter((r) => r.estado === "no_patio")
    .forEach((r) => mapa.set(r.vaga, r));

  listaVagasEl.innerHTML = "";

  for (let i = 1; i <= TOTAL_VAGAS; i++) {
    const ocupado = mapa.get(i);
    const div = document.createElement("div");

    if (ocupado) {
      div.className = `vaga-item ocupada ${ocupado.tipo}`;
      div.title = "Clique para finalizar e cobrar";
      div.innerHTML = `
        <strong>#${String(i).padStart(2, "0")} · ${PRECOS[ocupado.tipo].nome}</strong>
        <span>${ocupado.placa}</span>
        <small>${ocupado.horas}h — ${moeda(ocupado.valor)}</small>
      `;
      div.addEventListener("click", () => cobrarSaida(ocupado.id));
    } else {
      div.className = "vaga-item";
      div.innerHTML = `
        <strong>#${String(i).padStart(2, "0")}</strong>
        <span>Livre</span>
        <small>Disponível</small>
      `;
    }

    listaVagasEl.appendChild(div);
  }
}

function atualizarTabela() {
  if (registros.length === 0) {
    tabelaCorpoEl.innerHTML = `
      <tr>
        <td colspan="7" class="vazio">Nenhum veículo registrado ainda.</td>
      </tr>
    `;
    return;
  }

  tabelaCorpoEl.innerHTML = registros
    .map((r) => {
      const ativo = r.estado === "no_patio";
      return `
        <tr>
          <td>#${String(r.vaga).padStart(2, "0")}</td>
          <td>${r.placa}</td>
          <td>${PRECOS[r.tipo].nome}</td>
          <td>${r.horas}h</td>
          <td><strong>${moeda(r.valor)}</strong></td>
          <td>${ativo ? "No pátio" : "Finalizado"}</td>
          <td>${
            ativo
              ? `<button type="button" class="btn-cobrar" onclick="cobrarSaida('${r.id}')">Cobrar</button>`
              : "Pago"
          }</td>
        </tr>
      `;
    })
    .join("");
}

function cobrarSaida(id) {
  const item = registros.find((r) => r.id === id);
  if (!item || item.estado !== "no_patio") return;

  item.estado = "finalizado";
  faturamento = Number((faturamento + item.valor).toFixed(2));
  saidas += 1;
  render();
}

window.cobrarSaida = cobrarSaida;

form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (vagaSelect.disabled || !vagaSelect.value) {
    alert("Todas as vagas estão ocupadas!");
    return;
  }

  const placa = placaInput.value.trim().toUpperCase();
  if (!placa) return;

  const tipo = tipoSelect.value;
  const vaga = Number(vagaSelect.value);
  const horas = Number(horasInput.value) || 0.5;
  const calc = calcular(tipo, horas);

  registros.unshift({
    id: String(Date.now()) + Math.random().toString(16).slice(2, 5),
    placa,
    tipo,
    vaga,
    horas,
    valor: calc.total,
    estado: "no_patio"
  });

  placaInput.value = "";
  render();
});

btnReset.addEventListener("click", () => {
  registros = [];
  faturamento = 0;
  saidas = 0;
  render();
});

tipoSelect.addEventListener("change", atualizarPrevia);
horasInput.addEventListener("input", atualizarPrevia);

function render() {
  atualizarPrevia();
  atualizarSelect();
  atualizarContadores();
  atualizarVagas();
  atualizarTabela();
}

render();