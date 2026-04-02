const bw = document.getElementById("pesoInput");
const nombre = document.getElementById("nombreInput");
const total = document.getElementById("total");
const ratio = document.getElementById("ratio");
const squat = document.getElementById("squat");
const squatRatio = document.getElementById("squat-ratio");
const bench = document.getElementById("bench");
const benchRatio = document.getElementById("bench-ratio");
const deadlift = document.getElementById("deadlift");
const deadliftRatio = document.getElementById("deadlift-ratio");
const addPr = document.getElementById("add-pr");
const formPr = document.getElementById("form-pr");
const mensajepr = document.getElementById("mensajepr");
const ejercicio = document.getElementById("ejercicio");
const peso = document.getElementById("peso");
const fecha = document.getElementById("fecha");
const resetBtn = document.getElementById("reset-btn");

let prs = JSON.parse(localStorage.getItem("prs")) || [];

class PR {
    constructor(ejercicio, peso, fecha) {
        this.ejercicio = ejercicio;
        this.peso = peso;
        this.fecha = fecha;
    }
}

addPr.addEventListener("click", () => {
    formPr.style.display = "grid";
});

formPr.addEventListener("submit", (e) => {          
    e.preventDefault();
    const nuevoPR = new PR(ejercicio.value, Number(peso.value), fecha.value);
    prs.push(nuevoPR);
    localStorage.setItem("prs", JSON.stringify(prs));

    mensajepr.textContent = "PR guardado con éxito";
    mensajepr.className = "mensaje-exito"; 
    mensajepr.classList.remove("hide");
    setTimeout(() => mensajepr.classList.add("hide"), 2000);

    formPr.reset();
    formPr.style.display = "none";
    actualizarUI();
});

bw.addEventListener("input", actualizarAtleta);
nombre.addEventListener("input", actualizarAtleta);

resetBtn.addEventListener("click", () => {
    if (!confirm("¿Seguro que querés borrar todos los datos?")) return;
    localStorage.clear();
    prs = [];
    bw.value = "";
    nombre.value = "";
    actualizarUI();

    mensajepr.textContent = "Datos borrados";
    mensajepr.className = "mensaje-error";
    mensajepr.classList.remove("hide");
    setTimeout(() => mensajepr.classList.add("hide"), 2000);
});

function actualizarAtleta() {
    localStorage.setItem("bw", bw.value);
    localStorage.setItem("nombre", nombre.value);
    actualizarUI();
}

function actualizarUI() {
    const pesoCorporal = Number(bw.value) || 0;
    let squatPR = 0, benchPR = 0, deadliftPR = 0;

    prs.forEach(pr => {
        if (pr.ejercicio === "SQ") squatPR = Math.max(squatPR, pr.peso);
        else if (pr.ejercicio === "BP") benchPR = Math.max(benchPR, pr.peso);
        else if (pr.ejercicio === "DL") deadliftPR = Math.max(deadliftPR, pr.peso);
    });

    squat.querySelector("span").textContent = squatPR;
    bench.querySelector("span").textContent = benchPR;
    deadlift.querySelector("span").textContent = deadliftPR;

    const totalPR = squatPR + benchPR + deadliftPR;
    total.textContent = totalPR + "kg";

    if (pesoCorporal > 0) {
        squatRatio.textContent = (squatPR / pesoCorporal).toFixed(2) + "x";
        benchRatio.textContent = (benchPR / pesoCorporal).toFixed(2) + "x";
        deadliftRatio.textContent = (deadliftPR / pesoCorporal).toFixed(2) + "x";
        ratio.textContent = (totalPR / pesoCorporal).toFixed(2) + "x";
    } else {
        squatRatio.textContent = "0.00x";
        benchRatio.textContent = "0.00x";
        deadliftRatio.textContent = "0.00x";
        ratio.textContent = "0.00x";
    }
}
bw.value = localStorage.getItem("bw") || "";
nombre.value = localStorage.getItem("nombre") || "";

actualizarUI();