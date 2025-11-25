using System.ComponentModel.DataAnnotations.Schema;

namespace BudgetPlanner.API.Models
{
    public class SavingsGoal
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public decimal TargetAmount { get; set; }
        public decimal CurrentAmount { get; set; }
        public DateTime TargetDate { get; set; }

        // Внешний ключ
        public string UserId { get; set; }
        [ForeignKey("UserId")]
        public User User { get; set; } // Навигационное свойство
    }
}
