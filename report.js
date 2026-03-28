// report.js - Reports and Charts

document.addEventListener('DOMContentLoaded', function() {
    const weekSelect = document.getElementById('weekSelect');
    const monthSelect = document.getElementById('monthSelect');
    const exportBtn = document.getElementById('exportBtn');
    const weeklyTotal = document.getElementById('weeklyTotal');
    const weeklyCompleted = document.getElementById('weeklyCompleted');
    const weeklyPending = document.getElementById('weeklyPending');
    const weeklyPercentage = document.getElementById('weeklyPercentage');
    const monthlyTotal = document.getElementById('monthlyTotal');
    const monthlyCompleted = document.getElementById('monthlyCompleted');
    const monthlyPending = document.getElementById('monthlyPending');
    const monthlyPercentage = document.getElementById('monthlyPercentage');
    const weeklyChartCanvas = document.getElementById('weeklyChart');
    const monthlyChartCanvas = document.getElementById('monthlyChart');

    let weeklyChart, monthlyChart;

    // Populate week and month selects
    function populateFilters() {
        const now = new Date();
        // Weeks: last 4 weeks
        for (let i = 0; i < 4; i++) {
            const weekStart = new Date(now);
            weekStart.setDate(now.getDate() - (now.getDay() + 7 * i));
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekStart.getDate() + 6);
            const option = document.createElement('option');
            option.value = weekStart.toISOString().split('T')[0];
            option.textContent = `${weekStart.toLocaleDateString()} - ${weekEnd.toLocaleDateString()}`;
            weekSelect.appendChild(option);
        }
        // Months: last 6 months
        for (let i = 0; i < 6; i++) {
            const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const option = document.createElement('option');
            option.value = month.toISOString().slice(0, 7);
            option.textContent = month.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
            monthSelect.appendChild(option);
        }
    }

    // Calculate stats
    function calculateStats(tasks, startDate, endDate) {
        const filtered = tasks.filter(task => {
            const taskDate = new Date(task.date);
            return taskDate >= startDate && taskDate <= endDate;
        });
        const total = filtered.length;
        const completed = filtered.filter(t => t.completed).length;
        const pending = total - completed;
        const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
        return { total, completed, pending, percentage };
    }

    // Update reports
    function updateReports() {
        const tasks = JSON.parse(localStorage.getItem('tasks')) || [];

        // Weekly
        const weekStart = new Date(weekSelect.value);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        const weeklyStats = calculateStats(tasks, weekStart, weekEnd);
        weeklyTotal.textContent = weeklyStats.total;
        weeklyCompleted.textContent = weeklyStats.completed;
        weeklyPending.textContent = weeklyStats.pending;
        weeklyPercentage.textContent = weeklyStats.percentage + '%';

        // Monthly
        const [year, month] = monthSelect.value.split('-');
        const monthStart = new Date(year, month - 1, 1);
        const monthEnd = new Date(year, month, 0);
        const monthlyStats = calculateStats(tasks, monthStart, monthEnd);
        monthlyTotal.textContent = monthlyStats.total;
        monthlyCompleted.textContent = monthlyStats.completed;
        monthlyPending.textContent = monthlyStats.pending;
        monthlyPercentage.textContent = monthlyStats.percentage + '%';

        // Charts
        updateCharts(weeklyStats, monthlyStats);
    }

    // Update charts
    function updateCharts(weekly, monthly) {
        if (weeklyChart) weeklyChart.destroy();
        if (monthlyChart) monthlyChart.destroy();

        weeklyChart = new Chart(weeklyChartCanvas, {
            type: 'pie',
            data: {
                labels: ['Completed', 'Pending'],
                datasets: [{
                    data: [weekly.completed, weekly.pending],
                    backgroundColor: ['#4CAF50', '#FF9800']
                }]
            }
        });

        monthlyChart = new Chart(monthlyChartCanvas, {
            type: 'pie',
            data: {
                labels: ['Completed', 'Pending'],
                datasets: [{
                    data: [monthly.completed, monthly.pending],
                    backgroundColor: ['#4CAF50', '#FF9800']
                }]
            }
        });
    }

    // Export to CSV
    exportBtn.addEventListener('click', function() {
        const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        let csv = 'Date,Start Time,End Time,Task Name,Completed\n';
        tasks.forEach(task => {
            csv += `${task.date},${task.startTime},${task.endTime},"${task.name}",${task.completed ? 'Yes' : 'No'}\n`;
        });
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'tasks.csv';
        a.click();
    });

    // Event listeners
    weekSelect.addEventListener('change', updateReports);
    monthSelect.addEventListener('change', updateReports);

    // Initialize
    populateFilters();
    updateReports();
});