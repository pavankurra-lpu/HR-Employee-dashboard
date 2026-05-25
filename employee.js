let currentUser = Storage.get('currentUser');
let chatInterval = null;

document.addEventListener('DOMContentLoaded', () => {
    initDashboard();
});

function initDashboard() {
    document.getElementById('header-name').innerText = currentUser.name;
    document.getElementById('header-desig').innerText = currentUser.designation;
    document.getElementById('header-avatar').innerText = currentUser.avatar;
    document.getElementById('dd-name').innerText = currentUser.name;
    document.getElementById('dd-desig').innerText = currentUser.designation;

    updateNotifBadge();
    renderOverview();
    switchView('v-overview', document.querySelector('.nav-link.active'));

    // Start periodic chat badge polling (even when not in chat view)
    setInterval(updateChatBadge, 5000);
    setTimeout(updateChatBadge, 500); // initial check after functions are defined
}

function switchView(viewId, el) {
    document.querySelectorAll('.view-section').forEach(v => v.classList.remove('active'));
    document.getElementById(viewId).classList.add('active');
    
    document.querySelectorAll('.nav-link').forEach(n => n.classList.remove('active'));
    if(el) el.classList.add('active');
    
    document.getElementById('breadcrumb').innerText = el ? el.innerText.trim() : 'Overview';
    
    // Clear chat polling if leaving chat
    if (chatInterval && viewId !== 'v-chat') {
        clearInterval(chatInterval);
        chatInterval = null;
    }

    if(viewId === 'v-overview') renderOverview();
    if(viewId === 'v-projects') renderProjects('All');
    if(viewId === 'v-attendance') renderAttendance();
    if(viewId === 'v-salary') renderSalary();
    if(viewId === 'v-performance') renderPerformance();
    if(viewId === 'v-company') renderCompanyStats();
    if(viewId === 'v-leave') renderLeave();
    if(viewId === 'v-chat') initChat();
    if(viewId === 'v-rewards') renderRewards();
}

function toggleTheme() {
    const root = document.documentElement;
    const isLight = root.getAttribute('data-theme') === 'light';
    root.setAttribute('data-theme', isLight ? 'dark' : 'light');
    Storage.set('theme', isLight ? 'dark' : 'light');
}

function toggleProfileDropdown() {
    const dd = document.getElementById('profileDropdown');
    dd.style.display = dd.style.display === 'none' ? 'block' : 'none';
}

function openEditProfile() {
    document.getElementById('profileDropdown').style.display = 'none';
    const bod = document.getElementById('modal-body-dyn');
    bod.innerHTML = `
        <h3>Edit Profile</h3>
        <hr style="border-color:var(--border-color); margin:16px 0;">
        <div class="input-group"><label>Name</label><input type="text" id="ep-name" class="input-field" value="${currentUser.name}"></div>
        <div class="input-group"><label>Designation</label><input type="text" id="ep-desig" class="input-field" value="${currentUser.designation}"></div>
        <button class="btn btn-primary" onclick="saveProfile()" style="width:100%; justify-content:center;">Save Changes</button>
    `;
    document.getElementById('masterModal').classList.add('active');
}

function saveProfile() {
    currentUser.name = document.getElementById('ep-name').value;
    currentUser.designation = document.getElementById('ep-desig').value;
    currentUser.avatar = currentUser.name.split(' ').map(n=>n[0]).join('').substring(0,2).toUpperCase();
    Storage.updateUser(currentUser);
    Storage.set('currentUser', currentUser);
    showToast('Profile updated successfully', 'success');
    document.getElementById('masterModal').classList.remove('active');
    initDashboard();
}

