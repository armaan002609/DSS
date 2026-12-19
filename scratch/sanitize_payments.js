
import { db } from './website/firebase-config.js';
import { collection, getDocs, doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

async function sanitizeData() {
    console.log("Starting data sanitization...");
    const usersSnapshot = await getDocs(collection(db, "users"));
    let count = 0;

    for (const userDoc of usersSnapshot.docs) {
        const data = userDoc.data();
        // If they have a paidAmount but no Razorpay ID, they are likely false payments
        if (data.paidAmount > 0 && !data.lastPaymentId) {
            console.log(`Resetting user: ${data.name || userDoc.id}`);
            const userRef = doc(db, "users", userDoc.id);
            
            const updates = {
                paidAmount: 0,
                paymentStatus: "Pending"
            };

            // Also clear it inside enrolledCourses
            if (data.enrolledCourses && data.enrolledCourses.length > 0) {
                const updatedCourses = [...data.enrolledCourses];
                updatedCourses[0].paidAmount = 0;
                updates.enrolledCourses = updatedCourses;
            }

            await updateDoc(userRef, updates);
            count++;
        }
    }
    console.log(`Sanitization complete. Fixed ${count} users.`);
}

sanitizeData();
