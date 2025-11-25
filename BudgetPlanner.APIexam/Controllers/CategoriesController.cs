using BudgetPlanner.API.Data;
using BudgetPlanner.API.DTOs;
using BudgetPlanner.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace BudgetPlanner.API.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class CategoriesController : ControllerBase
    {
        private readonly AppDbContext _context;

        public CategoriesController(AppDbContext context)
        {
            _context = context;
        }

        // Вспомогательный метод для получения ID текущего пользователя
        private string GetUserId()
        {
            return User.FindFirstValue(ClaimTypes.NameIdentifier);
        }

        // =================================================================
        // GET: api/Categories
        // Получить все категории текущего пользователя
        // =================================================================
        [HttpGet]
        public async Task<IActionResult> GetCategories()
        {
            var userId = GetUserId();

            var categories = await _context.Categories
                .Where(c => c.UserId == userId)
                .OrderBy(c => c.Name)
                .ToListAsync();

            return Ok(categories);
        }

        // =================================================================
        // POST: api/Categories
        // Добавить новую категорию
        // =================================================================
        [HttpPost]
        public async Task<IActionResult> CreateCategory([FromBody] CategoryDto dto)
        {
            var userId = GetUserId();

            // Проверка на уникальность имени категории
            if (await _context.Categories.AnyAsync(c => c.UserId == userId && c.Name == dto.Name))
            {
                return BadRequest(new { message = "Категория с таким именем уже существует." });
            }

            var category = new Category
            {
                Name = dto.Name,
                Color = dto.Color,
                Type = dto.Type, // 'Income' или 'Expense'
                UserId = userId
            };

            _context.Categories.Add(category);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetCategories), new { id = category.Id }, category);
        }
    }
}