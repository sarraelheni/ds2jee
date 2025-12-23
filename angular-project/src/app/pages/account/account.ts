import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService, User } from '../../services/auth.service';

@Component({
  selector: 'app-account',
  imports: [RouterLink, FormsModule],
  templateUrl: './account.html',
  styleUrl: './account.css',
})
export class Account implements OnInit {
  user: User | null = null;
  isEditing: boolean = false;
  isChangingPassword: boolean = false;
  isLoading: boolean = false;
  successMessage: string = '';
  errorMessage: string = '';

  editForm = {
    firstName: '',
    lastName: '',
    email: ''
  };

  passwordForm = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };

  showCurrentPassword: boolean = false;
  showNewPassword: boolean = false;
  showConfirmPassword: boolean = false;

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    console.log('Account - Current user from localStorage:', this.user);
    if (!this.user || !this.user.id) {
      this.router.navigate(['/']);
      return;
    }
    this.resetEditForm();
  }

  refreshUserFromApi(): void {
    if (!this.user?.id) return;

    this.authService.getUserById(this.user.id).subscribe({
      next: (apiUser) => {
        // Merge API data with local data
        this.user = {
          ...this.user!,
          firstName: apiUser.firstName || this.user!.firstName,
          lastName: apiUser.lastName || this.user!.lastName,
          email: apiUser.email || this.user!.email,
          role: apiUser.role || this.user!.role
        };
        this.authService.setCurrentUser(this.user);
        this.resetEditForm();
      },
      error: () => {
        // Keep using localStorage data
        console.log('Using cached user data');
      }
    });
  }

  resetEditForm(): void {
    if (this.user) {
      this.editForm = {
        firstName: this.user.firstName,
        lastName: this.user.lastName,
        email: this.user.email
      };
    }
  }

  startEditing(): void {
    this.isEditing = true;
    this.resetEditForm();
  }

  cancelEditing(): void {
    this.isEditing = false;
    this.resetEditForm();
  }

  saveProfile(): void {
    if (!this.user || !this.user.id) return;

    this.isLoading = true;
    const updatedData = {
      firstName: this.editForm.firstName,
      lastName: this.editForm.lastName,
      email: this.editForm.email
    };

    this.authService.updateUser(this.user.id, updatedData).subscribe({
      next: (updatedUser) => {
        this.user = updatedUser;
        this.authService.setCurrentUser(updatedUser);
        this.isEditing = false;
        this.isLoading = false;
        this.successMessage = 'Profil mis à jour avec succès';
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Erreur lors de la mise à jour du profil';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  startChangingPassword(): void {
    this.isChangingPassword = true;
    this.passwordForm = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    };
  }

  cancelChangingPassword(): void {
    this.isChangingPassword = false;
  }

  changePassword(): void {
    if (!this.user || !this.user.id) return;

    if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
      this.errorMessage = 'Les mots de passe ne correspondent pas';
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }

    this.isLoading = true;
    this.authService.updateUser(this.user.id, { password: this.passwordForm.newPassword }).subscribe({
      next: () => {
        this.isChangingPassword = false;
        this.isLoading = false;
        this.successMessage = 'Mot de passe modifié avec succès';
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Erreur lors du changement de mot de passe';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }

  getRoleLabel(): string {
    if (!this.user) return '';
    switch (this.user.role) {
      case 'ADMIN': return 'Administrateur';
      case 'VENDOR': return 'Vendeur';
      case 'CUSTOMER': return 'Client';
      default: return this.user.role;
    }
  }
}
