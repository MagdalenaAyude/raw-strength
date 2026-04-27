
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  updateDoc,
  doc,
  deleteDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyD5pcsBLXRNOhbq8hIy_NCaz83U3szCODY",
  authDomain: "ra-499d6.firebaseapp.com",
  projectId: "ra-499d6",
  storageBucket: "ra-499d6.firebasestorage.app",
  messagingSenderId: "61854920132",
  appId: "1:61854920132:web:29aca07c62d41841200891"
};


const app = initializeApp(firebaseConfig);
const db = getFirestore(app);



const total = document.getElementById("total");
const ratio = document.getElementById("ratio");
const squat = document.getElementById("squat");
const bench = document.getElementById("bench");
const squatRatio = document.getElementById("squat-ratio");
const benchRatio = document.getElementById("bench-ratio");
const deadliftRatio = document.getElementById("deadlift-ratio");
const deadlift = document.getElementById("deadlift");
const mensajepr = document.getElementById("mensajepr");
const ejercicio = document.getElementById("ejercicio");
const fecha = document.getElementById("fecha");
const resetBtn = document.getElementById("reset-btn");
const btnupdateprofile = document.getElementById("btn-update-profile");
const selector = document.getElementById("selector");
const historial = document.getElementById("historial");
const nombreInput = document.getElementById("nombreInput");
const pesoInput = document.getElementById("pesoInput");
const peso = document.getElementById("peso");
const cancelPr = document.getElementById("cancel-pr");
const formPr = document.getElementById("form-pr");
const addPr = document.getElementById("add-pr");
const btnOpenCreate = document.getElementById("open-create");
const crearAtletaSection = document.getElementById("crear-atleta");
const historialTitle = document.getElementById("historial-title");


let atletas = [];
let atletaActivo = null;

addPr.addEventListener("click", () => {
  formPr.classList.remove("hidden");
  addPr.classList.add("hidden");
});

btnupdateprofile.addEventListener("click", async () => {
  const nombreVal = nombreInput.value.trim();
  const pesoVal = Number(pesoInput.value);

  if (!nombreVal || !pesoVal) {
    showToast("Completa los campos", "error");
    return;
  }

 if (!crearAtletaSection.classList.contains("hidden")) {
    await crearAtleta();
    return;
  }

  
  await actualizarPerfil();
});

cancelPr.addEventListener("click", () => {
  formPr.reset();
  formPr.classList.add("hidden");
  addPr.classList.remove("hidden");
});

selector.addEventListener("change", (e) => {
    seleccionarAtleta(e.target.value);
});
formPr.addEventListener("submit", async (e) => {
  e.preventDefault();
  await guardarPR();
  formPr.classList.add("hidden");
  addPr.classList.remove("hidden");
});
btnOpenCreate.addEventListener("click", () => {
  crearAtletaSection.classList.remove("hidden");
});



resetBtn.addEventListener("click", async () => {
  if (!atletaActivo) return;

  const confirmar = confirm(`Eliminar a ${atletaActivo.nombre}?`);
  if (!confirmar) return;

  try {
    await deleteDoc(doc(db, "atletas", atletaActivo.id));

    atletas = atletas.filter(a => a.id !== atletaActivo.id);
    atletaActivo = null;

    renderSelector();

    mostrarEstadoVacio();

    showToast("Atleta eliminado", "success");

  } catch (err) {
    console.error(err);
    showToast("Error al eliminar atleta", "error");
  }
});

