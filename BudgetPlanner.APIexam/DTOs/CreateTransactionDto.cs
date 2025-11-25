using System.ComponentModel.DataAnnotations;

namespace BudgetPlanner.API.DTOs
{
    // DTO (Data Transfer Object) для создания новой транзакции.
    // Содержит только те поля, которые нужны от клиента.
    public class CreateTransactionDto
    {
        [Required(ErrorMessage = "Сумма обязательна.")]
        [Range(0.01, double.MaxValue, ErrorMessage = "Сумма должна быть больше нуля.")]
        public decimal Amount { get; set; }

        [Required(ErrorMessage = "Тип транзакции обязателен.")]
        // Тип транзакции: "Income" (доход) или "Expense" (расход)
        public string Type { get; set; }

        [MaxLength(200, ErrorMessage = "Описание не должно превышать 200 символов.")]
        public string Description { get; set; } = string.Empty; // Инициализируем, чтобы избежать null

        [Required(ErrorMessage = "Дата транзакции обязательна.")]
        public DateTime Date { get; set; }

        // ID категории, к которой относится транзакция (например, "Еда", "Зарплата")
        // Этот ID будет проверен в контроллере на принадлежность текущему пользователю.
        [Required(ErrorMessage = "ID категории обязателен.")]
        public int CategoryId { get; set; }
    }
}