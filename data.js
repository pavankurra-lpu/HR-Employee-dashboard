const POINT_VALUE_INR = 100;

const Storage = {
    get(key) {
        return JSON.parse(localStorage.getItem(key));
    },
    set(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    },
    getUser(id) {
        const users = this.get('users') || [];
        return users.find(u => u.id === id);
    },
    updateUser(updatedUser) {
        let users = this.get('users') || [];
        const idx = users.findIndex(u => u.id === updatedUser.id);
        if(idx !== -1) {
            users[idx] = updatedUser;
            this.set('users', users);
        }
    },
    addNotification(userId, message, type) {
        const notifs = this.get('notifications') || [];
        notifs.push({
            id: 'n_' + Date.now() + Math.random(),
            userId,
            message,
            type,
            date: new Date().toISOString().split('T')[0],
            read: false
        });
        this.set('notifications', notifs);
    }
};

function seedData() {
    if (localStorage.getItem('seeded')) return;

    const users = [
        { id:'u_admin1', name:'Priya Sharma', email:'admin@company.com', 
          password:'admin123', role:'admin', department:'Executive', 
          designation:'HR Manager', joinDate:'2022-01-15', avatar:'PS', 
          points:0, salary:{basic:150000,hra:75000,allowances:25000,deductions:15000},
          performance:[] },
        { id:'u_emp1', name:'Arjun Mehta', email:'employee1@company.com', 
          password:'emp123', role:'employee', department:'Engineering', designation:'Senior Developer', 
          joinDate:'2023-03-10', avatar:'AM', points:250,
          salary:{basic:80000,hra:40000,allowances:15000,deductions:8000},
          performance:[
            {month:'Nov',score:88,tasks:20,rating:4},
            {month:'Dec',score:85,tasks:18,rating:4},
            {month:'Jan',score:92,tasks:24,rating:5},
            {month:'Feb',score:89,tasks:21,rating:4},
            {month:'Mar',score:94,tasks:26,rating:5},
            {month:'Apr',score:91,tasks:22,rating:5}
          ],
          salaryHistory:[80000,80000,81000,81000,82000,82000] },
        { id:'u_emp2', name:'Sneha Patel', email:'employee2@company.com',
          password:'emp123', role:'employee', department:'Design', designation:'UI/UX Lead',
          joinDate:'2023-05-22', avatar:'SP', points:180,
          salary:{basic:75000,hra:37500,allowances:12500,deductions:7500},
          performance:[
            {month:'Nov',score:82,tasks:14,rating:4},
            {month:'Dec',score:84,tasks:15,rating:4},
            {month:'Jan',score:87,tasks:16,rating:4},
            {month:'Feb',score:88,tasks:17,rating:4},
            {month:'Mar',score:90,tasks:18,rating:5},
            {month:'Apr',score:85,tasks:16,rating:4}
          ],
          salaryHistory:[74000,74000,74500,75000,75000,75500] },
        { id:'u_emp3', name:'Rahul Verma', email:'employee3@company.com',
          password:'emp123', role:'employee', department:'Marketing', designation:'Growth Manager',
          joinDate:'2023-08-01', avatar:'RV', points:90,
          salary:{basic:65000,hra:32500,allowances:10000,deductions:6500},
          performance:[
            {month:'Nov',score:78,tasks:11,rating:3},
            {month:'Dec',score:80,tasks:12,rating:4},
            {month:'Jan',score:79,tasks:11,rating:3},
            {month:'Feb',score:83,tasks:13,rating:4},
            {month:'Mar',score:81,tasks:12,rating:4},
            {month:'Apr',score:84,tasks:14,rating:4}
          ],
          salaryHistory:[64000,64500,64500,65000,65000,65500] },
        { id:'u_emp4', name:'Elena Gomez', email:'employee4@company.com',
          password:'emp123', role:'employee', department:'Engineering', designation:'QA Specialist',
          joinDate:'2024-01-10', avatar:'EG', points:320,
          salary:{basic:60000,hra:30000,allowances:8000,deductions:6000},
          performance:[
            {month:'Nov',score:93,tasks:28,rating:5},
            {month:'Dec',score:95,tasks:30,rating:5},
            {month:'Jan',score:96,tasks:31,rating:5},
            {month:'Feb',score:97,tasks:32,rating:5},
            {month:'Mar',score:98,tasks:34,rating:5},
            {month:'Apr',score:96,tasks:30,rating:5}
          ],
          salaryHistory:[60000,60000,60500,61000,61000,61500] },
        { id:'u_emp5', name:'Marcus Reed', email:'employee5@company.com',
          password:'emp123', role:'employee', department:'HR', designation:'HR Specialist',
          joinDate:'2023-11-15', avatar:'MR', points:120,
          salary:{basic:55000,hra:27500,allowances:7000,deductions:5500},
          performance:[
            {month:'Nov',score:85,tasks:10,rating:4},
            {month:'Dec',score:86,tasks:11,rating:4},
            {month:'Jan',score:88,tasks:12,rating:4},
            {month:'Feb',score:87,tasks:11,rating:4},
            {month:'Mar',score:90,tasks:13,rating:5},
            {month:'Apr',score:88,tasks:12,rating:4}
          ],
          salaryHistory:[55000,55000,55500,55500,56000,56000] },
        { id:'u_emp6', name:'Kavya Nair', email:'employee6@company.com',
          password:'emp123', role:'employee', department:'Finance', designation:'Financial Analyst',
          joinDate:'2024-03-01', avatar:'KN', points:60,
          salary:{basic:70000,hra:35000,allowances:10000,deductions:7000},
          performance:[
            {month:'Jan',score:80,tasks:9,rating:4},
            {month:'Feb',score:82,tasks:10,rating:4},
            {month:'Mar',score:84,tasks:10,rating:4},
            {month:'Apr',score:83,tasks:9,rating:4}
          ],
          salaryHistory:[70000,70000,70500,71000,71000,71500] },
        { id:'u_emp7', name:'Dev Singh', email:'employee7@company.com',
          password:'emp123', role:'employee', department:'Engineering', designation:'Backend Developer',
          joinDate:'2023-07-15', avatar:'DS', points:200,
          salary:{basic:72000,hra:36000,allowances:12000,deductions:7200},
          performance:[
            {month:'Nov',score:86,tasks:19,rating:4},
            {month:'Dec',score:88,tasks:20,rating:4},
            {month:'Jan',score:90,tasks:22,rating:5},
            {month:'Feb',score:89,tasks:21,rating:4},
            {month:'Mar',score:91,tasks:23,rating:5},
            {month:'Apr',score:88,tasks:20,rating:4}
          ],
          salaryHistory:[71000,71000,71500,72000,72000,72500] }
    ];

    const projects = [
        { id:'p1', name:'Mobile App Redesign', status:'In Progress', progress:65, deadline:'2026-06-15', description:'Redesigning the client-facing mobile application', team:['u_emp1','u_emp2'] },
        { id:'p2', name:'Database Migration', status:'Not Started', progress:0, deadline:'2026-07-01', description:'Migrating legacy database to cloud infrastructure', team:['u_emp4','u_emp7'] },
        { id:'p3', name:'Summer Campaign', status:'Completed', progress:100, deadline:'2026-05-05', description:'Q2 marketing campaign launch', team:['u_emp3'] },
        { id:'p4', name:'Finance Automation', status:'In Progress', progress:40, deadline:'2026-06-30', description:'Automating monthly financial reports', team:['u_emp6'] },
        { id:'p5', name:'HR Portal Upgrade', status:'In Progress', progress:75, deadline:'2026-05-25', description:'Upgrading the internal HR management system', team:['u_emp5','u_emp1'] },
        { id:'p6', name:'API Gateway', status:'Not Started', progress:0, deadline:'2026-08-01', description:'Building unified API gateway for all services', team:['u_emp7','u_emp4'] }
    ];

    const leaves = [
        { id:'l1', userId:'u_emp1', type:'Sick', from:'2026-05-02', to:'2026-05-02', days:1, reason:'Fever', status:'Approved', remarks:'Get well soon' },
        { id:'l2', userId:'u_emp2', type:'Annual', from:'2026-05-20', to:'2026-05-22', days:3, reason:'Family trip', status:'Pending', remarks:'' },
        { id:'l3', userId:'u_emp3', type:'Casual', from:'2026-04-10', to:'2026-04-10', days:1, reason:'Personal work', status:'Rejected', remarks:'Insufficient notice' },
        { id:'l4', userId:'u_emp4', type:'Emergency', from:'2026-05-08', to:'2026-05-09', days:2, reason:'Family emergency', status:'Approved', remarks:'Approved' }
    ];

    const announcements = [
        { id:1, title:'Q2 Appraisals This Month', message:'Performance appraisals for Q2 will be conducted this month. Please complete self-assessments by May 20.', category:'HR', date:'2026-05-08', author:'HR Manager' },
        { id:2, title:'Annual Company Gala Night', message:'Our Annual Gala is on July 15th. Formal attire required. Register your plus-one by June 30.', category:'Celebration', date:'2026-05-07', author:'HR Manager' },
        { id:3, title:'Office Closed on May 26', message:'The office will remain closed on May 26 for the state public holiday.', category:'General', date:'2026-05-06', author:'HR Manager' }
    ];

    const rewardsStore = [
        // ☕ Food & Drinks
        { id:1,  icon:'☕', name:'Premium Coffee Voucher',       points:1,    desc:'Barista coffee at partner cafes for a week', category:'Food & Drinks' },
        { id:3,  icon:'🍕', name:'Team Lunch Treat',             points:2,    desc:'Lunch for you + 1 colleague at a restaurant', category:'Food & Drinks' },
        { id:21, icon:'🍣', name:'Fine Dining Voucher',          points:8,    desc:'Dinner for 2 at a premium restaurant', category:'Food & Drinks' },
        { id:22, icon:'🧃', name:'Swiggy / Zomato Credits',      points:2,    desc:'₹200 food delivery credits', category:'Food & Drinks' },
        // 🛒 Shopping
        { id:2,  icon:'📱', name:'Mobile Recharge',              points:2,    desc:'Full prepaid recharge of your number', category:'Shopping' },
        { id:4,  icon:'🛒', name:'Grocery Voucher',              points:3,    desc:'BigBasket or DMart voucher', category:'Shopping' },
        { id:9,  icon:'🛍️', name:'Shopping Voucher',             points:10,   desc:'Amazon / Flipkart / Myntra gift card', category:'Shopping' },
        { id:8,  icon:'🎁', name:'Mystery Surprise Box',         points:7,    desc:'Curated surprise gift box delivered home', category:'Shopping' },
        // ✈️ Travel
        { id:18, icon:'✈️', name:'Weekend Getaway Package',      points:50,   desc:'Curated weekend trip for one person (hotel + travel)', category:'Travel' },
        { id:23, icon:'🏨', name:'Hotel Stay (2 Nights)',        points:35,   desc:'2-night stay at a 3-star hotel in India', category:'Travel' },
        { id:24, icon:'🚂', name:'Train / Bus Ticket',           points:5,    desc:'IRCTC or RedBus ticket voucher (up to ₹500)', category:'Travel' },
        { id:25, icon:'🗺️', name:'International Travel Voucher', points:100,  desc:'MakeMyTrip international flight discount voucher', category:'Travel' },
        { id:26, icon:'🏕️', name:'Adventure Camp',              points:40,   desc:'1-day adventure camp (trekking, camping, or kayaking)', category:'Travel' },
        { id:27, icon:'🚗', name:'Road Trip Fuel Card',          points:12,   desc:'Petrol / Diesel prepaid card worth ₹1,200', category:'Travel' },
        { id:14, icon:'🧳', name:'Travel Backpack',              points:18,   desc:'Premium branded travel backpack', category:'Travel' },
        // 💆 Wellness
        { id:7,  icon:'🏋️', name:'Gym Membership (1 Month)',     points:8,    desc:'Access to partner gym for one month', category:'Wellness' },
        { id:11, icon:'💆', name:'Spa & Wellness Voucher',       points:12,   desc:'Full body spa session at partner spa', category:'Wellness' },
        { id:28, icon:'🧘', name:'Yoga / Meditation Classes',    points:6,    desc:'1-month online yoga class subscription', category:'Wellness' },
        { id:29, icon:'🏃', name:'Sports Kit Voucher',           points:10,   desc:'Sports shoes or apparel voucher', category:'Wellness' },
        // 🎓 Learning
        { id:6,  icon:'📚', name:'Online Course Access',         points:5,    desc:'Udemy or Coursera premium course', category:'Learning' },
        { id:30, icon:'📖', name:'Book Bundle',                  points:3,    desc:'3 bestseller books of your choice delivered home', category:'Learning' },
        { id:31, icon:'🎓', name:'Certification Exam Fee',       points:20,   desc:'Reimburse one professional certification exam', category:'Learning' },
        // 🎮 Entertainment
        { id:5,  icon:'🎬', name:'OTT Subscription (1 Month)',   points:5,    desc:'Netflix / Prime / Hotstar of your choice', category:'Entertainment' },
        { id:10, icon:'🎮', name:'Gaming Voucher',               points:10,   desc:'Steam or PlayStation Store credit', category:'Entertainment' },
        { id:32, icon:'🎭', name:'Movie / Event Tickets',        points:4,    desc:'BookMyShow voucher for 2 tickets', category:'Entertainment' },
        { id:33, icon:'🎵', name:'Music Streaming (3 Months)',   points:3,    desc:'Spotify or Apple Music subscription', category:'Entertainment' },
        // 💻 Tech
        { id:12, icon:'🎧', name:'Wireless Earbuds',             points:15,   desc:'boAt or JBL earbuds delivered to address', category:'Tech' },
        { id:15, icon:'⌚', name:'Smart Watch',                  points:30,   desc:'Noise or Fire-Boltt smartwatch', category:'Tech' },
        { id:16, icon:'💻', name:'Work From Home Kit',           points:25,   desc:'Ergonomic mouse, mousepad, and webcam', category:'Tech' },
        { id:34, icon:'📷', name:'Action Camera',                points:45,   desc:'GoPro-style action camera for adventures', category:'Tech' },
        // 🏅 Recognition
        { id:13, icon:'🏖️', name:'Extra Paid Leave Day',         points:20,   desc:'One additional paid leave day credited', category:'Recognition' },
        { id:17, icon:'🏆', name:'Trophy + Certificate of Merit',points:5,    desc:'Physical trophy and signed CEO certificate', category:'Recognition' },
        // 💰 Cash & Giving
        { id:19, icon:'💵', name:'Cash Redemption',              points:1,    desc:'1 point = ₹100 directly to your bank account', category:'Cash & Giving' },
        { id:20, icon:'🌱', name:'Donate to Charity',            points:1,    desc:'Donate ₹100 per point to company NGO partner', category:'Cash & Giving' }
    ];

    const points_log = [
        { id:'pl1', userId:'u_emp1', points:20, reason:'Employee of the Month - April', date:'2026-04-30', giver:'Admin' },
        { id:'pl2', userId:'u_emp4', points:10, reason:'Innovation Award', date:'2026-05-01', giver:'Admin' },
        { id:'pl3', userId:'u_emp2', points:5,  reason:'Perfect Attendance - April', date:'2026-04-30', giver:'Admin' },
        { id:'pl4', userId:'u_emp7', points:8,  reason:'Project Completed On Time', date:'2026-04-25', giver:'Admin' },
        { id:'pl5', userId:'u_emp5', points:3,  reason:'Zero Leaves in April', date:'2026-04-30', giver:'Admin' },
        { id:'pl6', userId:'u_emp3', points:5,  reason:'Positive Client Feedback', date:'2026-05-02', giver:'Admin' }
    ];

    const attendance = {};
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    
    users.filter(u => u.role === 'employee').forEach(emp => {
        for(let i=1; i<=10; i++) {
            const dateStr = `${currentYear}-${(currentMonth+1).toString().padStart(2,'0')}-${i.toString().padStart(2,'0')}`;
            const day = new Date(currentYear, currentMonth, i);
            const key = `${emp.id}_${dateStr}`;
            const isWeekend = (day.getDay() === 0 || day.getDay() === 6);
            if(isWeekend) {
                attendance[key] = { status: 'Weekend', checkIn: null, checkOut: null, hours: 0 };
            } else {
                const isPresent = Math.random() > 0.1;
                if(isPresent) {
                    attendance[key] = { status: 'Present', checkIn: '09:15', checkOut: '18:00', hours: 8.75 };
                } else {
                    attendance[key] = { status: 'Absent', checkIn: null, checkOut: null, hours: 0 };
                }
            }
        }
    });

    const messages = [];

    Storage.set('users', users);
    Storage.set('projects', projects);
    Storage.set('leaves', leaves);
    Storage.set('announcements', announcements);
    Storage.set('rewards', rewardsStore);
    Storage.set('points_log', points_log);
    Storage.set('attendance', attendance);
    Storage.set('messages', messages);
    
    Storage.set('employee_of_month', 'u_emp1');
    Storage.set('employee_of_year', 'u_emp4');
    Storage.set('year_end_enabled', false);
    Storage.set('redemption_requests', []);
    Storage.set('notifications', []);
    Storage.set('theme', 'dark');

    localStorage.setItem('seeded', 'true');
    localStorage.setItem('rewards_version', '2'); // version for reward store updates
}

