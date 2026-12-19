import { db, auth } from './firebase-config.js';
import { 
    collection, 
    onSnapshot, 
    query, 
    orderBy, 
    getDocs, 
    where, 
    limit,
    doc,
    getDoc,
    deleteDoc
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

// Page Protection
onAuthStateChanged(auth, async (user) => {
    if (!user) {
        window.location.href = "login.html";
        return;
    }

    try {
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
            const role = (userSnap.data().role || "").toLowerCase();
            if (role !== "admin") {
                alert("RESTRICTED AREA: Admin Clearance Required.");
                window.location.href = "dashboard.html";
                return;
            }
            
            document.getElementById('adminName').innerText = user.displayName || "Admin Alpha";
            document.getElementById('adminEmail').innerText = user.email;
            
            initAdminDashboard();
        }
    } catch (e) {
        console.error(e);
        window.location.href = "login.html";
    }
});

function initAdminDashboard() {
    listenToActivity();
    fetchInstructors();
    startClock();
}

// 1. Real-time Activity Feed
function listenToActivity() {
    const feed = document.getElementById('activityFeed');
    const q = query(collection(db, "activity_log"), orderBy("timestamp", "desc"), limit(50));

    onSnapshot(q, (snapshot) => {
        if (snapshot.empty) {
            feed.innerHTML = '<div class="empty-state">No activity records found.</div>';
            return;
        }

        feed.innerHTML = snapshot.docs.map(doc => {
            const log = doc.data();
            const time = log.timestamp?.toDate ? log.timestamp.toDate() : new Date(log.timestamp);
            
            return `
                <div class="activity-item">
                    <div style="display: flex; justify-content: space-between;">
                        <span class="log-author"><i class="fas fa-user-tie"></i> ${log.instructorName}</span>
                        <span style="font-size: 10px; color: #ff0000; font-weight: bold;">${log.action}</span>
                    </div>
                    <div class="log-action">${log.details}</div>
                    <div class="log-time">
                        <i class="far fa-clock"></i> ${time.toLocaleString()} 
                        <span style="margin-left: 10px; opacity: 0.5;">ID: ${log.instructorId.substring(0,8)}...</span>
                    </div>
                </div>
            `;
        }).join('');
    });
}

// 2. Instructor Management
async function fetchInstructors() {
    const list = document.getElementById('instructorList');
    try {
        const q = query(collection(db, "users"), where("role", "==", "Instructor"));
        const snap = await getDocs(q);
        
        if (snap.empty) {
            list.innerHTML = '<tr><td colspan="4" style="text-align: center;">No registered instructors found.</td></tr>';
            return;
        }

        list.innerHTML = snap.docs.map(doc => {
            const ins = doc.data();
            return `
                <tr>
                    <td>
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <div style="width: 30px; height: 30px; background: rgba(255,0,0,0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #ff0000;">
                                <i class="fas fa-chalkboard-teacher"></i>
                            </div>
                            <div>
                                <div style="color: #fff; font-weight: bold;">${ins.name}</div>
                                <div style="font-size: 10px; color: #666;">${ins.email}</div>
                            </div>
                        </div>
                    </td>
                    <td style="font-size: 11px; color: #aaa;">View Log</td>
                    <td><span class="badge" style="background: rgba(0,255,0,0.1); color: #00ff88; border: 1px solid rgba(0,255,0,0.2);">Active</span></td>
                    <td><span class="badge badge-red">Level 4</span></td>
                </tr>
            `;
        }).join('');
    } catch (e) {
        console.error(e);
        list.innerHTML = '<tr><td colspan="4" style="text-align: center; color: #ff0000;">Error fetching records.</td></tr>';
    }
}

// Navigation & UI
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = link.getAttribute('data-section');
        
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        
        document.querySelectorAll('.dash-section').forEach(s => s.classList.remove('active'));
        document.getElementById(`${target}Section`).classList.add('active');
    });
});

function startClock() {
    const clock = document.getElementById('clock');
    setInterval(() => {
        const now = new Date();
        clock.innerText = now.toLocaleTimeString([], { hour12: false }) + ' UTC';
    }, 1000);
}

document.getElementById('logoutBtn').onclick = async () => {
    await signOut(auth);
    window.location.href = "login.html";
};
