const API_URL = 'https://diario-treinos-1.onrender.com/api/workouts';

const form        = document.getElementById('entry-form');
const entryId     = document.getElementById('entry-id');
const titleInput  = document.getElementById('title');
const typeInput   = document.getElementById('type');
const durationInput   = document.getElementById('duration');
const intensityInput  = document.getElementById('intensity');
const exercisesInput  = document.getElementById('exercises');
const notesInput      = document.getElementById('notes');
const happenedAt      = document.getElementById('happenedAt');
const entriesList     = document.getElementById('entries-list');
const message         = document.getElementById('message');
const cancelEdit      = document.getElementById('cancel-edit');
const formTitle       = document.getElementById('form-title');
const reloadBtn       = document.getElementById('reload-btn');

function showMessage(text, isError = false) {
  message.textContent = text;
  message.style.color = isError ? '#e63946' : '#2ec4b6';
}

function clearForm() {
  form.reset();
  entryId.value = '';
  formTitle.textContent = 'Novo Treino';
  cancelEdit.classList.add('hidden');
  happenedAt.value = new Date().toISOString().slice(0, 16);
}

function formatDate(date) {
  return new Date(date).toLocaleString('pt-BR', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

function intensityColor(intensity) {
  const map = { 'Leve': '', 'Moderada': 'yellow', 'Intensa': 'yellow', 'Máxima': 'red' };
  return map[intensity] || '';
}

async function loadEntries() {
  try {
    entriesList.innerHTML = '<p class="empty-state" style="color:#555;text-align:center;padding:20px">Carregando...</p>';
    const response = await fetch(API_URL);
    const entries = await response.json();

    if (!entries.length) {
      entriesList.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🏋️</div>
          <p>Nenhum treino registrado ainda.<br>Comece agora!</p>
        </div>`;
      return;
    }

    entriesList.innerHTML = entries.map(entry => `
      <div class="entry-item">
        <div class="entry-title">${entry.title}</div>
        <div class="entry-meta">
          <span class="badge red">${entry.type}</span>
          <span class="badge">⏱ ${entry.duration} min</span>
          <span class="badge ${intensityColor(entry.intensity)}">${entry.intensity}</span>
        </div>
        ${entry.exercises ? `<div class="entry-exercises">${entry.exercises}</div>` : ''}
        ${entry.notes ? `<div class="entry-notes">"${entry.notes}"</div>` : ''}
        <div class="entry-date">📅 ${formatDate(entry.happenedAt)}</div>
        <div class="entry-buttons">
          <button class="btn btn-edit" onclick="editEntry('${entry._id}')">✏️ Editar</button>
          <button class="btn btn-delete" onclick="deleteEntry('${entry._id}')">🗑 Excluir</button>
        </div>
      </div>
    `).join('');
  } catch (err) {
    entriesList.innerHTML = `<p class="empty-state" style="color:#e63946">Erro ao carregar. Verifique se o servidor está rodando.</p>`;
  }
}

async function saveEntry(data) {
  const id = entryId.value;
  const url = id ? `${API_URL}/${id}` : API_URL;
  const method = id ? 'PUT' : 'POST';

  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  if (!response.ok) throw new Error('Erro ao salvar');
}

window.editEntry = async function (id) {
  try {
    const response = await fetch(`${API_URL}/${id}`);
    const entry = await response.json();

    entryId.value     = entry._id;
    titleInput.value  = entry.title;
    typeInput.value   = entry.type;
    durationInput.value  = entry.duration;
    intensityInput.value = entry.intensity;
    exercisesInput.value = entry.exercises || '';
    notesInput.value     = entry.notes || '';
    happenedAt.value     = new Date(entry.happenedAt).toISOString().slice(0, 16);

    formTitle.textContent = 'Editar Treino';
    cancelEdit.classList.remove('hidden');
    showMessage('Editando treino...');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch {
    showMessage('Erro ao carregar registro.', true);
  }
};

window.deleteEntry = async function (id) {
  if (!confirm('Deseja excluir este treino?')) return;
  try {
    await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    showMessage('Treino excluído com sucesso.');
    loadEntries();
  } catch {
    showMessage('Erro ao excluir.', true);
  }
};

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = {
    title:     titleInput.value,
    type:      typeInput.value,
    duration:  Number(durationInput.value),
    intensity: intensityInput.value,
    exercises: exercisesInput.value,
    notes:     notesInput.value,
    happenedAt: happenedAt.value
  };
  try {
    await saveEntry(data);
    showMessage(entryId.value ? '✅ Treino atualizado!' : '✅ Treino registrado!');
    clearForm();
    loadEntries();
  } catch {
    showMessage('Erro ao salvar treino.', true);
  }
});

cancelEdit.addEventListener('click', () => {
  clearForm();
  showMessage('Edição cancelada.');
});

reloadBtn.addEventListener('click', loadEntries);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register('./service-worker.js');
    } catch (e) {
      console.warn('SW não registrado:', e);
    }
  });
}

clearForm();
loadEntries();
