import { useEffect, useState } from 'react';
import axios from 'axios';

const BudgetPage = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('token');
                // Делаем запрос к TransactionsController
                const response = await axios.get('http://localhost:7157/api/transactions', {
                    headers: {
                        Authorization: `Bearer ${token}` // Отправляем токен
                    }
                });
                setTransactions(response.data);
            } catch (error) {
                console.error("Ошибка загрузки данных", error);
                // Если токен протух, можно выкинуть на логин
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        window.location.href = '/login';
    };

    if (loading) return <p>Загрузка...</p>;

    return (
        <div style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <h1>Мой Бюджет</h1>
                <button onClick={handleLogout}>Выйти</button>
            </div>

            <table border="1" cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr>
                        <th>Описание</th>
                        <th>Сумма</th>
                        <th>Дата</th>
                    </tr>
                </thead>
                <tbody>
                    {transactions.map((t) => (
                        <tr key={t.id}>
                            <td>{t.description || 'Без описания'}</td>
                            <td>{t.amount} ₽</td>
                            <td>{new Date(t.date).toLocaleDateString()}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default BudgetPage;
