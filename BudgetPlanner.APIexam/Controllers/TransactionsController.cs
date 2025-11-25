using BudgetPlanner.API.Data;
using BudgetPlanner.API.DTOs;
using BudgetPlanner.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace BudgetPlanner.API.Controllers
{
    // Требуется авторизация для всех методов этого контроллера
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class TransactionsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly UserManager<User> _userManager;

        public TransactionsController(AppDbContext context, UserManager<User> userManager)
        {
            _context = context;
            _userManager = userManager;
        }

        // Вспомогательный метод для получения ID текущего пользователя
        private string GetUserId()
        {
            // Используем ClaimTypes.NameIdentifier (после JWT аутентификации)
            return User.FindFirstValue(ClaimTypes.NameIdentifier);
        }

        // =================================================================
        // GET: api/Transactions
        // Получить все транзакции текущего пользователя
        // =================================================================
        [HttpGet]
        public async Task<IActionResult> GetTransactions()
        {
            var userId = GetUserId();

            if (userId == null)
            {
                return Unauthorized(new { message = "Не удалось определить пользователя." });
            }

            // Получаем транзакции и преобразуем их в TransactionDto для избежания циклической ссылки
            var transactions = await _context.Transactions
                .Where(t => t.UserId == userId)
                .Include(t => t.Category) // Загружаем связанные категории
                .OrderByDescending(t => t.Date)
                .Select(t => new TransactionDto // Используем TransactionDto
                {
                    Id = t.Id,
                    Amount = t.Amount,
                    Type = t.Type,
                    Description = t.Description,
                    Date = t.Date,
                    CategoryId = t.CategoryId,
                    CategoryName = t.Category.Name,
                    CategoryColor = t.Category.Color // Переименовано для DTO
                })
                .ToListAsync();

            return Ok(transactions);
        }

        // =================================================================
        // POST: api/Transactions
        // Добавить новую транзакцию
        // =================================================================
        [HttpPost]
        public async Task<IActionResult> CreateTransaction([FromBody] CreateTransactionDto dto)
        {
            var userId = GetUserId();

            if (userId == null)
            {
                return Unauthorized(new { message = "Не удалось определить пользователя." });
            }

            // Проверка, что категория существует и принадлежит пользователю
            var category = await _context.Categories.FindAsync(dto.CategoryId);
            if (category == null || category.UserId != userId)
            {
                // Категория не найдена или принадлежит другому пользователю
                return BadRequest(new { message = "Указанная категория недействительна или не существует." });
            }

            // Создание новой модели транзакции
            var transaction = new Transaction
            {
                Amount = dto.Amount,
                Type = dto.Type, // 'Income' или 'Expense'
                Description = dto.Description,
                Date = dto.Date,
                CategoryId = dto.CategoryId,
                UserId = userId
            };

            _context.Transactions.Add(transaction);
            await _context.SaveChangesAsync();

            // Возвращаем не модель Transaction, а чистый DTO с информацией о категории
            var responseDto = new TransactionDto
            {
                Id = transaction.Id,
                Amount = transaction.Amount,
                Type = transaction.Type,
                Description = transaction.Description,
                Date = transaction.Date,
                CategoryId = category.Id,
                CategoryName = category.Name,
                CategoryColor = category.Color
            };

            // Возвращаем успешный ответ (201 Created)
            return CreatedAtAction(nameof(GetTransactions), new { id = transaction.Id }, responseDto);
        }

        // =================================================================
        // DELETE: api/Transactions/{id}
        // Удалить транзакцию по ID
        // =================================================================
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTransaction(int id)
        {
            var userId = GetUserId();
            var transaction = await _context.Transactions
                .FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);

            if (transaction == null)
            {
                // Не найдено или не принадлежит текущему пользователю
                return NotFound(new { message = "Транзакция не найдена." });
            }

            _context.Transactions.Remove(transaction);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Транзакция успешно удалена." });
        }
    }
}