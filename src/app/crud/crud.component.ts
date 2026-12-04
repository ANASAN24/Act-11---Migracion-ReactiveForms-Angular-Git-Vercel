import { Component, OnInit, inject } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl, FormGroupDirective, Validators } from '@angular/forms';
import { Game } from '../models/game';
import { GameService } from '../services/game.service';

@Component({
  selector: 'app-crud',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './crud.component.html',
  styleUrl: './crud.component.css'
})
export class CrudComponent implements OnInit {
  private gameService = inject(GameService);

  games: Game[] = [];
  editingGameId: number | undefined;
  saveError = '';

  gameFormGroup = new FormGroup({
    title: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3), Validators.maxLength(40)]
    }),
    genre: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    platform: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    price: new FormControl(0, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0.01), Validators.max(100)]
    }),
    stock: new FormControl(0, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0), Validators.max(999), Validators.pattern(/^\d+$/)]
    })
  });

  ngOnInit(): void {
    this.loadGames();
  }

  loadGames(): void {
    this.gameService.getGames().subscribe(data => {
      this.games = data;
    });
  }

  editGame(game: Game): void {
    this.editingGameId = game.id;
    this.gameFormGroup.patchValue({
      title: game.title,
      genre: game.genre,
      platform: game.platform,
      price: game.price,
      stock: game.stock
    });
  }

  saveGame(form: FormGroupDirective): void {
    this.gameFormGroup.markAllAsTouched();
    this.saveError = '';

    if (this.gameFormGroup.invalid) return;

    const game: Game = {
      ...this.gameFormGroup.getRawValue(),
      ...(this.editingGameId !== undefined ? { id: this.editingGameId } : {})
    };

    const request = this.editingGameId !== undefined
      ? this.gameService.updateGame(game)
      : this.gameService.createGame(game);

    request.subscribe({
      next: () => {
        this.loadGames();
        this.resetForm(form);
      },
      error: () => {
        this.saveError = 'No se ha podido guardar el videojuego. Comprueba que la API funciona.';
      }
    });
  }

  cancelEdit(form: FormGroupDirective): void {
    this.resetForm(form);
  }

  resetForm(form: FormGroupDirective): void {
    this.editingGameId = undefined;
    this.saveError = '';
    form.resetForm({
      title: '',
      genre: '',
      platform: '',
      price: 0,
      stock: 0
    });
  }
}
