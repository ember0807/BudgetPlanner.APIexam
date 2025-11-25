using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization; // Добавляем для атрибута [JsonIgnore]

namespace BudgetPlanner.API.Models
{
    // Модель, представляющая категорию расходов или доходов
    public class Category
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(50)]
        public string Name { get; set; }

        // Цвет для визуализации на фронтенде (например, "#FF5733")
        [Required]
        [MaxLength(7)]
        public string Color { get; set; }

        // Тип: 'Income' (Доход) или 'Expense' (Расход). Используется для фильтрации.
        [Required]
        [MaxLength(10)]
        public string Type { get; set; }

        // Внешний ключ: Ссылка на пользователя, которому принадлежит категория
        public string UserId { get; set; }
        [ForeignKey("UserId")]
        public User User { get; set; }

        // Навигационное свойство: Список транзакций в этой категории
        // ***Используем [JsonIgnore] для предотвращения циклической ссылки при сериализации в JSON ***
        [JsonIgnore]
        public ICollection<Transaction> Transactions { get; set; } = new List<Transaction>();
    }
}