async function crearAtleta() {
  const nombreVal = nombreInput.value.trim();
  const pesoVal = Number(pesoInput.value);

  if (!nombreVal) {
    showToast("Completa un nombre", "error");
    return;
  }

  if (!pesoInput.value.trim()) {
    showToast("Ingresá un peso", "error");
    return;
  }

  if (Number.isNaN(pesoVal)) {
    showToast("Peso inválido", "error");
    return;
  }

  try {
    const ref = await addDoc(collection(db, "atletas"), {
      nombre: nombreVal,
      peso: pesoVal,
      prs: []
    });

  await cargarAtletas();

const nuevoAtleta = atletas.find(a => a.id === ref.id);
if (nuevoAtleta) seleccionarAtleta(nuevoAtleta.id);

    showToast("Atleta creado", "success");

    crearAtletaSection.classList.add("hidden");

    nombreInput.value = "";
    pesoInput.value = "";
    nombreInput.focus();

  } catch (err) {
    console.error("Error creando atleta:", err);
    showToast("Error al crear atleta", "error");
  }
}
async function cargarAtletas() {
  try {
    const snap = await getDocs(collection(db, "atletas"));

    atletas = snap.docs.map(d => ({
      id: d.id,
      ...d.data()
    }));

    renderSelector();

    if (atletas.length === 0) {
      mostrarEstadoVacio();
      return;
    }
console.log("cargando atletas...");
    atletaActivo = atletas[0];

    selector.value = atletaActivo.id;

    nombreInput.value = atletaActivo.nombre || "";
    pesoInput.value = atletaActivo.peso || "";

    actualizarUI();
    actualizarVisibilidadUI();

    showToast(`Atleta: ${atletaActivo.nombre}`, "success");

  } catch (err) {
    console.error("Error cargando atletas:", err);
    showToast("Error cargando atletas", "error");
  }
}

async function guardarAtleta() {
  const nombre = document.getElementById("nombreInput").value;
  const peso = document.getElementById("pesoInput").value;

  if (!nombre || !peso) {
    alert("Completá los campos");
    return;
  }

  try {
    await addDoc(collection(db, "atletas"), {
      nombre,
      peso: Number(peso)
    });

    console.log("Atleta guardado");

  } catch (error) {
    console.error("Error guardando atleta:", error);
  }
}
function renderSelector() {
    selector.innerHTML = "";

    atletas.forEach(a => {
        const option = document.createElement("option");
        option.value = a.id;
        option.textContent = a.nombre;
        selector.appendChild(option);
    });
}

function seleccionarAtleta(id) {

    atletaActivo = atletas.find(a => a.id === id);
    if (!atletaActivo) {
    mostrarEstadoVacio();
    return;
  }
    formPr.reset();

    selector.value = id;
    nombreInput.value = atletaActivo.nombre || "";
    pesoInput.value = atletaActivo.peso || 0;

    actualizarUI();
    renderHistorial();
   
    showToast(`Atleta: ${atletaActivo.nombre}`, "success");

}

async function actualizarPerfil() {
    if (!atletaActivo) {
        showToast("Seleccioná un atleta para actualizar", "error");
        return;
    }
    const nombreVal = nombreInput.value.trim();
    const pesoVal = Number(pesoInput.value);

    if (!nombreVal || !pesoVal) {
       showToast("Completa todos los campos", "error");
        return;
    }

    try {
        await updateDoc(doc(db, "atletas", atletaActivo.id), {
            nombre: nombreVal,
            peso: pesoVal
        });

        atletaActivo.nombre = nombreVal;
        atletaActivo.peso = pesoVal;

        showToast("Perfil actualizado", "success");
       

        setTimeout(() => {
            mensajepr.textContent = "";
        }, 2000);

        actualizarUI();
await cargarAtletas();
    } catch (err) {
        console.error("Error actualizando perfil:", err);
    }
    
}