seedData();

// Update rewards store if version is outdated (so existing users get new rewards)
(function refreshRewardsIfNeeded() {
    const currentVersion = '2';
    if (localStorage.getItem('rewards_version') !== currentVersion && localStorage.getItem('seeded')) {
        // Re-seed the rewards store only
        const rewardsStore = [
            { id:1,  icon:'☕', name:'Premium Coffee Voucher',       points:1,    desc:'Barista coffee at partner cafes for a week', category:'Food & Drinks' },
            { id:3,  icon:'🍕', name:'Team Lunch Treat',             points:2,    desc:'Lunch for you + 1 colleague at a restaurant', category:'Food & Drinks' },
            { id:21, icon:'🍣', name:'Fine Dining Voucher',          points:8,    desc:'Dinner for 2 at a premium restaurant', category:'Food & Drinks' },
            { id:22, icon:'🧃', name:'Swiggy / Zomato Credits',      points:2,    desc:'₹200 food delivery credits', category:'Food & Drinks' },
            { id:2,  icon:'📱', name:'Mobile Recharge',              points:2,    desc:'Full prepaid recharge of your number', category:'Shopping' },
            { id:4,  icon:'🛒', name:'Grocery Voucher',              points:3,    desc:'BigBasket or DMart voucher', category:'Shopping' },
            { id:9,  icon:'🛍️', name:'Shopping Voucher',             points:10,   desc:'Amazon / Flipkart / Myntra gift card', category:'Shopping' },
            { id:8,  icon:'🎁', name:'Mystery Surprise Box',         points:7,    desc:'Curated surprise gift box delivered home', category:'Shopping' },
            { id:18, icon:'✈️', name:'Weekend Getaway Package',      points:50,   desc:'Curated weekend trip for one person (hotel + travel)', category:'Travel' },
            { id:23, icon:'🏨', name:'Hotel Stay (2 Nights)',        points:35,   desc:'2-night stay at a 3-star hotel in India', category:'Travel' },
            { id:24, icon:'🚂', name:'Train / Bus Ticket',           points:5,    desc:'IRCTC or RedBus ticket voucher (up to ₹500)', category:'Travel' },
            { id:25, icon:'🗺️', name:'International Travel Voucher', points:100,  desc:'MakeMyTrip international flight discount voucher', category:'Travel' },
            { id:26, icon:'🏕️', name:'Adventure Camp',              points:40,   desc:'1-day adventure camp (trekking, camping, or kayaking)', category:'Travel' },
            { id:27, icon:'🚗', name:'Road Trip Fuel Card',          points:12,   desc:'Petrol / Diesel prepaid card worth ₹1,200', category:'Travel' },
            { id:14, icon:'🧳', name:'Travel Backpack',              points:18,   desc:'Premium branded travel backpack', category:'Travel' },
            { id:7,  icon:'🏋️', name:'Gym Membership (1 Month)',     points:8,    desc:'Access to partner gym for one month', category:'Wellness' },
            { id:11, icon:'💆', name:'Spa & Wellness Voucher',       points:12,   desc:'Full body spa session at partner spa', category:'Wellness' },
            { id:28, icon:'🧘', name:'Yoga / Meditation Classes',    points:6,    desc:'1-month online yoga class subscription', category:'Wellness' },
            { id:29, icon:'🏃', name:'Sports Kit Voucher',           points:10,   desc:'Sports shoes or apparel voucher', category:'Wellness' },
            { id:6,  icon:'📚', name:'Online Course Access',         points:5,    desc:'Udemy or Coursera premium course', category:'Learning' },
            { id:30, icon:'📖', name:'Book Bundle',                  points:3,    desc:'3 bestseller books of your choice delivered home', category:'Learning' },
            { id:31, icon:'🎓', name:'Certification Exam Fee',       points:20,   desc:'Reimburse one professional certification exam', category:'Learning' },
            { id:5,  icon:'🎬', name:'OTT Subscription (1 Month)',   points:5,    desc:'Netflix / Prime / Hotstar of your choice', category:'Entertainment' },
            { id:10, icon:'🎮', name:'Gaming Voucher',               points:10,   desc:'Steam or PlayStation Store credit', category:'Entertainment' },
            { id:32, icon:'🎭', name:'Movie / Event Tickets',        points:4,    desc:'BookMyShow voucher for 2 tickets', category:'Entertainment' },
            { id:33, icon:'🎵', name:'Music Streaming (3 Months)',   points:3,    desc:'Spotify or Apple Music subscription', category:'Entertainment' },
            { id:12, icon:'🎧', name:'Wireless Earbuds',             points:15,   desc:'boAt or JBL earbuds delivered to address', category:'Tech' },
            { id:15, icon:'⌚', name:'Smart Watch',                  points:30,   desc:'Noise or Fire-Boltt smartwatch', category:'Tech' },
            { id:16, icon:'💻', name:'Work From Home Kit',           points:25,   desc:'Ergonomic mouse, mousepad, and webcam', category:'Tech' },
            { id:34, icon:'📷', name:'Action Camera',                points:45,   desc:'GoPro-style action camera for adventures', category:'Tech' },
            { id:13, icon:'🏖️', name:'Extra Paid Leave Day',         points:20,   desc:'One additional paid leave day credited', category:'Recognition' },
            { id:17, icon:'🏆', name:'Trophy + Certificate of Merit',points:5,    desc:'Physical trophy and signed CEO certificate', category:'Recognition' },
            { id:19, icon:'💵', name:'Cash Redemption',              points:1,    desc:'1 point = ₹100 directly to your bank account', category:'Cash & Giving' },
            { id:20, icon:'🌱', name:'Donate to Charity',            points:1,    desc:'Donate ₹100 per point to company NGO partner', category:'Cash & Giving' }
        ];
        Storage.set('rewards', rewardsStore);
        localStorage.setItem('rewards_version', currentVersion);
    }
})();
