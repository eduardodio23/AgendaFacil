import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { RodapeComponent } from './components/footer/rodape.component';
import { CabecalhoComponent } from './components/header/cabecalho.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RodapeComponent, CabecalhoComponent, RouterOutlet],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {}
