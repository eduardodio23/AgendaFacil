import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-about',
  standalone: true,
  templateUrl: './about.component.html',
  styleUrl: '../../../../../src/Pages/Sobrenos/style.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutComponent {}
