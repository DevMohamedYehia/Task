import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Product } from '../../models/product.model';
import { Category } from '../../../categories/models/category.model';
import { ProductService } from '../../services/product.service';
import { CategoryService } from '../../../categories/services/category.service';

@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.scss']
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  categories: Category[] = [];
  selectedCategoryId: number | null = null;
  loading = false;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private categoryService: CategoryService
  ) {}

  ngOnInit(): void {
    this.categoryService.getAll().subscribe({
      next: (data) => {
        this.categories = data;
        const queryId = this.route.snapshot.queryParamMap.get('categoryId');
        if (queryId) {
          const id = +queryId;
          if (id > 0 && this.categories.some(c => c.id === id)) {
            this.selectedCategoryId = id;
            this.loadProducts();
            return;
          }
        }
        if (this.categories.length > 0 && !this.selectedCategoryId) {
          this.selectedCategoryId = this.categories[0].id;
          this.navigateWithCategory();
          this.loadProducts();
        }
      },
      error: (err) => {
        this.error = err.message || 'Failed to load categories';
      }
    });
  }

  onCategoryChange(): void {
    this.navigateWithCategory();
    this.loadProducts();
  }

  private navigateWithCategory(): void {
    if (this.selectedCategoryId != null) {
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { categoryId: this.selectedCategoryId },
        queryParamsHandling: 'merge'
      });
    }
  }

  loadProducts(): void {
    if (this.selectedCategoryId == null || this.selectedCategoryId <= 0) {
      this.products = [];
      return;
    }
    this.loading = true;
    this.error = null;
    this.productService.getByCategoryId(this.selectedCategoryId).subscribe({
      next: (data) => {
        this.products = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = err.message || 'Failed to load products';
        this.loading = false;
      }
    });
  }

  goToCreate(): void {
    const queryParams = this.selectedCategoryId != null ? { categoryId: this.selectedCategoryId } : {};
    this.router.navigate(['/products', 'new'], { queryParams });
  }

  goToEdit(id: number): void {
    this.router.navigate(['/products', id, 'edit']);
  }

  deleteProduct(product: Product): void {
    if (!confirm(`Delete product "${product.name}"?`)) {
      return;
    }
    this.productService.delete(product.id).subscribe({
      next: () => this.loadProducts(),
      error: (err) => {
        this.error = err.error?.title || err.message || 'Delete failed';
      }
    });
  }
}
