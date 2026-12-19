import { auth, db } from './firebase-config.js';
import { collection, addDoc, serverTimestamp, updateDoc, doc, arrayUnion, getDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

let currentUser = null;
let discountApplied = false;

// Dynamic Payment Page Logic
document.addEventListener("DOMContentLoaded", () => {
    // Parse URL Parameters
    const urlParams = new URLSearchParams(window.location.search);
    const type = urlParams.get('type') || 'Unknown Program';
    const item = urlParams.get('item') || 'DarkSpaceSecurity Program';
    const rawPrice = parseFloat(urlParams.get('price')) || 0;
    const originalPrice = parseFloat(urlParams.get('originalPrice')) || rawPrice;

    const promoToggleContainer = document.getElementById('promo-toggle-container');
    const applyOfferCheckbox = document.getElementById('applyOfferCheckbox');
    const typeEl = document.getElementById('display-type');
    const itemEl = document.getElementById('display-item');
    const subtotalEl = document.getElementById('display-subtotal');
    const taxEl = document.getElementById('display-tax');
    const totalEl = document.getElementById('display-total');
    const btnTotal = document.getElementById('btn-total');
    const rzpBtn = document.getElementById('rzp-button1');

    // Initial DOM Update
    if (typeEl) typeEl.textContent = type;
    if (itemEl) itemEl.textContent = item;

    // Formatter
    const formatCurrency = (amount) => {
        return '₹' + amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    // Helper to calculate and update UI
    const calculateTotals = () => {
        const TAX_RATE = 0.18; // 18% GST
        
        // Use checkbox state or default to true if checkbox is missing (safety)
        const shouldApply = applyOfferCheckbox ? applyOfferCheckbox.checked : true;
        
        let subtotal = rawPrice;
        
        // IF BUNDLE: Try Cart total first, fallback to URL price if cart is empty
        if (type === 'Bundle' && window.Cart) {
            const cartTotal = window.Cart.getTotal();
            if (cartTotal > 0) {
                subtotal = cartTotal;
                const cartItemsList = window.Cart.getItems();
                if (itemEl && cartItemsList.length > 0) {
                    itemEl.textContent = cartItemsList.map(i => i.name).join(' + ');
                }
            } else {
                // FALLBACK: Use URL price if cart is empty
                subtotal = rawPrice;
                if (itemEl) itemEl.textContent = "Administrative Adjustment";
            }
        }
        let savings = 0;
        let currentDiscountActive = false;
        
        // Reset dynamic UI rows
        document.querySelectorAll('.promo-applied, .original-price-row').forEach(el => el.remove());

        // EXCLUSION LOGIC: Campaign offer not applicable to Cyber Security Domain
        const restrictedKeywords = [
            "Cyber Security",
            "Cybersecurity",
            "Ethical Hacking",
            "Web Hacking",
            "Penetration Testing",
            "VAPT Services",
            "OWASP & OSINT",
            "Web Security Testing",
            "Vulnerability Assessment & Scanning",
            "Vulnerability Scanning"
        ];
        const isRestricted = restrictedKeywords.some(s => item.toLowerCase().includes(s.toLowerCase()));
        
        // Robust check for Bundles (Cart)
        let cartHasRestricted = false;
        if (type === 'Bundle' && window.Cart) {
            const items = window.Cart.getItems();
            cartHasRestricted = items.some(i => restrictedKeywords.some(s => i.name.toLowerCase().includes(s.toLowerCase())));
        }

        if (shouldApply && !isRestricted && !cartHasRestricted) {
            // Case 1: Campaign Bundle from Cart
            if (originalPrice > rawPrice) {
                savings = originalPrice - rawPrice;
                subtotal = rawPrice;
                currentDiscountActive = true;
            } 
            // Case 2: User has global offer eligibility (Dynamic %)
            else if (isDiscountedFromAuth) {
                const discPercent = parseFloat(activeDiscountPercent) || 10; // Fallback to 10 if error
                savings = subtotal * (discPercent / 100);
                subtotal = subtotal * (1 - (discPercent / 100));
                currentDiscountActive = true;
            }
        } else {
            // OPTED OUT or RESTRICTED: Use original price
            subtotal = originalPrice;
            currentDiscountActive = false;
            
            // If restricted, hide the toggle
            if (isRestricted && promoToggleContainer) {
                promoToggleContainer.style.display = 'none';
            }
        }

        discountApplied = currentDiscountActive; // Update global state
        
        if (currentDiscountActive) {
            const summaryBox = document.querySelector('.price-breakdown');
            const taxRow = document.getElementById('display-tax')?.parentElement;
            
            if (summaryBox && taxRow) {
                // Show Original Price Row
                if (originalPrice > rawPrice) {
                    const originalRow = document.createElement('div');
                    originalRow.className = 'summary-row original-price-row';
                    originalRow.style.color = '#666';
                    originalRow.style.fontSize = '12px';
                    originalRow.style.textDecoration = 'line-through';
                    originalRow.style.display = 'flex';
                    originalRow.style.justifyContent = 'space-between';
                    originalRow.style.marginBottom = '5px';
                    originalRow.innerHTML = `<span>Original Price</span> <span>${formatCurrency(originalPrice)}</span>`;
                    summaryBox.insertBefore(originalRow, summaryBox.firstChild);
                }

                // Show Promo Savings Row
                const promoRow = document.createElement('div');
                promoRow.className = 'summary-row promo-applied';
                promoRow.style.color = '#00ff88';
                promoRow.style.fontSize = '12px';
                promoRow.style.marginTop = '-5px';
                promoRow.style.marginBottom = '15px';
                promoRow.style.display = 'flex';
                promoRow.style.justifyContent = 'space-between';
                promoRow.innerHTML = `<span><i class="fas fa-tag"></i> Offer Savings</span> <span>- ${formatCurrency(savings)}</span>`;
                summaryBox.insertBefore(promoRow, taxRow);
            }
        }

        const tax = subtotal * TAX_RATE;
        const total = subtotal + tax;

        if (subtotalEl) subtotalEl.textContent = formatCurrency(subtotal);
        if (taxEl) taxEl.textContent = formatCurrency(tax);
        if (totalEl) totalEl.textContent = formatCurrency(total);
        
        if(btnTotal) btnTotal.textContent = formatCurrency(total);
        document.querySelectorAll('.upi-btn-total').forEach(el => el.textContent = formatCurrency(total));

        console.log("Calculation Debug:", { subtotal, tax, total });
        return total;
    };

    let isDiscountedFromAuth = false;
    let activeDiscountPercent = 10; // Default fallback

    // Toggle Listener
    if (applyOfferCheckbox) {
        applyOfferCheckbox.addEventListener('change', () => {
            calculateTotals();
        });
    }

    // Listen for cart updates to refresh pricing
    window.addEventListener('cartUpdated', () => {
        console.log("Cart update detected on payment page. Re-calculating...");
        calculateTotals();
    });

    // Check if user is logged in and has offer
    onAuthStateChanged(auth, async (user) => {
        const loader = document.getElementById('payment-loader');
        if (!user) {
            const redirectPath = encodeURIComponent(window.location.pathname + window.location.search);
            window.location.href = `login.html?redirect=${redirectPath}`;
        } else {
            currentUser = user;
            if (loader) loader.style.display = 'none';
            const mainContent = document.getElementById('payment-main-content');
            if (mainContent) {
                mainContent.style.opacity = '1';
                mainContent.style.pointerEvents = 'all';
            }

            // Check for Discount
            try {
                const userRef = doc(db, "users", user.uid);
                const userSnap = await getDoc(userRef);
                const userData = userSnap.data();
                
                // Expiry Check (7 Days)
                const oneWeekMs = 7 * 24 * 60 * 60 * 1000;
                const claimDate = userData?.offerClaimedAt?.seconds ? new Date(userData.offerClaimedAt.seconds * 1000) : null;
                const isExpired = claimDate && (Date.now() - claimDate.getTime() > oneWeekMs);
                const isRevoked = userData?.offerRevoked === true;

                if (userData && userData.enrolledThroughOffer && !userData.offerUsed && !isExpired && !isRevoked) {
                    isDiscountedFromAuth = true;
                    // Extract numeric percentage from string like "15%" or "10%"
                    if (userData.offerDiscount) {
                        activeDiscountPercent = parseInt(userData.offerDiscount.replace(/[^0-9]/g, '')) || 10;
                    }
                }

                // Show toggle if either campaign or global offer is available
                if (originalPrice > rawPrice || isDiscountedFromAuth) {
                    if (promoToggleContainer) promoToggleContainer.style.display = 'block';
                }

                calculateTotals();
            } catch (e) {
                console.error("Error checking discount:", e);
                calculateTotals();
            }
        }
    });

    // Razorpay Integration
    if (rzpBtn) {
        rzpBtn.addEventListener('click', async function(e) {
            e.preventDefault();
            const currentTotal = calculateTotals(discountApplied);

            rzpBtn.disabled = true;
            rzpBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';

            try {
                const orderResponse = await fetch('../api/create-order.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        amount: Math.round(currentTotal * 100),
                        currency: 'INR',
                        receipt: 'receipt_' + Date.now()
                    })
                });

                if (!orderResponse.ok) throw new Error('Failed to create order');
                const orderData = await orderResponse.json();
                
                var options = {
                    "key": orderData.key_id,
                    "amount": orderData.amount,
                    "currency": orderData.currency,
                    "name": "DarkSpaceSecurity",
                    "description": "Payment for " + item,
                    "image": "../images/logo.png",
                    "order_id": orderData.id, 
                    "handler": async function (response){
                        rzpBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Verifying...';
                        try {
                            const verifyResponse = await fetch('../api/verify-payment.php', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                    razorpay_order_id: response.razorpay_order_id,
                                    razorpay_payment_id: response.razorpay_payment_id,
                                    razorpay_signature: response.razorpay_signature
                                })
                            });

                            const verifyData = await verifyResponse.json();
                            if (verifyData.status !== 'success') {
                                const errorMsg = verifyData.error || 'Unknown error';
                                const debugInfo = verifyData.debug ? `\nReceived: ${verifyData.debug.received.substring(0,10)}...\nExpected: ${verifyData.debug.expected.substring(0,10)}...` : '';
                                throw new Error(`Payment verification failed: ${errorMsg}${debugInfo}`);
                            }                             
                            
                            const uid = currentUser.uid;
                            const email = currentUser.email;
                            const userRef = doc(db, "users", uid);
                            const userSnap = await getDoc(userRef);
                            const userData = userSnap.exists() ? userSnap.data() : {};

                            // Prepare Invoice Data FIRST
                            const invoiceData = {
                                paymentId: response.razorpay_payment_id,
                                date: new Date().toLocaleDateString(),
                                customerName: currentUser?.displayName || "Valued Customer",
                                customerEmail: currentUser?.email,
                                items: (type === 'Bundle' && window.Cart) ? window.Cart.getItems().map(i => ({ name: i.name, price: i.price })) : [{ name: item, price: rawPrice }],
                                subtotal: (type === 'Bundle' && window.Cart) ? window.Cart.getTotal() : rawPrice,
                                total: currentTotal
                            };

                            // Store record
                            await addDoc(collection(db, "payments"), {
                                payment_id: response.razorpay_payment_id,
                                order_id: response.razorpay_order_id,
                                user_id: uid,
                                user_email: email,
                                item_type: type,
                                item_name: type === 'Bundle' ? invoiceData.items.map(i => i.name).join(', ') : item,
                                amount_paid: currentTotal,
                                discount_applied: discountApplied,
                                status: "successful",
                                timestamp: serverTimestamp()
                            });

                            // Update User - Unpack Bundle if necessary
                            let enrollmentsToAdd = [];
                            
                            if (type === 'Bundle') {
                                enrollmentsToAdd = invoiceData.items.map(i => ({
                                    name: i.name,
                                    type: "Course/Service", // General type for bundled items
                                    date: new Date().toISOString(),
                                    progress: 0,
                                    status: "Active",
                                    formFilled: false,
                                    paidAmount: i.price // Split price per item if needed, currently using item price
                                }));
                            } else {
                                enrollmentsToAdd = [{
                                    name: item,
                                    type: type,
                                    date: new Date().toISOString(),
                                    progress: 0,
                                    status: "Active",
                                    formFilled: false,
                                    paidAmount: currentTotal
                                }];
                            }

                            const updateFields = {
                                enrolledCourses: arrayUnion(...enrollmentsToAdd),
                                paidAmount: (userData.paidAmount || 0) + currentTotal, // Total lifetime spend
                                lastPaymentId: response.razorpay_payment_id,
                                paymentStatus: "Verified"
                            };
                            if (discountApplied) updateFields.offerUsed = true;

                            await updateDoc(userRef, updateFields);

                            // Clear cart on success
                            if (window.Cart) window.Cart.clear();
                            
                            // Success UI
                            document.getElementById('payment-initial-state').style.display = 'none';
                            const successState = document.getElementById('payment-success-state');
                            if (successState) successState.style.display = 'block';

                            // Attach Invoice Download
                            const invBtn = document.getElementById('downloadInvoiceBtn');
                            if (invBtn) {
                                invBtn.onclick = () => generatePDFInvoice(invoiceData);
                            }

                        } catch (error) {
                            console.error("Payment Verification Handler Error:", error);
                            alert(error.message);
                            rzpBtn.disabled = false;
                        }
                    },
                    "prefill": {
                        "name": currentUser?.displayName || "Student",
                        "email": currentUser?.email || "",
                        "contact": ""
                    },
                    "theme": { "color": "#ff0000" },
                    "modal": {
                        "ondismiss": function() {
                            rzpBtn.disabled = false;
                            rzpBtn.innerHTML = '<i class="fa-solid fa-shield-halved"></i> Pay ' + formatCurrency(currentTotal);
                        }
                    }
                };
                
                const rzp1 = new Razorpay(options);
                rzp1.open();

            } catch (err) {
                alert(err.message);
                rzpBtn.disabled = false;
                rzpBtn.innerHTML = '<i class="fa-solid fa-shield-halved"></i> Pay ' + formatCurrency(currentTotal);
            }
        });
    }
});
// PDF Invoice Generator
function generatePDFInvoice(data) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Brand Header
    doc.setFillColor(5, 5, 5);
    doc.rect(0, 0, 210, 45, 'F');
    
    try {
        // Add Logo before text
        doc.addImage('../images/white-logo.png', 'PNG', 12, 10, 25, 25);
    } catch (e) {
        console.error("Logo failed to load for PDF:", e);
    }

    doc.setTextColor(255, 0, 0);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.text("DARK SPACE SECURITY", 40, 27);
    
    doc.setTextColor(200, 200, 200);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("Official Payment Receipt | Security Intelligence Division", 40, 35);
    
    // Invoice Details
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("INVOICE TO:", 15, 60);
    doc.setFont("helvetica", "normal");
    doc.text(data.customerName || "Operative", 15, 68);
    doc.text(data.customerEmail || "N/A", 15, 74);
    
    doc.setFont("helvetica", "bold");
    doc.text("PAYMENT INFO:", 135, 60);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Receipt ID: ${data.paymentId}`, 135, 68);
    doc.text(`Date: ${data.date}`, 135, 74);
    
    // Table Header
    doc.setFillColor(20, 20, 20);
    doc.rect(15, 90, 180, 10, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.text("Item Description", 20, 97);
    doc.text("Amount (INR)", 160, 97);
    
    // Table Body
    let y = 107;
    doc.setTextColor(0, 0, 0);
    data.items.forEach(item => {
        doc.setFont("helvetica", "normal");
        doc.text(item.name, 20, y);
        doc.text(item.price.toFixed(2), 160, y);
        y += 10;
    });
    
    // Totals Section
    y += 5;
    doc.setDrawColor(200, 200, 200);
    doc.line(15, y, 195, y);
    y += 12;
    
    doc.setFontSize(11);
    doc.text("Subtotal:", 125, y);
    doc.text(`INR ${data.subtotal.toFixed(2)}`, 160, y);
    
    y += 10;
    doc.text("Tax (18% GST):", 125, y);
    doc.text(`INR ${(data.total - data.subtotal).toFixed(2)}`, 160, y);
    
    y += 15;
    doc.setFillColor(255, 0, 0);
    doc.rect(120, y - 8, 75, 12, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("GRAND TOTAL:", 125, y);
    doc.text(`INR ${data.total.toFixed(2)}`, 160, y);
    
    // Footer
    doc.setTextColor(150, 150, 150);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text("This is a computer-generated receipt issued by DarkSpaceSecurity Systems.", 105, 275, { align: "center" });
    doc.text("Thank you for your investment in security intelligence. Stay vigilant.", 105, 282, { align: "center" });
    
    doc.save(`DSS_Invoice_${data.paymentId}.pdf`);
}
