using Microsoft.AspNetCore.Identity;
using System.Collections.Generic;

namespace BudgetPlanner.API.Models
{
    // Наследуемся от IdentityUser для использования ASP.NET Identity
    public class User : IdentityUser
    {
        // Навигационные свойства для связей "один ко многим"
        public ICollection<Transaction> Transactions { get; set; } = new List<Transaction>();
        public ICollection<Category> Categories { get; set; } = new List<Category>();
        public ICollection<SavingsGoal> SavingsGoals { get; set; } = new List<SavingsGoal>();
    }
}
