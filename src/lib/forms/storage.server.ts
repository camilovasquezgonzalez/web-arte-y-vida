/**
 * Guarda una respuesta:
 * - En producción (o en local con planilla conectada): la envía al Apps Script de la planilla.
 * - En local sin planilla: la agrega a .local-forms/<formulario>.csv para poder probar.
 */
import { mkdir, appendFile, access } from 'node:fs/promises';
import path from 'node:path';
import type { FormsConfig } from './config.server';

export type SaveResult = { ok: true } | { ok: false; error: string };

const APPS_SCRIPT_TIMEOUT_MS = 15_000;

export async function saveResponse(
  config: FormsConfig,
  formId: string,
  columns: readonly string[],
  row: Record<string, string | number>,
): Promise<SaveResult> {
  if (config.useLocalFile) return saveToLocalCsv(formId, columns, row);
  if (!config.appsScriptUrl || !config.secret) return { ok: false, error: 'Formularios sin configurar (faltan variables de entorno).' };
  return sendToAppsScript(config.appsScriptUrl, config.secret, formId, columns, row);
}

async function sendToAppsScript(
  url: string,
  secret: string,
  formId: string,
  columns: readonly string[],
  row: Record<string, string | number>,
): Promise<SaveResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), APPS_SCRIPT_TIMEOUT_MS);

  try {
    // Apps Script responde con una redirección: fetch la sigue sola y entrega la respuesta final.
    const response = await fetch(url, {
      method: 'POST',
      // text/plain evita problemas de Apps Script con otros tipos de contenido; el cuerpo igual es JSON.
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ secret, form: formId, columns, row }),
      redirect: 'follow',
      signal: controller.signal,
    });

    const body = await response.text();
    let parsed: { ok?: boolean; error?: string } | null = null;
    try {
      parsed = JSON.parse(body);
    } catch {
      // Si no es JSON, normalmente es una página de error o de inicio de sesión de Google.
    }

    if (response.ok && parsed?.ok === true) return { ok: true };
    return { ok: false, error: parsed?.error ?? `Respuesta inesperada de Apps Script (HTTP ${response.status}).` };
  } catch (error) {
    const message = error instanceof Error && error.name === 'AbortError' ? 'Apps Script no respondió a tiempo.' : String(error);
    return { ok: false, error: message };
  } finally {
    clearTimeout(timer);
  }
}

function csvCell(value: string | number): string {
  let text = String(value);
  // Evita que Excel interprete un texto como fórmula (por ejemplo "=HIPERVINCULO(...)").
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

async function saveToLocalCsv(formId: string, columns: readonly string[], row: Record<string, string | number>): Promise<SaveResult> {
  try {
    const dir = path.join(process.cwd(), '.local-forms');
    const file = path.join(dir, `${formId}.csv`);
    await mkdir(dir, { recursive: true });

    let exists = true;
    try {
      await access(file);
    } catch {
      exists = false;
    }

    const lines: string[] = [];
    // El BOM al inicio hace que Excel abra bien los tildes y la ñ.
    if (!exists) lines.push('﻿' + columns.map(csvCell).join(','));
    lines.push(columns.map((c) => csvCell(row[c] ?? '')).join(','));
    await appendFile(file, lines.join('\n') + '\n', 'utf8');
    console.info(`[formularios] Respuesta guardada en ${file}`);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: `No se pudo escribir el CSV local: ${String(error)}` };
  }
}
