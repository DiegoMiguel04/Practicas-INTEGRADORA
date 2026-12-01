const summaries = {
  "pln-espanol": "Una mirada a cómo adaptar el procesamiento del lenguaje natural a las particularidades del español.",
  "taller-noe-aguilar": "Una aproximación práctica al error HTTP 500 y a las consecuencias que una falla puede tener en el tiempo y los costos de un proyecto.",
  "ia-responsable": "Sesgos algorítmicos, transparencia y representación equitativa al diseñar soluciones con inteligencia artificial.",
  "ia-agentes": "Herramientas, modelos de lenguaje y agentes de IA que pueden acompañar el trabajo y el aprendizaje profesional.",
  "ingenieria-social": "Cómo la ingeniería social aprovecha la confianza y la conducta humana para abrir la puerta a un ataque.",
  "ama-exgoogler": "Una conversación abierta sobre trayectoria profesional, emprendimiento y el desarrollo responsable de la IA.",
  "ia-desarrollo-real": "El uso de asistentes de IA dentro de procesos reales de desarrollo de software.",
  "robot-multimodal": "Navegación de robots móviles combinando instrucciones en lenguaje natural con aprendizaje a partir de demostraciones.",
  "datos-estrategia": "El análisis de datos como apoyo para comprender escenarios y tomar decisiones estratégicas.",
  "sonrisa": "Una invitación a conservar la alegría y encontrar ánimo incluso cuando toca atravesar momentos difíciles.",
  "marcha-humana": "El análisis del movimiento humano mediante inteligencia artificial y entornos virtuales.",
  "estado-ia": "Un panorama del momento actual de la inteligencia artificial, sus capacidades y sus límites.",
  "seguridad-ia": "Los retos de proteger sistemas y datos mientras cambian las amenazas en la era de la IA.",
  "ml-salud": "Aplicaciones del aprendizaje automático para encontrar patrones y apoyar el trabajo en salud.",
  "diagnostico-aumentado": "La transición hacia herramientas de IA que pueden acompañar el razonamiento y el diagnóstico médico.",
  "apnea-sueno": "El papel que puede tener la inteligencia artificial al estudiar y detectar la apnea obstructiva del sueño.",
  "el-frenon": "Una historia de superación personal y resiliencia frente a una situación que cambió el rumbo de su vida.",
  "ia-tu-sabes": "Una invitación a cuestionar qué entendemos realmente cuando usamos herramientas de inteligencia artificial.",
  "copilotos-aula": "El lugar de los copilotos de IA en el aprendizaje de código, algoritmos y habilidades de programación.",
  "escuela-vienes": "Una reflexión sobre el origen educativo y cómo cada persona construye su propia trayectoria.",
  "codigo-dato": "La relación entre escribir software, organizar información y convertir datos en soluciones útiles.",
  "personas-procesos": "La innovación vista desde las personas, las formas de colaborar y los procesos que sostienen un producto.",
  "ecosistemas-digitales": "Cómo se conectan servicios, herramientas y personas dentro de un ecosistema digital."
};

const personalNotes = {
  "pln-espanol": {
    conclusion: "Concluyo que adaptar la IA al español exige cuidar sus matices lingüísticos y revisar a quién representan los datos.",
    interests: ["Me interesa cómo se reconocen los matices del español", "Me interesa la representatividad de los datos"],
    challenge: "Me propongo explorar un ejemplo de PLN en español y observar cómo responde ante distintas expresiones."
  },
  "ia-desarrollo-real": {
    conclusion: "Aprendí que debo revisar el código que propone la IA, comprobar su seguridad y confirmar que resuelva el problema real.",
    interests: ["Me interesa integrar IA en proyectos reales", "Me interesa comprobar la seguridad del código generado"],
    challenge: "Me propongo probar una herramienta de IA en mi siguiente proyecto y revisar cada cambio antes de aceptarlo."
  }
};

const dayOrder = ["Lunes 23 de noviembre de 2026", "Martes 24 de noviembre de 2026", "Miércoles 25 de noviembre de 2026", "Jueves 26 de noviembre de 2026", "Viernes 27 de noviembre de 2026"];
const dayShort = new Map(["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27"].map((date, i) => [date, ["Lun 23 nov", "Mar 24 nov", "Mié 25 nov", "Jue 26 nov", "Vie 27 nov"][i]]));
const timeline = document.querySelector("#timeline");
const dayFilters = document.querySelector("#day-filters");
const searchInput = document.querySelector("#session-search");
const resultCount = document.querySelector("#result-count");
let sessions = [];
let activeDay = "2026-11-23";
let searchTerm = "";

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}

function initials(name) {
  return name.replace(/^(Dra?\.|Mtra?\.|Ing\.|I\.S\.C\.|D\.C\.C?\.?|MGTI|L\.S\.C\.A\.|I\.T\.I\.C\.|M\.B\.A\.)\s*/i, "")
    .split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase();
}

function notesFor(session) {
  if (personalNotes[session.id]) return personalNotes[session.id];
  const reflection = session.reflection || { interests: ["Me interesa profundizar en el tema de esta sesión"], goal: "Investigar una fuente confiable y probar lo aprendido en una actividad propia." };
  return {
    conclusion: session.takeaway,
    interests: reflection.interests.map(interest => `Me interesa ${interest.charAt(0).toLowerCase()}${interest.slice(1)}`),
    challenge: `Me propongo ${reflection.goal.charAt(0).toLowerCase()}${reflection.goal.slice(1)}`
  };
}

