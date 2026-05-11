const STORAGE_KEY = "edumath_ml_data_v2";
const EXAM_KEY = "edumath_ml_exam_links_v1";

let alumnos = [];
let evaluaciones = [];
let chartGrados = null;
let chartRiesgo = null;

const defaultExamLinks = {
  pretest: "https://forms.gle/COLOCA-TU-LINK-PRETEST",
  postest: "https://forms.gle/COLOCA-TU-LINK-POSTEST"
};

const areas = {
  "Aritmética": {
    temas: ["Operaciones básicas", "Fracciones", "Porcentajes", "Razones y proporciones"],
    busqueda: "aritmética secundaria fracciones porcentajes proporciones"
  },
  "Álgebra": {
    temas: ["Variables", "Ecuaciones de primer grado", "Polinomios", "Factorización"],
    busqueda: "álgebra secundaria ecuaciones polinomios factorización"
  },
  "Razonamiento Matemático": {
    temas: ["Series numéricas", "Analogías", "Planteo de ecuaciones", "Problemas lógicos"],
    busqueda: "razonamiento matemático secundaria series planteo de ecuaciones"
  },
  "Geometría": {
    temas: ["Ángulos", "Triángulos", "Perímetros", "Áreas de figuras"],
    busqueda: "geometría secundaria ángulos triángulos áreas perímetros"
  },
  "Trigonometría": {
    temas: ["Razones trigonométricas", "Seno", "Coseno", "Tangente"],
    busqueda: "trigonometría secundaria razones trigonométricas seno coseno tangente"
  }
};

document.addEventListener("DOMContentLoaded", () => {
  cargarEstado();
  inicializarLinksExamen();
  renderVideos();
  renderTodo();
  activarMenu();
});

function entrarSistema(){
  const usuario = document.getElementById("usuarioLogin").value.trim();
  const clave = document.getElementById("claveLogin").value.trim();

  if(!usuario || !clave){
    alert("Ingrese usuario y contraseña.");
    return;
  }

  document.getElementById("loginPage").style.display = "none";
  document.getElementById("mainApp").style.display = "grid";
  window.scrollTo(0,0);
}

function mostrarCredenciales(){
  alert("Datos de prueba:\nUsuario: docente\nContraseña: 123456");
}

function cerrarSesion(){
  document.getElementById("mainApp").style.display = "none";
  document.getElementById("loginPage").style.display = "grid";
  window.scrollTo(0,0);
}

function toggleSidebar(){
  document.getElementById("sidebar").classList.toggle("open");
}

function activarMenu(){
  document.querySelectorAll(".menu a").forEach(link => {
    link.addEventListener("click", () => {
      document.querySelectorAll(".menu a").forEach(a => a.classList.remove("active"));
      link.classList.add("active");
      document.getElementById("sidebar").classList.remove("open");
    });
  });
}

function cargarEstado(){
  const raw = localStorage.getItem(STORAGE_KEY);
  if(raw){
    const data = JSON.parse(raw);
    alumnos = data.alumnos || [];
    evaluaciones = data.evaluaciones || [];
  } else {
    cargarDatosDemo(false);
  }
}

function guardarEstado(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify({alumnos, evaluaciones}));
}

function cargarDatosDemo(render = true){
  alumnos = [
    {id:"A001", nombre:"María López", grado:1, seccion:"A", edad:12},
    {id:"A002", nombre:"Carlos Ramos", grado:2, seccion:"B", edad:13},
    {id:"A003", nombre:"Lucía Pérez", grado:3, seccion:"A", edad:14},
    {id:"A004", nombre:"Diego Salazar", grado:1, seccion:"C", edad:12},
    {id:"A005", nombre:"Ana Torres", grado:2, seccion:"A", edad:13},
    {id:"A006", nombre:"Luis Fernández", grado:3, seccion:"B", edad:14}
  ];

  evaluaciones = [
    crearEvaluacion("A001", "Aritmética", 9, 15, 92, 88, 82),
    crearEvaluacion("A002", "Álgebra", 10, 13, 80, 74, 70),
    crearEvaluacion("A003", "Geometría", 8, 11, 66, 62, 58),
    crearEvaluacion("A004", "Razonamiento Matemático", 12, 16, 90, 84, 86),
    crearEvaluacion("A005", "Trigonometría", 11, 14, 78, 80, 76),
    crearEvaluacion("A006", "Álgebra", 7, 10, 60, 58, 55)
  ];

  guardarEstado();
  if(render) renderTodo();
}

