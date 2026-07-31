import { TestBed } from '@angular/core/testing';
import { PinCircle } from './pin-circle';

describe('PinCircle', () => {
  const pins = [0, 1, 2, 3, 4, 5, 6, 7];

  async function create(showNumbers: boolean): Promise<HTMLElement> {
    await TestBed.configureTestingModule({
      imports: [PinCircle],
    }).compileComponents();
    const fixture = TestBed.createComponent(PinCircle);
    fixture.componentRef.setInput('pins', pins);
    fixture.componentRef.setInput('pinCount', 8);
    fixture.componentRef.setInput('currentStep', 3);
    fixture.componentRef.setInput('showNumbers', showNumbers);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('renders one pin per frame pin', async () => {
    const element = await create(false);
    const pins = element.querySelectorAll('circle.pin');
    expect(pins).toHaveLength(8);
    for (const pin of pins) {
      const cx = Number(pin.getAttribute('cx'));
      const cy = Number(pin.getAttribute('cy'));
      expect(cx).toBeGreaterThanOrEqual(0);
      expect(cx).toBeLessThanOrEqual(400);
      expect(cy).toBeGreaterThanOrEqual(0);
      expect(cy).toBeLessThanOrEqual(400);
    }
  });

  it('draws the completed trace as one segment per step at one tenth thickness', async () => {
    await TestBed.configureTestingModule({ imports: [PinCircle] }).compileComponents();
    const fixture = TestBed.createComponent(PinCircle);
    fixture.componentRef.setInput('pins', pins);
    fixture.componentRef.setInput('pinCount', 8);
    fixture.componentRef.setInput('currentStep', 5);
    fixture.componentRef.setInput('thickness', 10);
    fixture.detectChanges();
    const completed = fixture.nativeElement.querySelectorAll('path.completed');
    expect(completed).toHaveLength(4);
    for (const segment of completed) {
      expect(segment.getAttribute('d')).toMatch(/^M [\d.]+,[\d.]+ L [\d.]+,[\d.]+$/);
      expect((segment as SVGPathElement).style.strokeWidth).toBe('1');
    }
  });

  it('shows pin numbers when enabled', async () => {
    const element = await create(true);
    const labels = element.querySelectorAll('text.pin-number');
    expect(labels).toHaveLength(8);
    expect(labels[0]?.textContent?.trim()).toBe('0');
    expect(labels[7]?.textContent?.trim()).toBe('7');
    for (const label of labels) {
      const x = Number(label.getAttribute('x'));
      const y = Number(label.getAttribute('y'));
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(400);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(400);
    }
  });

  it('hides pin numbers when disabled', async () => {
    const element = await create(false);
    expect(element.querySelectorAll('text.pin-number')).toHaveLength(0);
  });
});
