
//isterika1234
//Astw0807!







import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Routes, Route, useNavigate, Navigate, Link } from 'react-router-dom';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';
ChartJS.register(ArcElement, Tooltip, Legend);
// -----------------------------------------------------------------

// Базовый URL API. Используем HTTPS и порт 7157.
const API_BASE_URL = 'https://localhost:7157/api';

// -----------------------------------------------------------------
// 1. AUTH CONTEXT (УПРАВЛЕНИЕ АУТЕНТИФИКАЦИЕЙ)
// -----------------------------------------------------------------

const useAuth = () => {
    // Инициализируем состояние, читая localStorage сразу.
    // Если токен есть, isAuthenticated будет true, иначе false.
    const [isAuthenticated, setIsAuthenticated] = useState(() => {
        const token = localStorage.getItem('token');
        return !!token;
    });

    const login = (token) => {
        localStorage.setItem('token', token);
        setIsAuthenticated(true);
    };

    const logout = () => {
        localStorage.removeItem('token');
        setIsAuthenticated(false);
    };

    return { isAuthenticated, login, logout };
};

// -----------------------------------------------------------------
// 2. COMPONENTS
// -----------------------------------------------------------------

// --- Компонент ВХОДА (LoginPage) ---
const LoginPage = ({ login }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const response = await axios.post(`${API_BASE_URL}/auth/login`, {
                Username: username,
                password: password
            });

            login(response.data.token);
            navigate('/budget');

        } catch (err) {
            console.error('Login error:', err.response || err);
            const errorMessage = err.response?.data?.message || 'Ошибка входа. Проверьте имя пользователя и пароль.';
            setError(errorMessage);
        }
    };

    return (
        <div className="flex justify-center items-center h-screen bg-gray-50 w-full">
            <div className="p-6 bg-white rounded-xl shadow-2xl w-full max-w-sm">
                <h2 className="text-3xl font-bold mb-6 text-center text-indigo-600">Вход</h2>
                <form onSubmit={handleLogin}>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="username">Имя пользователя</label>
                        <input
                            id="username"
                            type="text"
                            placeholder="Введите ваше имя"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                            required
                        />
                    </div>
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="password">Пароль</label>
                        <input
                            id="password"
                            type="password"
                            placeholder="********"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                            required
                        />
                    </div>
                    {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}
                    <button
                        type="submit"
                        className="w-full bg-indigo-600 text-white p-3 rounded-lg font-semibold hover:bg-indigo-700 transition duration-150 shadow-md"
                    >
                        Войти
                    </button>
                </form>
                <p className="mt-4 text-center text-sm text-gray-600">
                    Нет аккаунта? <Link to="/register" className="font-semibold text-indigo-600 hover:text-indigo-500">Зарегистрироваться</Link>
                </p>
            </div>
        </div>
    );
};