function registrarAlumno(){
  const nombre = document.getElementById("nombreAlumno").value.trim();
  const grado = Number(document.getElementById("gradoAlumno").value);
  const seccion = document.getElementById("seccionAlumno").value.trim().toUpperCase() || "-";
  const edad = Number(document.getElementById("edadAlumno").value);

  if(!nombre || !edad || edad < 10 || edad > 16){
    alert("Complete correctamente nombre y edad.");
    return;
  }

  const id = "A" + String(alumnos.length + 1).padStart(3, "0");
  alumnos.push({id, nombre, grado, seccion, edad});
  guardarEstado();

  document.getElementById("nombreAlumno").value = "";
  document.getElementById("seccionAlumno").value = "";
  document.getElementById("edadAlumno").value = "";

  renderTodo();
}

function crearEvaluacion(alumnoId, area, pretest, postest, asistencia, tareas, participacion){
  const alumno = alumnos.find(a => a.id === alumnoId);
  const mejora = Number((postest - pretest).toFixed(1));
  const porcentajeMejora = pretest > 0 ? Number((((postest - pretest) / pretest) * 100).toFixed(1)) : 0;
  const prediccion = predecir(pretest, postest, asistencia, tareas, participacion);

  return {
    id: "E" + Date.now() + Math.floor(Math.random()*1000),
    alumnoId,
    alumnoNombre: alumno ? alumno.nombre : "Sin nombre",
    grado: alumno ? alumno.grado : 1,
    area,
    pretest,
    postest,
    mejora,
    porcentajeMejora,
    asistencia,
    tareas,
    participacion,
    resultado: clasificarResultado(pretest, postest),
    riesgo: prediccion.riesgo,
    probabilidad: prediccion.probabilidad,
    recomendacion: prediccion.recomendacion
  };
}

function registrarEvaluacion(){
  const alumnoId = document.getElementById("selectAlumnoEvaluacion").value;
  const area = document.getElementById("areaDebil").value;
  const pretest = Number(document.getElementById("notaPretest").value);
  const postest = Number(document.getElementById("notaPostest").value);
  const asistencia = Number(document.getElementById("asistenciaEval").value);
  const tareas = Number(document.getElementById("tareasEval").value);
  const participacion = Number(document.getElementById("participacionEval").value);

  if(!alumnoId || !validarNumero(pretest, 0, 20) || !validarNumero(postest, 0, 20) ||
     !validarNumero(asistencia, 0, 100) || !validarNumero(tareas, 0, 100) || !validarNumero(participacion, 0, 100)){
    alert("Complete valores válidos: notas de 0 a 20 y porcentajes de 0 a 100.");
    return;
  }

  const nueva = crearEvaluacion(alumnoId, area, pretest, postest, asistencia, tareas, participacion);
  evaluaciones = evaluaciones.filter(e => e.alumnoId !== alumnoId);
  evaluaciones.push(nueva);
  guardarEstado();

  document.getElementById("resultadoEvaluacion").innerHTML = `
    <strong>${nueva.alumnoNombre}</strong><br>
    Pretest: <strong>${pretest}</strong> | Postest: <strong>${postest}</strong><br>
    Mejora: <strong>${nueva.mejora} puntos</strong> (${nueva.porcentajeMejora}%)<br>
    Resultado: <strong>${nueva.resultado}</strong><br>
    Predicción ML: <strong>${nueva.riesgo}</strong> | Probabilidad de mejora: <strong>${nueva.probabilidad}%</strong><br>
    Área sugerida para reforzar: <strong>${area}</strong>.
  `;

  renderTodo();
}

function validarNumero(valor, min, max){
  return !Number.isNaN(valor) && valor >= min && valor <= max;
}

