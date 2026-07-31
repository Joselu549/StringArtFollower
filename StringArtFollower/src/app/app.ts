import { Component, computed, inject, signal } from '@angular/core';
import { ArtData } from './models/art-data';
import { ArtsParserService } from './services/arts-parser.service';
import { PinCircle } from './components/pin-circle/pin-circle';

const STORAGE_KEY = 'string-art-follower:step';

@Component({
  selector: 'app-root',
  imports: [PinCircle],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  host: {
    '(document:keydown)': 'onDocumentKeydown($event)',
  },
})
export class App {
  private readonly parser = inject(ArtsParserService);

  protected readonly art = signal<ArtData | null>(null);
  protected readonly originalContent = signal('');
  protected readonly currentStep = signal(1);
  protected readonly showNumbers = signal(false);
  protected readonly savedMessage = signal('');

  protected readonly targetPin = computed(() => {
    const pins = this.art()?.pins ?? [];
    return pins[this.currentStep() - 1] ?? null;
  });

  protected readonly fromPin = computed(() => {
    const pins = this.art()?.pins ?? [];
    return this.currentStep() >= 2 ? (pins[this.currentStep() - 2] ?? null) : null;
  });

  protected readonly totalSteps = computed(() => this.art()?.pins.length ?? 0);

  protected readonly progressPercent = computed(() => {
    const total = this.totalSteps();
    return total > 0 ? Math.round((this.currentStep() / total) * 100) : 0;
  });

  protected readonly hasPrevious = computed(() => this.currentStep() > 1);

  protected readonly hasNext = computed(() => this.currentStep() < this.totalSteps());

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const art = this.parser.parseArtContent(text, file.name);
      this.art.set(art);
      this.originalContent.set(text);
      this.currentStep.set(this.initialStepFor(art));
      this.savedMessage.set('');
    };
    reader.readAsText(file);
  }

  previousStep(): void {
    this.currentStep.update((step) => Math.max(1, step - 1));
    this.persistStep();
  }

  nextStep(): void {
    const max = this.totalSteps();
    this.currentStep.update((step) => Math.min(max, step + 1));
    this.persistStep();
  }

  saveStep(): void {
    const art = this.art();
    if (!art) {
      return;
    }
    const step = this.currentStep();
    const savedDate = this.parser.formatSpanishDate(new Date());
    const content = this.parser.buildUpdatedContent(this.originalContent(), step, savedDate);
    this.downloadTextFile(art.fileName, content);
    this.persistStep();
    this.savedMessage.set(
      `Paso ${step} guardado el ${savedDate}. Reemplaza el archivo "${art.fileName}" en la carpeta arts/ con la descarga.`,
    );
  }

  onDocumentKeydown(event: KeyboardEvent): void {
    if (!this.art()) {
      return;
    }
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
      case 'PageDown':
        event.preventDefault();
        this.nextStep();
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
      case 'PageUp':
        event.preventDefault();
        this.previousStep();
        break;
      case 'Home':
        event.preventDefault();
        this.currentStep.set(1);
        this.persistStep();
        break;
      case 'End':
        event.preventDefault();
        this.currentStep.set(this.totalSteps());
        this.persistStep();
        break;
      default:
        break;
    }
  }

  private initialStepFor(art: ArtData): number {
    const total = Math.max(art.pins.length, 1);
    const stored = this.readStoredStep();
    const candidate = stored?.fileName === art.fileName ? stored.step : art.lastCompletedStep;
    return Math.min(Math.max(candidate, 1), total);
  }

  private persistStep(): void {
    const art = this.art();
    if (!art) {
      return;
    }
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ fileName: art.fileName, step: this.currentStep() }),
    );
  }

  private readStoredStep(): { fileName: string; step: number } | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw) as { fileName?: string; step?: number };
      if (typeof parsed.fileName !== 'string' || typeof parsed.step !== 'number') {
        return null;
      }
      return { fileName: parsed.fileName, step: parsed.step };
    } catch {
      return null;
    }
  }

  private downloadTextFile(fileName: string, content: string): void {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    URL.revokeObjectURL(url);
  }
}
