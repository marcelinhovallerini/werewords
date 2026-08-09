//========================
// WEREWORDS
//========================

document.getElementById("novoJogo").onclick = function() {
    location.reload();
};

const tela = document.getElementById("conteudo");

let palavraEscolhida = "";
let palavrasSorteadas = [];
let timer;
let tempo = 240;

//------------------------
// NARRAÇÃO
//------------------------

function falar(texto, callback){

    speechSynthesis.cancel();

    const voz = new SpeechSynthesisUtterance(texto);

    voz.lang = "pt-BR";
    voz.rate = 1;
    voz.pitch = 1;

    voz.onend = () => {

        if(callback) callback();

    }

    speechSynthesis.speak(voz);

}

//------------------------
// UTIL
//------------------------

function embaralhar(lista){

    return [...lista].sort(()=>Math.random()-0.5);

}

function mostrar(html){

    tela.classList.remove("fade");

    void tela.offsetWidth;

    tela.classList.add("fade");

    tela.innerHTML = html;

}

let dificuldade = null;

let videnteAtivo = true;

let quantidadeJogadores = 4;

let papeisJogadores = [];
let jogadorAtual = 0;
let papelRevelado = false;

let palavras = [];

function montarBanco(){

    palavras = [];

    Object.values(bancoPalavras).forEach(categoria=>{

        palavras.push(...categoria);

    });

}

function pegarPalavrasPorDificuldade(){

    let facil = [];
    let medio = [];
    let dificil = [];


    Object.values(bancoPalavras).forEach(categoria=>{

        facil.push(...categoria.facil);

        medio.push(...categoria.medio);

        dificil.push(...categoria.dificil);

    });


    return {
        facil,
        medio,
        dificil
    };

}

function sortear4(){

    const banco = pegarPalavrasPorDificuldade();

    console.log(banco);

    let lista=[];


    if(dificuldade==="muitoFacil"){

        lista=[
            ...embaralhar(banco.facil).slice(0,4)
        ];

    }


    if(dificuldade==="facil"){

        lista=[
            ...embaralhar(banco.facil).slice(0,2),
            ...embaralhar(banco.medio).slice(0,2)
        ];

    }


    if(dificuldade==="medio"){

        lista=[
            ...embaralhar(banco.medio).slice(0,4)
        ];

    }


    if(dificuldade==="dificil"){

        lista=[
            ...embaralhar(banco.medio).slice(0,2),
            ...embaralhar(banco.dificil).slice(0,2)
        ];

    }


    if(dificuldade==="extremo"){

        lista=[
            ...embaralhar(banco.dificil).slice(0,4)
        ];

    }


    palavrasSorteadas = embaralhar(lista);

}

function prepararPapeis(){

    papeisJogadores = [];

    //------------------------
    // PREFEITO
    //------------------------

    papeisJogadores.push("prefeito");


    //------------------------
    // QUANTIDADE DE LOBISOMENS
    //------------------------

    let quantidadeLobisomens = 1;

    if(quantidadeJogadores >= 7 && quantidadeJogadores <= 11){

        quantidadeLobisomens = 2;

    }

    else if(quantidadeJogadores >= 12){

        quantidadeLobisomens = 3;

    }


    //------------------------
    // ADICIONA OS LOBISOMENS
    //------------------------

    for(let i = 0; i < quantidadeLobisomens; i++){

        papeisJogadores.push("lobisomem");

    }


    //------------------------
    // VIDENTE
    //------------------------

    if(videnteAtivo){

        papeisJogadores.push("vidente");

    }


    //------------------------
    // ALDEÕES
    //------------------------

    while(papeisJogadores.length < quantidadeJogadores){

        papeisJogadores.push("aldeao");

    }


    //------------------------
    // EMBARALHAR
    //------------------------

    papeisJogadores = embaralhar(papeisJogadores);


    //------------------------
    // COMEÇAR DISTRIBUIÇÃO
    //------------------------

    jogadorAtual = 0;

    papelRevelado = false;

    distribuirPapel();

}

//------------------------
// TELA INICIAL
//------------------------

inicio();

