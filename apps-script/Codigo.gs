/**
 * Invitaciones personales del cumple de Analu.
 * La página web llama a este programa en dos casos:
 *  - "apertura":  el invitado abrió su enlace. Se anota la fecha y hora de la
 *                 última apertura y se suma 1 a la cantidad de aperturas.
 *  - "respuesta": el invitado respondió. Se agrega una fila en "Confirmaciones"
 *                 (con su nota de felicitación) y se actualiza su respuesta en "Invitados".
 *  - "panel":     el dashboard y la página de felicitaciones piden los datos.
 *                 Solo responde si llega la clave del panel (menú "Cumple Analu" de la hoja).
 * Solo se aceptan códigos que estén en la pestaña "Invitados".
 *
 * Se pega en la hoja de Google: Extensiones > Apps Script.
 */
const HOJA_INVITADOS = 'Invitados';
const HOJA_CONFIRMACIONES = 'Confirmaciones';
// Columnas de la pestaña Invitados (A = 1)
const COL_CODIGO = 1, COL_NOMBRE = 2, COL_RESPUESTA = 6, COL_ULTIMA_APERTURA = 7, COL_APERTURAS = 8;
const LARGO_MAX_NOTA = 600;

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const libro = SpreadsheetApp.getActiveSpreadsheet();
    const invitados = libro.getSheetByName(HOJA_INVITADOS);

    if (d.tipo === 'panel') {
      const clave = PropertiesService.getScriptProperties().getProperty('CLAVE_PANEL');
      if (!clave || String(d.clave || '') !== clave) return responder({ ok: false, error: 'Clave incorrecta' });
      return responder(datosPanel(libro));
    }

    const invitado = buscar(invitados, d.codigo);
    if (!invitado) return responder({ ok: false, error: 'Invitación no encontrada' });

    if (d.tipo === 'apertura') {
      const celdas = invitados.getRange(invitado.fila, COL_ULTIMA_APERTURA, 1, 2);
      const aperturas = Number(celdas.getValues()[0][1]) || 0;
      celdas.setValues([[new Date(), aperturas + 1]]);
      return responder({ ok: true });
    }

    if (d.tipo === 'respuesta') {
      const respuesta = d.asiste === 'si' ? 'Sí' : 'No';
      libro.getSheetByName(HOJA_CONFIRMACIONES).appendRow(
        [new Date(), invitado.codigo, invitado.nombre, respuesta, limpiar(d.nota, LARGO_MAX_NOTA)]);
      invitados.getRange(invitado.fila, COL_RESPUESTA).setValue(respuesta);
      return responder({ ok: true, nombre: invitado.nombre });
    }

    return responder({ ok: false, error: 'Tipo de pedido desconocido' });
  } catch (err) {
    return responder({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return responder({ ok: true, servicio: 'Invitaciones del cumple de Analu', version: 3,
    hojaConectada: !!SpreadsheetApp.getActiveSpreadsheet() });
}

// Datos para el dashboard y la página de felicitaciones
function datosPanel(libro) {
  const hi = libro.getSheetByName(HOJA_INVITADOS);
  const ni = hi.getLastRow() - 1;
  const invitados = (ni > 0 ? hi.getRange(2, 1, ni, COL_APERTURAS).getValues() : [])
    .filter(function (f) { return String(f[0]).trim() && String(f[1]).trim(); })
    .map(function (f) {
      return {
        codigo: String(f[0]).trim(), nombre: String(f[1]), celular: String(f[2] || ''), grupo: String(f[3] || ''),
        enviada: f[4] === true, respuesta: String(f[COL_RESPUESTA - 1] || 'Pendiente'),
        ultimaApertura: f[COL_ULTIMA_APERTURA - 1] instanceof Date ? f[COL_ULTIMA_APERTURA - 1].toISOString() : '',
        aperturas: Number(f[COL_APERTURAS - 1]) || 0
      };
    });
  const hc = libro.getSheetByName(HOJA_CONFIRMACIONES);
  const nc = hc.getLastRow() - 1;
  const felicitaciones = (nc > 0 ? hc.getRange(2, 1, nc, 5).getValues() : [])
    .filter(function (f) { return f[0] instanceof Date; })
    .map(function (f) {
      return { fecha: f[0].toISOString(), codigo: String(f[1]), nombre: String(f[2]), respuesta: String(f[3]), nota: String(f[4] || '') };
    });
  return { ok: true, invitados: invitados, felicitaciones: felicitaciones, generado: new Date().toISOString() };
}

// Menú en la hoja para poner la clave del dashboard
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Cumple Analu').addItem('Cambiar la clave del panel', 'configurarClave').addToUi();
}

function configurarClave() {
  const ui = SpreadsheetApp.getUi();
  const r = ui.prompt('Clave del panel',
    'Escribe la clave para entrar al dashboard y a las felicitaciones (mínimo 8 caracteres):', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  const clave = r.getResponseText().trim();
  if (clave.length < 8) { ui.alert('La clave debe tener al menos 8 caracteres.'); return; }
  PropertiesService.getScriptProperties().setProperty('CLAVE_PANEL', clave);
  ui.alert('Listo. Usa esta clave para entrar al dashboard y a las felicitaciones.');
}

// Devuelve { fila, codigo, nombre } del invitado con ese código, o null
function buscar(hoja, codigo) {
  const c = String(codigo || '').trim().toLowerCase().slice(0, 20);
  if (!c) return null;
  const n = Math.max(hoja.getLastRow() - 1, 1);
  const datos = hoja.getRange(2, COL_CODIGO, n, COL_NOMBRE).getValues();
  for (let i = 0; i < datos.length; i++) {
    if (String(datos[i][0]).trim().toLowerCase() === c) {
      return { fila: i + 2, codigo: String(datos[i][0]).trim(), nombre: datos[i][1] };
    }
  }
  return null;
}

// Corta el texto y evita que la hoja lo interprete como fórmula
function limpiar(texto, largo) {
  const t = String(texto || '').trim().slice(0, largo);
  return /^[=+\-@]/.test(t) ? "'" + t : t;
}

function responder(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
