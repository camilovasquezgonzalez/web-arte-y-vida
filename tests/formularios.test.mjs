import assert from 'node:assert/strict';
import { test } from 'node:test';

const { validateCatastro, toSheetRow, COLUMNS, PRIVACY_NOTICE_VERSION } = await import('../src/lib/forms/catastro-elencos.ts');
const { createFormToken, checkSpam, HONEYPOT_FIELD, TOKEN_FIELD } = await import('../src/lib/forms/antispam.ts');

const valid = {
  artista: 'Compañía Los Aromos',
  contacto: 'María Pérez',
  correo: 'Maria@Ejemplo.CL',
  telefono: '+56 9 1234 5678',
  comuna: 'Coelemu',
  region: 'Ñuble',
  origen: 'Local (Coelemu)',
  disciplina: 'Teatro',
  obra: 'La casa del río',
  descripcion: 'Obra familiar sobre la memoria del Itata.',
  formato: 'Obra de sala',
  duracion: '60',
  integrantes: '5',
  publico: 'Familias',
  honorario: '$ 350.000',
  tecnicos: 'Sonido básico',
  linkVideo: 'youtube.com/watch?v=abc',
  linkRedes: '',
  linkDossier: '',
  disponibilidad: 'Ambos semestres',
  canal: 'Mesa de Artistas y Gestores',
  consentimiento: 'si',
};

const toForm = (values) => {
  const form = new FormData();
  for (const [k, v] of Object.entries(values)) form.append(k, v);
  return form;
};

test('catastro: acepta un envío válido y normaliza datos', () => {
  const result = validateCatastro(toForm(valid));
  assert.equal(result.ok, true);
  assert.equal(result.data.correo, 'maria@ejemplo.cl');
  assert.equal(result.data.honorario, 350000);
  assert.equal(result.data.linkVideo, 'https://youtube.com/watch?v=abc');
  assert.equal(result.data.contactoFuturo, false);
});

test('catastro: exige consentimiento y campos obligatorios', () => {
  const { consentimiento, artista, ...rest } = valid;
  const result = validateCatastro(toForm(rest));
  assert.equal(result.ok, false);
  assert.ok(result.errors.consentimiento);
  assert.ok(result.errors.artista);
});

test('catastro: rechaza opciones inventadas y enlaces no web', () => {
  const result = validateCatastro(toForm({ ...valid, disciplina: 'Hackeo', region: 'Marte', linkRedes: 'javascript:alert(1)' }));
  assert.equal(result.ok, false);
  assert.ok(result.errors.disciplina);
  assert.ok(result.errors.region);
  assert.ok(result.errors.linkRedes);
});

test('catastro: "Otro" exige detalle', () => {
  const result = validateCatastro(toForm({ ...valid, disciplina: 'Otro' }));
  assert.equal(result.ok, false);
  assert.ok(result.errors.disciplinaOtra);
});

test('catastro: la fila tiene todas las columnas, en formato de la planilla de gestión', () => {
  const result = validateCatastro(toForm({ ...valid, disciplina: 'Otro', disciplinaOtra: 'Circo', contactoFuturo: 'si' }));
  const row = toSheetRow(result.data, 'id-prueba', new Date('2027-03-05T22:00:00Z'));
  assert.deepEqual(Object.keys(row), [...COLUMNS]);
  assert.equal(row['Fecha de recepción'], '2027-03-05 19:00:00');
  assert.equal(row['Disciplina'], 'Otro: Circo');
  assert.equal(row['Formato y duración'], 'Obra de sala · 60 min');
  assert.equal(row['Acepta contacto futuras convocatorias'], 'Sí');
  assert.equal(row['Versión aviso de privacidad'], PRIVACY_NOTICE_VERSION);
});

test('antispam: ficha válida pasa; trampa, rapidez, ficha falsa y vencida no', () => {
  const secret = 'clave-de-prueba';
  const t0 = 1_800_000_000_000;
  const token = createFormToken('catastro-elencos', secret, t0);
  const form = (extra = {}) => toForm({ [TOKEN_FIELD]: token, ...extra });

  assert.deepEqual(checkSpam(form(), 'catastro-elencos', secret, t0 + 30_000), { ok: true });
  assert.equal(checkSpam(form({ [HONEYPOT_FIELD]: 'http://spam' }), 'catastro-elencos', secret, t0 + 30_000).reason, 'honeypot');
  assert.equal(checkSpam(form(), 'catastro-elencos', secret, t0 + 2_000).reason, 'too-fast');
  assert.equal(checkSpam(form(), 'catastro-elencos', 'otra-clave', t0 + 30_000).reason, 'token');
  assert.equal(checkSpam(toForm({ [TOKEN_FIELD]: `${t0 - 60_000}.firmafalsa` }), 'catastro-elencos', secret, t0).reason, 'token');
  assert.equal(checkSpam(form(), 'catastro-elencos', secret, t0 + 49 * 3600_000).reason, 'expired');
});

test('envío a Apps Script: manda la clave, sigue la redirección de Google y detecta errores', async () => {
  const { createServer } = await import('node:http');
  const { saveResponse } = await import('../src/lib/forms/storage.server.ts');
  let received = null;
  let reply = { ok: true };
  const server = createServer((req, res) => {
    if (req.method === 'POST') {
      let body = '';
      req.on('data', (c) => (body += c));
      req.on('end', () => {
        received = JSON.parse(body);
        res.writeHead(302, { Location: '/echo' }); // Igual que Apps Script real.
        res.end();
      });
    } else {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(reply));
    }
  });
  await new Promise((r) => server.listen(0, r));
  const url = `http://127.0.0.1:${server.address().port}/exec`;
  const config = { appsScriptUrl: url, secret: 's3creto', useLocalFile: false };

  try {
    const ok = await saveResponse(config, 'catastro-elencos', ['Correo'], { Correo: 'a@b.cl' });
    assert.deepEqual(ok, { ok: true });
    assert.equal(received.secret, 's3creto');
    assert.equal(received.form, 'catastro-elencos');
    assert.deepEqual(received.row, { Correo: 'a@b.cl' });

    reply = { ok: false, error: 'Clave incorrecta.' };
    const bad = await saveResponse(config, 'catastro-elencos', ['Correo'], { Correo: 'a@b.cl' });
    assert.deepEqual(bad, { ok: false, error: 'Clave incorrecta.' });

    const missing = await saveResponse({ appsScriptUrl: null, secret: null, useLocalFile: false }, 'catastro-elencos', [], {});
    assert.equal(missing.ok, false);
  } finally {
    server.close();
  }
});
