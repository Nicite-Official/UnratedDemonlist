import List from './pages/List.js';
import Leaderboard from './pages/Leaderboard.js';
import Roulette from './pages/Roulette.js';

export default [
    {
        path: '/',
        name: 'Demonlist',
        component: List,
    },
    {
        path: '/leaderboard',
        name: 'Leaderboard',
        component: Leaderboard,
    },
    {
        path: '/roulette',
        name: 'Roulette',
        component: Roulette,
    },
];
