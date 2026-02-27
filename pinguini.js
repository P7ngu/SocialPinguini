"use strict";

document.addEventListener("DOMContentLoaded", () => {
  // Riferimenti agli elementi del DOM (selezionati tramite id) 
  const form = document.querySelector("#form form"); // il <form> dentro la sezione #form
  const inputFoto = document.getElementById("fotoPinguino");
  const inputNome = document.getElementById("nomePinguino");
  const textareaCuriosita = document.getElementById("curiositaPinguino");
  const video = document.querySelector("#videoPinguini video");

  // Se per qualunque motivo il form non esiste, evito errori in console.
  if (!form) return;

  // Feedback sotto al form 
  const boxMessaggi = document.createElement("div");
  boxMessaggi.id = "messaggiForm";
  boxMessaggi.setAttribute("role", "status"); // aiuta screen reader
  boxMessaggi.style.marginTop = "12px";
  form.appendChild(boxMessaggi);

  // Contenitore per anteprima immagine
  const boxAnteprima = document.createElement("div");
  boxAnteprima.id = "anteprimaFoto";
  boxAnteprima.style.marginTop = "12px";
  form.appendChild(boxAnteprima);

  // Contenitore riepilogo dati inseriti 
  const boxRiepilogo = document.createElement("div");
  boxRiepilogo.id = "riepilogoDati";
  boxRiepilogo.style.marginTop = "12px";
  form.appendChild(boxRiepilogo);

  // Aggiunta bottone Reset (non presente nell'HTML originale)
  const btnReset = document.createElement("button");
  btnReset.type = "button"; // NON  deve inviare il form
  btnReset.textContent = "Reset";
  btnReset.style.marginLeft = "8px";

  // Inserisco vicino al submit: dopo l'input submit già esistente
  const submit = form.querySelector('input[type="submit"]');
  if (submit) {
    submit.insertAdjacentElement("afterend", btnReset);
  } else {
    // fallback se non trova il submit
    form.appendChild(btnReset);
  }

  // Event listener: anteprima quando cambia il file 
  inputFoto.addEventListener("change", () => {
    mostraAnteprimaImmagine(inputFoto, boxAnteprima, boxMessaggi);
  });

  // Event listener: reset completo 
  btnReset.addEventListener("click", () => {
    form.reset();
    boxMessaggi.textContent = "";
    boxMessaggi.style.color = "";
    boxAnteprima.innerHTML = "";
    boxRiepilogo.innerHTML = "";
  });

  // --- Event listener: invio del form con validazioni minime ---
  form.addEventListener("submit", (event) => {
    // Preveniamo l'invio reale (così funziona anche offline)
    event.preventDefault();

    // Pulizia messaggi e riepilogo precedenti
    boxMessaggi.textContent = "";
    boxMessaggi.style.color = "";
    boxRiepilogo.innerHTML = "";

    // 1) Validazione: foto obbligatoria (required c'è già, ma controlliamo anche via JS)
    if (!inputFoto.files || inputFoto.files.length === 0) {
      mostraMessaggio(boxMessaggi, "Errore: devi inserire una foto del pinguino.", true);
      return;
    }

    // 2) Validazione: nome (non obbligatorio nel tuo HTML, ma se presente deve essere “pulito”)
    const nome = inputNome.value.trim();
    if (nome.length > 0 && nome.length > 20) {
      // maxlength nell'HTML già limita, ma controlliamo per correttezza
      mostraMessaggio(boxMessaggi, "Errore: il nome non può superare 20 caratteri.", true);
      return;
    }

    // 3) Validazione: curiosità max 200 (già nell'HTML, ma ripetiamo per didattica)
    const curiosita = textareaCuriosita.value.trim();
    if (curiosita.length > 200) {
      mostraMessaggio(boxMessaggi, "Errore: la curiosità non può superare 200 caratteri.", true);
      return;
    }

    // 4) Lettura dei radio (freddo/caldo/entrambi)
    const sceltaClima = form.querySelector('input[name="freddo-caldo"]:checked');
    const clima = sceltaClima ? sceltaClima.value : "non specificato";

    // 5) Lettura dei checkbox (stile)
    const stiliSelezionati = Array.from(
      form.querySelectorAll('input[name="stile"]:checked')
    ).map((cb) => cb.value);

    // 6) Creazione riepilogo (output testuale)
    const nomeDaMostrare = nome.length > 0 ? nome : "(nessun nome inserito)";
    const stiliDaMostrare =
      stiliSelezionati.length > 0 ? stiliSelezionati.join(", ") : "(nessuno)";

    // Nome file scelto (solo per feedback)
    const file = inputFoto.files[0];
    const nomeFile = file ? file.name : "(nessun file)";

    boxRiepilogo.innerHTML = `
      <h3>Riepilogo dati inseriti</h3>
      <ul>
        <li><strong>Clima:</strong> ${escapeHtml(clima)}</li>
        <li><strong>Stile:</strong> ${escapeHtml(stiliDaMostrare)}</li>
        <li><strong>Nome pinguino:</strong> ${escapeHtml(nomeDaMostrare)}</li>
        <li><strong>Curiosità:</strong> ${escapeHtml(curiosita || "(nessuna)")}</li>
        <li><strong>Foto:</strong> ${escapeHtml(nomeFile)}</li>
      </ul>
    `;

    // Messaggio di successo
    mostraMessaggio(
      boxMessaggi,
      "Dati validi! (Invio simulato) — se collegassi un server, ora il form potrebbe essere inviato.",
      false
    );
  });

  // --- Miglioria facoltativa (minima): play/pause del video con spazio ---
  if (video) {
    video.setAttribute("tabindex", "0"); // rende il video focusabile da tastiera
    video.addEventListener("keydown", (e) => {
      if (e.code === "Space") {
        e.preventDefault();
        if (video.paused) video.play();
        else video.pause();
      }
    });
  }
});

