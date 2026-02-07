import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CategoryService } from '../../services/category.service';

@Component({
  selector: 'app-category-form',
  templateUrl: './category-form.component.html',
  styleUrls: ['./category-form.component.scss']
})
export class CategoryFormComponent implements OnInit {
  form: FormGroup;
  isEdit = false;
  categoryId: number | null = null;
  loading = false;
  error: string | null = null;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private categoryService: CategoryService
  ) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(200)]],
      description: ['']
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.isEdit = true;
      this.categoryId = +id;
      this.loadCategory();
    }
  }

  private loadCategory(): void {
    if (this.categoryId == null) return;
    this.loading = true;
    this.categoryService.getById(this.categoryId).subscribe({
      next: (category) => {
        this.form.patchValue({
          name: category.name,
          description: category.description ?? ''
        });
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.title || err.message || 'Failed to load category';
        this.loading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = null;
    const value = this.form.value;

    if (this.isEdit && this.categoryId != null) {
      this.categoryService.update(this.categoryId, {
        name: value.name,
        description: value.description || undefined
      }).subscribe({
        next: () => this.router.navigate(['/categories']),
        error: (err) => {
          this.error = err.error?.title || this.getValidationMessage(err);
          this.loading = false;
        }
      });
    } else {
      this.categoryService.create({
        name: value.name,
        description: value.description || undefined
      }).subscribe({
        next: () => this.router.navigate(['/categories']),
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
    this.router.navigate(['/categories']);
  }
}
