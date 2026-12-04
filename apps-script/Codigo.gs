/**
 * Invitaciones personales del cumple de Analu.
 * La página web llama a este programa en dos casos:
 *  - "apertura":  el invitado abrió su enlace. Se anota la fecha y hora de la
 *                 última apertura y se suma 1 a la cantidad de aperturas.
 *  - "respuesta": el invitado respondió. Se agrega una fila en "Confirmaciones"
 *                 (con su nota de felicitación) y se actualiza su respuesta en "Invitados".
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
  return responder({ ok: true, servicio: 'Invitaciones del cumple de Analu' });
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
