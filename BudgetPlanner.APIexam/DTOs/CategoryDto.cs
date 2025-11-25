using System.ComponentModel.DataAnnotations;

namespace BudgetPlanner.API.DTOs
{
    // Модель для создания новой категории
    public class CategoryDto
    {
        [Required(ErrorMessage = "Имя категории обязательно.")]
        [MaxLength(50)]
        public string Name { get; set; }

        // Цвет для визуализации на фронтенде
        [Required]
        [MaxLength(7)] // Например, "#FF5733"
        public string Color { get; set; }

        // Тип: 'Income' (Доход) или 'Expense' (Расход)
        [Required]
        public string Type { get; set; }
    }
}