import { auth, db } from './firebase-config.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, getDoc, updateDoc, increment, serverTimestamp, arrayUnion } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

let currentOffer = null;

const checkOffer = async () => {
    // EXCLUSION LOGIC: Do not show offer on these specific pages
    const restrictedKeywords = [
        'penetration-testing',
        'vapt-services',
        'owasp-osint',
        'web-security-testing',
        'vulnerability-scanning',
        'cybersecurity-internship',
        'cyber-security',
        'ethical-hacking',
        'web-hacking'
    ];
    
    const path = window.location.pathname.toLowerCase();
    const isRestricted = restrictedKeywords.some(keyword => path.includes(keyword.toLowerCase()));

    if (isRestricted) {
        console.log("Campaign offer restricted on this page.");
        return;
    }

    try {
        const offerRef = doc(db, "system_settings", "current_offer");
        const offerSnap = await getDoc(offerRef);

        if (offerSnap.exists() && offerSnap.data().active) {
            currentOffer = offerSnap.data();
            initOfferUI();
        }
    } catch (err) {
        console.error("Error fetching offer:", err);
    }
};

const initOfferUI = () => {
    onAuthStateChanged(auth, async (user) => {
        if (user) {
            try {
                const userRef = doc(db, "users", user.uid);
                const userSnap = await getDoc(userRef);
                const userData = userSnap.data();

                if (userData) {
                    const claimedOffers = userData.claimedOffers || [];
                    const currentId = currentOffer.id || 'legacy';
                    
                    // If user already claimed THIS SPECIFIC ID in DB, hide permanently
                    if (claimedOffers.includes(currentId)) return;
                    
                    // Expiry/Revocation check
                    const claimDate = userData.offerClaimedAt?.seconds ? new Date(userData.offerClaimedAt.seconds * 1000) : null;
                    const oneWeekMs = 7 * 24 * 60 * 60 * 1000;
                    const isExpired = claimDate && (Date.now() - claimDate.getTime() > oneWeekMs);
                    const isRevoked = userData.offerRevoked === true;
                    
                    // Show popup if they don't have an active, valid offer already in progress
                    // But if it's revoked or expired, they are eligible for the NEW one
                    if (userData.enrolledThroughOffer && !isExpired && !isRevoked) {
                        return;
                    }
                }
            } catch (e) { console.error(e); }

            // PERSISTENCE LOGIC: Always show on home page until claimed.
            // On other pages, respect the session dismissal.
            const path = window.location.pathname.toLowerCase();
            const isHomePage = path.endsWith('/') || path.endsWith('/index.html') || path === '';

            if (isHomePage || !sessionStorage.getItem('offerDismissed')) {
                showOfferPopup();
            }
        } else {
            showFloatingWidget();
        }
    });
};

const showFloatingWidget = () => {
    if (document.querySelector('.offer-float-widget')) return;
    const widget = document.createElement('div');
    widget.className = 'offer-float-widget';
    widget.innerHTML = `<i class="fas fa-gift"></i><span class="offer-badge">HOT</span>`;
    widget.onclick = () => { window.location.href = 'website/signup.html?ref=offer'; };
    document.body.appendChild(widget);
};

const showOfferPopup = () => {
    const currentId = currentOffer.id || 'legacy';
    const overlay = document.createElement('div');
    overlay.className = 'offer-overlay';
    overlay.innerHTML = `
        <div class="offer-modal">
            <span class="offer-close">&times;</span>
            <div class="offer-header">
                <span class="offer-tag">${currentOffer.batchInfo || 'Limited Offer'}</span>
                <h2>${currentOffer.title || 'Special Intelligence Campaign'}</h2>
                <div class="offer-price-row"><span>${currentOffer.price.startsWith('Starting') ? currentOffer.price : 'Starting at just ' + currentOffer.price}</span></div>
                <p class="offer-desc">${currentOffer.description || ''}</p>
            </div>
            
            <div class="offer-stats-grid">
                <div class="offer-stat">
                    <span class="offer-stat-val">${currentOffer.stat1 || '13+'}</span>
                    <span class="offer-stat-lbl">${currentOffer.stat1Label || 'Courses'}</span>
                </div>
                <div class="offer-stat">
                    <span class="offer-stat-val">${currentOffer.stat2 || '30-180'}</span>
                    <span class="offer-stat-lbl">${currentOffer.stat2Label || 'Days'}</span>
                </div>
                <div class="offer-stat">
                    <span class="offer-stat-val">${currentOffer.stat3 || 'Special'}</span>
                    <span class="offer-stat-lbl">${currentOffer.stat3Label || 'Off'}</span>
                </div>
            </div>

            <div class="offer-content">
                <div class="offer-deadline-box">
                    <p>Campaign Deadline: <strong>${currentOffer.deadline || 'Limited Time'}</strong></p>
                </div>
                <a href="#" class="offer-cta" id="claimOfferBtn">Enroll now — claim your seat</a>
                <div class="offer-contact">
                    Operations: <a href="tel:${currentOffer.phone?.replace(/-/g, '') || '916283148581'}">${currentOffer.phone || '+91-62831-48581'}</a>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);
    setTimeout(() => overlay.classList.add('active'), 10);

    overlay.querySelector('.offer-close').onclick = () => {
        overlay.classList.remove('active');
        
        // Only set dismissal flag if NOT on the home page.
        // This ensures the popup returns "every time" they move to the home page.
        const path = window.location.pathname.toLowerCase();
        const isHomePage = path.endsWith('/') || path.endsWith('/index.html') || path === '';
        
        if (!isHomePage) {
            sessionStorage.setItem('offerDismissed', 'true');
        }
        
        setTimeout(() => overlay.remove(), 400);
    };

    overlay.querySelector('#claimOfferBtn').onclick = async (e) => {
        e.preventDefault();
        const user = auth.currentUser;
        if (user) {
            try {
                const orig = currentOffer.originalPrice || 11999;
                const discPrice = parseFloat(currentOffer.price?.toString().replace(/[^0-9.]/g, '')) || 7999;
                const savingsAmount = orig - discPrice;
                const percent = Math.round((savingsAmount / orig) * 100);
                const percentDisplay = currentOffer.stat3?.includes('%') ? currentOffer.stat3 : `${percent}%`;

                await updateDoc(doc(db, "users", user.uid), {
                    enrolledThroughOffer: true,
                    offerId: currentId,
                    offerDiscount: percentDisplay,
                    offerDiscountAmount: savingsAmount,
                    offerClaimedAt: serverTimestamp(),
                    offerRevoked: false,
                    claimedOffers: arrayUnion(currentId)
                });
                
                await updateDoc(doc(db, "system_settings", "current_offer"), { enrolledCount: increment(1) });

                alert("OFFER CLAIMED! Discount will be applied at checkout.");
                overlay.remove();
                
                const triggerAddToCart = () => {
                    if (window.addToCartUI) {
                        window.addToCartUI(null, 'Professional Tech Program', discPrice, 'Bundle', 'promo_bundle', orig);
                    } else { setTimeout(triggerAddToCart, 500); }
                };
                triggerAddToCart();
            } catch (err) { console.error(err); alert("Claim failed. Please try again."); }
        } else { window.location.href = 'website/signup.html?ref=offer'; }
    };
};

checkOffer();