// --- Компонент РЕГИСТРАЦИИ (RegisterPage) ---
const RegisterPage = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');

        if (password.length < 8) {
            setError('Пароль должен быть не менее 8 символов.');
            return;
        }

        try {
            await axios.post(`${API_BASE_URL}/auth/register`, {
                Username: username,
                Email: email,
                Password: password
            });

            navigate('/login', { state: { message: 'Регистрация прошла успешно! Войдите в систему.' } });

        } catch (err) {
            console.error('Registration error:', err.response || err);
            const errorData = err.response?.data?.errors || err.response?.data;
            let errorMessage = 'Ошибка регистрации. Проверьте данные.';

            if (typeof errorData === 'object' && errorData !== null) {
                const errorMessages = Object.values(errorData).flat();
                if (errorMessages.length > 0) {
                    errorMessage = errorMessages.join(' | ');
                }
            } else if (err.response?.data?.title) {
                errorMessage = err.response.data.title;
            }

            setError(errorMessage);
        }
    };

    return (
        <div className="flex justify-center items-center h-screen bg-gray-50">
            <div className="p-6 bg-white rounded-xl shadow-2xl w-full max-w-sm">
                <h2 className="text-3xl font-bold mb-6 text-center text-indigo-600">Регистрация</h2>
                <form onSubmit={handleRegister}>
                    {/* Поле Имя пользователя */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="reg-username">Имя пользователя</label>
                        <input
                            id="reg-username"
                            type="text"
                            placeholder="Уникальное имя"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                            required
                        />
                    </div>
                    {/* Поле Email */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="reg-email">Email</label>
                        <input
                            id="reg-email"
                            type="email"
                            placeholder="Ваш Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                            required
                        />
                    </div>
                    {/* Поле Пароль */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="reg-password">Пароль (мин. 8 символов)</label>
                        <input
                            id="reg-password"
                            type="password"
                            placeholder="********"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                            required
                        />
                    </div>
                    {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}
                    <button
                        type="submit"
                        className="w-full bg-green-600 text-white p-3 rounded-lg font-semibold hover:bg-green-700 transition duration-150 shadow-md"
                    >
                        Зарегистрироваться
                    </button>
                </form>
                <p className="mt-4 text-center text-sm text-gray-600">
                    Уже есть аккаунт? <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-500">Войти</Link>
                </p>
            </div>
        </div>
    );
};

// --- ХУК ДЛЯ УПРАВЛЕНИЯ КАТЕГОРИЯМИ ---
const useCategories = (logout) => {
    const [categories, setCategories] = useState([]);
    const [categoriesLoading, setCategoriesLoading] = useState(true);

    const fetchCategories = useCallback(async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            logout();
            return;
        }

        try {
            const response = await axios.get(`${API_BASE_URL}/categories`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setCategories(response.data);
        } catch (err) {
            console.error("Fetch categories error:", err.response || err);
            if (err.response && err.response.status === 401) {
                logout();
            }
        } finally {
            setCategoriesLoading(false);
        }
    }, [logout]);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    return { categories, categoriesLoading, fetchCategories };
};

// --- КОМПОНЕНТ ФОРМЫ ВВОДА ТРАНЗАКЦИИ (TransactionForm) ---
const TransactionForm = ({ onTransactionAdded, categories, categoriesLoading }) => {
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [type, setType] = useState('income'); // income или expense
    const [categoryId, setCategoryId] = useState(''); // ID выбранной категории
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // При изменении типа (доход/расход) обновляем список доступных категорий
    useEffect(() => {
        const relevantCategories = categories.filter(c => c.type.toLowerCase() === type);
        // Выбираем первую категорию или сбрасываем, если категорий нет
        setCategoryId(relevantCategories.length > 0 ? relevantCategories[0].id : '');
    }, [type, categories]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const token = localStorage.getItem('token');
        if (!token) {
            setError('Ошибка авторизации. Перезагрузите страницу.');
            setLoading(false);
            return;
        }

        const finalAmount = parseFloat(amount);

        // Проверки
        if (isNaN(finalAmount) || finalAmount <= 0 || amount === '') {
            setError('Введите корректную сумму (должна быть больше 0).');
            setLoading(false);
            return;
        }
        if (!categoryId) {
            setError(`Сначала создайте категорию для ${type === 'income' ? 'дохода' : 'расхода'}.`);
            setLoading(false);
            return;
        }

        // Тип операции для DTO
        const transactionType = type === 'income' ? 'Income' : 'Expense';

        try {
            // DTO для бэкенда:
            await axios.post(`${API_BASE_URL}/transactions`, {
                Description: description,
                Amount: finalAmount, //Отправляем положительное число
                Type: transactionType,
                Date: new Date().toISOString(),
                CategoryId: parseInt(categoryId, 10)
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Сброс формы и вызов функции обновления данных
            setDescription('');
            setAmount('');
            onTransactionAdded();

        } catch (err) {
            console.error('Add transaction error:', err.response || err);
            const errorMessage = err.response?.data?.message || err.response?.data?.title || 'Не удалось добавить транзакцию. Проверьте, что категория существует.';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const relevantCategories = categories.filter(c => c.type.toLowerCase() === type);

    return (
        <div className="p-6 bg-white rounded-xl shadow-lg mb-8">
            <h2 className="text-xl font-bold mb-4 text-gray-700">Добавить операцию</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Выбор типа (Доход/Расход) */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Тип операции</label>
                    <div className="flex space-x-4">
                        <label className={`flex items-center p-2 rounded-lg cursor-pointer transition duration-150 ${type === 'income' ? 'bg-green-100 border border-green-500 shadow-md' : 'bg-gray-100 border border-gray-300 hover:bg-gray-200'}`}>
                            <input
                                type="radio"
                                value="income"
                                checked={type === 'income'}
                                onChange={() => setType('income')}
                                className="mr-2 text-green-600 focus:ring-green-500"
                            />
                            Доход (+)
                        </label>
                        <label className={`flex items-center p-2 rounded-lg cursor-pointer transition duration-150 ${type === 'expense' ? 'bg-red-100 border border-red-500 shadow-md' : 'bg-gray-100 border border-gray-300 hover:bg-gray-200'}`}>
                            <input
                                type="radio"
                                value="expense"
                                checked={type === 'expense'}
                                onChange={() => setType('expense')}
                                className="mr-2 text-red-600 focus:ring-red-500"
                            />
                            Расход (-)
                        </label>
                    </div>
                </div>

                {/* Выбор Категории */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="categoryId">Категория</label>
                    {categoriesLoading ? (
                        <p className="p-3 text-gray-500">Загрузка категорий...</p>
                    ) : relevantCategories.length > 0 ? (
                        <select
                            id="categoryId"
                            value={categoryId}
                            onChange={(e) => setCategoryId(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                            required
                        >
                            {relevantCategories.map(c => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                    ) : (
                        <div className="p-3 bg-red-50 border border-red-300 rounded-lg text-red-700 text-sm">
                            Сначала создайте категорию для {type === 'income' ? 'дохода' : 'расхода'}.
                        </div>
                    )}
                </div>

                {/* Описание */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="description">Описание</label>
                    <input
                        id="description"
                        type="text"
                        placeholder="Зарплата, аренда, продукты..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                        required
                    />
                </div>

                {/* Сумма */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="amount">Сумма (₽)</label>
                    <input
                        id="amount"
                        type="number"
                        min="0.01"
                        step="0.01"
                        placeholder="Например, 15000"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                        required
                    />
                </div>

                {error && <p className="text-red-500 text-sm mt-4">{error}</p>}

                <button
                    type="submit"
                    disabled={loading || relevantCategories.length === 0}
                    className={`w-full p-3 rounded-lg font-semibold transition duration-150 shadow-md ${loading || relevantCategories.length === 0 ? 'bg-gray-400' : type === 'income' ? 'bg-green-500 hover:bg-green-600' : 'bg-red-500 hover:bg-red-600'} text-white`}
                >
                    {loading ? 'Добавление...' : 'Сохранить операцию'}
                </button>
            </form>
        </div>
    );
};

// --- КОМПОНЕНТ УПРАВЛЕНИЯ КАТЕГОРИЯМИ ---
const CategoryManagement = ({ categories, fetchCategories }) => {
    const [name, setName] = useState('');
    const [color, setColor] = useState('#007bff');
    const [type, setType] = useState('Income');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    // !!! СОСТОЯНИЕ ДЛЯ СВОРАЧИВАНИЯ !!!
    const [isExpanded, setIsExpanded] = useState(false); // Изначально закрыт

    const handleCreateCategory = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');
        setLoading(true);

        const token = localStorage.getItem('token');
        if (!token) {
            setError('Ошибка авторизации.');
            setLoading(false);
            return;
        }

        try {
            await axios.post(`${API_BASE_URL}/categories`, {
                Name: name,
                Color: color,
                Type: type
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setSuccessMessage(`Категория "${name}" успешно создана.`);
            setName('');
            fetchCategories(); // Обновляем список категорий
        } catch (err) {
            console.error('Create category error:', err.response || err);
            const errorMessage = err.response?.data?.message || err.response?.data?.title || 'Не удалось создать категорию.';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 bg-white rounded-xl shadow-lg">

            {/*  ЗАГОЛОВОК (АККОРДЕОН) */}
            <h3
                className="text-xl font-bold text-gray-700 flex justify-between items-center cursor-pointer select-none pb-2"
                onClick={() => setIsExpanded(!isExpanded)} // Переключаем состояние
            >
                Управление категориями
                {/* Иконка-стрелка для визуальной подсказки */}
                <svg
                    className={`w-5 h-5 transition-transform duration-300 ${isExpanded ? 'transform rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                </svg>
            </h3>

            {/* !!! УСЛОВНЫЙ РЕНДЕРИНГ КОНТЕНТА !!! */}
            {isExpanded && (
                <div className="space-y-4 pt-4 border-t border-gray-100">

                    {/* Форма создания */}
                    <form onSubmit={handleCreateCategory} className="space-y-4 border-b pb-4 mb-4">
                        <div className="grid grid-cols-2 gap-4">
                            {/* Имя */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="cat-name">Имя</label>
                                <input
                                    id="cat-name"
                                    type="text"
                                    placeholder="Например, Зарплата или Еда"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                                    required
                                />
                            </div>
                            {/* Цвет */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="cat-color">Цвет</label>
                                <input
                                    id="cat-color"
                                    type="color"
                                    value={color}
                                    onChange={(e) => setColor(e.target.value)}
                                    className="w-full h-12 p-0.5 border border-gray-300 rounded-lg cursor-pointer"
                                    required
                                />
                            </div>
                        </div>

                        {/* Тип */}
                        <div className="flex space-x-4">
                            <label className="flex items-center">
                                <input
                                    type="radio"
                                    value="Income"
                                    checked={type === 'Income'}
                                    onChange={() => setType('Income')}
                                    className="mr-2 text-green-600 focus:ring-green-500"
                                />
                                Доход
                            </label>
                            <label className="flex items-center">
                                <input
                                    type="radio"
                                    value="Expense"
                                    checked={type === 'Expense'}
                                    onChange={() => setType('Expense')}
                                    className="mr-2 text-red-600 focus:ring-red-500"
                                />
                                Расход
                            </label>
                        </div>

                        {error && <p className="text-red-500 text-sm">{error}</p>}
                        {successMessage && <p className="text-green-600 text-sm bg-green-100 p-2 rounded-lg">{successMessage}</p>}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-indigo-600 text-white p-3 rounded-lg font-semibold hover:bg-indigo-700 transition duration-150 shadow-md"
                        >
                            {loading ? 'Создание...' : 'Создать категорию'}
                        </button>
                    </form>

                    {/* Список категорий */}
                    <div>
                        <h4 className="font-semibold mb-2 text-gray-600">Существующие категории:</h4>
                        <div className="max-h-60 overflow-y-auto space-y-2">
                            {categories.length === 0 ? (
                                <p className="text-gray-500 text-sm">Категорий нет. Создайте первую!</p>
                            ) : (
                                categories.map(c => (
                                    <div key={c.id} className={`p-2 rounded-lg flex justify-between items-center text-sm ${c.type === 'Income' ? 'bg-green-50' : 'bg-red-50'}`}>
                                        <span className="font-medium">{c.name}</span>
                                        <div className="flex items-center space-x-2">
                                            <span
                                                className="w-4 h-4 rounded-full border border-gray-300"
                                                style={{ backgroundColor: c.color }}
                                                title={c.color}
                                            ></span>
                                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${c.type === 'Income' ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>
                                                {c.type === 'Income' ? 'Доход' : 'Расход'}
                                            </span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

// --- КОМПОНЕНТ ДИАГРАММЫ (PieChart) ---
// Этот компонент принимает подготовленные данные и отображает круговую диаграмму.
const PieChart = ({ data, categoriesLoading }) => {

    // Проверяем, есть ли данные для отображения (сумма всех значений > 0)
    const hasData = data && data.datasets && data.datasets[0] &&
        data.datasets[0].data.some(val => val > 0);

    if (categoriesLoading) {
        return <div className="p-8 text-center text-gray-500">Загрузка категорий...</div>;
    }

    if (!hasData) {
        return (
            <div className="p-8 text-center bg-gray-50 rounded-xl shadow-inner mt-4">
                <p className="text-gray-600 font-medium">Нет данных о расходах для отображения на графике.</p>
                <p className="text-sm text-gray-500 mt-1">Добавьте транзакции типа "Расход" с категориями.</p>
            </div>
        );
    }

    return (
        <div className="p-6 bg-white rounded-xl shadow-lg mt-8 h-96 flex justify-center items-center">
            {/* График Pie (круговая диаграмма) */}
            <div className="relative h-80 w-full md:w-3/4">
                <Pie data={data} />
            </div>
        </div>
    );
};

// --- ГЛАВНЫЙ КОМПОНЕНТ БЮДЖЕТА (BudgetPage) ---
const BudgetPage = ({ logout }) => {
    const [transactions, setTransactions] = useState([]);
    const [transactionsLoading, setTransactionsLoading] = useState(true);
    const [error, setError] = useState('');
    const [refreshKey, setRefreshKey] = useState(0);

    // Используем новый хук для категорий
    const { categories, categoriesLoading, fetchCategories } = useCategories(logout);

    // Функция для загрузки транзакций
    const fetchTransactions = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            logout();
            return;
        }

        try {
            const response = await axios.get(`${API_BASE_URL}/transactions`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            // Сортируем данные по дате, чтобы последние были вверху
            setTransactions(response.data.sort((a, b) => new Date(b.date) - new Date(a.date)));
            setError('');
        } catch (err) {
            console.error("Fetch transactions error:", err.response || err);
            setError('Не удалось загрузить данные. Возможно, требуется повторный вход.');
            if (err.response && err.response.status === 401) {
                logout();
            }
        } finally {
            setTransactionsLoading(false);
        }
    };

    // Обновляем данные при первом рендере и при изменении refreshKey
    useEffect(() => {
        fetchTransactions();
    }, [logout, refreshKey]);

    // Функция для принудительного обновления данных после добавления транзакции
    const handleTransactionAdded = () => {
        setRefreshKey(prev => prev + 1);
    };

    // --- ЛОГИКА РАСЧЕТА СВОДКИ ---
    // 1. Общий доход: суммируем все Amount, где Type === 'Income'
    const incomeTotal = transactions
        // t.type: поле из JSON ответа API
        .filter(t => t.type === 'Income')
        .reduce((acc, t) => acc + Number(t.amount), 0); // t.amount: поле из JSON ответа API

    // 2. Общая сумма расходов: суммируем все Amount, где Type === 'Expense'
    const expenseTotalDisplay = transactions
        .filter(t => t.type === 'Expense')
        .reduce((acc, t) => acc + Number(t.amount), 0);

    const expenseAmountSum = expenseTotalDisplay;

    // 3. Текущий баланс: Доход МИНУС Расход
    const totalBalance = incomeTotal - expenseAmountSum;

    // --------------------------------------------------------
    // ЛОГИКА ДЛЯ ГРАФИКА (РАСХОДЫ ПО КАТЕГОРИЯМ) !!!
    // --------------------------------------------------------

    const getChartData = () => {
        // 1. Фильтруем только расходы
        const expenseTransactions = transactions.filter(t => t.type === 'Expense');

        // 2. Группируем суммы расходов по CategoryId и рассчитываем общую сумму
        const categoryTotals = expenseTransactions.reduce((acc, t) => {
            // Ищем полную информацию о категории
            const category = categories.find(c => c.id === t.categoryId);
            const name = category ? category.name : 'Неизвестно';
            const color = category ? category.color : '#666';

            const amountValue = Number(t.amount);

            if (acc[t.categoryId]) {
                acc[t.categoryId].total += amountValue;
            } else {
                acc[t.categoryId] = { name, color, total: amountValue };
            }
            return acc;
        }, {});

        // 3. Преобразуем данные в формат Chart.js
        const chartLabels = Object.values(categoryTotals).map(c => c.name);
        const chartDataValues = Object.values(categoryTotals).map(c => c.total);
        const chartColors = Object.values(categoryTotals).map(c => c.color);

        return {
            labels: chartLabels,
            datasets: [
                {
                    label: 'Расходы по категориям',
                    data: chartDataValues,
                    backgroundColor: chartColors,
                    borderWidth: 1,
                },
            ],
        };
    };

    const pieData = getChartData();
    // --------------------------------------------------------

    if (transactionsLoading || categoriesLoading) return <div className="p-8 text-center text-xl font-medium">Загрузка данных...</div>;

    return (
        <div className="p-4 sm:p-8 max-w-6xl mx-auto bg-gray-50 min-h-screen">
            <header className="flex justify-between items-center mb-8 pb-4 border-b border-gray-200">
                <h1 className="text-3xl font-extrabold text-gray-800">Финансовый планнер</h1>
                <button
                    onClick={logout}
                    className="bg-red-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-600 transition duration-150 shadow-md"
                >
                    Выйти
                </button>
            </header>

            {/* ОСНОВНОЙ КОНТЕЙНЕР: ФОРМА, КАТЕГОРИИ, СВОДКА И ГРАФИК */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">

                {/* Колонка 1: Форма ввода транзакции и Управление категориями */}
                <div className="lg:col-span-1 space-y-8">
                    <TransactionForm
                        onTransactionAdded={handleTransactionAdded}
                        categories={categories}
                        categoriesLoading={categoriesLoading}
                    />
                    <CategoryManagement
                        categories={categories}
                        fetchCategories={fetchCategories}
                    />
                </div>

                {/* Колонка 2: Сводка Доходов/Расходов/Баланса и ГРАФИК */}
                <div className="lg:col-span-2">
                    <h2 className="text-2xl font-bold mb-4 text-gray-700">Сводка</h2>
                    <div className="grid grid-cols-3 gap-4">
                        {/* Карточка Баланс */}
                        <div className={`p-5 rounded-xl shadow-lg border-l-4 ${totalBalance >= 0 ? 'bg-indigo-50 border-indigo-500' : 'bg-red-50 border-red-500'}`}>
                            <p className="text-sm font-semibold text-indigo-600">Текущий баланс</p>
                            <p className="text-2xl font-bold mt-1 text-gray-900">
                                {totalBalance.toFixed(2)} ₽
                            </p>
                        </div>
                        {/* Карточка Доходы */}
                        <div className="p-5 rounded-xl shadow-lg bg-green-50 border-l-4 border-green-500">
                            <p className="text-sm font-semibold text-green-600">Общий доход</p>
                            <p className="text-2xl font-bold mt-1 text-gray-900">
                                {incomeTotal.toFixed(2)} ₽
                            </p>
                        </div>
                        {/* Карточка Расходы */}
                        <div className="p-5 rounded-xl shadow-lg bg-red-50 border-l-4 border-red-500">
                            <p className="text-sm font-semibold text-red-600">Общий расход</p>
                            <p className="text-2xl font-bold mt-1 text-gray-900">
                                {expenseTotalDisplay.toFixed(2)} ₽
                            </p>
                        </div>
                    </div>

                    {/* ВЫЗОВ КОМПОНЕНТА ГРАФИКА */}
                    <PieChart data={pieData} categoriesLoading={categoriesLoading} />

                </div>
            </div>

            {/* СПИСОК ТРАНЗАКЦИЙ */}
            <h2 className="text-2xl font-bold mb-4 text-gray-700">Последние транзакции</h2>

            {error && <div className="p-4 mb-4 text-red-700 bg-red-100 rounded-lg">{error}</div>}

            <div className="overflow-x-auto bg-white rounded-xl shadow-lg">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Описание</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Категория</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Тип</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Дата</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Сумма</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {transactions.length > 0 ? (
                            transactions.map((t) => (
                                <tr key={t.id} className="hover:bg-gray-50 transition duration-100">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {t.description || '—'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 flex items-center">
                                        {/* Используем t.categoryColor из ответа API, если есть, или ищем в списке categories */}
                                        <span
                                            className="w-3 h-3 rounded-full mr-2"
                                            style={{ backgroundColor: t.categoryColor || (categories.find(c => c.id === t.categoryId)?.color || '#ccc') }}
                                        ></span>
                                        {t.categoryName || (categories.find(c => c.id === t.categoryId)?.name || 'Без категории')}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${t.type === 'Income' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                            {t.type === 'Income' ? 'Доход' : 'Расход'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {new Date(t.date).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-right" style={{ color: t.amount >= 0 ? '#10B981' : '#EF4444' }}>
                                        {Number(t.amount).toFixed(2)} ₽
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                                    Транзакций не найдено. Создайте категории и добавьте первую операцию!
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

// -----------------------------------------------------------------
// 3. MAIN APP
// -----------------------------------------------------------------

const App = () => {
    const { isAuthenticated, login, logout } = useAuth();
    //шрифты и стили Tailwind CSS
    return (
        <div className="font-sans antialiased text-gray-900">
            <style>
                {`
                    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
                    @import url('https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css');

                    body {
                        font-family: 'Inter', sans-serif;
                        background-color: #f9fafb;
                    }
                `}
            </style>

            <Routes>
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/login" element={<LoginPage login={login} />} />
                <Route
                    path="/budget"
                    element={isAuthenticated ? <BudgetPage logout={logout} /> : <Navigate to="/login" />}
                />
                <Route path="/" element={<Navigate to="/budget" />} />
                <Route path="*" element={<Navigate to="/budget" />} />
            </Routes>
        </div>
    );
};

export default App;
