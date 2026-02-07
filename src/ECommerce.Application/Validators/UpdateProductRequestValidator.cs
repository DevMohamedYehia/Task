using ECommerce.Application.DTOs.Products;
using ECommerce.Application.Interfaces;
using ECommerce.Application.Interfaces.Repositories;
using FluentValidation;

namespace ECommerce.Application.Validators;

public class UpdateProductRequestValidator : AbstractValidator<UpdateProductRequest>
{
    public UpdateProductRequestValidator(ICategoryRepository categoryRepository)
    {
        RuleFor(x => x.Name)
            .NotEmpty()
            .MaximumLength(200);
        RuleFor(x => x.Description)
            .MaximumLength(2000)
            .When(x => x.Description is not null);
        RuleFor(x => x.Price)
            .GreaterThanOrEqualTo(0);
        RuleFor(x => x.Stock)
            .GreaterThanOrEqualTo(0);
        RuleFor(x => x.CategoryId)
            .GreaterThan(0)
            .MustAsync(async (id, cancellationToken) => await categoryRepository.GetByIdAsync(id, cancellationToken) is not null)
            .WithMessage("Category not found.");
    }
}
