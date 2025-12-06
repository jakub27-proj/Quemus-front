import { AbstractControl, FormControl, FormGroup, ValidationErrors, ValidatorFn, Validators } from "@angular/forms";
import { Game } from "../core/models/game";
import { PlayerBinding } from "../features/models/player-binding";
import { inject } from "@angular/core";
import { GameService } from "../features/services/game-service";

export class PlayerCreator {
    game: Game = {} as Game;
    protected gameService = inject(GameService);
    playerForm = new FormGroup({
        name: new FormControl('', [Validators.required, this.nameValidator(), Validators.maxLength(20)]),
        binding: new FormControl('', [Validators.required, this.bindingValidator()])
    });
    bindings: PlayerBinding[] = this.getBindings();

    nameValidator(): ValidatorFn {
        return (control: AbstractControl): ValidationErrors | null => {
            const value = control.value?.trim();
            if (!value) return null;
            const alreadyUsed = this.game.players.some(player => player.name === value);
            return alreadyUsed ? { nameTaken: true } : null;
        };
    }

    bindingValidator(): ValidatorFn {
        return (control: AbstractControl): ValidationErrors | null => {
            const value = control.value?.trim();
            if (!value) return null;
            const alreadyUsed = this.bindings.some(playerBind => playerBind.key === value);
            return alreadyUsed ? { bindingTaken: true } : null;
            };
    }
    captureKey(event: KeyboardEvent) {
        event.preventDefault();
        const key = event.key;
        this.playerForm.get('binding')?.setValue(key);

        console.log('Przypisano klawisz:', key);
    }
    checkIfNameAlreadyExists(): boolean{
        for(const player of this.game.players){
            if (player.name === this.playerForm.value) return true;
            }
        return false;
    }

    join(){
    const name = this.playerForm.get('name')?.value ?? "";
    this.gameService.joinGame(name, this.game.game_ID).subscribe(value => {
      console.log("Join Game: " + value);
      this.bindings.push({name: name, key: this.playerForm.get('binding')?.value ?? ""})
      sessionStorage.setItem('bindings', JSON.stringify(this.bindings))
      this.game = value;
      this.playerForm.get('name')?.setValue("");
      this.playerForm.get('binding')?.setValue("");
    })
    }
    getBindings(): PlayerBinding[]{
        const bindingsJson = sessionStorage.getItem('bindings');
        return bindingsJson ? JSON.parse(bindingsJson) : [];
    }

}