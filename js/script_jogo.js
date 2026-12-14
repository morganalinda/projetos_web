// =========================================================
// FUNCIONALIDADE 1: JOGO DE ADIVINHAÇÃO COM DIFICULDADES
// =========================================================
const CONFIG_DIFICULDADE = {
  facil: { maxNumero: 20, maxTentativas: 6, rotulo: 'fácil', nivel: '01.' },
  medio: { maxNumero: 50, maxTentativas: 7, rotulo: 'médio', nivel: '02.' },
  dificil: { maxNumero: 100, maxTentativas: 8, rotulo: 'difícil', nivel: '03.' }
}

let limiteMaximo = 100
let maxTentativas = 8
let numeroSecreto = 0
let tentativas = 0
let jogoEncerrado = false

function obterConfigAtual() {
  const select = document.getElementById('seletorDificuldade')
  const chave = select ? select.value : 'dificil'
  return CONFIG_DIFICULDADE[chave] || CONFIG_DIFICULDADE.dificil
}

function iniciarNovoJogo() {
  limparAnimacoes()

  const config = obterConfigAtual()
  limiteMaximo = config.maxNumero
  maxTentativas = config.maxTentativas
  numeroSecreto = Math.floor(Math.random() * limiteMaximo) + 1
  tentativas = 0
  jogoEncerrado = false

  document.getElementById('limiteMaximoTexto').textContent = limiteMaximo
  document.getElementById('maxTentativasTexto').textContent = maxTentativas
  document.getElementById('tentativasFeitas').textContent = '0'
  document.getElementById('chancesRestantes').textContent = maxTentativas
  document.getElementById('historicoPalpites').innerHTML = ''

  const badgeIntervalo = document.getElementById('badgeIntervalo')
  const badgeDificuldade = document.getElementById('badgeDificuldade')
  const nivelIndicador = document.getElementById('nivelIndicador')
  const rodapeModo = document.getElementById('rodapeModo')

  if (badgeIntervalo) badgeIntervalo.textContent = `1—${limiteMaximo}`
  if (badgeDificuldade) badgeDificuldade.textContent = config.rotulo
  if (nivelIndicador) nivelIndicador.textContent = config.nivel
  if (rodapeModo) {
    rodapeModo.textContent = `JOGO DE ADIVINHAÇÃO — ${config.rotulo.toUpperCase()}`
  }

  const feedback = document.getElementById('feedbackAdivinhacao')
  feedback.textContent = `digite um palpite entre 1 e ${limiteMaximo} para começar.`

  const input = document.getElementById('inputPalpite')
  const botao = document.getElementById('btnEnviarPalpite')
  input.min = 1
  input.max = limiteMaximo
  input.placeholder = `01 — ${limiteMaximo}`
  input.value = ''
  input.disabled = false
  botao.disabled = false
  input.focus()
}

function verificarPalpite(evento) {
  evento.preventDefault()
  if (jogoEncerrado) return

  const input = document.getElementById('inputPalpite')
  const palpite = Number(input.value)

  if (!Number.isInteger(palpite) || palpite < 1 || palpite > limiteMaximo) {
    document.getElementById('feedbackAdivinhacao').textContent =
      `digite um número inteiro válido entre 1 e ${limiteMaximo}.`
    return
  }

  tentativas++
  const restantes = maxTentativas - tentativas

  document.getElementById('tentativasFeitas').textContent = tentativas
  document.getElementById('chancesRestantes').textContent = restantes

  adicionarAoHistorico(palpite)

  const feedback = document.getElementById('feedbackAdivinhacao')

  if (palpite === numeroSecreto) {
    feedback.textContent = `acertou. o número secreto era ${numeroSecreto} (${tentativas} tentativa(s)).`
    encerrarPartida(true)
  } else if (restantes <= 0) {
    feedback.textContent = `acabaram as chances. o número secreto era ${numeroSecreto}.`
    encerrarPartida(false)
  } else if (palpite < numeroSecreto) {
    feedback.textContent = `o número secreto é maior que ${palpite}.`
  } else {
    feedback.textContent = `o número secreto é menor que ${palpite}.`
  }

  input.value = ''
  if (!jogoEncerrado) input.focus()
}