function clasificarResultado(pretest, postest){
  if(postest > pretest && postest >= 14) return "Mejoró significativamente";
  if(postest > pretest && postest >= 11) return "Mejoró, pero sigue en proceso";
  if(postest === pretest) return "Sin mejora";
  if(postest < pretest) return "Bajó su rendimiento";
  return "Necesita refuerzo";
}

function predecir(pretest, postest, asistencia, tareas, participacion){
  const notaFinal = postest * 5;
  const mejora = Math.max(0, (postest - pretest) * 5);
  const puntaje = (notaFinal * 0.38) + (asistencia * 0.20) + (tareas * 0.18) + (participacion * 0.14) + (mejora * 0.10);

  if(puntaje >= 75){
    return {
      riesgo: "Riesgo bajo",
      probabilidad: Math.min(97, Math.round(puntaje + 8)),
      recomendacion: "Mantener ejercicios avanzados, retos matemáticos y seguimiento mensual."
    };
  }

  if(puntaje >= 55){
    return {
      riesgo: "Riesgo medio",
      probabilidad: Math.round(puntaje),
      recomendacion: "Aplicar repaso semanal, ejercicios guiados y revisión de errores frecuentes."
    };
  }

  return {
    riesgo: "Riesgo alto",
    probabilidad: Math.max(20, Math.round(puntaje)),
    recomendacion: "Brindar tutoría personalizada, comunicación con padres y plan de recuperación."
  };
}

function renderTodo(){
  renderAlumnos();
  renderSelectAlumnos();
  renderEvaluaciones();
  renderIndicadores();
  renderReporte();
  renderGraficos();
}