async function guardarPR() {
if (!requireAtleta()) {
showToast("Seleccioná un atleta para agregar un PR", "error");
  return;
}

   const nuevoPR = {
    ejercicio: ejercicio.value,
    peso: Number(peso.value),
    fecha: fecha.value || new Date().toISOString()
};

    const nuevosPRs = [...(atletaActivo.prs || []), nuevoPR];

    try {
        await updateDoc(doc(db, "atletas", atletaActivo.id), {
            prs: nuevosPRs
        });

        atletaActivo.prs = nuevosPRs;

        formPr.reset();
        renderHistorial();
        actualizarUI();
        actualizarVisibilidadUI();

        showToast("PR guardado", "success");
     
    formPr.classList.add("hidden");
    addPr.classList.remove("hidden");
    
    } catch (err) {
        console.error("Error guardando PR:", err);
    }
}
function actualizarUI() {
    if (!atletaActivo) return;

    const performanceTitle = document.getElementById("performance-title");

    
    performanceTitle.textContent = `${atletaActivo.nombre} (${atletaActivo.peso}kg)`;

    const prs = atletaActivo.prs || [];

    
    const bwVal = Number(atletaActivo.peso) || 0;

    let sq = 0, bp = 0, dl = 0;

    prs.forEach(p => {
        if (p.ejercicio === "SQ") sq = Math.max(sq, p.peso);
        if (p.ejercicio === "BP") bp = Math.max(bp, p.peso);
        if (p.ejercicio === "DL") dl = Math.max(dl, p.peso);
    });


    const totalPR = sq + bp + dl;

    squat.textContent = sq;
    bench.textContent = bp;
    deadlift.textContent = dl;

    total.textContent = totalPR;

    ratio.textContent = bwVal ? (totalPR / bwVal).toFixed(2) : "0.00";
    squatRatio.textContent = bwVal ? (sq / bwVal).toFixed(2) : "0.00";
    benchRatio.textContent = bwVal ? (bp / bwVal).toFixed(2) : "0.00";
    deadliftRatio.textContent = bwVal ? (dl / bwVal).toFixed(2) : "0.00";

 renderHistorial();

}
function renderHistorial() {
if (!historial || !atletaActivo) return;

  const prs = [...(atletaActivo.prs || [])]
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

  historial.innerHTML = "";

  prs.forEach(p => {
    const item = document.createElement("div");
    item.classList.add("historial-item");

    item.innerHTML = `
      <span class="historial-ej">${p.ejercicio}</span>
      <span>${p.peso}kg</span>
      <span class="historial-data">${formatearFecha(p.fecha)}</span>
    `;

    historial.appendChild(item);
  });
}
function formatearFecha(fecha) {
  if (!fecha) return "";

  return new Date(fecha).toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit"
  });

}
function resetUIVisual() {
  squat.textContent = "0";
  bench.textContent = "0";
  deadlift.textContent = "0";

  total.textContent = "0";
  ratio.textContent = "0.00";
  squatRatio.textContent = "0.00";
  benchRatio.textContent = "0.00";
  deadliftRatio.textContent = "0.00";

  historial.innerHTML = "";

  const performanceTitle = document.getElementById("performance-title");
  performanceTitle.textContent = "SBD Performance";

  nombreInput.value = "";
  pesoInput.value = "";
}
function mostrarEstadoVacio() {
  atletaActivo = null;

  actualizarVisibilidadUI();
  resetUIVisual();

  formPr.classList.add("hidden");
  addPr.classList.remove("hidden");
  
  showToast("No hay PRs todavía", "info");
}

function showToast(message, type = "success") {
  const toast = document.createElement("div");

  toast.textContent = message;
  toast.className = `toast ${type}`;

  document.body.appendChild(toast);

  // 👇 esto faltaba
  setTimeout(() => toast.classList.add("show"), 10);

  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 300);
  }, 2200);
}
function requireAtleta() {
  if (!atletaActivo) {
    showToast("Seleccioná o creá un atleta primero", "error");
    return false;
  }
  return true;
}
function actualizarVisibilidadUI() {
 const hayAtleta = atletaActivo && atletaActivo.prs && atletaActivo.prs.length > 0;

  if (historial) {
    historial.classList.toggle("hidden", !hayAtleta);
  }

  if (resetBtn) {
    resetBtn.classList.toggle("hidden", !hayAtleta);
  }
  
  if (historialTitle) {
    historialTitle.classList.toggle("hidden", !hayAtleta);
  }
}

window.addEventListener("DOMContentLoaded", async () => {
  historial.classList.add("hidden");
  resetBtn.classList.add("hidden");
 
  document.body.style.opacity = '1';
  await cargarAtletas();
});