function speakerMarkup(speaker) {
  const photo = speaker.photo ? `<img src="${escapeHtml(speaker.photo)}" alt="Retrato de ${escapeHtml(speaker.name)}" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'speaker-avatar',textContent:'${escapeHtml(initials(speaker.name))}'}))">` : `<span class="speaker-avatar" role="img" aria-label="Foto no disponible">${escapeHtml(initials(speaker.name))}</span>`;
  return `<div class="speaker">${photo}<span class="speaker-name">${escapeHtml(speaker.name)}</span></div>`;
}

function cardMarkup(session) {
  const showReflection = session.day === "2026-11-23" || session.id === "taller-noe-aguilar";
  const notes = showReflection ? notesFor(session) : null;
  const speakerNames = session.speakers.map(person => person.name).join(" ");
  const interests = notes?.interests.map(point => `<span class="interest-tag">${escapeHtml(point)}</span>`).join("") || "";
  return `<article class="session-row" data-search="${escapeHtml(`${session.title} ${speakerNames} ${session.format} ${session.takeaway}`.toLowerCase())}">
    <time class="session-time">${escapeHtml(session.time || "—")}</time><span class="session-node" aria-hidden="true"></span>
    <div class="session-card"><div class="card-top"><span class="format-pill">${escapeHtml(session.format || "Sesión")}</span><span class="place-pill">${escapeHtml(session.place || "Sede por confirmar")}</span></div>
    <h4 class="session-title">${escapeHtml(session.title)}</h4>${showReflection ? `<p class="synopsis">${escapeHtml(summaries[session.id] || "Una sesión para conocer nuevas perspectivas y reflexionar sobre el tema.")}</p>` : ""}
    <div class="speakers">${session.speakers.map(speakerMarkup).join("")}</div>
    ${showReflection ? `<div class="reflection-grid"><section class="reflection"><div class="reflection-label"><span>✳</span> Mi conclusión</div><p>${escapeHtml(notes.conclusion)}</p></section>
    <section class="reflection"><div class="reflection-label"><span>⌕</span> Mis intereses</div><div class="interest-list">${interests}</div></section>
    <section class="reflection"><div class="reflection-label"><span>↗</span> Mi reto personal</div><p>${escapeHtml(notes.challenge)}</p></section></div>` : ""}</div></article>`;
}

function renderFilters() {
  const dates = [...new Set(sessions.map(session => session.day))];
  const buttons = [...["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27"].filter(date => dates.includes(date)).map(date => [date, dayShort.get(date)]), ["all", "Todo el recorrido"]];
  dayFilters.innerHTML = buttons.map(([value, label]) => `<button class="filter-button" type="button" data-day="${escapeHtml(value)}" aria-pressed="${activeDay === value}">${escapeHtml(label)}</button>`).join("");
}

function renderTimeline() {
  const visible = sessions.filter(session => {
    const matchesDay = activeDay === "all" || session.day === activeDay;
    const text = `${session.title} ${session.speakers.map(person => person.name).join(" ")} ${summaries[session.id] || ""}`.toLocaleLowerCase("es");
    return matchesDay && (!searchTerm || text.includes(searchTerm));
  });
  resultCount.textContent = `${visible.length} ${visible.length === 1 ? "sesión" : "sesiones"} en el recorrido`;
  if (!visible.length) {
    timeline.innerHTML = '<p class="empty-state">No encontré sesiones con esa búsqueda. Prueba con otro tema o ponente.</p>';
    return;
  }
  const dates = [...new Set(visible.map(session => session.date))].sort((a, b) => {
    const ai = dayOrder.indexOf(a), bi = dayOrder.indexOf(b);
    return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
  });
  timeline.innerHTML = dates.map(date => {
    const daySessions = visible.filter(session => session.date === date).sort((a, b) => (a.time || "99:99").localeCompare(b.time || "99:99"));
    return `<section class="day-block"><header class="day-heading"><span class="day-date">${escapeHtml(date.split(" ").slice(0, 1).join(" ").toUpperCase())}</span><h3>${escapeHtml(date)}<span>${daySessions.length} ${daySessions.length === 1 ? "sesión" : "sesiones"}</span></h3></header>${daySessions.map(cardMarkup).join("")}</section>`;
  }).join("");
}

dayFilters.addEventListener("click", event => {
  const button = event.target.closest("button[data-day]");
  if (!button) return;
  activeDay = button.dataset.day;
  renderFilters();
  renderTimeline();
});
searchInput.addEventListener("input", () => {
  searchTerm = searchInput.value.trim().toLocaleLowerCase("es");
  renderTimeline();
});

fetch("sessions.json").then(response => {
  if (!response.ok) throw new Error("No se pudo cargar el archivo de sesiones.");
  return response.json();
}).then(data => {
  sessions = data;
  renderFilters();
  renderTimeline();
}).catch(error => {
  timeline.innerHTML = `<p class="empty-state">${escapeHtml(error.message)} Abre el proyecto desde un servidor local para cargar sus datos.</p>`;
});