/* ---------------- FUNZIONI DI SUPPORTO (didattiche) ---------------- */

/**
 * Mostra un messaggio all'utente.
 * @param {HTMLElement} box - contenitore del messaggio
 * @param {string} testo - testo da mostrare
 * @param {boolean} isErrore - se true, stile "errore"
 */
function mostraMessaggio(box, testo, isErrore) {
  box.textContent = testo;
  box.style.color = isErrore ? "red" : "green";
}

/**
 * Mostra anteprima dell'immagine selezionata (solo se è un formato immagine).
 * @param {HTMLInputElement} inputFile
 * @param {HTMLElement} boxAnteprima
 * @param {HTMLElement} boxMessaggi
 */
function mostraAnteprimaImmagine(inputFile, boxAnteprima, boxMessaggi) {
  boxAnteprima.innerHTML = "";

  if (!inputFile.files || inputFile.files.length === 0) return;

  const file = inputFile.files[0];

  // Controllo base sul tipo MIME: deve iniziare con "image/"
  if (!file.type.startsWith("image/")) {
    mostraMessaggio(boxMessaggi, "Errore: il file selezionato non è un'immagine.", true);
    inputFile.value = ""; // svuota la scelta
    return;
  }

  // Creiamo un URL temporaneo per visualizzare l'immagine senza caricarla su internet
  const url = URL.createObjectURL(file);

  const img = document.createElement("img");
  img.src = url;
  img.alt = "Anteprima pinguino caricato";
  img.style.maxWidth = "320px";
  img.style.display = "block";
  img.style.marginTop = "8px";
  img.onload = () => {
    // Buona pratica: rilasciare la risorsa quando l'immagine è stata caricata
    URL.revokeObjectURL(url);
  };

  const titolo = document.createElement("p");
  titolo.textContent = "Anteprima foto selezionata:";
  titolo.style.marginBottom = "6px";

  boxAnteprima.appendChild(titolo);
  boxAnteprima.appendChild(img);
}

/**
 * Escape HTML di base per evitare che testo inserito dall'utente
 * possa essere interpretato come HTML nel riepilogo.
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}