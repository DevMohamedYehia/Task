namespace ECommerce.Domain.Entities;


public abstract class BaseEntity<TKey> : ISoftDelete
    where TKey : struct
{
    public TKey Id { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
}