function renderAlumnos(){
  const tbody = document.getElementById("tablaAlumnos");
  tbody.innerHTML = "";

  alumnos.forEach(a => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${a.id}</td>
      <td>${a.nombre}</td>
      <td>${a.grado}.º secundaria</td>
      <td>${a.seccion}</td>
      <td>${a.edad}</td>
    `;
    tbody.appendChild(tr);
  });
}

function renderSelectAlumnos(){
  const select = document.getElementById("selectAlumnoEvaluacion");
  select.innerHTML = "";

  alumnos.forEach(a => {
    const opt = document.createElement("option");
    opt.value = a.id;
    opt.textContent = `${a.nombre} - ${a.grado}.º ${a.seccion}`;
    select.appendChild(opt);
  });
}

function renderEvaluaciones(){
  const tbody = document.getElementById("tablaEvaluaciones");
  tbody.innerHTML = "";

  evaluaciones.forEach(e => {
    const riesgoClass = e.riesgo === "Riesgo bajo" ? "badge-green" : e.riesgo === "Riesgo medio" ? "badge-yellow" : "badge-red";
    const resultadoClass = e.resultado.includes("significativamente") ? "badge-green" : e.resultado.includes("proceso") ? "badge-yellow" : "badge-red";
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${e.alumnoNombre}</td>
      <td>${e.grado}.º</td>
      <td>${e.pretest}</td>
      <td>${e.postest}</td>
      <td>${e.mejora}</td>
      <td><span class="badge ${resultadoClass}">${e.resultado}</span></td>
      <td><span class="badge ${riesgoClass}">${e.riesgo}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

function promedio(lista){
  if(!lista.length) return 0;
  return lista.reduce((a,b) => a + b, 0) / lista.length;
}

function renderIndicadores(){
  const total = alumnos.length;
  const promPre = promedio(evaluaciones.map(e => e.pretest));
  const promPost = promedio(evaluaciones.map(e => e.postest));
  const mejora = promPost - promPre;

  document.getElementById("totalAlumnos").textContent = total;
  document.getElementById("promPretest").textContent = promPre.toFixed(1);
  document.getElementById("promPostest").textContent = promPost.toFixed(1);
  document.getElementById("mejoraGeneral").textContent = (mejora >= 0 ? "+" : "") + mejora.toFixed(1);
}

function datosPorGrado(){
  return [1,2,3].map(grado => {
    const lista = evaluaciones.filter(e => e.grado === grado);
    return {
      grado,
      pretest: promedio(lista.map(e => e.pretest)),
      postest: promedio(lista.map(e => e.postest))
    };
  });
}

function conteoRiesgo(){
  const base = {"Riesgo bajo":0, "Riesgo medio":0, "Riesgo alto":0};
  evaluaciones.forEach(e => base[e.riesgo]++);
  return base;
}

function renderGraficos(){
  const ctxGrados = document.getElementById("chartGrados");
  const ctxRiesgo = document.getElementById("chartRiesgo");
  const porGrado = datosPorGrado();
  const riesgo = conteoRiesgo();

  if(chartGrados) chartGrados.destroy();
  if(chartRiesgo) chartRiesgo.destroy();

  chartGrados = new Chart(ctxGrados, {
    type: "bar",
    data: {
      labels: porGrado.map(d => `${d.grado}.º secundaria`),
      datasets: [
        { label: "Pretest", data: porGrado.map(d => d.pretest) },
        { label: "Postest", data: porGrado.map(d => d.postest) }
      ]
    },
    options: {
      responsive:true,
      scales:{ y:{ beginAtZero:true, max:20 } }
    }
  });

  chartRiesgo = new Chart(ctxRiesgo, {
    type: "doughnut",
    data: {
      labels: Object.keys(riesgo),
      datasets: [{ data: Object.values(riesgo) }]
    },
    options: { responsive:true }
  });
}

function renderReporte(){
  const promPre = promedio(evaluaciones.map(e => e.pretest));
  const promPost = promedio(evaluaciones.map(e => e.postest));
  const mejora = promPost - promPre;
  const mejoraron = evaluaciones.filter(e => e.postest > e.pretest).length;
  const porcentajeMejoraron = evaluaciones.length ? (mejoraron / evaluaciones.length) * 100 : 0;
  const riesgoAlto = evaluaciones.filter(e => e.riesgo === "Riesgo alto").length;

  document.getElementById("textoReporte").innerHTML = `
    El sistema registró <strong>${alumnos.length}</strong> estudiantes de 1.º, 2.º y 3.º de secundaria.
    El promedio del pretest fue <strong>${promPre.toFixed(1)}</strong> y el promedio del postest fue
    <strong>${promPost.toFixed(1)}</strong>. La diferencia general fue de
    <strong>${mejora >= 0 ? "+" : ""}${mejora.toFixed(1)} puntos</strong>.
    Además, el <strong>${porcentajeMejoraron.toFixed(1)}%</strong> de estudiantes presentó mejora
    luego de la evaluación. El modelo predictivo identificó <strong>${riesgoAlto}</strong> estudiantes
    con riesgo alto, por lo que se recomienda aplicar refuerzo personalizado y usar el chatbot IA
    para revisar videos de aritmética, álgebra, razonamiento matemático, geometría y trigonometría.
  `;
}

function inicializarLinksExamen(){
  const saved = JSON.parse(localStorage.getItem(EXAM_KEY) || "null") || defaultExamLinks;
  document.getElementById("linkPretest").href = saved.pretest;
  document.getElementById("linkPostest").href = saved.postest;
  document.getElementById("inputPretest").value = saved.pretest.includes("COLOCA") ? "" : saved.pretest;
  document.getElementById("inputPostest").value = saved.postest.includes("COLOCA") ? "" : saved.postest;
}

function guardarLinksExamen(){
  const pretest = document.getElementById("inputPretest").value.trim() || defaultExamLinks.pretest;
  const postest = document.getElementById("inputPostest").value.trim() || defaultExamLinks.postest;
  localStorage.setItem(EXAM_KEY, JSON.stringify({pretest, postest}));
  inicializarLinksExamen();
  alert("Links guardados correctamente en este navegador.");
}

function responderChatbot(){
  const grado = document.getElementById("chatGrado").value;
  const area = document.getElementById("chatArea").value;
  const pregunta = document.getElementById("chatPregunta").value.trim();
  const info = areas[area];

  const texto = pregunta.toLowerCase();
  let explicacion = "Te recomiendo empezar por los conceptos básicos y luego practicar ejercicios cortos.";
  if(texto.includes("fraccion") || texto.includes("fracciones")){
    explicacion = "Para fracciones, primero repasa suma, resta, multiplicación, división y simplificación. Usa dibujos o barras para entender las partes de un todo.";
  } else if(texto.includes("ecuacion") || texto.includes("ecuaciones")){
    explicacion = "Para ecuaciones, recuerda despejar la variable realizando la operación contraria en ambos lados de la igualdad.";
  } else if(texto.includes("triangulo") || texto.includes("ángulo") || texto.includes("angulos")){
    explicacion = "En geometría, identifica datos, fórmula y figura. Para triángulos revisa tipos de ángulos, perímetro y área.";
  } else if(texto.includes("seno") || texto.includes("coseno") || texto.includes("tangente")){
    explicacion = "En trigonometría, relaciona seno, coseno y tangente con los lados del triángulo rectángulo: opuesto, adyacente e hipotenusa.";
  } else if(texto.includes("serie") || texto.includes("razonamiento")){
    explicacion = "En razonamiento matemático, busca patrones: suma constante, multiplicación, alternancia o relación entre posiciones.";
  }

  const query = `${info.busqueda} ${grado} secundaria`;
  const youtube = crearLinkYoutube(query);
  const khan = `https://es.khanacademy.org/search?page_search_query=${encodeURIComponent(area + " " + grado + " secundaria")}`;

  document.getElementById("chatRespuesta").innerHTML = `
    <h4>Respuesta personalizada</h4>
    <p><strong>Grado:</strong> ${grado}.º de secundaria</p>
    <p><strong>Área:</strong> ${area}</p>
    <p>${explicacion}</p>

    <h4>Temas que debes reforzar</h4>
    <ul>${info.temas.map(t => `<li>${t}</li>`).join("")}</ul>

    <h4>Videos recomendados</h4>
    <p>
      <a href="${youtube}" target="_blank" rel="noopener">Ver videos en YouTube para ${area}</a><br>
      <a href="${khan}" target="_blank" rel="noopener">Buscar explicación en Khan Academy</a>
    </p>

    <h4>Actividad sugerida</h4>
    <p>Resuelve 5 ejercicios básicos, luego 5 intermedios y vuelve a rendir una práctica corta para medir tu avance.</p>
  `;
}

function crearLinkYoutube(query){
  return "https://www.youtube.com/results?search_query=" + encodeURIComponent(query);
}

function renderVideos(){
  const grid = document.getElementById("videoGrid");
  grid.innerHTML = "";

  Object.entries(areas).forEach(([area, data]) => {
    const card = document.createElement("div");
    card.className = "video-card";
    card.innerHTML = `
      <div class="big-icon">🎥</div>
      <h3>${area}</h3>
      <p>Temas sugeridos para reforzar:</p>
      <ul>${data.temas.map(t => `<li>${t}</li>`).join("")}</ul>
      <div class="video-links">
        <a class="btn btn-light" target="_blank" rel="noopener" href="${crearLinkYoutube(data.busqueda + " 1 secundaria")}">1.º</a>
        <a class="btn btn-light" target="_blank" rel="noopener" href="${crearLinkYoutube(data.busqueda + " 2 secundaria")}">2.º</a>
        <a class="btn btn-light" target="_blank" rel="noopener" href="${crearLinkYoutube(data.busqueda + " 3 secundaria")}">3.º</a>
      </div>
    `;
    grid.appendChild(card);
  });
}

function descargarCSV(){
  const filas = [
    ["Codigo","Estudiante","Grado","Area","Pretest","Postest","Mejora","PorcentajeMejora","Asistencia","Tareas","Participacion","Resultado","Riesgo","Probabilidad"]
  ];

  evaluaciones.forEach(e => {
    filas.push([
      e.alumnoId,
      e.alumnoNombre,
      e.grado,
      e.area,
      e.pretest,
      e.postest,
      e.mejora,
      e.porcentajeMejora,
      e.asistencia,
      e.tareas,
      e.participacion,
      e.resultado,
      e.riesgo,
      e.probabilidad
    ]);
  });

  const csv = filas.map(f => f.map(valor => `"${String(valor).replaceAll('"','""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], {type:"text/csv;charset=utf-8;"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "reporte_edumath_ml.csv";
  a.click();
  URL.revokeObjectURL(url);
}