function inicio(){

    clearInterval(timer);

    mostrar(`

        <div class="configuracao">

            <label class="switchArea">

                <span>🔮 Vidente</span>

                <label class="switch">

                    <input type="checkbox" id="vidente" checked>

                    <span class="slider"></span>

                </label>

            </label>

            <label class="jogadores">

                👥 Jogadores:

                <input
                    type="number"
                    id="quantidadeJogadores"
                    min="3"
                    max="20"
                    value="4">

            </label>

            <h2>Dificuldade</h2>

            <div class="opcoesDificuldade">

                <button
                    class="dificuldadeBtn"
                    data-nivel="muitoFacil">
                    Muito Fácil
                </button>

                <button
                    class="dificuldadeBtn"
                    data-nivel="facil">
                    Fácil
                </button>

                <button
                    class="dificuldadeBtn"
                    data-nivel="medio">
                    Médio
                </button>

                <button
                    class="dificuldadeBtn"
                    data-nivel="dificil">
                    Difícil
                </button>

                <button
                    class="dificuldadeBtn"
                    data-nivel="extremo">
                    Extremo
                </button>

            </div>

            <button id="iniciar">

                INICIAR PARTIDA

            </button>

        </div>

    `);

    //------------------------
    // BOTÃO INICIAR
    //------------------------

    document
        .getElementById("iniciar")
        .onclick = function(){

            dificuldade = dificuldade || "medio";

            videnteAtivo =
                document.getElementById("vidente").checked;

            quantidadeJogadores =
                Number(
                    document.getElementById("quantidadeJogadores").value
                );

            const minimo = videnteAtivo ? 4 : 3;

            if(
                !Number.isInteger(quantidadeJogadores) ||
                quantidadeJogadores < minimo ||
                quantidadeJogadores > 20
            ){

                alert(
                    videnteAtivo
                    ? "Com o Vidente ativado, são necessários pelo menos 4 jogadores."
                    : "São necessários pelo menos 3 jogadores."
                );

                return;

            }

            prepararPapeis();

        };


    //------------------------
    // BOTÕES DE DIFICULDADE
    //------------------------

    document
        .querySelectorAll(".dificuldadeBtn")
        .forEach(botao => {

            botao.onclick = function(){

                document
                    .querySelectorAll(".dificuldadeBtn")
                    .forEach(b => {

                        b.classList.remove("selecionado");

                    });

                botao.classList.add("selecionado");

                dificuldade =
                    botao.dataset.nivel;

            };

        });

}


//------------------------
// MOSTRAR JOGADOR
//------------------------

function distribuirPapel(){

    papelRevelado = false;

    mostrar(`

        <div class="distribuicao">

            <div class="iconePassagem">
                📱
            </div>

            <h2>
                Jogador ${jogadorAtual + 1}
            </h2>

            <p>
                Pegue o celular.
            </p>

            <p class="instrucao">
                Quando estiver pronto,
                toque para revelar seu papel.
            </p>

            <button id="revelarPapel">

                REVELAR MEU PAPEL

            </button>

        </div>

    `);

    document
        .getElementById("revelarPapel")
        .onclick = revelarPapel;

}


//------------------------
// REVELAR PAPEL
//------------------------

function revelarPapel(){

    if(papelRevelado) return;

    papelRevelado = true;

    const papel =
        papeisJogadores[jogadorAtual];

    let icone;
    let nome;
    let mensagem;

    if(papel === "prefeito"){

        icone = "👑";
        nome = "PREFEITO";
        mensagem = "Você é o Prefeito.";

    }

    else if(papel === "lobisomem"){

        icone = "🐺";
        nome = "LOBISOMEM";
        mensagem = "Você é o Lobisomem.";

    }

    else if(papel === "vidente"){

        icone = "🔮";
        nome = "VIDENTE";
        mensagem = "Você é o Vidente.";

    }

    else{

        icone = "🧑‍🌾";
        nome = "ALDEÃO";
        mensagem = "Você é um Aldeão.";

    }

    mostrar(`

        <div class="papelRevelado">

            <div class="iconePapel">
                ${icone}
            </div>

            <h2>
                ${nome}
            </h2>

            <p>
                ${mensagem}
            </p>

            <p class="instrucao">
                Memorize seu papel.
                Não deixe o próximo jogador ver.
            </p>

            <button id="entendiPapel">

                ENTENDI

            </button>

        </div>

    `);

    document
        .getElementById("entendiPapel")
        .onclick = proximoJogador;

}


//------------------------
// PRÓXIMO JOGADOR
//------------------------

function proximoJogador(){

    jogadorAtual++;

    if(jogadorAtual < quantidadeJogadores){

        mostrar(`

            <div class="passarCelular">

                <div class="iconePassagem">
                    📱
                </div>

                <h2>
                    Passe o celular
                </h2>

                <p>
                    Passe o celular para o próximo jogador.
                </p>

                <button id="proximo">

                    PRÓXIMO JOGADOR

                </button>

            </div>

        `);

        document
            .getElementById("proximo")
            .onclick = distribuirPapel;

    }

    else{

        finalizarDistribuicao();

    }

}


//------------------------
// TODOS RECEBERAM O PAPEL
//------------------------

