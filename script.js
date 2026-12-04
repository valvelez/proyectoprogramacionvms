// Los registros se conservan en el navegador usando localStorage.
const CLAVE_REGISTROS = "puntualidadEscolarRegistros";

const formulario = document.getElementById("formularioRetardo");
const listaRegistros = document.getElementById("listaRegistros");
const busqueda = document.getElementById("busqueda");
const mensaje = document.getElementById("mensaje");

let registros = cargarRegistros();

function cargarRegistros() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_REGISTROS)) || [];
  } catch (error) {
    return [];
  }
}

function guardarRegistros() {
  localStorage.setItem(CLAVE_REGISTROS, JSON.stringify(registros));
}

// FUNCIÓN 1: registra un retardo nuevo.
formulario.addEventListener("submit", function(evento) {
  evento.preventDefault();

  const nombre = document.getElementById("nombre").value.trim();
  const grupo = document.getElementById("grupo").value.trim();
  const minutos = Number(document.getElementById("minutos").value);
  const motivo = document.getElementById("motivo").value;

  if (!nombre || !grupo || !Number.isInteger(minutos) || minutos < 1 || minutos > 300) {
    mensaje.textContent = "Revisa los datos. Los minutos deben ser de 1 a 300.";
    return;
  }

  const nuevoRegistro = {
    id: Date.now(),
    nombre: nombre,
    grupo: grupo,
    minutos: minutos,
    motivo: motivo,
    fecha: new Date().toLocaleDateString("es-MX")
  };

  registros.push(nuevoRegistro);
  guardarRegistros();
  formulario.reset();
  mensaje.textContent = "El retardo se registró correctamente.";
  mostrarRegistros();
});

// FUNCIÓN 2: muestra los registros y actualiza las estadísticas.
function mostrarRegistros(texto = "") {
  const filtro = texto.toLowerCase().trim();

  const resultados = registros.filter(function(registro) {
    return registro.nombre.toLowerCase().includes(filtro) ||
           registro.grupo.toLowerCase().includes(filtro);
  });

  listaRegistros.innerHTML = "";

  if (resultados.length === 0) {
    const fila = document.createElement("tr");
    const celda = document.createElement("td");
    celda.colSpan = 6;
    celda.className = "vacio";
    celda.textContent = registros.length === 0
      ? "Todavía no hay retardos registrados."
      : "No se encontraron coincidencias.";
    fila.appendChild(celda);
    listaRegistros.appendChild(fila);
  } else {
    resultados.forEach(function(registro) {
      const fila = document.createElement("tr");

      [registro.nombre, registro.grupo, registro.minutos + " min",
       registro.motivo, registro.fecha].forEach(function(valor) {
        const celda = document.createElement("td");
        celda.textContent = valor;
        fila.appendChild(celda);
      });

      const celdaAccion = document.createElement("td");
      const boton = document.createElement("button");
      boton.type = "button";
      boton.className = "boton-eliminar";
      boton.textContent = "Eliminar";
      boton.setAttribute("aria-label", "Eliminar registro de " + registro.nombre);
      boton.addEventListener("click", function() {
        eliminarRegistro(registro.id);
      });
      celdaAccion.appendChild(boton);
      fila.appendChild(celdaAccion);
      listaRegistros.appendChild(fila);
    });
  }

  actualizarEstadisticas();
}

// FUNCIÓN 3: calcula los totales de retardos, minutos y grupos.
function actualizarEstadisticas() {
  const totalMinutos = registros.reduce(function(total, registro) {
    return total + registro.minutos;
  }, 0);

  const grupos = new Set(registros.map(function(registro) {
    return registro.grupo.toLowerCase();
  }));

  document.getElementById("totalRetardos").textContent = registros.length;
  document.getElementById("totalMinutos").textContent = totalMinutos;
  document.getElementById("totalGrupos").textContent = grupos.size;
}

// FUNCIÓN 4: elimina un registro seleccionado.
function eliminarRegistro(id) {
  registros = registros.filter(function(registro) {
    return registro.id !== id;
  });
  guardarRegistros();
  mostrarRegistros(busqueda.value);
  mensaje.textContent = "Registro eliminado.";
}

// Búsqueda por nombre o grupo.
busqueda.addEventListener("input", function() {
  mostrarRegistros(busqueda.value);
});

// Consejos que cambian al presionar el botón.
const consejos = [
  "Prepara tu mochila y uniforme desde la noche anterior.",
  "Coloca una alarma y procura levantarte con tiempo.",
  "Revisa con anticipación cuánto tardas en llegar a la escuela.",
  "Si utilizas transporte público, considera salir un poco antes.",
  "Duerme a una hora adecuada para comenzar el día con energía.",
  "Organiza tus actividades para evitar salir de casa con prisas."
];

document.getElementById("nuevoConsejo").addEventListener("click", function() {
  const consejoActual = document.getElementById("textoConsejo").textContent;
  let nuevoConsejo = consejoActual;

  while (nuevoConsejo === consejoActual) {
    nuevoConsejo = consejos[Math.floor(Math.random() * consejos.length)];
  }

  document.getElementById("textoConsejo").textContent = nuevoConsejo;
});

// Al abrir la página, muestra los registros guardados.
mostrarRegistros();
