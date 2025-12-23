import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

interface Category {
  id?: number;
  name: string;
  description: string;
  icon: string;
  imageUrl: string;
}

@Component({
  selector: 'app-admin-categories',
  imports: [FormsModule, CommonModule],
  templateUrl: './admin-categories.html',
  styleUrl: './admin-categories.css'
})
export class AdminCategories implements OnInit {
  categories: Category[] = [];
  showForm: boolean = false;
  editingCategory: Category | null = null;
  selectedFile: File | null = null;
  imagePreview: string | null = null;

  newCategory: Category = {
    name: '',
    description: '',
    icon: 'fas fa-tag',
    imageUrl: ''
  };

  iconOptions = [
    'fas fa-laptop',
    'fas fa-tshirt',
    'fas fa-home',
    'fas fa-futbol',
    'fas fa-book',
    'fas fa-car',
    'fas fa-baby',
    'fas fa-gem',
    'fas fa-blender',
    'fas fa-tag'
  ];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.http.get<Category[]>('/api/categories').subscribe({
      next: (categories) => {
        this.categories = categories.map(cat => ({
          ...cat,
          icon: cat.icon || 'fas fa-tag',
          description: cat.description || ''
        }));
        console.log('Categories loaded:', this.categories);
      },
      error: (err) => {
        console.error('Error loading categories:', err);
      }
    });
  }

  openAddForm(): void {
    this.editingCategory = null;
    this.newCategory = {
      name: '',
      description: '',
      icon: 'fas fa-tag',
      imageUrl: ''
    };
    this.selectedFile = null;
    this.imagePreview = null;
    this.showForm = true;
  }

  openEditForm(category: Category): void {
    this.editingCategory = category;
    this.newCategory = { ...category };
    this.selectedFile = null;
    this.imagePreview = null;
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.editingCategory = null;
    this.selectedFile = null;
    this.imagePreview = null;
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];

      if (file.size > 5 * 1024 * 1024) {
        alert('L\'image ne doit pas dépasser 5MB');
        return;
      }

      this.selectedFile = file;

      const reader = new FileReader();
      reader.onload = (e: ProgressEvent<FileReader>) => {
        this.imagePreview = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage(event: Event): void {
    event.stopPropagation();
    this.selectedFile = null;
    this.imagePreview = null;
    this.newCategory.imageUrl = '';
  }

  saveCategory(): void {
    const categoryData = {
      name: this.newCategory.name,
      description: this.newCategory.description || '',
      icon: this.newCategory.icon || ''
    };

    if (this.editingCategory) {
      this.http.put(`/api/categories/${this.editingCategory.id}`, categoryData).subscribe({
        next: () => {
          this.loadCategories();
          this.closeForm();
        },
        error: (err) => {
          console.error('Error updating category:', err);
          alert('Erreur lors de la modification de la catégorie');
        }
      });
    } else {
      this.http.post('/api/categories', categoryData).subscribe({
        next: () => {
          this.loadCategories();
          this.closeForm();
        },
        error: (err) => {
          console.error('Error creating category:', err);
          alert('Erreur lors de la création de la catégorie');
        }
      });
    }
  }

  deleteCategory(id: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette catégorie ?')) {
      this.http.delete(`/api/categories/${id}`).subscribe({
        next: () => {
          this.categories = this.categories.filter(c => c.id !== id);
        },
        error: (err) => {
          console.error('Error deleting category:', err);
          alert('Erreur lors de la suppression de la catégorie');
        }
      });
    }
  }
}
