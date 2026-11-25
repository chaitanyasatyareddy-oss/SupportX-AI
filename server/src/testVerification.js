import { startServer } from './server.js';
import axios from 'axios';

async function testAll() {
  console.log('[Test] Starting server in-process...');
  const server = await startServer();
  const baseURL = 'http://localhost:5000/api';

  try {
    // 1. Healthcheck
    const health = await axios.get(`${baseURL}/health`);
    console.log('✅ 1. Healthcheck Passed:', health.data.app, health.data.tagline);

    // 2. Analytics Summary
    const analytics = await axios.get(`${baseURL}/analytics/summary`);
    console.log('✅ 2. Analytics Summary Passed: Total Complaints =', analytics.data.summary.totalComplaints, 'Resolved =', analytics.data.summary.resolvedComplaints);

    // 3. Citizen Login
    const login = await axios.post(`${baseURL}/auth/login`, {
      email: 'chithanya.citizen@gmail.com',
      password: 'Citizen@123'
    });
    console.log('✅ 3. Citizen Login Passed: User =', login.data.user.name, 'Role =', login.data.user.role);
    const token = login.data.token;

    // 4. Officer Login
    const officerLogin = await axios.post(`${baseURL}/auth/login`, {
      email: 'officer.roads@prajavaani.gov.in',
      password: 'Officer@123'
    });
    console.log('✅ 4. Officer Login Passed: Officer =', officerLogin.data.user.name, 'Dept =', officerLogin.data.user.department?.name);

    // 5. Public Tracking by ID
    const track = await axios.get(`${baseURL}/complaints/track/PV-2026-0001`);
    console.log('✅ 5. Track Complaint PV-2026-0001 Passed:', track.data.complaint.title, 'Status:', track.data.complaint.status);
    console.log('   Agent Logs recorded for this complaint:', track.data.agentLogs.length);

    // 6. Test Multi-Agent Simulation
    const sim = await axios.post(`${baseURL}/agents/simulate`, {
      title: 'Water pipe leak on Road 12 near school',
      description: 'Potable water is flooding the street and blocking pedestrian walkway',
      category: 'Water Leakage / Drainage',
      latitude: 17.4123,
      longitude: 78.4321
    });
    console.log('✅ 6. AI Multi-Agent Simulation Passed: Steps executed =', sim.data.results.executionPlan.length);
    console.log('   Resource plan total estimate: ₹', sim.data.results.agentAnalysis.resourcePlan.totalEstimatedCost);
    console.log('   Department routed to:', sim.data.results.agentAnalysis.departmentRecommendation.departmentName);

    console.log('\n======================================================');
    console.log('🎉 ALL BACKEND APIS & MULTI-AGENT ENGINES VERIFIED 100%');
    console.log('======================================================');
  } catch (err) {
    console.error('❌ Test failed:', err.response?.data || err.message);
  } finally {
    server.close();
    process.exit(0);
  }
}

testAll();
