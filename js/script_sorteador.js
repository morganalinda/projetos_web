document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("form-sorteio");
    const sorteado = document.getElementById("sorteado");
    let intervaloAnimacao = null;

    function dispararAnimacaoFinal(textoFinal) {
        sorteado.textContent = textoFinal;
        sorteado.classList.remove("animar-numero");
        void sorteado.offsetWidth; // Reinicia a animação a cada clique
        sorteado.classList.add("animar-numero");
    }

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const inicial = parseInt(document.getElementById("num_inicial").value, 10);
        const final = parseInt(document.getElementById("num_final").value, 10);

        if (Number.isNaN(inicial) || Number.isNaN(final)) {
            clearInterval(intervaloAnimacao);
            dispararAnimacaoFinal("Inválido");
            return;
        }

        if (inicial > final) {
            clearInterval(intervaloAnimacao);
            dispararAnimacaoFinal("Intervalo inválido");
            return;
        }

        clearInterval(intervaloAnimacao);

        const numeroFinal = Math.floor(Math.random() * (final - inicial + 1)) + inicial;
        let passos = 0;
        const totalPassos = 8;

        intervaloAnimacao = setInterval(function () {
            passos++;
            if (passos < totalPassos) {
                const numeroTemporario = Math.floor(Math.random() * (final - inicial + 1)) + inicial;
                sorteado.textContent = numeroTemporario;
            } else {
                clearInterval(intervaloAnimacao);
                dispararAnimacaoFinal(numeroFinal);
            }
        }, 55);
    });
});