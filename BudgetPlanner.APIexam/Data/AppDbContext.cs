using BudgetPlanner.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;

namespace BudgetPlanner.API.Data
{
    // Наследуемся от IdentityDbContext<User>
    public class AppDbContext : IdentityDbContext<User, IdentityRole, string>
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        // DbSets для наших моделей
        public DbSet<Category> Categories { get; set; } = default!;
        public DbSet<Transaction> Transactions { get; set; } = default!;
        public DbSet<SavingsGoal> SavingsGoals { get; set; } = default!;

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // !!! КРИТИЧЕСКИ ВАЖНЫЙ ВЫЗОВ !!!
            // Он настраивает первичные ключи для всех таблиц Identity (AspNetUsers, AspNetRoles и т.д.)
            base.OnModelCreating(modelBuilder);

            // Настройка связей "один ко многим"

            // User -> Transaction (Cascade Delete)
            modelBuilder.Entity<Transaction>()
                .HasOne(t => t.User)
                .WithMany(u => u.Transactions)
                .HasForeignKey(t => t.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // Category -> Transaction (Restrict Delete)
            modelBuilder.Entity<Transaction>()
                .HasOne(t => t.Category)
                .WithMany(c => c.Transactions)
                .HasForeignKey(t => t.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);

            // User -> SavingsGoal (Cascade Delete)
            modelBuilder.Entity<SavingsGoal>()
                .HasOne(sg => sg.User)
                .WithMany(u => u.SavingsGoals)
                .HasForeignKey(sg => sg.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // User -> Category (Cascade Delete)
            modelBuilder.Entity<Category>()
                .HasOne(c => c.User)
                .WithMany(u => u.Categories)
                .HasForeignKey(c => c.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
