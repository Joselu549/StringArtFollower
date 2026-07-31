import { Service } from '@angular/core';
import { ArtData } from '../models/art-data';

const SECTION = /^=== (.+) ===$/;

@Service()
export class ArtsParserService {
  parseArtContent(text: string, fileName: string): ArtData {
    const lines = text.split(/\r?\n/);

    const config: Partial<ArtData> = {
      fileName,
      savedDate: '',
      generatedDate: '',
      lastCompletedStep: 0,
      totalSteps: 0,
      instructions: [],
      tips: [],
    };

    const sections = new Map<string, number>();
    for (let i = 0; i < lines.length; i++) {
      const match = SECTION.exec(lines[i]);
      if (match) {
        sections.set(match[1].trim(), i);
      }
    }

    for (const line of lines) {
      this.readConfigLine(line, config);
    }

    let pins: number[] = [];
    const rawStart = sections.get('DATOS BRUTOS');
    if (rawStart !== undefined) {
      pins = this.readRawData(lines.slice(rawStart + 1));
    }
    if (pins.length === 0) {
      const sequenceStart = sections.get('SECUENCIA DE PINES');
      if (sequenceStart !== undefined) {
        pins = this.readStepTokens(lines.slice(sequenceStart + 1));
      }
    }

    const instructionsStart = sections.get('INSTRUCCIONES');
    const tipsStart = sections.get('CONSEJOS');
    const instructions =
      instructionsStart !== undefined && tipsStart !== undefined
        ? this.readNumberedList(lines.slice(instructionsStart + 1, tipsStart))
        : [];
    const tips = tipsStart !== undefined ? this.readNumberedList(lines.slice(tipsStart + 1)) : [];

    const totalSteps = config.totalSteps || pins.length;
    const lastCompletedStep = Math.min(Math.max(config.lastCompletedStep ?? 0, 0), totalSteps);
    return {
      fileName,
      pinCount: config.pinCount ?? 0,
      lineCount: config.lineCount ?? 0,
      thickness: config.thickness ?? 0,
      threadLength: config.threadLength ?? '',
      generatedDate: config.generatedDate ?? '',
      savedDate: config.savedDate ?? '',
      lastCompletedStep,
      totalSteps,
      pins,
      instructions,
      tips,
    };
  }

  buildUpdatedContent(original: string, step: number, savedDate: string): string {
    return original
      .replace(/^=== FECHA: .* ===$/m, `=== FECHA: ${savedDate} ===`)
      .replace(/^Última línea completada: \d+$/m, `Última línea completada: ${step}`);
  }

  formatSpanishDate(date: Date): string {
    const day = String(date.getDate()).padStart(2, '0');
    const month = date.toLocaleString('es-ES', { month: 'long' });
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day} ${month} ${year} ${hours}:${minutes}h`;
  }

  private readConfigLine(line: string, config: Partial<ArtData>): void {
    let match = /^Generado el: (.+)$/.exec(line);
    if (match) {
      config.generatedDate = match[1];
      return;
    }
    match = /^Número de pines: (\d+)$/.exec(line);
    if (match) {
      config.pinCount = Number(match[1]);
      return;
    }
    match = /^Número de líneas: (\d+)$/.exec(line);
    if (match) {
      config.lineCount = Number(match[1]);
      return;
    }
    match = /^Grosor de línea: (.+)$/.exec(line);
    if (match) {
      config.thickness = Number(match[1]);
      return;
    }
    match = /^Longitud de hilo: (.+)$/.exec(line);
    if (match) {
      config.threadLength = match[1];
      return;
    }
    match = /^=== FECHA: (.+) ===$/.exec(line);
    if (match) {
      config.savedDate = match[1];
      return;
    }
    match = /^Última línea completada: (\d+)$/.exec(line);
    if (match) {
      config.lastCompletedStep = Number(match[1]);
      return;
    }
    match = /^Pasos totales: (\d+)$/.exec(line);
    if (match) {
      config.totalSteps = Number(match[1]);
    }
  }

  private readRawData(lines: string[]): number[] {
    const rawLines: string[] = [];
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed === '' || SECTION.test(trimmed)) {
        break;
      }
      rawLines.push(trimmed);
    }
    return rawLines
      .join('')
      .split(',')
      .filter((part) => part.trim() !== '')
      .map((part) => Number(part.trim()));
  }

  private readStepTokens(lines: string[]): number[] {
    const tokens = lines.join(' ').match(/Paso \d+: Pin (\d+)/g) ?? [];
    return tokens.map((token) => Number(/Pin (\d+)/.exec(token)?.[1] ?? 0));
  }

  private readNumberedList(lines: string[]): string[] {
    return lines
      .map((line) => line.replace(/^\s*(?:\d+[.)]\s*|-\s*)/, '').trim())
      .filter((line) => line !== '' && !line.startsWith('Generado por'));
  }
}
