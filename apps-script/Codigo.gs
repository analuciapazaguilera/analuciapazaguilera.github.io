/**
 * Confirmaciones del cumple de Analu.
 * Recibe la respuesta de cada invitado desde la página web y la guarda en la hoja:
 *  - agrega una fila en la pestaña "Confirmaciones" (con la nota de felicitación)
 *  - actualiza "Respuesta" y "Asistentes confirmados" en la pestaña "Invitados"
 *
 * Se pega en la hoja de Google: Extensiones > Apps Script.
 */
const HOJA_INVITADOS = 'Invitados';
const HOJA_CONFIRMACIONES = 'Confirmaciones';
const LARGO_MAX_NOTA = 600;

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const libro = SpreadsheetApp.getActiveSpreadsheet();
    const invitados = libro.getSheetByName(HOJA_INVITADOS);
    const confirmaciones = libro.getSheetByName(HOJA_CONFIRMACIONES);

    const codigo = String(d.codigo || '').trim().toLowerCase().slice(0, 20);
    const asiste = d.asiste === 'si';
    let nombre = limpiar(d.nombre, 80);
    let personas = asiste ? Math.max(1, parseInt(d.personas, 10) || 1) : 0;
    const nota = limpiar(d.nota, LARGO_MAX_NOTA);

    // Busca al invitado por su código para usar su nombre y respetar sus pases
    let fila = -1;
    if (codigo) {
      const n = Math.max(invitados.getLastRow() - 1, 1);
      const datos = invitados.getRange(2, 1, n, 3).getValues();
      for (let i = 0; i < datos.length; i++) {
        if (String(datos[i][0]).trim().toLowerCase() === codigo) {
          fila = i + 2;
          nombre = datos[i][1];
          const pases = Number(datos[i][2]) || personas;
          personas = Math.min(personas, pases);
          break;
        }
      }
    }
    if (!nombre) return responder({ ok: false, error: 'Falta el nombre' });

    confirmaciones.appendRow([new Date(), fila > 0 ? codigo : '(sin código)', nombre,
      asiste ? 'Sí' : 'No', personas, nota]);
    if (fila > 0) invitados.getRange(fila, 7, 1, 2).setValues([[asiste ? 'Sí' : 'No', personas]]);

    return responder({ ok: true, nombre: nombre });
  } catch (err) {
    return responder({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return responder({ ok: true, servicio: 'Confirmaciones del cumple de Analu' });
}

// Corta el texto y evita que la hoja lo interprete como fórmula
function limpiar(texto, largo) {
  const t = String(texto || '').trim().slice(0, largo);
  return /^[=+\-@]/.test(t) ? "'" + t : t;
}

function responder(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
