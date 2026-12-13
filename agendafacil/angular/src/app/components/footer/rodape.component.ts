import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-rodape',
  standalone: true,
  templateUrl: './rodape.component.html',
  styleUrl: './rodape.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RodapeComponent {
  readonly ano = new Date().getFullYear();
}
