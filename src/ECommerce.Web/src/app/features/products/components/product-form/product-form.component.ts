import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { CategoryService } from '../../../categories/services/category.service';
import { Category } from '../../../categories/models/category.model';

@Component({
  selector: 'app-product-form',
  templateUrl: './product-form.component.html',
  styleUrls: ['./product-form.component.scss']
})
export class ProductFormComponent implements OnInit {
  form: FormGroup;
  isEdit = false;
  productId: number | null = null;
  categories: Category[] = [];
  loading = false;
  error: string | null = null;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private categoryService: CategoryService
  ) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(200)]],
      description: [''],
      price: [0, [Validators.required, Validators.min(0)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      categoryId: [null as number | null, Validators.required]
    });
  }

  ngOnInit(): void {
    this.categoryService.getAll().subscribe({
      next: (data) => {
        this.categories = data;
        const id = this.route.snapshot.paramMap.get('id');
        const queryCategoryId = this.route.snapshot.queryParamMap.get('categoryId');
        if (id && id !== 'new') {
          this.isEdit = true;
          this.productId = +id;
          this.loadProduct();
        } else if (queryCategoryId && this.categories.some(c => c.id === +queryCategoryId)) {
          this.form.patchValue({ categoryId: +queryCategoryId });
        } else if (this.categories.length > 0) {
          this.form.patchValue({ categoryId: this.categories[0].id });
        }
      },
      error: (err) => {
        this.error = err.message || 'Failed to load categories';
      }
    });
  }

  private loadProduct(): void {
    if (this.productId == null) return;
    this.loading = true;
    this.productService.getById(this.productId).subscribe({
      next: (product) => {
        this.form.patchValue({
          name: product.name,
          description: product.description ?? '',
          price: product.price,
          stock: product.stock,
          categoryId: product.categoryId
        });
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.title || err.message || 'Failed to load product';
        this.loading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = null;
    const value = this.form.value;
    const payload = {
      name: value.name,
      description: value.description || undefined,
      price: Number(value.price),
      stock: Number(value.stock),
      categoryId: Number(value.categoryId)
    };

    if (this.isEdit && this.productId != null) {
      this.productService.update(this.productId, payload).subscribe({
        next: () => this.router.navigate(['/products'], { queryParams: { categoryId: value.categoryId } }),
        error: (err) => {
          this.error = err.error?.title || this.getValidationMessage(err);
          this.loading = false;
        }
      });
    } else {
      this.productService.create(payload).subscribe({
        next: () => this.router.navigate(['/products'], { queryParams: { categoryId: value.categoryId } }),
        error: (err) => {
          this.error = err.error?.title || this.getValidationMessage(err);
          this.loading = false;
        }
      });
    }
  }

  private getValidationMessage(err: { error?: { errors?: Record<string, string[]>; title?: string } }): string {
    const errors = err.error?.errors;
    if (!errors) return err.error?.title ?? 'Request failed';
    const messages = Object.keys(errors).map(k => `${k}: ${(errors[k] || []).join(', ')}`);
    return messages.join('; ');
  }

  cancel(): void {
    const categoryId = this.form.get('categoryId')?.value;
    const queryParams = categoryId ? { categoryId } : {};
    this.router.navigate(['/products'], { queryParams });
  }
}
