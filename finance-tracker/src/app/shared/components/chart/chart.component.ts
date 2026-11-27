import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { Chart, ChartConfiguration, ChartType, registerables } from 'chart.js';

Chart.register(...registerables);

const PALETTE = [
  '#6c5ce7', '#00cec9', '#fdcb6e', '#ff6b6b', '#74b9ff',
  '#55efc4', '#a29bfe', '#fab1a0', '#e17055', '#81ecec',
];

@Component({
  selector: 'app-chart',
  standalone: true,
  template: `<canvas #canvasRef></canvas>`,
  styles: [`:host { display: block; position: relative; height: 100%; width: 100%; }`],
})
export class ChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() type: ChartType = 'bar';
  @Input() labels: string[] = [];
  /** Simple mode: one dataset of numbers, colored automatically (good for pie/doughnut). */
  @Input() data: number[] = [];
  /** Advanced mode: pass full Chart.js datasets (e.g. multiple bars/lines). */
  @Input() datasets?: { label: string; data: number[]; color?: string }[];

  @ViewChild('canvasRef', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  private chart?: Chart;

  ngAfterViewInit(): void {
    this.render();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.chart) this.render();
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private render(): void {
    this.chart?.destroy();

    const datasets = this.datasets?.length
      ? this.datasets.map((d, i) => ({
          label: d.label,
          data: d.data,
          backgroundColor: d.color ?? PALETTE[i % PALETTE.length],
          borderColor: d.color ?? PALETTE[i % PALETTE.length],
          borderRadius: this.type === 'bar' ? 6 : 0,
          tension: 0.35,
          fill: this.type === 'line' ? false : undefined,
        }))
      : [
          {
            label: 'Amount',
            data: this.data,
            backgroundColor: this.labels.map((_, i) => PALETTE[i % PALETTE.length]),
            borderColor: this.type === 'line' ? PALETTE[0] : '#161922',
            borderWidth: this.type === 'pie' || this.type === 'doughnut' ? 2 : 1,
            borderRadius: this.type === 'bar' ? 6 : 0,
            tension: 0.35,
            fill: false,
          },
        ];

    const config: ChartConfiguration = {
      type: this.type,
      data: { labels: this.labels, datasets: datasets as any },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: this.type === 'pie' || this.type === 'doughnut' || !!this.datasets?.length,
            labels: { color: '#9aa1b2', font: { size: 12 } },
          },
        },
        scales:
          this.type === 'pie' || this.type === 'doughnut'
            ? {}
            : {
                x: { ticks: { color: '#9aa1b2' }, grid: { color: '#2a2f3d' } },
                y: { ticks: { color: '#9aa1b2' }, grid: { color: '#2a2f3d' } },
              },
      },
    };

    this.chart = new Chart(this.canvasRef.nativeElement, config);
  }
}
