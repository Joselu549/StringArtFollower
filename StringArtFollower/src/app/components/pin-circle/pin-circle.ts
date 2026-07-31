import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-pin-circle',
  imports: [],
  templateUrl: './pin-circle.html',
  styleUrl: './pin-circle.scss',
})
export class PinCircle {
  readonly pins = input.required<number[]>();
  readonly pinCount = input.required<number>();
  readonly currentStep = input.required<number>();
  readonly thickness = input<number>(10);
  readonly showNumbers = input<boolean>(false);

  protected readonly size = 400;
  protected readonly center = this.size / 2;
  protected readonly radius = 185;

  protected readonly completedStrokeWidth = computed(() =>
    Math.max(0.25, (this.thickness() || 1) / 10),
  );

  protected readonly framePinCount = computed(() =>
    this.pinCount() > 0
      ? this.pinCount()
      : Math.max(...this.pins(), 0) + 1,
  );

  protected readonly pinIndexes = computed(() =>
    Array.from({ length: this.framePinCount() }, (_, index) => index),
  );

  protected readonly targetPinIndex = computed(() => {
    const step = this.currentStep();
    return this.pins()[step - 1] ?? 0;
  });

  protected readonly fromPinIndex = computed(() => {
    const step = this.currentStep();
    return step >= 2 ? this.pins()[step - 2] : undefined;
  });

  protected readonly completedSegments = computed(() => {
    const step = this.currentStep();
    if (step <= 1) {
      return [];
    }
    const segments: string[] = [];
    for (let i = 1; i < step; i++) {
      segments.push(
        `${this.pointCommand(this.pins()[i - 1], 'M')} ${this.pointCommand(
          this.pins()[i],
          'L',
        )}`,
      );
    }
    return segments;
  });

  protected readonly currentSegment = computed(() => {
    const to = this.targetPinIndex();
    const from = this.fromPinIndex();
    return from === undefined
      ? ''
      : `${this.pointCommand(from, 'M')} ${this.pointCommand(to, 'L')}`;
  });

  protected readonly stepLabel = computed(
    () => `Paso ${this.currentStep()} de ${this.pins().length}`,
  );

  protected readonly labelRadius = computed(() => this.radius + 9);

  protected cosAngle(index: number): number {
    return Math.cos(this.angleFor(index));
  }

  protected sinAngle(index: number): number {
    return Math.sin(this.angleFor(index));
  }

  private angleFor(index: number): number {
    return -Math.PI / 2 + (index * 2 * Math.PI) / this.framePinCount();
  }

  private pointCommand(pin: number, command: string): string {
    const angle = -Math.PI / 2 + (pin * 2 * Math.PI) / this.framePinCount();
    const x = this.center + this.radius * Math.cos(angle);
    const y = this.center + this.radius * Math.sin(angle);
    return `${command} ${x.toFixed(2)},${y.toFixed(2)}`;
  }
}