function adicionarAoHistorico(valor) {
  const container = document.getElementById('historicoPalpites')
  const tag = document.createElement('span')
  tag.className = 'tag-palpite'
  const direcao =
    valor === numeroSecreto ? '=' : valor < numeroSecreto ? '↑' : '↓'
  tag.textContent = `${valor} ${direcao}`
  container.appendChild(tag)
}

function encerrarPartida(venceu) {
  jogoEncerrado = true
  document.getElementById('inputPalpite').disabled = true
  document.getElementById('btnEnviarPalpite').disabled = true

  if (venceu) {
    animarVitoria()
  } else {
    animarDerrota()
  }
}

// =========================================================
// ANIMAÇÕES DISTINTAS PARA VITÓRIA E DERROTA
// =========================================================
function animarVitoria() {
  const palco = document.getElementById('palcoPrincipal')
  const camada = document.getElementById('camada-efeitos')
  palco.classList.add('animacao-vitoria')

  for (let i = 0; i < 28; i++) {
    const losango = document.createElement('div')
    losango.className = 'particula-vitoria'
    const tamanho = 7 + Math.random() * 9
    losango.style.width = `${tamanho}px`
    losango.style.height = `${tamanho}px`
    losango.style.left = `${Math.random() * 100}vw`
    losango.style.animationDuration = `${2.4 + Math.random() * 2}s`
    losango.style.animationDelay = `${Math.random() * 0.7}s`
    camada.appendChild(losango)
  }
}

function animarDerrota() {
  const palco = document.getElementById('palcoPrincipal')
  const camada = document.getElementById('camada-efeitos')
  palco.classList.add('animacao-derrota')
  document.body.classList.add('estado-derrota')

  for (let i = 0; i < 32; i++) {
    const traco = document.createElement('div')
    traco.className = 'particula-derrota'
    traco.style.left = `${Math.random() * 100}vw`
    traco.style.animationDuration = `${2 + Math.random() * 1.8}s`
    traco.style.animationDelay = `${Math.random() * 0.5}s`
    camada.appendChild(traco)
  }
}

function limparAnimacoes() {
  const palco = document.getElementById('palcoPrincipal')
  const camada = document.getElementById('camada-efeitos')
  palco.classList.remove('animacao-vitoria', 'animacao-derrota')
  document.body.classList.remove('estado-derrota')
  camada.innerHTML = ''
}

// =========================================================
// FUNCIONALIDADE 2: SORTEADOR DE NÚMEROS
// =========================================================
let intervaloSorteio = null

function sortearNumero() {
  const min = Number(document.getElementById('inputMin').value)
  const max = Number(document.getElementById('inputMax').value)
  const visor = document.getElementById('visorSorteio')
  const display = document.getElementById('numeroSorteado')

  if (!Number.isInteger(min) || !Number.isInteger(max) || min >= max) {
    display.style.fontSize = '1.25rem'
    display.textContent = 'intervalo inválido'
    return
  }

  display.style.fontSize = '3.6rem'
  visor.classList.add('sorteando')

  if (intervaloSorteio) clearInterval(intervaloSorteio)

  let passos = 0
  const totalPassos = 14

  intervaloSorteio = setInterval(() => {
    const numeroTemporario = Math.floor(Math.random() * (max - min + 1)) + min
    display.textContent = numeroTemporario
    passos++

    if (passos >= totalPassos) {
      clearInterval(intervaloSorteio)
      const resultadoFinal = Math.floor(Math.random() * (max - min + 1)) + min
      display.textContent = resultadoFinal
      visor.classList.remove('sorteando')
    }
  }, 45)
}

function resetarTudo() {
  iniciarNovoJogo()
  document.getElementById('inputMin').value = 1
  document.getElementById('inputMax').value = 100
  document.getElementById('numeroSorteado').textContent = '—'
}

document.addEventListener('DOMContentLoaded', iniciarNovoJogo)