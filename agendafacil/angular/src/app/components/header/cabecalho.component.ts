import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-cabecalho',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './cabecalho.component.html',
  styleUrl: './cabecalho.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CabecalhoComponent {
  readonly autenticacao = inject(AuthService);
  private readonly roteador = inject(Router);

  sair(): void {
    this.autenticacao.logout();
    void this.roteador.navigate(['/login']);
  }
}
