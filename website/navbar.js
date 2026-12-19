// Reusable Navbar Component API
(function() {
    // New logic for reorganized structure
    const path = window.location.pathname;
    let prefix = '';      // Path to reach root directory (images, style.css)
    let pagesPrefix = ''; // Path to reach pages inside 'website/' folder

    // Improved logic for reorganized structure (works with or without 'website/' in URL)
    const isWebsiteDir = path.includes('/website/') || path.includes('/website');
    
    if (isWebsiteDir) {
        // We are inside the 'website/' directory or a virtual path mapping to it
        const contentPath = path.includes('/website/') ? path.split('/website/')[1] : path.split('/website')[1] || '';
        const parts = contentPath.split('/').filter(p => p !== '' && !p.endsWith('.html'));
        
        if (parts.length >= 1) {
            // Inside a subdirectory like website/courses/ or website/services/
            prefix = '../../';
            pagesPrefix = '../';
        } else {
            // Inside website/ root level (like website/courses.html)
            prefix = '../';
            pagesPrefix = '';
        }
    } else {
        // We are in the root (index.html)
        prefix = '';
        pagesPrefix = 'website/';
    }

    const navbarHTML = `
    <header class="navbar">
        <div class="nav-container">

          <!-- LEFT: LOGO -->
          <a href="${prefix}index.html" style="text-decoration: none;">
            <div class="logo">
              <img src="${prefix}images/white-logo.png" alt="DSS Logo" style="height: 2.2em; width: auto; object-fit: contain;">
              <span>DarkSpa<span style="color:#ff0000;">ceSecurity</span></span>
            </div>
          </a>

          <!-- CENTER: MENU -->
          <nav class="nav-center" id="navMenu">
            <a href="${prefix}index.html">Home</a>
            <span class="divider"></span>
            <div class="nav-item has-mega">
              <a href="#">Services</a>

              <!-- MEGA DROPDOWN -->
              <div class="mega-dropdown">
                <div class="dropdown-arrow"></div>

                <div class="dropdown-content">
                  <div class="dropdown-grid services-grid">

                    <!-- COLUMN 1: CYBER SECURITY -->
                    <div class="dropdown-column">
                      <span class="column-label">CYBER SECURITY</span>

                      <div class="service-item">
                        <div class="item-head">
                          <i class="fas fa-user-secret"></i>
                          <a href="${pagesPrefix}services/penetration-testing.html" class="clickable-heading"><h3>Penetration Testing</h3></a>
                        </div>
                        <p>Web, Mobile, Network pentesting solutions</p>
                      </div>

                      <div class="service-item">
                        <div class="item-head">
                          <i class="fas fa-shield-virus"></i>
                          <a href="${pagesPrefix}services/vapt-services.html" class="clickable-heading"><h3>VAPT Services</h3></a>
                        </div>
                        <p>Security audits for businesses</p>
                      </div>

                      <div class="service-item">
                        <div class="item-head">
                          <i class="fas fa-bug"></i>
                          <a href="${pagesPrefix}services/owasp-osint.html" class="clickable-heading"><h3>OWASP/OSINT</h3></a>
                        </div>
                        <p>Open-source security framework and intelligence gathering</p>
                      </div>

                      <div class="service-item">
                        <div class="item-head">
                          <i class="fas fa-globe"></i>
                          <a href="${pagesPrefix}services/web-security-testing.html" class="clickable-heading"><h3>Web Security Testing</h3></a>
                        </div>
                        <p>Finding and fixing weaknesses in websites</p>
                      </div>

                      <div class="service-item">
                        <div class="item-head">
                          <i class="fas fa-search"></i>
                          <a href="${pagesPrefix}services/vulnerability-scanning.html" class="clickable-heading"><h3>Vulnerability Assessment & Scanning</h3></a>
                        </div>
                        <p>Identifying security gaps</p>
                      </div>
                    </div>

                    <!-- COLUMN 2: DEVELOPMENT -->
                    <div class="dropdown-column">
                      <span class="column-label">DEVELOPMENT</span>

                      <div class="service-item">
                        <div class="item-head">
                          <i class="fas fa-code"></i>
                          <a href="${pagesPrefix}services/web-development.html" class="clickable-heading"><h3>Web Development</h3></a>
                        </div>
                        <p>Custom websites and dashboards</p>
                      </div>

                      <div class="service-item">
                        <div class="item-head">
                          <i class="fas fa-mobile-screen"></i>
                          <a href="${pagesPrefix}services/mobile-app-dev.html" class="clickable-heading"><h3>Mobile App Development</h3></a>
                        </div>
                        <p>Android / iOS apps</p>
                      </div>

                      <div class="service-item">
                        <div class="item-head">
                          <i class="fas fa-server"></i>
                          <a href="${pagesPrefix}services/hosting-services.html" class="clickable-heading"><h3>Hosting</h3></a>
                        </div>
                        <p>Online website storage space</p>
                      </div>

                      <div class="service-item">
                        <div class="item-head">
                          <i class="fas fa-bullhorn"></i>
                          <a href="${pagesPrefix}services/digital-marketing.html" class="clickable-heading"><h3>Digital Marketing</h3></a>
                        </div>
                        <p>Internet-based marketing strategies</p>
                      </div>

                      <div class="service-item">
                        <div class="item-head">
                          <i class="fas fa-pen-ruler"></i>
                          <a href="${pagesPrefix}services/uiux-services.html" class="clickable-heading"><h3>Graphic & UI/UX Services</h3></a>
                        </div>
                        <p>Engaging graphics and interfaces</p>
                      </div>
                    </div>

                    <!-- COLUMN 3: CONSULTING -->
                    <div class="dropdown-column">
                      <span class="column-label">CONSULTING</span>

                      <div class="service-item">
                        <div class="item-head">
                          <i class="fas fa-book"></i>
                          <a href="${pagesPrefix}services/it-consulting.html" class="clickable-heading"><h3>IT Consulting</h3></a>
                        </div>
                        <p>Digital transformation for companies</p>
                      </div>

                      <div class="service-item">
                        <div class="item-head">
                          <i class="fas fa-cloud"></i>
                          <a href="${pagesPrefix}services/cloud-services.html" class="clickable-heading"><h3>Cloud</h3></a>
                        </div>
                        <p>AWS, Azure</p>
                      </div>

                      <div class="service-item">
                        <div class="item-head">
                          <i class="fas fa-gear"></i>
                          <a href="${pagesPrefix}services/devops-services.html" class="clickable-heading"><h3>DevOps Services</h3></a>
                        </div>
                        <p>CI/CD & automation</p>
                      </div>

                      <div class="service-item">
                        <div class="item-head">
                          <i class="fas fa-brain"></i>
                          <a href="${pagesPrefix}services/ai-services.html" class="clickable-heading"><h3>AI-Based Services</h3></a>
                        </div>
                        <p>AI-powered digital automation</p>
                      </div>

                      <div class="service-item">
                        <div class="item-head">
                          <i class="fas fa-shield"></i>
                          <a href="${pagesPrefix}services/digital-security.html" class="clickable-heading"><h3>Digital Security Based Services</h3></a>
                        </div>
                        <p>Secure digital safeguarding</p>
                      </div>

                      <div class="service-item">
                        <div class="item-head">
                          <i class="fas fa-graduation-cap"></i>
                          <a href="${pagesPrefix}services/academic-writing.html" class="clickable-heading"><h3>Academic Writing</h3></a>
                        </div>
                        <p>Research, Thesis & Paper Writing</p>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            </div>

            <span class="divider"></span>
            <div class="nav-item has-mega">
              <a href="#">Internship</a>

              <!-- MEGA DROPDOWN -->
              <div class="mega-dropdown">
                <div class="dropdown-arrow"></div>

                <div class="dropdown-content">
                  <div class="dropdown-grid internship-grid">

                    <!-- COLUMN 1: DURATION -->
                    <div class="dropdown-column">
                      <span class="column-label">DURATION</span>

                      <div class="intern-item">
                        <div class="item-head">
                          <i class="fas fa-clock"></i>
                          <a href="${pagesPrefix}internships/4-weeks-internship.html" class="clickable-heading"><h3>4 Weeks</h3></a>
                        </div>
                        <p>Beginner-friendly internship</p>
                      </div>

                      <div class="intern-item">
                        <div class="item-head">
                          <i class="fas fa-clock"></i>
                          <a href="${pagesPrefix}internships/8-weeks-internship.html" class="clickable-heading"><h3>8 Weeks</h3></a>
                        </div>
                        <p>Project-based learning</p>
                      </div>

                      <div class="intern-item">
                        <div class="item-head">
                          <i class="fas fa-clock"></i>
                          <a href="${pagesPrefix}internships/12-weeks-internship.html" class="clickable-heading"><h3>12 Weeks</h3></a>
                        </div>
                        <p>Skill-focused professional track</p>
                      </div>

                      <div class="intern-item">
                        <div class="item-head">
                          <i class="fas fa-clock"></i>
                          <a href="${pagesPrefix}internships/24-weeks-internship.html" class="clickable-heading"><h3>24 Weeks</h3></a>
                        </div>
                        <p>Advanced internship + real projects</p>
                      </div>
                    </div>

                    <!-- COLUMN 2: DOMAINS -->
                    <div class="dropdown-column">
                      <span class="column-label">DOMAINS</span>

                      <div class="intern-item">
                        <div class="item-head">
                          <i class="fas fa-shield"></i>
                          <a href="${pagesPrefix}internships/cybersecurity-internship.html" class="clickable-heading"><h3>Cyber Security</h3></a>
                        </div>
                        <p>Red team + blue team exposure</p>
                      </div>

                      <div class="intern-item">
                        <div class="item-head">
                          <i class="fas fa-code"></i>
                          <a href="${pagesPrefix}internships/fullstack-internship.html" class="clickable-heading"><h3>Full Stack Development</h3></a>
                        </div>
                        <p>Frontend + Backend + Hosting</p>
                      </div>

                      <div class="intern-item">
                        <div class="item-head">
                          <i class="fas fa-brain"></i>
                          <a href="${pagesPrefix}internships/ai-ml-internship.html" class="clickable-heading"><h3>AI / ML Intern</h3></a>
                        </div>
                        <p>Machine learning + projects</p>
                      </div>
                    </div>

                    <!-- COLUMN 3: BENEFITS -->
                    <div class="dropdown-column">
                      <span class="column-label">BENEFITS</span>

                      <div class="intern-item">
                        <div class="item-head">
                          <i class="fas fa-award"></i>
                          <a href="${pagesPrefix}internships/internship-certificate.html" class="clickable-heading"><h3>Certificate</h3></a>
                        </div>
                        <p>Govt + ISO recognised</p>
                      </div>

                      <div class="intern-item">
                        <div class="item-head">
                          <i class="fas fa-laptop-code"></i>
                          <a href="${pagesPrefix}internships/live-projects.html" class="clickable-heading"><h3>Live Projects</h3></a>
                        </div>
                        <p>Work on industry tasks</p>
                      </div>

                      <div class="intern-item">
                        <div class="item-head">
                          <i class="fas fa-briefcase"></i>
                          <a href="${pagesPrefix}internships/placement-assistance.html" class="clickable-heading"><h3>Placement Assistance</h3></a>
                        </div>
                        <p>Resume + interview prep</p>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            </div>

            <span class="divider"></span>

            <div class="nav-item has-mega">
              <a href="#">Courses</a>

              <!-- MEGA DROPDOWN -->
              <div class="mega-dropdown">
                <div class="dropdown-arrow"></div>

                <div class="dropdown-content">
                  <div class="dropdown-grid courses-grid">

                    <!-- COLUMN 1: WEB & SOFTWARE -->
                    <div class="dropdown-column">
                      <span class="column-label">WEB & SOFTWARE</span>

                      <div class="course-item">
                        <div class="item-head">
                          <i class="fas fa-code"></i>
                          <a href="${pagesPrefix}courses/full-stack-development.html" class="clickable-heading"><h3>Full Stack Development</h3></a>
                        </div>
                        <p>MERN + Deployment + Projects</p>
                      </div>

                      <div class="course-item">
                        <div class="item-head">
                          <i class="fas fa-mug-hot"></i>
                          <a href="${pagesPrefix}courses/java-development.html" class="clickable-heading"><h3>Java (Core + Adv + JSP)</h3></a>
                        </div>
                        <p>Build enterprise applications</p>
                      </div>

                      <div class="course-item">
                        <div class="item-head">
                          <i class="fas fa-pen-ruler"></i>
                          <a href="${pagesPrefix}courses/ui-ux-design.html" class="clickable-heading"><h3>UI/UX</h3></a>
                        </div>
                        <p>Engaging graphics and interfaces</p>
                      </div>

                      <div class="course-item">
                        <div class="item-head">
                          <i class="fas fa-mobile-alt"></i>
                          <a href="${pagesPrefix}courses/mobile-app-dev.html" class="clickable-heading"><h3>Mobile App Development</h3></a>
                        </div>
                        <p>Applications for Android & iOS</p>
                      </div>
                    </div>

                    <!-- COLUMN 2: CYBER SECURITY -->
                    <div class="dropdown-column">
                      <span class="column-label">CYBER SECURITY</span>

                      <div class="course-item">
                        <div class="item-head">
                          <i class="fa fa-shield-halved mega-icon"></i>
                          <a href="${pagesPrefix}courses/cyber-security.html" class="clickable-heading"><h3>Cyber Security</h3></a>
                        </div>
                        <p>Defensive + Offensive + Tools</p>
                      </div>

                      <div class="course-item">
                        <div class="item-head">
                          <i class="fa fa-bug mega-icon"></i>
                          <a href="${pagesPrefix}courses/ethical-hacking.html" class="clickable-heading"><h3>Ethical Hacking</h3></a>
                        </div>
                        <p>Practical vulnerability testing</p>
                      </div>

                      <div class="course-item">
                        <div class="item-head">
                          <i class="fa fa-globe"></i>
                          <a href="${pagesPrefix}courses/web-hacking.html" class="clickable-heading"><h3>Web Hacking</h3></a>
                        </div>
                        <p>Practical vulnerability testing</p>
                      </div>
                    </div>

                    <!-- COLUMN 3: DATA & AI -->
                    <div class="dropdown-column">
                      <span class="column-label">DATA & AI</span>

                      <div class="course-item">
                        <div class="item-head">
                          <i class="fas fa-brain"></i>
                          <a href="${pagesPrefix}courses/artificial-intelligence.html" class="clickable-heading"><h3>Artificial Intelligence</h3></a>
                        </div>
                        <p>ML + AI + Neural Networks</p>
                      </div>

                      <div class="course-item">
                        <div class="item-head">
                          <i class="fas fa-chart-line"></i>
                          <a href="${pagesPrefix}courses/data-analyst.html" class="clickable-heading"><h3>Data Analyst</h3></a>
                        </div>
                        <p>Excel, SQL, Power BI, Python</p>
                      </div>

                      <div class="course-item">
                        <div class="item-head">
                          <i class="fas fa-robot"></i>
                          <a href="${pagesPrefix}courses/generative-ai.html" class="clickable-heading"><h3>Generative AI</h3></a>
                        </div>
                        <p>AI-powered content creation</p>
                      </div>

                      <div class="course-item">
                        <div class="item-head">
                          <i class="fas fa-database"></i>
                          <a href="${pagesPrefix}courses/data-science.html" class="clickable-heading"><h3>Data Science</h3></a>
                        </div>
                        <p>Data-driven decision making</p>
                      </div>

                      <div class="course-item">
                        <div class="item-head">
                          <i class="fa-brands fa-python mega-icon"></i>
                          <a href="${pagesPrefix}courses/python-ai-dl.html" class="clickable-heading"><h3>Python with AI & DL</h3></a>
                        </div>
                        <p>AI-powered with deep learning</p>
                      </div>

                      <div class="course-item">
                        <div class="item-head">
                          <i class="fas fa-code"></i>
                          <a href="${pagesPrefix}courses/python-ai-ml.html" class="clickable-heading"><h3>Python with AI & ML</h3></a>
                        </div>
                        <p>AI-powered with machine learning</p>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            </div>

            <span class="divider"></span>

            <div class="nav-item has-mega">
              <a href="#">Resources</a>

              <!-- MEGA DROPDOWN -->
              <div class="mega-dropdown">
                <div class="dropdown-arrow"></div>

                <div class="dropdown-content">
                  <div class="dropdown-grid resources-grid">

                    <!-- COLUMN 1: COMPANY -->
                    <div class="dropdown-column">
                      <span class="column-label">COMPANY</span>

                      <div class="resource-item">
                        <div class="item-head">
                          <i class="fas fa-building"></i>
                          <a href="${pagesPrefix}resources/who-we-are.html" class="clickable-heading"><h3>Who We Are</h3></a>
                        </div>
                        <p>Learn about DSS vision and mission</p>
                      </div>
                      <div class="resource-item">
                        <div class="item-head">
                          <i class="fas fa-users"></i>
                          <a href="${pagesPrefix}resources/team.html" class="clickable-heading"><h3>Our Team</h3></a>
                        </div>
                        <p>Meet our cybersecurity & development experts</p>
                      </div>

                      <div class="resource-item">
                        <div class="item-head">
                          <i class="fas fa-user-graduate"></i>
                          <a href="${pagesPrefix}resources/campus-ambassador.html" class="clickable-heading"><h3>Campus Ambassador</h3></a>
                        </div>
                        <p>Join our student ambassador program</p>
                      </div>
                    </div>

                    <!-- COLUMN 2: LEGAL -->
                    <div class="dropdown-column">
                      <span class="column-label">LEGAL</span>

                      <div class="resource-item">
                        <div class="item-head">
                          <i class="fas fa-file-contract"></i>
                          <a href="${pagesPrefix}resources/terms-condition.html" class="clickable-heading"><h3>Terms & Conditions</h3></a>
                        </div>
                        <p>User agreement & policies</p>
                      </div>

                      <div class="resource-item">
                        <div class="item-head">
                          <i class="fas fa-shield-halved"></i>
                          <a href="${pagesPrefix}resources/privacy-policy.html" class="clickable-heading"><h3>Privacy Policy</h3></a>
                        </div>
                        <p>How we protect your data and privacy</p>
                      </div>
                    </div>

                    <!-- COLUMN 3: COMMUNITY -->
                    <div class="dropdown-column">
                      <span class="column-label">COMMUNITY</span>

                      <div class="resource-item">
                        <div class="item-head">
                          <i class="fas fa-bullhorn"></i>
                          <a href="${pagesPrefix}resources/blogs.html" class="clickable-heading"><h3>Blogs</h3></a>
                        </div>
                        <p>Latest updates & events</p>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            </div>

            <!-- Mobile Only Actions -->
            <div class="mobile-actions">
              <a href="${pagesPrefix}login.html" class="login">Log in</a>
              <a href="${pagesPrefix}signup.html" class="signup">Sign up</a>
              <a href="${pagesPrefix}contact.html" class="demo">Contact Us</a>
            </div>
          </nav>

          <!-- RIGHT: ACTIONS -->
          <div class="nav-actions">
            <!-- CART ICON -->
            <div class="cart-trigger" id="cartTrigger" style="position: relative; margin-right: 15px; cursor: pointer; color: #fff; font-size: 1.2rem;">
              <i class="fas fa-shopping-cart"></i>
              <span id="cartCountBadge" style="display:none; position: absolute; top: -8px; right: -8px; background: #ff0000; color: #fff; font-size: 10px; font-weight: bold; width: 18px; height: 18px; border-radius: 50%; align-items: center; justify-content: center;">0</span>
            </div>

            <a href="${pagesPrefix}login.html" class="login">Log in</a>
            <span class="divider"></span>
            <a href="${pagesPrefix}signup.html" class="signup">Sign up</a>
            <a href="${pagesPrefix}contact.html" class="demo">Contact Us</a>

            <!-- HAMBURGER -->
            <div class="hamburger" onclick="toggleMenu()">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>

        </div>
      </header>

      <!-- SIDE CART DRAWER -->
      <div id="cartDrawer" class="cart-drawer">
        <div class="cart-drawer-content">
          <div class="cart-header">
            <h3><i class="fas fa-shopping-cart"></i> Your Cart</h3>
            <span class="close-cart" id="closeCart">&times;</span>
          </div>
          <div id="cartItemsList" class="cart-items-list">
            <!-- Items injected here -->
            <div class="empty-cart">Your cart is empty</div>
          </div>
          <div class="cart-footer">
            <div class="cart-total">
              <span>Total Amount:</span>
              <span id="cartTotalValue">₹0.00</span>
            </div>
            <p style="font-size: 10px; color: #666; margin-bottom: 15px;">Taxes calculated at checkout</p>
            <button id="checkoutBtn" class="checkout-btn" disabled>Proceed to Checkout</button>
          </div>
        </div>
      </div>
      <div id="cartOverlay" class="cart-overlay"></div>
    `;

    document.write(navbarHTML);

    // Inject Scripts
    const scripts = ['cart.js', 'auth.js'];
    scripts.forEach(s => {
        const script = document.createElement('script');
        script.type = (s === 'auth.js') ? 'module' : 'text/javascript';
        script.src = pagesPrefix + s;
        document.head.appendChild(script);
    });

    // Cart Logic
    window.addEventListener('load', () => {
        const badge = document.getElementById('cartCountBadge');
        const trigger = document.getElementById('cartTrigger');
        const drawer = document.getElementById('cartDrawer');
        const overlay = document.getElementById('cartOverlay');
        const closeBtn = document.getElementById('closeCart');
        const list = document.getElementById('cartItemsList');
        const totalVal = document.getElementById('cartTotalValue');
        const checkoutBtn = document.getElementById('checkoutBtn');

        const updateUI = () => {
            if (typeof Cart === 'undefined') return;
            const count = Cart.getCount();
            if (count > 0) {
                badge.style.display = 'flex';
                badge.innerText = count;
                checkoutBtn.disabled = false;
            } else {
                badge.style.display = 'none';
                checkoutBtn.disabled = true;
            }

            const items = Cart.getItems();
            if (items.length === 0) {
                list.innerHTML = '<div class="empty-cart">Your cart is empty</div>';
                totalVal.innerText = '₹0.00';
            } else {
                list.innerHTML = items.map(item => {
                    const hasDiscount = item.originalPrice && item.originalPrice > item.price;
                    return `
                        <div class="cart-item">
                            <div class="item-info">
                                <h4>${item.name}</h4>
                                <span class="item-type">${item.type}</span>
                                <div class="price-container" style="display: flex; align-items: center; gap: 8px;">
                                    ${hasDiscount ? `<span class="original-price" style="text-decoration: line-through; color: #666; font-size: 12px;">₹${item.originalPrice.toLocaleString('en-IN')}</span>` : ''}
                                    <span class="item-price">₹${item.price.toLocaleString('en-IN')}</span>
                                    ${hasDiscount ? `<span class="offer-applied-badge" style="background: #ff0000; color: #fff; font-size: 8px; padding: 2px 5px; border-radius: 4px; margin-left: 8px; font-weight: bold; text-transform: uppercase;">Offer Applied</span>` : ''}
                                </div>
                            </div>
                            <i class="fas fa-trash remove-item" onclick="Cart.remove('${item.id}')"></i>
                        </div>
                    `;
                }).join('');
                const total = Cart.getTotal();
                const totalOriginal = items.reduce((sum, item) => sum + (item.originalPrice || item.price), 0);
                const savings = totalOriginal - total;

                totalVal.innerText = '₹' + total.toLocaleString('en-IN', { minimumFractionDigits: 2 });
                
                // Display Savings
                const footer = document.querySelector('.cart-footer');
                let savingsEl = document.getElementById('cartSavingsLine');
                if (savings > 0) {
                    if (!savingsEl) {
                        savingsEl = document.createElement('div');
                        savingsEl.id = 'cartSavingsLine';
                        savingsEl.style.display = 'flex';
                        savingsEl.style.justifyContent = 'space-between';
                        savingsEl.style.color = '#ff0000';
                        savingsEl.style.fontSize = '13px';
                        savingsEl.style.fontWeight = '600';
                        savingsEl.style.marginBottom = '10px';
                        footer.insertBefore(savingsEl, footer.firstChild);
                    }
                    savingsEl.innerHTML = `<span>Total Savings:</span> <span>-₹${savings.toLocaleString('en-IN')}</span>`;
                } else if (savingsEl) {
                    savingsEl.remove();
                }
            }
        };

        trigger.onclick = () => {
            drawer.classList.add('active');
            overlay.classList.add('active');
            updateUI();
        };

        const closeCart = () => {
            drawer.classList.remove('active');
            overlay.classList.remove('active');
        };

        closeBtn.onclick = closeCart;
        overlay.onclick = closeCart;

        window.addEventListener('cartUpdated', updateUI);
        
        // Handle checkout button
        checkoutBtn.onclick = () => {
            const items = Cart.getItems();
            if (items.length === 0) return;
            
            // For now, checkout with first item (legacy support) 
            // or we could upgrade payment.js to handle multiple.
            // Let's redirect to payment.html with consolidated info.
            const first = items[0];
            const total = Cart.getTotal();
            const totalOriginal = items.reduce((sum, item) => sum + (item.originalPrice || item.price), 0);
            window.location.href = `${pagesPrefix}payment.html?type=Bundle&item=Cart+Items&price=${total}&originalPrice=${totalOriginal}`;
        };

        updateUI();
    });

    window.toggleMenu = function() {
      document.getElementById("navMenu").classList.toggle("active");
      document.querySelector(".hamburger").classList.toggle("active");
    };

    // Add scroll effect to navbar
    window.addEventListener('scroll', () => {
        const nav = document.querySelector('.navbar');
        if (nav) {
            if (window.scrollY > 40) {
                nav.style.background = 'rgba(15, 15, 15, 0.6)';
                nav.style.backdropFilter = 'blur(16px)';
                nav.style.borderBottom = '1px solid rgba(255, 0, 0, 0.15)';
                nav.style.padding = '12px 32px';
                nav.style.boxShadow = '0 4px 20px rgba(255, 0, 0, 0.1)';
            } else {
                nav.style.background = 'transparent';
                nav.style.backdropFilter = 'none';
                nav.style.borderBottom = 'none';
                nav.style.padding = '18px 32px';
                nav.style.boxShadow = 'none';
            }
        }
    });

    // Global Interceptor for Payment Links
    document.addEventListener('click', async (e) => {
        const link = e.target.closest('a');
        if (link && link.href.includes('payment.html')) {
            // Check login status via Firebase Auth
            // Since navbar.js might not have direct access to 'auth' yet (it's injected as module),
            // we use the global onAuthStateChanged or wait for the module.
            
            // To make it simple and reliable, we'll let the link click happen, 
            // but for MOBILE, we ensure the redirect is smooth.
            // The existing payment.js logic handles the redirect, but let's make it more robust.
        }
    });

    // Mobile Dropdown Toggle Logic
    document.addEventListener('DOMContentLoaded', () => {
        const mobileDropdowns = document.querySelectorAll('.has-mega');
        
        mobileDropdowns.forEach(dropdown => {
            const link = dropdown.querySelector('a');
            if (!link) return;
            
            link.addEventListener('click', (e) => {
                if (window.innerWidth <= 768) {
                    // Only prevent default if it's a dropdown trigger (href="#" or no href)
                    if (link.getAttribute('href') === '#' || !link.getAttribute('href')) {
                        e.preventDefault();
                        dropdown.classList.toggle('mobile-open');
                        const mega = dropdown.querySelector('.mega-dropdown');
                        if (mega) {
                            mega.style.display = dropdown.classList.contains('mobile-open') ? 'block' : 'none';
                        }
                    }
                }
            });
        });
    });
})();
