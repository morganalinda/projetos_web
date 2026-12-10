function Jogar(){
    event.preventDefault
    let nivel = document.getElementById('nivel').value
    // alert(nivel)

    if(nivel = 'facil'){
        dificuldade = 20
    } else if(nivel === 'medio'){
        dificuldade = 50
    } else{
        dificuldade = 100
    }

    let num_sorteador = Math.floor(Math.random() * (dificuldade - 1 )) + 1

    alert(num_sorteador)

}