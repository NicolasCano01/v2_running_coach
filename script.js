// --- Constants & Config ---
const STORAGE_KEY = 'rcp_sessions';

// Mock Initial Data (for first-time users)
const INITIAL_DATA = [
    { id: '1', date: '2023-10-24', type: 'Run', distance: 5.0, duration: 30, rpe: 6 },
    { id: '2', date: '2023-10-25', type: 'Futsal', distance: 4.0, duration: 60, rpe: 8 },
    { id: '3', date: '2023-10-26', type: 'Run', distance: 10.0, duration: 58, rpe: 7 },
    { id: '4', date: '2023-10-28', type: 'Pedicab', distance: 15.0, duration: 180, rpe: 5 },
    { id: '5', date: '2023-10-30', type: 'Run', distance: 12.0, duration: 75, rpe: 6 },
];

// --- Data Management ---

function getSessions() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
        // Initialize with mock data if empty
        localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DATA));
        return INITIAL_DATA;
    }
    return JSON.parse(stored);
}

function saveSession(session) {
    const sessions = getSessions();
    // Add new session to the beginning of the array
    sessions.unshift(session);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

function deleteSession(id) {
    if (!confirm('Delete this session? This cannot be undone.')) return;
    const sessions = getSessions();
    const filtered = sessions.filter(s => s.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    location.reload();
}

// --- Calculation Helpers ---

function calculatePace(distance, duration) {
    if (!distance || distance <= 0) return '0:00';
    const paceDec = duration / distance;
    const mins = Math.floor(paceDec);
    const secs = Math.round((paceDec - mins) * 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// --- UI Rendering Functions ---

// 1. Render History Table (HistoryPanel.html)
function renderHistory() {
    const listContainer = document.getElementById('history-list');
    if (!listContainer) return;

    const sessions = getSessions();
    listContainer.innerHTML = '';

    if (sessions.length === 0) {
        listContainer.innerHTML = '<div class="text-center text-slate-500 py-10">No sessions found. Start training!</div>';
        return;
    }

    sessions.forEach(session => {
        const pace = calculatePace(session.distance, session.duration);
        
        // Color coding for types
        let typeClass = 'bg-slate-700 text-slate-400';
        if (session.type === 'Run') typeClass = 'bg-blue-900/50 text-blue-400';
        if (session.type === 'Futsal') typeClass = 'bg-orange-900/50 text-orange-400';
        if (session.type === 'Pedicab') typeClass = 'bg-purple-900/50 text-purple-400';

        const html = `
            <div class="bg-slate-800 border border-slate-700 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-slate-600 transition-colors">
                <div class="flex items-center gap-4">
                    <div class="flex flex-col">
                        <span class="text-slate-200 font-bold">${new Date(session.date).toLocaleDateString('en-AU', {day: 'numeric', month: 'short'})}</span>
                        <span class="text-xs text-slate-500">${new Date(session.date).getFullYear()}</span>
                    </div>
                    <span class="px-3 py-1 rounded-full text-xs font-medium ${typeClass}">
                        ${session.type}
                    </span>
                </div>
                
                <div class="grid grid-cols-3 gap-6 text-sm flex-1 md:ml-8">
                    <div>
                        <p class="text-slate-500 text-xs uppercase">Dist</p>
                        <p class="text-slate-200 font-medium">${session.distance} km</p>
                    </div>
                    <div>
                        <p class="text-slate-500 text-xs uppercase">Time</p>
                        <p class="text-slate-200 font-medium">${session.duration} min</p>
                    </div>
                    <div>
                        <p class="text-slate-500 text-xs uppercase">Pace</p>
                        <p class="text-slate-200 font-medium">${pace} /km</p>
                    </div>
                </div>

                <div class="flex items-center gap-4 border-t md:border-t-0 border-slate-700 pt-3 md:pt-0">
                    <div class="md:text-right mr-4">
                        <p class="text-slate-500 text-xs uppercase">RPE</p>
                        <p class="${session.rpe <= 3 ? 'text-emerald-400' : session.rpe <= 6 ? 'text-amber-400' : 'text-rose-400'} font-bold">${session.rpe}/10</p>
                    </div>
                    <button onclick="deleteSession('${session.id}')" class="p-3 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors" title="Delete">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                    </button>
                </div>
            </div>
        `;
        listContainer.innerHTML += html;
    });
}

// 2. Render Analytics Charts (AnalyticsPanel.html)
function renderAnalytics() {
    const volumeCtx = document.getElementById('volumeChart');
    const typeCtx = document.getElementById('typeChart');
    
    if (!volumeCtx || !typeCtx) return;

    const sessions = getSessions();

    // -- Stats Calculations --
    const totalDist = sessions.reduce((sum, s) => sum + Number(s.distance), 0);
    const runSessions = sessions.filter(s => s.type === 'Run');
    const runDist = runSessions.reduce((sum, s) => sum + Number(s.distance), 0);
    const runTime = runSessions.reduce((sum, s) => sum + Number(s.duration), 0);
    const avgPace = calculatePace(runDist, runTime);

    document.getElementById('stat-total-dist').textContent = totalDist.toFixed(1) + ' km';
    document.getElementById('stat-avg-pace').textContent = avgPace + ' /km';
    document.getElementById('stat-count').textContent = sessions.length;

    // -- Chart 1: Weekly Volume (Last 7 Sessions) --
    // We reverse to show oldest to newest left-to-right
    const recentSessions = sessions.slice(0, 7).reverse(); 
    
    new Chart(volumeCtx, {
        type: 'bar',
        data: {
            labels: recentSessions.map(s => new Date(s.date).toLocaleDateString('en-AU', {day: 'numeric', month: 'short'})),
            datasets: [{
                label: 'Distance (km)',
                data: recentSessions.map(s => s.distance),
                backgroundColor: '#3b82f6', // Tailwind blue-500
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: { grid: { color: '#334155' }, ticks: { color: '#94a3b8' } },
                x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
            }
        }
    });

    // -- Chart 2: Type Distribution --
    const typeCounts = {};
    sessions.forEach(s => {
        typeCounts[s.type] = (typeCounts[s.type] || 0) + 1;
    });

    new Chart(typeCtx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(typeCounts),
            datasets: [{
                data: Object.values(typeCounts),
                backgroundColor: ['#3b82f6', '#f59e0b', '#10b981', '#8b5cf6'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'right', labels: { color: '#f8fafc' } }
            }
        }
    });
}

// --- Modal Logic ---

function setupModal() {
    const modal = document.getElementById('addSessionModal');
    const openBtn = document.getElementById('openModalBtn');
    const closeBtn = document.getElementById('closeModalBtn');
    const form = document.getElementById('sessionForm');

    if (!modal || !openBtn || !closeBtn || !form) return;

    openBtn.addEventListener('click', () => {
        modal.classList.remove('hidden');
        // Set default date to today
        document.getElementById('dateInput').valueAsDate = new Date();
    });

    closeBtn.addEventListener('click', () => {
        modal.classList.add('hidden');
    });

    // Close on click outside
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const newSession = {
            id: Date.now().toString(),
            date: document.getElementById('dateInput').value,
            type: document.getElementById('typeInput').value,
            distance: Number(document.getElementById('distInput').value),
            duration: Number(document.getElementById('timeInput').value),
            rpe: Number(document.getElementById('rpeInput').value)
        };

        saveSession(newSession);
        modal.classList.add('hidden');
        form.reset();
        
        // Reload to show new data
        location.reload();
    });
}

// --- Init ---
document.addEventListener('DOMContentLoaded', () => {
    // Check which page we are on
    if (document.getElementById('history-list')) renderHistory();
    if (document.getElementById('volumeChart')) renderAnalytics();
    
    // RPE Slider visual update
    const rpeInput = document.getElementById('rpeInput');
    const rpeValue = document.getElementById('rpeValue');
    if (rpeInput && rpeValue) {
        rpeInput.addEventListener('input', (e) => rpeValue.textContent = e.target.value);
    }

    setupModal();
});
