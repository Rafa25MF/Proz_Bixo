const STORAGE_KEY_PETS = "proz_animais_pets";
const STORAGE_KEY_LAST = "proz_animais_last_id";
const STORAGE_KEY_RECEIPT_CURRENT = "proz_animais_receipt_current";

function readArrayFromStorage(key) {
  const raw = localStorage.getItem(key);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function writeArrayToStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getPets() {
  return readArrayFromStorage(STORAGE_KEY_PETS);
}

function savePets(pets) {
  writeArrayToStorage(STORAGE_KEY_PETS, pets);
}

function getTodayIso() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(dateValue) {
  if (!dateValue || !String(dateValue).includes("-")) return "-";
  const [year, month, day] = String(dateValue).split("-");
  return `${day}/${month}/${year}`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function parseServicesText(rawValue) {
  return String(rawValue || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function servicesToText(services) {
  if (!Array.isArray(services) || services.length === 0) return "";
  return services.join(", ");
}

function getCheckedValues(selector) {
  return Array.from(document.querySelectorAll(selector))
    .filter((input) => input.checked)
    .map((input) => input.value);
}

function defineDateDefaults(inputId) {
  const input = document.getElementById(inputId);
  if (!input) return;

  const today = getTodayIso();
  input.min = today;
  if (!input.value) input.value = today;
}

function defineDefaultDate() {
  defineDateDefaults("data_agendamento");
}

function showFormMessage(message, type) {
  const host = document.getElementById("mensagem-form");
  if (!host) return;

  host.className = `message ${type}`;
  host.textContent = message;
}

function showContactFeedback(message, type) {
  const host = document.getElementById("landing-contact-feedback");
  if (!host) return;

  host.className = "contact-feedback";
  if (type === "ok") host.classList.add("is-ok");
  if (type === "warn") host.classList.add("is-warn");
  host.textContent = message;
}

function showCrudFeedback(hostId, message, type) {
  const host = document.getElementById(hostId);
  if (!host) return;

  host.className = `crud-feedback ${type}`;
  host.textContent = message;
}

function clearCrudFeedback(hostId) {
  const host = document.getElementById(hostId);
  if (!host) return;
  host.className = "crud-feedback";
  host.textContent = "";
}

function getCurrentReceiptId() {
  return localStorage.getItem(STORAGE_KEY_RECEIPT_CURRENT);
}

function setCurrentReceiptId(id) {
  if (!id) {
    localStorage.removeItem(STORAGE_KEY_RECEIPT_CURRENT);
    return;
  }
  localStorage.setItem(STORAGE_KEY_RECEIPT_CURRENT, id);
}

function getPetById(id) {
  return getPets().find((pet) => pet.id === id) || null;
}

function getFallbackPetId(pets) {
  if (!pets.length) return "";
  const sorted = [...pets].sort((a, b) => (a.criadoEm < b.criadoEm ? 1 : -1));
  return sorted[0]?.id || "";
}

function deletePetRecord(petId) {
  const pets = getPets();
  const updated = pets.filter((pet) => pet.id !== petId);
  if (updated.length === pets.length) return false;

  savePets(updated);

  const fallbackId = getFallbackPetId(updated);
  const lastId = localStorage.getItem(STORAGE_KEY_LAST);
  const currentId = getCurrentReceiptId();

  if (lastId === petId) {
    if (fallbackId) localStorage.setItem(STORAGE_KEY_LAST, fallbackId);
    else localStorage.removeItem(STORAGE_KEY_LAST);
  }

  if (currentId === petId) setCurrentReceiptId(fallbackId || "");

  return true;
}

function refreshAllViews() {
  renderPetsTable();
  renderReceipt();
}

function submitLandingContact(event) {
  event.preventDefault();

  const nome = document.getElementById("contato_nome")?.value.trim();
  const assunto = document.getElementById("contato_assunto")?.value.trim();
  const email = document.getElementById("contato_email")?.value.trim();
  const telefone = document.getElementById("contato_telefone")?.value.trim();
  const mensagem = document.getElementById("contato_mensagem")?.value.trim();

  if (!nome || !assunto || !email || !mensagem) {
    showContactFeedback("Preencha os campos obrigatórios para enviar sua mensagem.", "warn");
    return;
  }

  showContactFeedback("Mensagem enviada com sucesso.", "ok");

  const form = document.getElementById("landing-contact-form");
  if (form) form.reset();
}

function cadastrarPet(event) {
  event.preventDefault();

  const nomePet = document.getElementById("nome_pet")?.value.trim();
  const especiePet = document.getElementById("especie_pet")?.value;
  const racaPet = document.getElementById("raca_pet")?.value.trim();
  const idadePet = document.getElementById("idade_pet")?.value;
  const sexoPet = document.querySelector('input[name="sexo_pet"]:checked')?.value || "Não informado";

  const nomeTutor = document.getElementById("nome_tutor")?.value.trim();
  const telefoneTutor = document.getElementById("telefone_tutor")?.value.trim();
  const emailTutor = document.getElementById("email_tutor")?.value.trim();
  const contatoEmergencia = document.getElementById("contato_emergencia")?.value.trim();

  const dataAgendamento = document.getElementById("data_agendamento")?.value;
  const horaAgendamento = document.getElementById("hora_agendamento")?.value;
  const observacoes = document.getElementById("observacoes")?.value.trim();
  const servicos = getCheckedValues(".servico_pet");

  if (!nomePet || !especiePet || !nomeTutor || !telefoneTutor || !dataAgendamento || !horaAgendamento) {
    showFormMessage("Preencha os campos obrigatórios para concluir o cadastro.", "warn");
    return;
  }

  if (servicos.length === 0) {
    showFormMessage("Selecione ao menos um serviço para continuar.", "warn");
    return;
  }

  const id = `pet_${Date.now()}`;
  const pets = getPets();
  pets.push({
    id,
    nomePet,
    especiePet,
    racaPet,
    idadePet,
    sexoPet,
    nomeTutor,
    telefoneTutor,
    emailTutor,
    contatoEmergencia,
    dataAgendamento,
    horaAgendamento,
    observacoes,
    servicos,
    criadoEm: new Date().toISOString()
  });

  savePets(pets);
  localStorage.setItem(STORAGE_KEY_LAST, id);
  setCurrentReceiptId(id);

  showFormMessage("Cadastro salvo com sucesso. Gerando comprovante...", "ok");

  const form = document.getElementById("pet-form");
  if (form) form.reset();
  defineDefaultDate();

  const radioDefault = document.querySelector('input[name="sexo_pet"][value="Não informado"]');
  if (radioDefault) radioDefault.checked = true;

  setTimeout(() => {
    window.location.href = `comprovante.html?id=${id}`;
  }, 500);
}

function renderPetsTable() {
  const tbody = document.getElementById("pets-table-body");
  if (!tbody) return;

  const pets = getPets().sort((a, b) => (a.criadoEm < b.criadoEm ? 1 : -1));
  const wrap = document.getElementById("pets-table-wrap");
  const empty = document.getElementById("pets-empty");
  const countPill = document.getElementById("pet-count-pill");

  if (countPill) countPill.textContent = `${pets.length} registros`;

  if (pets.length === 0) {
    if (wrap) wrap.hidden = true;
    if (empty) empty.hidden = false;
    return;
  }

  if (wrap) wrap.hidden = false;
  if (empty) empty.hidden = true;

  tbody.innerHTML = pets
    .map((pet) => {
      const especieRaca = `${pet.especiePet || "-"} / ${pet.racaPet || "-"}`;
      const agendamento = `${formatDate(pet.dataAgendamento)} ${pet.horaAgendamento || ""}`.trim();
      return `
        <tr>
          <td>${escapeHtml(pet.nomePet || "-")}</td>
          <td>${escapeHtml(especieRaca)}</td>
          <td>${escapeHtml(pet.nomeTutor || "-")}</td>
          <td>${escapeHtml(pet.telefoneTutor || "-")}</td>
          <td>${escapeHtml(servicesToText(pet.servicos) || "-")}</td>
          <td>${escapeHtml(agendamento)}</td>
          <td>
            <div class="table-actions">
              <button type="button" class="btn btn-neutral btn-small" data-pet-action="edit" data-id="${escapeHtml(pet.id)}">Editar</button>
              <button type="button" class="btn btn-danger btn-small" data-pet-action="delete" data-id="${escapeHtml(pet.id)}">Excluir</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

function showPetsFormMessage(message, type) {
  showCrudFeedback("pets-form-message", message, type);
}

function resetPetsCrudForm(clearMessage = true) {
  const form = document.getElementById("pets-crud-form");
  if (!form) return;

  form.reset();
  defineDateDefaults("crud_pet_data");

  const hiddenId = document.getElementById("crud_pet_id");
  if (hiddenId) hiddenId.value = "";

  const submitButton = form.querySelector('button[type="submit"]');
  if (submitButton) submitButton.textContent = "Salvar Pet";

  const cancelButton = document.getElementById("pets-cancel-edit");
  if (cancelButton) cancelButton.hidden = true;

  if (clearMessage) clearCrudFeedback("pets-form-message");
}

function fillPetsCrudForm(pet) {
  if (!pet) return;

  const hiddenId = document.getElementById("crud_pet_id");
  const nomeInput = document.getElementById("crud_pet_nome");
  const especieInput = document.getElementById("crud_pet_especie");
  const racaInput = document.getElementById("crud_pet_raca");
  const tutorInput = document.getElementById("crud_pet_tutor");
  const telInput = document.getElementById("crud_pet_telefone");
  const servicesInput = document.getElementById("crud_pet_servicos");
  const dataInput = document.getElementById("crud_pet_data");
  const horaInput = document.getElementById("crud_pet_hora");
  const submitButton = document.querySelector('#pets-crud-form button[type="submit"]');
  const cancelButton = document.getElementById("pets-cancel-edit");

  if (hiddenId) hiddenId.value = pet.id;
  if (nomeInput) nomeInput.value = pet.nomePet || "";
  if (especieInput) especieInput.value = pet.especiePet || "";
  if (racaInput) racaInput.value = pet.racaPet || "";
  if (tutorInput) tutorInput.value = pet.nomeTutor || "";
  if (telInput) telInput.value = pet.telefoneTutor || "";
  if (servicesInput) servicesInput.value = servicesToText(pet.servicos);
  if (dataInput) dataInput.value = pet.dataAgendamento || "";
  if (horaInput) horaInput.value = pet.horaAgendamento || "";
  if (submitButton) submitButton.textContent = "Atualizar Pet";
  if (cancelButton) cancelButton.hidden = false;

  showPetsFormMessage("Modo edição ativado para este pet.", "ok");
}

function submitPetsCrudForm(event) {
  event.preventDefault();

  const hiddenId = document.getElementById("crud_pet_id")?.value.trim();
  const nomePet = document.getElementById("crud_pet_nome")?.value.trim();
  const especiePet = document.getElementById("crud_pet_especie")?.value.trim();
  const racaPet = document.getElementById("crud_pet_raca")?.value.trim();
  const nomeTutor = document.getElementById("crud_pet_tutor")?.value.trim();
  const telefoneTutor = document.getElementById("crud_pet_telefone")?.value.trim();
  const servicosRaw = document.getElementById("crud_pet_servicos")?.value.trim();
  const dataAgendamento = document.getElementById("crud_pet_data")?.value;
  const horaAgendamento = document.getElementById("crud_pet_hora")?.value;

  const servicos = parseServicesText(servicosRaw);

  if (!nomePet || !especiePet || !nomeTutor || !telefoneTutor || !dataAgendamento || !horaAgendamento || servicos.length === 0) {
    showPetsFormMessage("Preencha os campos obrigatórios para salvar o pet.", "warn");
    return;
  }

  const pets = getPets();
  let targetId = hiddenId;

  if (hiddenId) {
    const target = pets.find((pet) => pet.id === hiddenId);
    if (!target) {
      showPetsFormMessage("Pet não encontrado para edição.", "warn");
      return;
    }

    target.nomePet = nomePet;
    target.especiePet = especiePet;
    target.racaPet = racaPet;
    target.nomeTutor = nomeTutor;
    target.telefoneTutor = telefoneTutor;
    target.servicos = servicos;
    target.dataAgendamento = dataAgendamento;
    target.horaAgendamento = horaAgendamento;
  } else {
    targetId = `pet_${Date.now()}`;
    pets.push({
      id: targetId,
      nomePet,
      especiePet,
      racaPet,
      idadePet: "",
      sexoPet: "Não informado",
      nomeTutor,
      telefoneTutor,
      emailTutor: "",
      contatoEmergencia: "",
      dataAgendamento,
      horaAgendamento,
      observacoes: "",
      servicos,
      criadoEm: new Date().toISOString()
    });
  }

  savePets(pets);
  localStorage.setItem(STORAGE_KEY_LAST, targetId);
  setCurrentReceiptId(targetId);

  showPetsFormMessage("Pet salvo com sucesso.", "ok");
  resetPetsCrudForm(false);
  refreshAllViews();
}

function handlePetsTableActions(event) {
  const button = event.target.closest("[data-pet-action]");
  if (!button) return;

  const petId = button.getAttribute("data-id");
  const action = button.getAttribute("data-pet-action");
  if (!petId || !action) return;

  if (action === "edit") {
    fillPetsCrudForm(getPetById(petId));
    return;
  }

  if (action === "delete") {
    if (!window.confirm("Deseja excluir este pet?")) return;
    if (deletePetRecord(petId)) {
      showPetsFormMessage("Pet excluído com sucesso.", "ok");
      resetPetsCrudForm(false);
      refreshAllViews();
    }
  }
}
function buildReceiptCard(pet, includePrintButton = true) {
  const servicos = servicesToText(pet.servicos) || "Nenhum";
  return `
    <article class="receipt-card">
      <div class="receipt-head">
        <h3>Comprovante #${escapeHtml(pet.id)}</h3>
        <p>Data do atendimento: ${escapeHtml(formatDate(pet.dataAgendamento))} - ${escapeHtml(pet.horaAgendamento || "-")}</p>
      </div>
      <div class="receipt-grid">
        <div>
          <strong>Nome do pet</strong>
          <span>${escapeHtml(pet.nomePet || "-")}</span>
        </div>
        <div>
          <strong>Espécie / Raça</strong>
          <span>${escapeHtml(`${pet.especiePet || "-"} / ${pet.racaPet || "-"}`)}</span>
        </div>
        <div>
          <strong>Sexo</strong>
          <span>${escapeHtml(pet.sexoPet || "-")}</span>
        </div>
        <div>
          <strong>Idade</strong>
          <span>${escapeHtml(pet.idadePet || "-")}</span>
        </div>
        <div>
          <strong>Tutor</strong>
          <span>${escapeHtml(pet.nomeTutor || "-")}</span>
        </div>
        <div>
          <strong>Telefone</strong>
          <span>${escapeHtml(pet.telefoneTutor || "-")}</span>
        </div>
        <div class="receipt-full">
          <strong>Serviços</strong>
          <span>${escapeHtml(servicos)}</span>
        </div>
        <div class="receipt-full">
          <strong>Observações</strong>
          <span>${escapeHtml(pet.observacoes || "Sem observações")}</span>
        </div>
      </div>
      ${includePrintButton ? `<div class="actions-row"><button type="button" class="btn btn-primary" id="print-receipt" data-id="${escapeHtml(pet.id)}">Imprimir Comprovante</button></div>` : ""}
    </article>
  `;
}

function printReceiptById(petId) {
  const pet = getPetById(petId);
  if (!pet) return;

  const printWindow = window.open("", "_blank", "width=900,height=700");
  if (!printWindow) return;

  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <title>Comprovante ${escapeHtml(pet.id)}</title>
      <link rel="stylesheet" href="style.css">
    </head>
    <body class="receipt-print-body">${buildReceiptCard(pet, false)}</body>
    </html>
  `);
  printWindow.document.close();

  setTimeout(() => {
    printWindow.focus();
    printWindow.print();
  }, 200);
}

function showReceiptFormMessage(message, type) {
  showCrudFeedback("receipt-form-message", message, type);
}

function resetReceiptForm(clearMessage = true) {
  const form = document.getElementById("receipt-form");
  if (!form) return;

  form.reset();
  defineDateDefaults("receipt_data");

  const hiddenId = document.getElementById("receipt_id");
  if (hiddenId) hiddenId.value = "";

  const submitButton = form.querySelector('button[type="submit"]');
  if (submitButton) submitButton.textContent = "Salvar Comprovante";

  const cancelButton = document.getElementById("receipt-cancel-edit");
  if (cancelButton) cancelButton.hidden = true;

  if (clearMessage) clearCrudFeedback("receipt-form-message");
}

function fillReceiptForm(pet) {
  if (!pet) return;

  const hiddenId = document.getElementById("receipt_id");
  const petInput = document.getElementById("receipt_pet");
  const tutorInput = document.getElementById("receipt_tutor");
  const telInput = document.getElementById("receipt_tel");
  const servicosInput = document.getElementById("receipt_servicos");
  const dataInput = document.getElementById("receipt_data");
  const horaInput = document.getElementById("receipt_hora");
  const obsInput = document.getElementById("receipt_obs");
  const submitButton = document.querySelector('#receipt-form button[type="submit"]');
  const cancelButton = document.getElementById("receipt-cancel-edit");

  if (hiddenId) hiddenId.value = pet.id;
  if (petInput) petInput.value = pet.nomePet || "";
  if (tutorInput) tutorInput.value = pet.nomeTutor || "";
  if (telInput) telInput.value = pet.telefoneTutor || "";
  if (servicosInput) servicosInput.value = servicesToText(pet.servicos);
  if (dataInput) dataInput.value = pet.dataAgendamento || "";
  if (horaInput) horaInput.value = pet.horaAgendamento || "";
  if (obsInput) obsInput.value = pet.observacoes || "";
  if (submitButton) submitButton.textContent = "Atualizar Comprovante";
  if (cancelButton) cancelButton.hidden = false;

  showReceiptFormMessage("Modo edição ativado para este comprovante.", "ok");
}

function submitReceiptForm(event) {
  event.preventDefault();

  const hiddenId = document.getElementById("receipt_id")?.value.trim();
  const nomePet = document.getElementById("receipt_pet")?.value.trim();
  const nomeTutor = document.getElementById("receipt_tutor")?.value.trim();
  const telefoneTutor = document.getElementById("receipt_tel")?.value.trim();
  const servicosRaw = document.getElementById("receipt_servicos")?.value.trim();
  const dataAgendamento = document.getElementById("receipt_data")?.value;
  const horaAgendamento = document.getElementById("receipt_hora")?.value;
  const observacoes = document.getElementById("receipt_obs")?.value.trim();

  const servicos = parseServicesText(servicosRaw);

  if (!nomePet || !nomeTutor || !dataAgendamento || !horaAgendamento || servicos.length === 0) {
    showReceiptFormMessage("Preencha pet, tutor, serviços, data e horário.", "warn");
    return;
  }

  const pets = getPets();
  let targetId = hiddenId;

  if (hiddenId) {
    const target = pets.find((pet) => pet.id === hiddenId);
    if (!target) {
      showReceiptFormMessage("Comprovante não encontrado para edição.", "warn");
      return;
    }

    target.nomePet = nomePet;
    target.nomeTutor = nomeTutor;
    target.telefoneTutor = telefoneTutor;
    target.dataAgendamento = dataAgendamento;
    target.horaAgendamento = horaAgendamento;
    target.servicos = servicos;
    target.observacoes = observacoes;
  } else {
    targetId = `pet_${Date.now()}`;
    pets.push({
      id: targetId,
      nomePet,
      especiePet: "Não informado",
      racaPet: "-",
      idadePet: "",
      sexoPet: "Não informado",
      nomeTutor,
      telefoneTutor,
      emailTutor: "",
      contatoEmergencia: "",
      dataAgendamento,
      horaAgendamento,
      observacoes,
      servicos,
      criadoEm: new Date().toISOString()
    });
  }

  savePets(pets);
  localStorage.setItem(STORAGE_KEY_LAST, targetId);
  setCurrentReceiptId(targetId);

  showReceiptFormMessage("Comprovante salvo com sucesso.", "ok");
  resetReceiptForm(false);
  refreshAllViews();
}

function handleReceiptTableActions(event) {
  const button = event.target.closest("[data-receipt-action]");
  if (!button) return;

  const petId = button.getAttribute("data-id");
  const action = button.getAttribute("data-receipt-action");
  if (!petId || !action) return;

  const pet = getPetById(petId);
  if (!pet) return;

  if (action === "view") {
    setCurrentReceiptId(petId);
    renderReceipt();
    return;
  }

  if (action === "edit") {
    fillReceiptForm(pet);
    return;
  }

  if (action === "print") {
    printReceiptById(petId);
    return;
  }

  if (action === "delete") {
    if (!window.confirm("Deseja excluir este comprovante?")) return;
    if (deletePetRecord(petId)) {
      showReceiptFormMessage("Comprovante excluído com sucesso.", "ok");
      resetReceiptForm(false);
      refreshAllViews();
    }
  }
}

function renderReceiptTable() {
  const tbody = document.getElementById("receipt-table-body");
  if (!tbody) return;

  const pets = getPets().sort((a, b) => (a.criadoEm < b.criadoEm ? 1 : -1));
  const wrap = document.getElementById("receipt-table-wrap");
  const empty = document.getElementById("receipt-empty");

  if (pets.length === 0) {
    if (wrap) wrap.hidden = true;
    if (empty) empty.hidden = false;
    return;
  }

  if (wrap) wrap.hidden = false;
  if (empty) empty.hidden = true;

  tbody.innerHTML = pets
    .map((pet) => `
      <tr>
        <td>${escapeHtml(pet.id)}</td>
        <td>${escapeHtml(`${formatDate(pet.dataAgendamento)} ${pet.horaAgendamento || "-"}`)}</td>
        <td>${escapeHtml(pet.nomePet || "-")}</td>
        <td>${escapeHtml(pet.nomeTutor || "-")}</td>
        <td>${escapeHtml(servicesToText(pet.servicos) || "-")}</td>
        <td>
          <div class="table-actions">
            <button type="button" class="btn btn-neutral btn-small" data-receipt-action="view" data-id="${escapeHtml(pet.id)}">Ver</button>
            <button type="button" class="btn btn-neutral btn-small" data-receipt-action="edit" data-id="${escapeHtml(pet.id)}">Editar</button>
            <button type="button" class="btn btn-neutral btn-small" data-receipt-action="print" data-id="${escapeHtml(pet.id)}">Imprimir</button>
            <button type="button" class="btn btn-danger btn-small" data-receipt-action="delete" data-id="${escapeHtml(pet.id)}">Excluir</button>
          </div>
        </td>
      </tr>
    `)
    .join("");
}

function resolveReceiptTargetId(pets) {
  const urlParams = new URLSearchParams(window.location.search);
  const idFromUrl = urlParams.get("id");
  const idFromCurrent = getCurrentReceiptId();
  const idFromLast = localStorage.getItem(STORAGE_KEY_LAST);

  if (idFromUrl) return idFromUrl;
  if (idFromCurrent) return idFromCurrent;
  if (idFromLast) return idFromLast;
  return pets[0]?.id || "";
}

function renderReceipt() {
  const host = document.getElementById("receipt-host");
  if (!host) return;

  const pets = getPets().sort((a, b) => (a.criadoEm < b.criadoEm ? 1 : -1));
  const targetId = resolveReceiptTargetId(pets);

  if (!targetId) {
    host.innerHTML = `<div class="empty-state">Nenhum comprovante encontrado. Cadastre um atendimento para gerar o primeiro.</div>`;
    return;
  }

  const pet = pets.find((item) => item.id === targetId);
  if (!pet) {
    host.innerHTML = `<div class="empty-state">Comprovante não localizado. Verifique se o cadastro ainda existe.</div>`;
    return;
  }

  setCurrentReceiptId(pet.id);
  localStorage.setItem(STORAGE_KEY_LAST, pet.id);
  host.innerHTML = buildReceiptCard(pet, true);

  const printButton = document.getElementById("print-receipt");
  if (printButton) {
    printButton.addEventListener("click", () => {
      const id = printButton.getAttribute("data-id");
      printReceiptById(id);
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const petForm = document.getElementById("pet-form");
  if (petForm) {
    defineDefaultDate();
    petForm.addEventListener("submit", cadastrarPet);
  }

  const contactForm = document.getElementById("landing-contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", submitLandingContact);
  }

  const petsCrudForm = document.getElementById("pets-crud-form");
  if (petsCrudForm) {
    defineDateDefaults("crud_pet_data");
    petsCrudForm.addEventListener("submit", submitPetsCrudForm);
    resetPetsCrudForm();
  }

  const petsCancelEdit = document.getElementById("pets-cancel-edit");
  if (petsCancelEdit) {
    petsCancelEdit.addEventListener("click", () => resetPetsCrudForm());
  }

  const petsBody = document.getElementById("pets-table-body");
  if (petsBody) {
    petsBody.addEventListener("click", handlePetsTableActions);
  }

  refreshAllViews();
});
