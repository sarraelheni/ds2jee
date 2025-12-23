import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService, User } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  imports: [RouterLink, FormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  user: User = {
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    role: 'CUSTOMER'
  };

  confirmPassword: string = '';
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;
  acceptTerms: boolean = false;
  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  onRegister(): void {
    if (this.user.password !== this.confirmPassword) {
      this.errorMessage = 'Les mots de passe ne correspondent pas';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    console.log('Sending user data:', JSON.stringify(this.user));

    this.authService.register(this.user).subscribe({
      next: (response) => {
        console.log('User registered:', response);
        this.isLoading = false;
        alert('Compte créé avec succès !');
        this.router.navigate(['/login']);
      },
      error: (error) => {
        console.error('Registration error:', error);
        console.error('Error body:', error.error);
        this.isLoading = false;
        if (error.status === 409) {
          this.errorMessage = 'Cet email est déjà utilisé';
        } else if (error.status === 400) {
          this.errorMessage = error.error?.message || error.error || 'Données invalides. Vérifiez les champs du formulaire.';
        } else if (error.status === 0) {
          this.errorMessage = 'Impossible de se connecter au serveur. Vérifiez que le backend est démarré.';
        } else {
          this.errorMessage = error.error?.message || 'Une erreur est survenue lors de l\'inscription';
        }
      }
    });
  }
}
