import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-sobre-nos',
  standalone: true,
  templateUrl: './sobre-nos.component.html',
  styleUrl: './sobre-nos.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SobreNosComponent {}
