const API_BASE = 'http://localhost:3000/api';

const input = document.querySelector('#city-input');
const searchButton = document.querySelector('#search-button');
const statusBox = document.querySelector('#search-status');
const resultsBox = document.querySelector('#city-results');
const weatherSection = document.querySelector('#weather-section');

let selectedCity = null;

function setStatus(message, isError = false) {
  statusBox.textContent = message;
  statusBox.style.color = isError ? '#c24d4d' : '#8998aa';
}

async function pesquisarCidades() {
  const nome = input.value.trim();
  resultsBox.hidden = true;
  resultsBox.innerHTML = '';
  weatherSection.hidden = true;

  if (nome.length < 2) {
    setStatus('Digite pelo menos 2 caracteres para pesquisar.', true);
    return;
  }

  searchButton.disabled = true;
  setStatus('Buscando cidades...');
  try {
    const response = await fetch(`${API_BASE}/cidades?nome=${encodeURIComponent(nome)}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.erro || 'Não foi possível pesquisar.');
    if (!data.resultados.length) {
      setStatus('Nenhuma cidade encontrada. Tente outro nome.', true);
      return;
    }
    setStatus(data.resultados.length > 1 ? 'Encontramos estas opções. Selecione a cidade desejada:' : 'Cidade encontrada. Selecione para consultar o clima:');
    resultsBox.hidden = false;
    data.resultados.forEach((city) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'city-option';
      const details = [city.estado, city.pais].filter(Boolean).join(', ');
      button.innerHTML = `<span>${escapeHtml(city.nome)}<small>${escapeHtml(details)}</small></span><span>→</span>`;
      button.addEventListener('click', () => consultarClima(city));
      resultsBox.appendChild(button);
    });
  } catch (error) {
    setStatus(error.message || 'Erro de conexão com o servidor.', true);
  } finally {
    searchButton.disabled = false;
  }
}

async function consultarClima(city) {
  selectedCity = city;
  setStatus(`Consultando o clima de ${city.nome}...`);
  resultsBox.hidden = true;
  try {
    const params = new URLSearchParams({
      cidade: city.nome,
      pais: city.pais,
      latitude: city.latitude,
      longitude: city.longitude
    });
    const response = await fetch(`${API_BASE}/clima?${params}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.erro || 'Não foi possível consultar o clima.');
    renderWeather(data);
    setStatus('Consulta concluída com sucesso.');
  } catch (error) {
    setStatus(error.message || 'Erro ao consultar o clima.', true);
  }
}

function renderWeather(data) {
  document.querySelector('#location-name').textContent = data.cidade;
  document.querySelector('#location-country').textContent = data.pais;
  document.querySelector('#temperature').textContent = `${formatNumber(data.temperatura)}°`;
  document.querySelector('#condition').textContent = data.condicao;
  document.querySelector('#feels-like').textContent = `${formatNumber(data.sensacao_termica)}°C`;
  document.querySelector('#humidity').textContent = `${data.umidade}%`;
  document.querySelector('#wind').textContent = `${formatNumber(data.vento)} km/h`;

  const date = new Date(data.horario);
  document.querySelector('#updated-at').textContent = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  document.querySelector('#updated-date').textContent = date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
  document.querySelector('#weather-symbol').textContent = weatherEmoji(data.codigo_clima);
  weatherSection.hidden = false;
}

function formatNumber(value) {
  return Number(value).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
}

function weatherEmoji(code) {
  if (code === 0) return '☀️';
  if ([1, 2].includes(code)) return '🌤️';
  if ([3, 45, 48].includes(code)) return '☁️';
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return '🌧️';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return '❄️';
  if ([95, 96, 99].includes(code)) return '⛈️';
  return '🌡️';
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
  })[char]);
}

searchButton.addEventListener('click', pesquisarCidades);
input.addEventListener('keydown', event => {
  if (event.key === 'Enter') pesquisarCidades();
});
