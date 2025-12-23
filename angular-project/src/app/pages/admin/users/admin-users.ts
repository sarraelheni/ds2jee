import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { DatePipe } from '@angular/common';

interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  createdAt: string;
}

@Component({
  selector: 'app-admin-users',
  imports: [FormsModule, DatePipe],
  templateUrl: './admin-users.html',
  styleUrl: './admin-users.css'
})
export class AdminUsers implements OnInit {
  users: User[] = [];
  filteredUsers: User[] = [];
  searchQuery: string = '';
  selectedRole: string = '';
  isLoading: boolean = false;

  showEditModal: boolean = false;
  editingUser: User | null = null;
  editForm = {
    firstName: '',
    lastName: '',
    email: '',
    role: ''
  };

  roleOptions = [
    { value: 'CUSTOMER', label: 'Client' },
    { value: 'VENDOR', label: 'Vendeur' },
    { value: 'ADMIN', label: 'Administrateur' }
  ];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading = true;
    this.http.get<User[]>('/api/users').subscribe({
      next: (users) => {
        this.users = users;
        this.filteredUsers = users;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading users:', error);
        this.isLoading = false;
      }
    });
  }

  filterUsers(): void {
    this.filteredUsers = this.users.filter(user => {
      const matchesSearch = !this.searchQuery ||
        user.email.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        user.firstName?.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        user.lastName?.toLowerCase().includes(this.searchQuery.toLowerCase());
      const matchesRole = !this.selectedRole || user.role === this.selectedRole;
      return matchesSearch && matchesRole;
    });
  }

  getRoleLabel(role: string): string {
    return this.roleOptions.find(r => r.value === role)?.label || role;
  }

  openEditModal(user: User): void {
    this.editingUser = user;
    this.editForm = {
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      email: user.email,
      role: user.role
    };
    this.showEditModal = true;
  }

  closeEditModal(): void {
    this.showEditModal = false;
    this.editingUser = null;
  }

  saveUser(): void {
    if (!this.editingUser) return;

    this.isLoading = true;
    this.http.put<User>(`/api/users/${this.editingUser.id}`, this.editForm).subscribe({
      next: (updatedUser) => {
        const index = this.users.findIndex(u => u.id === this.editingUser!.id);
        if (index !== -1) {
          this.users[index] = updatedUser;
          this.filterUsers();
        }
        this.closeEditModal();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error updating user:', error);
        this.isLoading = false;
      }
    });
  }

  deleteUser(user: User): void {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur ${user.email} ?`)) {
      return;
    }

    this.http.delete(`/api/users/${user.id}`).subscribe({
      next: () => {
        this.users = this.users.filter(u => u.id !== user.id);
        this.filterUsers();
      },
      error: (error) => {
        console.error('Error deleting user:', error);
      }
    });
  }

  countByRole(role: string): number {
    return this.users.filter(u => u.role === role).length;
  }
}
