import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Category } from '../../models/category.model';
import { CategoryService } from '../../services/category.service';

@Component({
  selector: 'app-category-list',
  templateUrl: './category-list.component.html',
  styleUrls: ['./category-list.component.scss']
})
export class CategoryListComponent implements OnInit {
  categories: Category[] = [];
  loading = false;
  error: string | null = null;

  constructor(
    private categoryService: CategoryService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading = true;
    this.error = null;
    this.categoryService.getAll().subscribe({
      next: (data) => {
        this.categories = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = err.message || 'Failed to load categories';
        this.loading = false;
      }
    });
  }

  goToCreate(): void {
    this.router.navigate(['/categories', 'new']);
  }

  goToEdit(id: number): void {
    this.router.navigate(['/categories', id, 'edit']);
  }

  deleteCategory(category: Category): void {
    if (!confirm(`Delete category "${category.name}"?`)) {
      return;
    }
    this.categoryService.delete(category.id).subscribe({
      next: () => this.loadCategories(),
      error: (err) => {
        this.error = err.error?.title || err.message || 'Delete failed';
      }
    });
  }
}
