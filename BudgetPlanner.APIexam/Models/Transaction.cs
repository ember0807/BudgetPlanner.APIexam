using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization; // Добавляем для [JsonIgnore]

namespace BudgetPlanner.API.Models
{
    // Модель, представляющая отдельную транзакцию (расход или доход)
    public class Transaction
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [Column(TypeName = "decimal(18, 2)")] // Для точного хранения денежных сумм
        public decimal Amount { get; set; }

        // Тип транзакции: 'Income' (Доход) или 'Expense' (Расход)
        [Required]
        [MaxLength(10)]
        public string Type { get; set; }

        [MaxLength(200)]
        public string Description { get; set; } = string.Empty;

        [Required]
        public DateTime Date { get; set; }

        // Внешний ключ: Ссылка на категорию
        [Required]
        public int CategoryId { get; set; }

        [ForeignKey("CategoryId")]
        // ***Используем JsonIgnore ***
        [JsonIgnore]
        public Category Category { get; set; } = null!; // Навигационное свойство

        // Внешний ключ: Ссылка на пользователя
        public string UserId { get; set; }

        [ForeignKey("UserId")]
        // *** Используем JsonIgnore ***
        [JsonIgnore]
        public User User { get; set; } = null!; // Навигационное свойство
    }
}
