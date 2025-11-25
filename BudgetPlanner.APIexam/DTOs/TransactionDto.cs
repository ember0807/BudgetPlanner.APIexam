// DTO для передачи данных о транзакции клиенту
// Содержит только необходимые поля и избегает циклических ссылок
namespace BudgetPlanner.API.DTOs
{
    public class TransactionDto
    {
        public int Id { get; set; }
        public decimal Amount { get; set; }
        public string Type { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public DateTime Date { get; set; }

        // Поля, которые мы "вытягиваем" из связанной категории:
        public int CategoryId { get; set; }
        public string CategoryName { get; set; } = string.Empty;
        public string CategoryColor { get; set; } = string.Empty;
    }
}