// Notifications
function toggleNotifPanel() {
    const p = document.getElementById('notif-panel');
    p.classList.toggle('active');
    if (p.classList.contains('active')) {
        let notifs = Storage.get('notifications') || [];
        notifs.forEach(n => { if(n.userId === currentUser.id) n.read = true; });
        Storage.set('notifications', notifs);
        updateNotifBadge();
        renderNotifs();
    }
}
function updateNotifBadge() {
    const notifs = Storage.get('notifications') || [];
    const unread = notifs.filter(n => n.userId === currentUser.id && !n.read).length;
    const badge = document.getElementById('unread-notif-count');
    if(unread > 0) { badge.style.display = 'flex'; badge.innerText = unread; }
    else { badge.style.display = 'none'; }
}
function renderNotifs() {
    const notifs = (Storage.get('notifications') || []).filter(n => n.userId === currentUser.id).reverse();
    const list = document.getElementById('notif-list');
    if(notifs.length === 0) {
        list.innerHTML = '<div style="padding:16px; text-align:center; color:var(--text-muted); font-size:0.8rem;">No recent notifications</div>';
        return;
    }
    list.innerHTML = notifs.map(n => {
        let icon = 'fa-info-circle'; color = 'var(--info)';
        if(n.type === 'success') { icon = 'fa-check-circle'; color = 'var(--success)'; }
        if(n.type === 'error') { icon = 'fa-exclamation-circle'; color = 'var(--danger)'; }
        return `<div class="notif-item ${n.read ? '' : 'unread'}">
            <div style="color:${color}; padding-top:2px;"><i class="fas ${icon}"></i></div>
            <div>
                <div style="font-size:0.85rem;">${n.message}</div>
                <div style="font-size:0.7rem; color:var(--text-muted); margin-top:4px;">${n.date}</div>
            </div>
        </div>`;
    }).join('');
}
function clearNotifs() {
    let notifs = Storage.get('notifications') || [];
    notifs = notifs.filter(n => n.userId !== currentUser.id);
    Storage.set('notifications', notifs);
    renderNotifs();
    updateNotifBadge();
}

// Overview
function renderOverview() {
    const todayStr = new Date().toISOString().split('T')[0];
    const att = Storage.get('attendance') || {};
    const myAtt = att[`${currentUser.id}_${todayStr}`];
    document.getElementById('ov-att').innerText = myAtt ? myAtt.status : 'N/A';
    document.getElementById('ov-att').style.color = myAtt && myAtt.status==='Present' ? 'var(--success)' : 'var(--text-main)';

    currentUser = Storage.getUser(currentUser.id); // refresh
    document.getElementById('ov-pts').innerText = currentUser.points;

    const projs = (Storage.get('projects') || []).filter(p => p.team.includes(currentUser.id) && p.status !== 'Completed');
    document.getElementById('ov-proj').innerText = projs.length;

    const leaves = (Storage.get('leaves') || []).filter(l => l.userId === currentUser.id && l.status === 'Pending');
    document.getElementById('ov-leave').innerText = leaves.length;

    // EOTY Hero - show to ALL employees
    const eotyId = Storage.get('employee_of_year');
    const eotyCont = document.getElementById('eoty-container');
    if (eotyId) {
        const eotyUser = Storage.getUser(eotyId);
        if (eotyUser) {
            let sc = 0; if(eotyUser.performance && eotyUser.performance.length) sc = eotyUser.performance[eotyUser.performance.length-1].score;
            if (eotyId === currentUser.id) {
                // Current user IS the Employee of the Year
                eotyCont.innerHTML = `
                    <div class="eoty-hero">
                        <i class="fas fa-crown" style="font-size:3rem; color:var(--primary); margin-bottom:16px; animation:pulse-gold 2s infinite;"></i>
                        <div style="color:var(--primary); font-weight:bold; letter-spacing:2px; margin-bottom:8px;">🏆 YOU ARE THE EMPLOYEE OF THE YEAR!</div>
                        <div style="font-size:2.5rem; font-family:'Playfair Display', serif; color:var(--primary); margin-bottom:16px;">${eotyUser.name}</div>
                        <div style="display:flex; justify-content:center; gap:12px; margin-bottom:16px;">
                            <span class="badge badge-info">${eotyUser.department}</span>
                            <span class="badge badge-success">${eotyUser.designation}</span>
                        </div>
                        <div style="display:flex; justify-content:center; gap:32px; font-size:1.2rem;">
                            <div><strong>${eotyUser.points}</strong> pts</div>
                            <div><strong>${sc}%</strong> latest score</div>
                        </div>
                    </div>`;
            } else {
                // Other employees see the Employee of the Year
                eotyCont.innerHTML = `
                    <div style="display:flex; align-items:center; gap:20px; background:linear-gradient(135deg, rgba(245,200,66,0.12), rgba(212,175,55,0.05)); border:2px solid var(--primary); border-radius:16px; padding:20px 28px; margin-bottom:28px; position:relative; overflow:hidden;">
                        <div style="position:absolute; top:-40%; left:-20%; width:200%; height:200%; background:radial-gradient(ellipse, rgba(245,200,66,0.08) 0%, transparent 60%); pointer-events:none;"></div>
                        <i class="fas fa-crown" style="font-size:2.5rem; color:var(--primary); animation:pulse-gold 2s infinite; flex-shrink:0;"></i>
                        <div style="display:flex; align-items:center; gap:16px; flex:1; position:relative; z-index:1;">
                            <div class="avatar" style="width:56px; height:56px; font-size:1.3rem;">${eotyUser.avatar}</div>
                            <div>
                                <div style="color:var(--primary); font-weight:800; font-size:0.75rem; letter-spacing:2px; text-transform:uppercase; margin-bottom:4px;">🏆 Employee of the Year</div>
                                <div style="font-size:1.4rem; font-family:'Playfair Display', serif; color:var(--text-main); font-weight:700;">${eotyUser.name}</div>
                                <div style="font-size:0.85rem; color:var(--text-muted); margin-top:2px;">${eotyUser.designation} &bull; ${eotyUser.department}</div>
                            </div>
                        </div>
                        <div style="text-align:right; position:relative; z-index:1;">
                            <div style="font-size:1.8rem; font-weight:800; color:var(--primary);">${eotyUser.points}<span style="font-size:0.9rem; font-weight:400;"> pts</span></div>
                            <div style="font-size:0.8rem; color:var(--text-muted);">Score: ${sc}%</div>
                        </div>
                    </div>`;
            }
        }
    } else { eotyCont.innerHTML = ''; }

    // EOTM Card
    const eotmId = Storage.get('employee_of_month');
    const eotmUser = Storage.getUser(eotmId);
    if(eotmUser) {
        document.getElementById('ov-eotm-content').innerHTML = `
            <div class="avatar" style="width:60px; height:60px; font-size:1.5rem;">${eotmUser.avatar}</div>
            <div>
                <div style="font-size:1.2rem; font-weight:bold;">${eotmUser.name}</div>
                <div style="color:var(--text-muted); font-size:0.85rem;">${eotmUser.designation}</div>
            </div>
        `;
    }

    // Announcements
    const anns = (Storage.get('announcements') || []).slice(0,3);
    document.getElementById('ov-announcements').innerHTML = anns.map(a => `
        <div style="padding-bottom:12px; border-bottom:1px solid rgba(255,255,255,0.05);">
            <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
                <span class="badge badge-info">${a.category}</span>
                <span style="font-size:0.7rem; color:var(--text-muted);">${a.date}</span>
            </div>
            <div style="font-weight:bold; margin-bottom:4px;">${a.title}</div>
            <div style="font-size:0.85rem; color:var(--text-muted);">${a.message}</div>
        </div>
    `).join('');

    // Deadlines
    const dls = projs.slice(0,3);
    if(dls.length===0) document.getElementById('ov-deadlines').innerHTML = '<div style="opacity:0.5;">No upcoming deadlines</div>';
    else {
        document.getElementById('ov-deadlines').innerHTML = dls.map(p => `
            <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(0,0,0,0.2); padding:10px; border-radius:8px;">
                <div><div style="font-weight:bold; font-size:0.9rem;">${p.name}</div><div style="font-size:0.7rem; color:var(--danger);"><i class="far fa-clock"></i> ${p.deadline}</div></div>
                <div class="badge badge-warning">${p.progress}%</div>
            </div>
        `).join('');
    }
}