function finalizarDistribuicao(){

    mostrar(`

        <div class="distribuicao">

            <div class="iconePassagem">
                🎭
            </div>

            <h2>
                Todos receberam seus papéis!
            </h2>

            <p>
                Agora a partida vai começar.
            </p>

            <button id="continuarPartida">

                CONTINUAR

            </button>

        </div>

    `);

    document
        .getElementById("continuarPartida")
        .onclick = dormirTodos;

}

function dormirTodos(){

    mostrar(`

        <h2>😴</h2>

        <h2>Todos fechem os olhos</h2>

    `);


    falar("Todos fechem os olhos.");


    setTimeout(prefeitoAcorda,2500);

}
//------------------------
// PREFEITO
//------------------------

function prefeitoAcorda(){

    sortear4();

    mostrar(`

        <h2>👑 Prefeito</h2>

        <p>Escolha uma palavra</p>

        <div class="listaPalavras">

            ${palavrasSorteadas.map(p=>`

                <div class="palavra">

                    ${p}

                </div>

            `).join("")}

        </div>

    `);

    falar("Prefeito, acorde e escolha uma palavra.");

    document
        .querySelectorAll(".palavra")
        .forEach((botao,i)=>{

            botao.onclick=()=>{

                confirmar(palavrasSorteadas[i]);

            }

        });

}

//------------------------
// CONFIRMAR
//------------------------

function confirmar(palavra){

    mostrar(`

        <h2>Confirmar?</h2>

        <div class="caixaPalavra">

            ${palavra}

        </div>

        <button id="confirmar">

            CONFIRMAR

        </button>

    `);

    document
        .getElementById("confirmar")
        .onclick=()=>{

            palavraEscolhida=palavra;

            prefeitoDorme();

        }

}

//------------------------
// PREFEITO DORME
//------------------------

function prefeitoDorme(){

    mostrar(`

        <h2>😴</h2>

        <h2>Prefeito feche os olhos</h2>

    `);

    falar("Prefeito, feche os olhos.",()=>{

        setTimeout(lobisomem,4000);

    });

}

//------------------------
// LOBISOMEM
//------------------------

function lobisomem(){

    mostrar(`

        <h2>🐺 LOBISOMEM</h2>

        <div class="caixaPalavra">

            ${palavraEscolhida}

        </div>

    `);

    falar("Lobisomem, acorde.");

    setTimeout(lobisomemDorme,6000);

}

//------------------------
// LOBISOMEM DORME
//------------------------

function lobisomemDorme(){

    mostrar(`

        <h2>😴</h2>

        <h2>Lobisomem feche os olhos</h2>

    `);

    falar("Lobisomem, feche os olhos.",()=>{

        if(videnteAtivo){

    setTimeout(vidente,4000);

	}else{

    setTimeout(todosAcordam,4000);

}

    });

}

//------------------------
// VIDENTE
//------------------------

function vidente(){

    mostrar(`

        <h2>🔮 VIDENTE</h2>

        <div class="caixaPalavra">

            ${palavraEscolhida}

        </div>

    `);

    falar("Vidente, acorde.");

    setTimeout(videnteDorme,4000);

}

//------------------------
// VIDENTE DORME
//------------------------

function videnteDorme(){

    mostrar(`

        <h2>😴</h2>

        <h2>Vidente feche os olhos</h2>

    `);

    falar("Vidente, feche os olhos.",()=>{

        setTimeout(todosAcordam,1200);

    });

}

//------------------------
// TODOS ACORDAM
//------------------------

function todosAcordam(){

    tempo = 240;

    mostrar(`

        <h2>🌞 TODOS ACORDEM</h2>

        <div id="timer" class="timer">

            04:00

        </div>

    `);

    falar("Todos acordem.");

    iniciarTimer();

}

//------------------------
// TIMER
//------------------------

function iniciarTimer(){

    clearInterval(timer);

    atualizarTimer();

    timer = setInterval(()=>{

        tempo--;

        atualizarTimer();

        if(tempo <= 0){

            finalizarTimer();

        }

    },1000);

}

//------------------------
// ATUALIZAR TIMER
//------------------------

function atualizarTimer(){

    const minutos = Math.floor(tempo/60);
    const segundos = tempo%60;

    const visor = document.getElementById("timer");

    if(!visor) return;

    visor.textContent =
        String(minutos).padStart(2,"0") +
        ":" +
        String(segundos).padStart(2,"0");

    if(tempo <= 60){

        visor.classList.add("vermelho");
        visor.classList.add("pulse");

    }

}

//------------------------
// FIM DO TEMPO
//------------------------

function finalizarTimer(){

    clearInterval(timer);

    mostrar(`

        <h2 class="grande vermelho pulse">

            TEMPO ESGOTADO

        </h2>

        <button id="novo">

            NOVA PARTIDA

        </button>

    `);

    falar("O tempo acabou.");

    document
        .getElementById("novo")
        .onclick=inicio;

}
