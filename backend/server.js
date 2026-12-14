const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: ['http://localhost:5500', 'http://127.0.0.1:5500'] }));
app.use(express.json());

const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

function traduzirCondicao(code) {
  const condicoes = {
    0: 'Céu limpo',
    1: 'Predominantemente limpo',
    2: 'Parcialmente nublado',
    3: 'Nublado',
    45: 'Neblina',
    48: 'Neblina com geada',
    51: 'Garoa leve',
    53: 'Garoa moderada',
    55: 'Garoa intensa',
    56: 'Garoa congelante leve',
    57: 'Garoa congelante intensa',
    61: 'Chuva fraca',
    63: 'Chuva moderada',
    65: 'Chuva forte',
    66: 'Chuva congelante leve',
    67: 'Chuva congelante forte',
    71: 'Neve fraca',
    73: 'Neve moderada',
    75: 'Neve forte',
    77: 'Grãos de neve',
    80: 'Pancadas de chuva fracas',
    81: 'Pancadas de chuva moderadas',
    82: 'Pancadas de chuva fortes',
    85: 'Pancadas de neve fracas',
    86: 'Pancadas de neve fortes',
     ಸಂ95: 'Tempestade',
    96: 'Tempestade com granizo leve',
    99: 'Tempestade com granizo forte'
  };
  return condicoes[code] || 'Condição não identificada';
}

async function buscarCidades(nome) {
  const url = new URL(GEO_URL);
  url.search = new URLSearchParams({
    name: nome,
    count: '8',
    language: 'pt',
    format: 'json'
  });
  const response = await fetch(url);
  if (!response.ok) throw new Error('Não foi possível consultar o serviço de localização.');
  const data = await response.json();
  return (data.results || []).map((item, index) => ({
    id: `${item.id || index}`,
    nome: item.name,
    pais: item.country || 'País não informado',
    estado: item.admin1 || '',
    latitude: item.latitude,
    longitude: item.longitude,
    pais_codigo: item.country_code || ''
  }));
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', aplicacao: 'Academic Weather' });
});

app.get('/api/cidades', async (req, res) => {
  const nome = String(req.query.nome || '').trim();
  if (nome.length < 2) {
    return res.status(400).json({ erro: 'Informe pelo menos 2 caracteres para pesquisar uma cidade.' });
  }
  try {
    const cidades = await buscarCidades(nome);
    return res.json({ resultados: cidades });
  } catch (error) {
    console.error(error);
    return res.status(502).json({ erro: 'Falha ao consultar o serviço de localização. Tente novamente.' });
  }
});

app.get('/api/clima', async (req, res) => {
  const cidade = String(req.query.cidade || '').trim();
  let latitude = Number(req.query.latitude);
  let longitude = Number(req.query.longitude);
  let pais = String(req.query.pais || 'Não informado');

  if (!cidade) {
    return res.status(400).json({ erro: 'O parâmetro cidade é obrigatório.' });
  }

  try {
    // Se as coordenadas não vierem do frontend, o próprio endpoint geocodifica a cidade.
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      const cidades = await buscarCidades(cidade);
      if (!cidades.length) {
        return res.status(404).json({ erro: `A cidade "${cidade}" não foi encontrada.` });
      }
      latitude = cidades[0].latitude;
      longitude = cidades[0].longitude;
      pais = cidades[0].pais;
    }

    const url = new URL(WEATHER_URL);
    url.search = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m',
      timezone: 'auto'
    });

    const response = await fetch(url);
    if (!response.ok) throw new Error('A API meteorológica retornou uma resposta inválida.');
    const data = await response.json();
    if (!data.current) throw new Error('A resposta meteorológica está incompleta.');

    const current = data.current;
    return res.json({
      cidade,
      pais,
      temperatura: current.temperature_2m,
      sensacao_termica: current.apparent_temperature,
      umidade: current.relative_humidity_2m,
      vento: current.wind_speed_10m,
      condicao: traduzirCondicao(current.weather_code),
      horario: current.time,
      codigo_clima: current.weather_code,
      unidade_vento: data.current_units?.wind_speed_10m || 'km/h',
      unidade_temperatura: data.current_units?.temperature_2m || '°C'
    });
  } catch (error) {
    console.error(error);
    return res.status(502).json({ erro: 'Não foi possível obter os dados climáticos agora. Verifique a conexão e tente novamente.' });
  }
});

app.use((_req, res) => res.status(404).json({ erro: 'Rota não encontrada.' }));

app.listen(PORT, () => {
  console.log(`Academic Weather backend ativo em http://localhost:${PORT}`);
});