// Projects
function renderProjects(filter) {
    let projs = (Storage.get('projects') || []).filter(p => p.team.includes(currentUser.id));
    if(filter !== 'All') projs = projs.filter(p => p.status === filter);
    
    const grid = document.getElementById('emp-projects-grid');
    if(projs.length === 0) { grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; opacity:0.5; padding:40px;">No projects found</div>'; return; }
    
    grid.innerHTML = projs.map(p => {
        let badge = 'badge-warning';
        if(p.status === 'Completed') badge = 'badge-success';
        if(p.status === 'Not Started') badge = 'badge-danger';
        return `
            <div class="glass-panel reward-card" style="text-align:left;">
                <div style="display:flex; justify-content:space-between; margin-bottom:12px;">
                    <span class="badge ${badge}">${p.status}</span>
                </div>
                <h4 style="margin-bottom:8px;">${p.name}</h4>
                <p style="font-size:0.8rem; color:var(--text-muted); margin-bottom:16px; flex:1;">${p.description}</p>
                <div style="margin-bottom:12px;">
                    <div style="display:flex; justify-content:space-between; font-size:0.75rem; margin-bottom:4px;"><span>Progress</span><span>${p.progress}%</span></div>
                    <div class="progress-container"><div class="progress-bar" style="width:${p.progress}%"></div></div>
                </div>
                <div style="font-size:0.75rem; color:var(--text-muted);"><i class="far fa-clock"></i> ${p.deadline}</div>
            </div>
        `;
    }).join('');
}

// Attendance
function renderAttendance() {
    const att = Storage.get('attendance') || {};
    let present=0, absent=0, leave=0, total=0;
    const body = document.getElementById('att-table-body');
    let rows = '';

    Object.keys(att).forEach(key => {
        if(key.startsWith(currentUser.id)) {
            const date = key.split('_')[1];
            const d = new Date(date);
            const dayName = d.toLocaleDateString('en-US', {weekday:'short'});
            const a = att[key];
            
            if(a.status !== 'Weekend') total++;
            if(a.status === 'Present') present++;
            if(a.status === 'Absent') absent++;
            if(a.status === 'Leave') leave++;

            let bClass = 'badge-info';
            if(a.status==='Present') bClass='badge-success';
            if(a.status==='Absent') bClass='badge-danger';
            if(a.status==='Leave') bClass='badge-warning';
            if(a.status==='Weekend') bClass='badge-secondary';

            rows += `<tr>
                <td>${date}</td><td>${dayName}</td>
                <td><span class="badge ${bClass}">${a.status}</span></td>
                <td>${a.checkIn || '-'}</td><td>${a.checkOut || '-'}</td>
                <td>${a.hours}</td>
            </tr>`;
        }
    });

    document.getElementById('att-present').innerText = present;
    document.getElementById('att-absent').innerText = absent;
    document.getElementById('att-leave').innerText = leave;
    document.getElementById('att-perc').innerText = total > 0 ? Math.round((present/total)*100)+'%' : '0%';
    body.innerHTML = rows;
}

// Salary
let salChart = null;
function renderSalary() {
    currentUser = Storage.getUser(currentUser.id);
    const s = currentUser.salary;
    const gross = s.basic + s.hra + s.allowances;
    const net = gross - s.deductions;
    
    document.getElementById('sal-gross').innerText = '₹' + gross.toLocaleString();
    document.getElementById('sal-net').innerText = '₹' + net.toLocaleString();
    document.getElementById('sal-b').innerText = '₹' + s.basic.toLocaleString();
    document.getElementById('sal-h').innerText = '₹' + s.hra.toLocaleString();
    document.getElementById('sal-a').innerText = '₹' + s.allowances.toLocaleString();
    document.getElementById('sal-d').innerText = '-₹' + s.deductions.toLocaleString();

    // Chart
    const ctx = document.getElementById('salaryChart').getContext('2d');
    if(salChart) salChart.destroy();
    
    const months = ['Nov','Dec','Jan','Feb','Mar','Apr'];
    const hist = currentUser.salaryHistory || [net, net, net, net, net, net];

    salChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: months,
            datasets: [{ label: 'Net Salary (₹)', data: hist, backgroundColor: '#F5C842', borderRadius: 4 }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            scales: { y: { beginAtZero: false, min: hist[0]*0.9, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#A0ABC0' } }, x: { grid: { display: false }, ticks: { color: '#A0ABC0' } } },
            plugins: { legend: { display: false } }
        }
    });
}

// Performance
let pTrend=null, pGauge=null;
function renderPerformance() {
    currentUser = Storage.getUser(currentUser.id);
    const perf = currentUser.performance || [];
    const latest = perf.length ? perf[perf.length-1] : {score:0, tasks:0, rating:0};

    // Trend Chart
    if(pTrend) pTrend.destroy();
    pTrend = new Chart(document.getElementById('perfTrendChart'), {
        type: 'line',
        data: {
            labels: perf.map(p=>p.month),
            datasets: [{ label: 'Score %', data: perf.map(p=>p.score), borderColor: '#F5C842', backgroundColor: 'rgba(245,200,66,0.1)', fill: true, tension: 0.4 }]
        },
        options: { responsive: true, maintainAspectRatio: false, scales: { y: { min: 0, max: 100 } }, plugins: { legend: { display: false } } }
    });

    // Gauge
    if(pGauge) pGauge.destroy();
    pGauge = new Chart(document.getElementById('perfGaugeChart'), {
        type: 'doughnut',
        data: { datasets: [{ data: [latest.score, 100-latest.score], backgroundColor: ['#F5C842', 'rgba(255,255,255,0.1)'], borderWidth: 0 }] },
        options: { responsive: true, cutout: '80%', plugins: { tooltip: { enabled: false } } }
    });
    document.getElementById('perf-latest-score').innerText = latest.score + '%';
    document.getElementById('perf-tasks').innerText = latest.tasks + ' Tasks Completed';
    document.getElementById('perf-stars').innerHTML = '★'.repeat(latest.rating) + '☆'.repeat(5-latest.rating);

    // Mini bars
    const sc = latest.score;
    const mb = document.getElementById('perf-mini-bars');
    const b1 = Math.min(100, sc + 2);
    const b2 = Math.min(100, sc - 3);
    const b3 = Math.min(100, sc + 1);
    const b4 = Math.min(100, sc - 5);
    mb.innerHTML = `
        <div class="glass-panel stat-card"><span class="stat-label">Quality Score</span><span class="stat-val">${b1}%</span><div class="progress-container"><div class="progress-bar" style="width:${b1}%"></div></div></div>
        <div class="glass-panel stat-card"><span class="stat-label">Punctuality</span><span class="stat-val">${b2}%</span><div class="progress-container"><div class="progress-bar" style="width:${b2}%"></div></div></div>
        <div class="glass-panel stat-card"><span class="stat-label">Teamwork</span><span class="stat-val">${b3}%</span><div class="progress-container"><div class="progress-bar" style="width:${b3}%"></div></div></div>
        <div class="glass-panel stat-card"><span class="stat-label">Innovation</span><span class="stat-val">${b4}%</span><div class="progress-container"><div class="progress-bar" style="width:${b4}%"></div></div></div>
    `;
}

// Company Stats
let cTrend=null, cDept=null;
function renderCompanyStats() {
    const projs = Storage.get('projects') || [];
    const deliv = projs.filter(p=>p.status==='Completed').length;
    document.getElementById('comp-proj').innerText = deliv;

    const anns = Storage.get('announcements') || [];
    document.getElementById('comp-news').innerHTML = anns.map(a => `
        <div style="background:rgba(0,0,0,0.2); padding:12px; border-radius:8px;">
            <div style="font-weight:bold; margin-bottom:4px;">${a.title}</div>
            <div style="font-size:0.8rem; color:var(--text-muted);">${a.date} | ${a.category}</div>
        </div>
    `).join('');

    if(cTrend) cTrend.destroy();
    cTrend = new Chart(document.getElementById('compTrendChart'), {
        type: 'line',
        data: { labels: ['Nov','Dec','Jan','Feb','Mar','Apr'], datasets: [{ data: [68,72,75,71,78,82], borderColor: '#00C896', backgroundColor: 'rgba(0,200,150,0.1)', fill: true, tension: 0.4 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });

    const users = Storage.get('users') || [];
    const deptScores = {};
    users.filter(u=>u.role==='employee').forEach(u => {
        if(!deptScores[u.department]) deptScores[u.department] = [];
        if(u.performance.length) deptScores[u.department].push(u.performance[u.performance.length-1].score);
    });
    const lbls = Object.keys(deptScores);
    const dats = lbls.map(d => deptScores[d].reduce((a,b)=>a+b,0)/deptScores[d].length);

    if(cDept) cDept.destroy();
    cDept = new Chart(document.getElementById('compDeptChart'), {
        type: 'bar',
        data: { labels: lbls, datasets: [{ data: dats, backgroundColor: '#F5C842' }] },
        options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });
}

// Leave
function renderLeave() {
    const leaves = Storage.get('leaves') || [];
    const myLeaves = leaves.filter(l => l.userId === currentUser.id);
    
    let a=0, s=0, c=0;
    myLeaves.filter(l=>l.status==='Approved').forEach(l => {
        if(l.type==='Annual') a+=l.days;
        if(l.type==='Sick') s+=l.days;
        if(l.type==='Casual') c+=l.days;
    });
    document.getElementById('lv-bal-annual').innerText = `${12-a}/12`;
    document.getElementById('lv-bal-sick').innerText = `${10-s}/10`;
    document.getElementById('lv-bal-casual').innerText = `${8-c}/8`;

    document.getElementById('lv-history-body').innerHTML = myLeaves.reverse().map(l => {
        let b='badge-warning'; if(l.status==='Approved') b='badge-success'; if(l.status==='Rejected') b='badge-danger';
        return `<tr><td>${l.type}</td><td>${l.from}</td><td>${l.to}</td><td>${l.days}</td><td><span class="badge ${b}">${l.status}</span></td><td>${l.remarks}</td></tr>`;
    }).join('');

    const f1 = document.getElementById('lv-from');
    const f2 = document.getElementById('lv-to');
    const calc = () => {
        if(f1.value && f2.value) {
            const diff = new Date(f2.value) - new Date(f1.value);
            const days = (diff/(1000*60*60*24)) + 1;
            document.getElementById('lv-days-calc').innerText = days > 0 ? `Days: ${days}` : 'Invalid dates';
        }
    };
    f1.onchange = calc; f2.onchange = calc;
}
document.getElementById('leaveForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const type = document.getElementById('lv-type').value;
    const from = document.getElementById('lv-from').value;
    const to = document.getElementById('lv-to').value;
    const reason = document.getElementById('lv-reason').value;
    const days = (new Date(to) - new Date(from))/(1000*60*60*24) + 1;
    if(days <= 0) { showToast('Invalid date range', 'error'); return; }

    const leaves = Storage.get('leaves') || [];
    leaves.push({ id:'l_'+Date.now(), userId:currentUser.id, type, from, to, days, reason, status:'Pending', remarks:'' });
    Storage.set('leaves', leaves);
    
    // Notify admin
    const admin = (Storage.get('users')||[]).find(u=>u.role==='admin');
    if(admin) Storage.addNotification(admin.id, `${currentUser.name} applied for ${days} days ${type} leave.`, 'info');

    showToast('Leave request submitted', 'success');
    e.target.reset();
    document.getElementById('lv-days-calc').innerText = 'Days: 0';
    renderLeave();
});

// Chat
let currentChannel = 'general';
function switchChannel(ch, el) {
    currentChannel = ch;
    document.querySelectorAll('.channel-link').forEach(c=>c.classList.remove('active'));
    el.classList.add('active');
    document.getElementById('chat-header').innerText = `# ${ch}`;
    markChannelSeen(ch);
    loadMessages();
}
function addEmoji(e) { document.getElementById('chat-input').value += e; }

// Track last seen message count per channel
function getChatSeenKey(ch) { return `chat_seen_${currentUser.id}_${ch}`; }
function getChannelMsgCount(ch) {
    return ((Storage.get('messages') || []).filter(m => m.channel === ch)).length;
}
function markChannelSeen(ch) {
    Storage.set(getChatSeenKey(ch), getChannelMsgCount(ch));
    updateChatBadge();
}
function updateChatBadge() {
    const channels = ['general','announcements','hr-queries','celebrations'];
    let totalUnread = 0;
    channels.forEach(ch => {
        const seen = Storage.get(getChatSeenKey(ch)) || 0;
        const total = getChannelMsgCount(ch);
        totalUnread += Math.max(0, total - seen);
    });
    const badge = document.getElementById('chat-nav-badge');
    if (badge) {
        if (totalUnread > 0) {
            badge.style.display = 'inline-block';
            badge.innerText = totalUnread > 99 ? '99+' : totalUnread;
        } else {
            badge.style.display = 'none';
        }
    }
}

function initChat() {
    markChannelSeen(currentChannel);
    loadMessages();
    if(!chatInterval) chatInterval = setInterval(() => { loadMessages(); updateChatBadge(); }, 3000);
    updateChatBadge();
}
function loadMessages() {
    const msgs = Storage.get('messages') || [];
    const chMsgs = msgs.filter(m => m.channel === currentChannel);
    const win = document.getElementById('chat-messages');
    if(chMsgs.length === 0) { win.innerHTML = '<div style="text-align:center; opacity:0.5; margin-top:auto; margin-bottom:auto;">No messages yet.</div>'; return; }
    
    win.innerHTML = chMsgs.map(m => {
        const isMe = m.senderId === currentUser.id;
        return `
            <div class="chat-bubble ${isMe ? 'mine' : 'others'}">
                <div style="font-size:0.75rem; color:var(--text-muted); margin-bottom:4px; display:flex; justify-content:space-between;">
                    <span>${isMe ? 'You' : m.senderName}</span>
                    <span style="margin-left:12px;">${m.time}</span>
                </div>
                <div>${m.text}</div>
            </div>
        `;
    }).join('');
    win.scrollTop = win.scrollHeight;
}
function sendMessage() {
    const inp = document.getElementById('chat-input');
    const txt = inp.value.trim();
    if(!txt) return;
    const msgs = Storage.get('messages') || [];
    msgs.push({
        id: 'm_'+Date.now(), channel: currentChannel,
        senderId: currentUser.id, senderName: currentUser.name,
        text: txt, time: new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})
    });
    Storage.set('messages', msgs);
    markChannelSeen(currentChannel); // mark current channel as seen after sending
    inp.value = '';
    loadMessages();
}

// Rewards
function renderRewards() {
    currentUser = Storage.getUser(currentUser.id);
    const pts = currentUser.points;
    const val = pts * POINT_VALUE_INR;
    document.getElementById('rew-total-pts').innerText = pts;
    document.getElementById('rew-total-val').innerText = `= ₹${val.toLocaleString()}`;

    const yeEnabled = Storage.get('year_end_enabled');
    document.getElementById('ye-banner').style.display = yeEnabled ? 'block' : 'none';

    // Leaderboard
    const users = Storage.get('users') || [];
    const emps = users.filter(u=>u.role==='employee').sort((a,b)=>b.points - a.points).slice(0,3);
    const ranks = ['🥇','🥈','🥉'];
    document.getElementById('rew-leaderboard').innerHTML = emps.map((e,i) => `
        <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(0,0,0,0.2); padding:12px; border-radius:8px;">
            <div style="display:flex; align-items:center; gap:12px;">
                <div style="font-size:1.5rem;">${ranks[i]}</div>
                <div class="avatar">${e.avatar}</div>
                <div><div style="font-weight:bold;">${e.name}</div><div style="font-size:0.75rem; color:var(--text-muted);">${e.department}</div></div>
            </div>
            <div style="text-align:right;">
                <div style="font-weight:bold; color:var(--primary);">${e.points} pts</div>
                <div style="font-size:0.75rem; color:var(--success);">₹${(e.points*POINT_VALUE_INR).toLocaleString()}</div>
            </div>
        </div>
    `).join('');

    // Rewards Store - reset category filter to All on load
    currentRewardCategory = 'All';
    const allCatBtn = document.getElementById('rcat-All');
    if (allCatBtn) {
        document.querySelectorAll('#rewards-cat-tabs .btn').forEach(b => { b.className = 'btn btn-secondary btn-sm'; });
        allCatBtn.className = 'btn btn-primary btn-sm';
    }
    const store = Storage.get('rewards') || [];
    renderRewardCards(store, pts);

    document.getElementById('cash-pts-input').oninput = (e) => {
        const v = parseInt(e.target.value) || 0;
        document.getElementById('cash-val-preview').innerText = `= ₹${(v*POINT_VALUE_INR).toLocaleString()}`;
    };

    // Redemptions
    const reqs = (Storage.get('redemption_requests')||[]).filter(r=>r.userId === currentUser.id).reverse();
    document.getElementById('rew-redemptions-body').innerHTML = reqs.map(r => {
        let b='badge-warning'; if(r.status==='Delivered') b='badge-success';
        return `<tr><td>${r.date}</td><td>${r.item}</td><td>${r.points}</td><td>₹${r.value.toLocaleString()}</td><td><span class="badge ${b}">${r.status}</span></td></tr>`;
    }).join('');

    // History
    const log = (Storage.get('points_log')||[]).filter(l=>l.userId === currentUser.id).reverse();
    document.getElementById('rew-history-body').innerHTML = log.map(l => {
        const c = l.points > 0 ? 'var(--success)' : 'var(--danger)';
        const sign = l.points > 0 ? '+' : '';
        return `<tr><td>${l.date}</td><td>${l.reason}</td><td style="color:${c}; font-weight:bold;">${sign}${l.points}</td></tr>`;
    }).join('');
}

function renderRewardCards(store, pts) {
    if (pts === undefined) { currentUser = Storage.getUser(currentUser.id); pts = currentUser.points; }
    const grid = document.getElementById('rewards-store');
    if (!store || store.length === 0) {
        grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; opacity:0.5; padding:40px;">No rewards in this category yet.</div>';
        return;
    }
    const catColors = {
        'Food & Drinks': '#FF8C42', 'Shopping': '#3B82F6', 'Travel': '#00C896',
        'Wellness': '#8B5CF6', 'Learning': '#F59E0B', 'Entertainment': '#EC4899',
        'Tech': '#06B6D4', 'Recognition': '#F5C842', 'Cash & Giving': '#10B981'
    };
    grid.innerHTML = store.map(r => {
        const canAfford = pts >= r.points;
        const cat = r.category || '';
        const catColor = catColors[cat] || 'var(--primary)';
        return `
            <div class="glass-panel reward-card" style="position:relative; overflow:hidden;">
                ${cat ? `<div style="position:absolute; top:12px; right:12px; font-size:0.6rem; font-weight:700; text-transform:uppercase; letter-spacing:1px; color:${catColor}; background:${catColor}22; padding:3px 8px; border-radius:20px; border:1px solid ${catColor}44;">${cat}</div>` : ''}
                <div class="reward-icon">${r.icon}</div>
                <h4 style="margin-bottom:8px;">${r.name}</h4>
                <p style="font-size:0.75rem; color:var(--text-muted); flex:1; margin-bottom:16px;">${r.desc}</p>
                <div style="font-size:1.5rem; font-weight:bold; color:var(--primary);">${r.points} pts</div>
                <div style="font-size:0.85rem; color:var(--success); margin-bottom:16px;">= ₹${(r.points*POINT_VALUE_INR).toLocaleString()}</div>
                <button class="btn btn-primary" style="justify-content:center; width:100%;" ${canAfford?'':'disabled'} onclick="openRedeemModal(${r.id})">Redeem</button>
            </div>
        `;
    }).join('');
}

let currentRewardCategory = 'All';
function filterRewardsCategory(cat, el) {
    currentRewardCategory = cat;
    document.querySelectorAll('#rewards-cat-tabs .btn').forEach(b => { b.className = 'btn btn-secondary btn-sm'; });
    el.className = 'btn btn-primary btn-sm';
    const store = Storage.get('rewards') || [];
    const filtered = cat === 'All' ? store : store.filter(r => r.category === cat);
    renderRewardCards(filtered, currentUser.points);
}

function openRedeemModal(itemId) {
    const r = (Storage.get('rewards')||[]).find(x=>x.id===itemId);
    const bod = document.getElementById('modal-body-dyn');
    bod.innerHTML = `
        <div style="text-align:center; padding:24px 0;">
            <div style="font-size:4rem; margin-bottom:16px;">${r.icon}</div>
            <h2>${r.name}</h2>
            <div style="margin:24px 0; background:rgba(0,0,0,0.2); padding:16px; border-radius:8px;">
                <div style="display:flex; justify-content:space-between; margin-bottom:8px;"><span>Cost</span><span style="font-weight:bold;">${r.points} pts (₹${(r.points*100).toLocaleString()})</span></div>
                <div style="display:flex; justify-content:space-between; margin-bottom:8px;"><span>Your Balance</span><span style="font-weight:bold;">${currentUser.points} pts</span></div>
                <hr style="border-color:var(--border-color); margin:12px 0;">
                <div style="display:flex; justify-content:space-between;"><span>Remaining</span><span style="font-weight:bold; color:var(--primary);">${currentUser.points - r.points} pts</span></div>
            </div>
            <button class="btn btn-primary" style="width:100%; justify-content:center;" onclick="confirmRedeem(${r.points}, '${r.name}')">CONFIRM REDEMPTION</button>
        </div>
    `;
    document.getElementById('masterModal').classList.add('active');
}

function redeemCash() {
    const pts = parseInt(document.getElementById('cash-pts-input').value) || 0;
    if(pts <= 0 || pts > currentUser.points) { showToast('Invalid points amount', 'error'); return; }
    confirmRedeem(pts, 'Cash Redemption');
    document.getElementById('cash-pts-input').value = '';
    document.getElementById('cash-val-preview').innerText = '= ₹0';
}

function confirmRedeem(pts, itemName) {
    currentUser.points -= pts;
    Storage.updateUser(currentUser);
    Storage.set('currentUser', currentUser);

    const reqs = Storage.get('redemption_requests') || [];
    reqs.push({
        id: 'r_'+Date.now(), userId: currentUser.id, name: currentUser.name,
        item: itemName, points: pts, value: pts * POINT_VALUE_INR,
        date: new Date().toISOString().split('T')[0], status: 'Pending'
    });
    Storage.set('redemption_requests', reqs);

    const log = Storage.get('points_log') || [];
    log.push({
        id: 'pl_'+Date.now(), userId: currentUser.id, points: -pts,
        reason: `Redeemed: ${itemName}`, date: new Date().toISOString().split('T')[0], giver: 'System'
    });
    Storage.set('points_log', log);
    
    // Notify admin
    const admin = (Storage.get('users')||[]).find(u=>u.role==='admin');
    if(admin) Storage.addNotification(admin.id, `${currentUser.name} requested redemption for ${itemName}.`, 'info');

    document.getElementById('masterModal').classList.remove('active');
    showToast('Redemption request submitted successfully!', 'success');
    renderRewards();
    renderOverview();
}
