const API_BASE = '/api';

/**
 * Generic fetch wrapper with error handling.
 */
const request = async (url, options = {}) => {
    try {
        const response = await fetch(`${API_BASE}${url}`, {
            headers: { 'Content-Type': 'application/json', ...options.headers },
            ...options,
        });
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || data.errors?.join(', ') || 'Request failed');
        }
        return data;
    } catch (err) {
        console.error(`API Error [${url}]:`, err.message);
        throw err;
    }
};

// ── Match APIs ───────────────────────────────────────────────────
export const createMatch = (matchData) =>
    request('/matches', { method: 'POST', body: JSON.stringify(matchData) });

export const getMatch = (id) => request(`/matches/${id}`);

export const listMatches = () => request('/matches');

export const deleteMatch = (id) =>
    request(`/matches/${id}`, { method: 'DELETE' });

export const performToss = (id, tossData) =>
    request(`/matches/${id}/toss`, { method: 'POST', body: JSON.stringify(tossData) });

export const flipToss = (id, { callingTeamId, call }) =>
    request(`/matches/${id}/toss/flip`, { method: 'POST', body: JSON.stringify({ callingTeamId, call }) });

export const tossDecision = (id, decision) =>
    request(`/matches/${id}/toss/decision`, { method: 'POST', body: JSON.stringify({ decision }) });

export const startInnings = (id, inningsData) =>
    request(`/matches/${id}/start-innings`, { method: 'POST', body: JSON.stringify(inningsData) });

export const recordBall = (id, ballData) =>
    request(`/matches/${id}/ball`, { method: 'POST', body: JSON.stringify(ballData) });

export const undoLastBall = (id) =>
    request(`/matches/${id}/undo`, { method: 'POST' });

export const getQRCode = (id) => request(`/matches/${id}/qr`);

export const getLiveState = (id) => request(`/matches/${id}/live-state`);

export const getScorecard = (id) => request(`/matches/${id}/scorecard`);

export const setBowler = (id, bowlerId) =>
    request(`/matches/${id}/set-bowler`, { method: 'POST', body: JSON.stringify({ bowlerId }) });

export const setBatsman = (id, batsmanId, position) =>
    request(`/matches/${id}/set-batsman`, { method: 'POST', body: JSON.stringify({ batsmanId, position }) });

export const declareInnings = (id) =>
    request(`/matches/${id}/declare`, { method: 'POST' });

// ── Public APIs ──────────────────────────────────────────────────
export const getPublicMatch = (shareCode) => request(`/live/${shareCode}`);

// ── Tournament APIs ──────────────────────────────────────────────
export const createTournament = (data) =>
    request('/tournaments', { method: 'POST', body: JSON.stringify(data) });

export const listTournaments = () => request('/tournaments');

export const getTournament = (id) => request(`/tournaments/${id}`);

export const getTournamentByCode = (code) => request(`/tournaments/invite/${code}`);

export const deleteTournament = (id) =>
    request(`/tournaments/${id}`, { method: 'DELETE' });

export const registerTeam = (id, data) =>
    request(`/tournaments/${id}/register`, { method: 'POST', body: JSON.stringify(data) });

export const approveTeam = (id, teamIndex, action) =>
    request(`/tournaments/${id}/approve/${teamIndex}`, { method: 'POST', body: JSON.stringify({ action }) });

export const generateFixtures = (id) =>
    request(`/tournaments/${id}/generate-fixtures`, { method: 'POST' });

export const scheduleFixture = (id, fixtureIndex, data) =>
    request(`/tournaments/${id}/fixtures/${fixtureIndex}/schedule`, { method: 'POST', body: JSON.stringify(data) });

export const getPointsTable = (id) => request(`/tournaments/${id}/points-table`);

export const getTournamentStats = (id) => request(`/tournaments/${id}/stats`);
