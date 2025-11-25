using BudgetPlanner.API.Data;
using BudgetPlanner.API.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using Microsoft.OpenApi.Models;
using Serilog;

// =========================================================================
// 0. НАСТРОЙКА SERILOG ДЛЯ ЗАПУСКА (BOOTSTRAP LOGGING)
// =========================================================================
Log.Logger = new LoggerConfiguration()
    .WriteTo.Console()
    .CreateBootstrapLogger();

try
{
    Log.Information("Starting BudgetPlanner API web host...");

    var builder = WebApplication.CreateBuilder(args);

    // Интеграция Serilog с IHostBuilder
    builder.Host.UseSerilog((context, services, configuration) => configuration
        .ReadFrom.Configuration(context.Configuration)
        .ReadFrom.Services(services)
        .Enrich.FromLogContext()
        .WriteTo.Console()
        .WriteTo.File("logs/budget_api_log.txt", rollingInterval: RollingInterval.Day)
    );

    // =========================================================================
    // 1. КОНФИГУРАЦИЯ СЕРВИСОВ
    // =========================================================================

    // 1.1. Контекст БД (SQLite)
    builder.Services.AddDbContext<AppDbContext>(options =>
        options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection")));

    // 1.2. Сервисы Identity (Пользователи)
    builder.Services.AddIdentity<User, IdentityRole>(options =>
    {
        // Настройки по умолчанию
        options.Password.RequireDigit = true;
        options.Password.RequireLowercase = true;
        options.Password.RequireUppercase = true;
        options.Password.RequireNonAlphanumeric = false;
        options.Password.RequiredLength = 8;
    })
    .AddEntityFrameworkStores<AppDbContext>()
    .AddDefaultTokenProviders();

    // 1.3. Конфигурация JWT Authentication
    var jwtKey = builder.Configuration["Jwt:Key"];
    if (string.IsNullOrEmpty(jwtKey))
    {
        // без ключа токен не будет работать
        throw new InvalidOperationException("Configuration error: Jwt:Key is missing or empty in appsettings.json.");
    }

    builder.Services.AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
    })
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
    });

    // 1.4. Настройка Swagger/OpenAPI (С добавлением JWT-схемы)
    builder.Services.AddEndpointsApiExplorer();
    builder.Services.AddSwaggerGen(c =>
    {
        c.SwaggerDoc("v1", new OpenApiInfo { Title = "Budget Planner API", Version = "v1" });

        c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
        {
            Name = "Authorization",
            Type = SecuritySchemeType.ApiKey,
            Scheme = "Bearer",
            BearerFormat = "JWT",
            In = ParameterLocation.Header,
            Description = "Введите 'Bearer' [пробел] и токен, например: 'Bearer AbCdEf12345'"
        });

        c.AddSecurityRequirement(new OpenApiSecurityRequirement
        {
            {
                new OpenApiSecurityScheme
                {
                    Reference = new OpenApiReference
                    {
                        Type = ReferenceType.SecurityScheme,
                        Id = "Bearer"
                    }
                },
                new string[] {}
            }
        });
    });

    builder.Services.AddControllers();

    // 1.5. Настройка CORS
    builder.Services.AddCors(options =>
    {
        options.AddPolicy("AllowReactApp",
            builder => builder.WithOrigins("http://localhost:5173", "https://localhost:5173", "https://localhost:5174", "http://localhost:5174", "https://localhost:5175", "http://localhost:5175") // Добавлены оба протокола
                              .AllowAnyHeader()
                              .AllowAnyMethod()
                              .AllowCredentials()); // Разрешаем передачу учетных данных/куки (лучше для JWT)
    });

    var app = builder.Build();

    // =========================================================================
    // 2. КОНВЕЙЕР ОБРАБОТКИ ЗАПРОСОВ (MIDDLEWARE)
    // =========================================================================

    // Serilog должен быть одним из первых, чтобы логировать ВСЕ запросы
    app.UseSerilogRequestLogging();

    if (app.Environment.IsDevelopment())
    {
        app.UseSwagger();
        app.UseSwaggerUI();
    }

    // Порядок важен
    app.UseHttpsRedirection();

    // Применяем политику CORS
    app.UseCors("AllowReactApp");

    app.UseAuthentication();
    app.UseAuthorization();
    app.MapControllers();

    app.Run();
}
catch (Exception ex)
{
    // Логирование фатальной ошибки перед завершением работы
    Log.Fatal(ex, "Host terminated unexpectedly");
}
finally
{
    // Закрытие и сброс логгера
    Log.CloseAndFlush();
}


