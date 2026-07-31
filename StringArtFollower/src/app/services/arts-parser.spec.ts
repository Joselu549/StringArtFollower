import { TestBed } from '@angular/core/testing';
import { ArtsParserService } from './arts-parser.service';

const SAMPLE = `Generador de String Art - Instrucciones de secuencia de pines
Generado el: 2026-07-04 a las 19:46:17
Sitio web: StringAr.com

=== CONFIGURACIÓN DEL PROYECTO ===
Número de pines: 8
Número de líneas: 10
Grosor de línea: 10
Longitud de hilo: Aproximadamente 2275.59 metros

=== FECHA: 05 julio 2026 03:03h ===
Última línea completada: 3

=== SECUENCIA DE PINES ===
Pasos totales: 11

Orden de conexión de pines:
Paso 1: Pin 0\\nPaso 2: Pin 1\\nPaso 3: Pin 2\\nPaso 4: Pin 3\\nPaso 5: Pin 4\\nPaso 6: Pin 5\\nPaso 7: Pin 6\\nPaso 8: Pin 7\\nPaso 9: Pin 0\\nPaso 10: Pin 2\\nPaso 11: Pin 4

=== DATOS BRUTOS ===
0,1,2,3,4,5,6,7,0,2,4

=== INSTRUCCIONES ===
1. Prepara un marco circular con 8 pines espaciados uniformemente
2. Numera los pines del 0 al 7

=== CONSEJOS ===
- Usa un hilo de color oscuro
- Mantén una tensión constante

Generado por StringAr.com - Generador de String Art gratuito
`;

describe('ArtsParserService', () => {
  let service: ArtsParserService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ArtsParserService);
  });

  it('parses the configuration and date section', () => {
    const art = service.parseArtContent(SAMPLE, 'test.txt');

    expect(art.fileName).toBe('test.txt');
    expect(art.pinCount).toBe(8);
    expect(art.lineCount).toBe(10);
    expect(art.thickness).toBe(10);
    expect(art.threadLength).toBe('Aproximadamente 2275.59 metros');
    expect(art.generatedDate).toBe('2026-07-04 a las 19:46:17');
    expect(art.savedDate).toBe('05 julio 2026 03:03h');
    expect(art.lastCompletedStep).toBe(3);
    expect(art.totalSteps).toBe(11);
  });

  it('parses the raw pin data', () => {
    const art = service.parseArtContent(SAMPLE, 'test.txt');

    expect(art.pins).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 4]);
  });

  it('parses instructions and tips without numbering', () => {
    const art = service.parseArtContent(SAMPLE, 'test.txt');

    expect(art.instructions).toEqual([
      'Prepara un marco circular con 8 pines espaciados uniformemente',
      'Numera los pines del 0 al 7',
    ]);
    expect(art.tips).toEqual(['Usa un hilo de color oscuro', 'Mantén una tensión constante']);
  });

  it('falls back to step tokens when raw data is missing', () => {
    const withoutRawData = SAMPLE.replace('=== DATOS BRUTOS ===\n0,1,2,3,4,5,6,7,0,2,4\n', '');
    const art = service.parseArtContent(withoutRawData, 'test.txt');

    expect(art.pins).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 4]);
  });

  it('clamps the last completed step to the total', () => {
    const art = service.parseArtContent(SAMPLE, 'test.txt');
    expect(art.lastCompletedStep).toBeLessThanOrEqual(art.totalSteps);
  });

  it('updates the date and step in the content', () => {
    const updated = service.buildUpdatedContent(SAMPLE, 7, '31 julio 2026 20:10h');

    expect(updated).toContain('=== FECHA: 31 julio 2026 20:10h ===');
    expect(updated).toContain('Última línea completada: 7');
    expect(updated).not.toContain('05 julio 2026 03:03h');
    expect(updated).not.toContain('Última línea completada: 3');
  });

  it('formats the date in Spanish with leading zeros', () => {
    const date = new Date(2026, 6, 5, 3, 3);
    expect(service.formatSpanishDate(date)).toBe('05 julio 2026 03:03h');
  });
});
