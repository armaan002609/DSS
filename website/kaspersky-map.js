document.addEventListener('DOMContentLoaded', () => {
    const kContainer = document.getElementById('kaspersky-globe-viz');
    if (!kContainer) return;

    let kGlobe;
    const width = window.innerWidth;
    const height = window.innerHeight;

    // We will simulate attacks between these major coordinates
    const kCities = [
        { lat: 38.9072, lng: -77.0369, name: "US", code: "us" },
        { lat: 55.7558, lng: 37.6173, name: "RU", code: "ru" },
        { lat: 39.9042, lng: 116.4074, name: "CN", code: "cn" },
        { lat: 51.5074, lng: -0.1278, name: "GB", code: "gb" },
        { lat: 35.6762, lng: 139.6503, name: "JP", code: "jp" },
        { lat: 28.6139, lng: 77.2090, name: "IN", code: "in" },
        { lat: -23.5505, lng: -46.6333, name: "BR", code: "br" },
        { lat: 52.5200, lng: 13.4050, name: "DE", code: "de" },
        { lat: 48.8566, lng: 2.3522, name: "FR", code: "fr" },
        { lat: -33.8688, lng: 151.2093, name: "AU", code: "au" },
        { lat: 37.5665, lng: 126.9780, name: "KR", code: "kr" },
        { lat: 1.3521, lng: 103.8198, name: "SG", code: "sg" }
    ];

    const threatTypes = ['OAS', 'ODS', 'MAV', 'WAV', 'IDS', 'VULN'];
    const threatColors = {
        'OAS': '#ff0000', // Bright Red
        'ODS': '#ff3333', // Lighter Red
        'MAV': '#cc0000', // Darker Red
        'WAV': '#ff6600', // Orange
        'IDS': '#ff0044', // Pinkish Red
        'VULN': '#990000' // Deep Red
    };

    let kArcsData = [];
    let kRingsData = [];

    // Initialize Globe
    kGlobe = Globe()(kContainer)
        .backgroundColor('rgba(0, 0, 0, 0)') // Transparent to allow space bg
        .showAtmosphere(true)
        .atmosphereColor('#ff0000')
        .atmosphereAltitude(0.15)
        .width(width)
        .height(height)
        .labelsData(kCities)
        .labelLat(d => d.lat)
        .labelLng(d => d.lng)
        .labelText(d => d.name)
        .labelSize(2)
        .labelDotRadius(0.5)
        .labelColor(() => 'rgba(255, 255, 255, 0.9)')
        .labelResolution(2);

    // Fetch GeoJSON for Hex Polygons
    fetch('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson')
        .then(res => res.json())
        .then(countries => {
            kGlobe.hexPolygonsData(countries.features)
                .hexPolygonResolution(3)
                .hexPolygonMargin(0.3)
                .hexPolygonColor(() => 'rgba(255, 0, 0, 0.4)')
                .hexPolygonLabel(({ properties: d }) => `
                    <div style="background: rgba(10,10,10,0.8); padding: 5px; border: 1px solid #ff0000; border-radius: 4px; color: #ff0000; font-family: monospace;">
                        <b>${d.ADMIN} (${d.ISO_A2})</b>
                    </div>
                `);
        });

    // Configure Arcs (Shooting Projectiles)
    kGlobe
        .arcColor('color')
        .arcDashLength(0.1) // Short dot/comet
        .arcDashGap(2)      // Large gap to ensure only one projectile per arc
        .arcDashInitialGap(0)
        .arcDashAnimateTime(2500) // Travel time slowed down
        .arcStroke(0.8) // Sharper lines
        .arcAltitudeAutoScale(0.4);

    // Configure Rings (Impacts)
    kGlobe
        .ringColor('color')
        .ringMaxRadius(3) // Tighter impact rings
        .ringPropagationSpeed(5) // Fast expansion
        .ringRepeatPeriod(0);

    kGlobe.controls().autoRotate = true;
    kGlobe.controls().autoRotateSpeed = 0.8;
    kGlobe.controls().enableZoom = false;

    // Leaderboard logic
    let leaderboard = {
        "Russia": 54201, "China": 43210, "United States": 38102, 
        "Germany": 29011, "India": 21098, "Brazil": 18432
    };

    function updateLeaderboard() {
        const board = document.getElementById('k-leaderboard');
        if (!board) return;
        
        let sorted = Object.entries(leaderboard).sort((a,b) => b[1] - a[1]).slice(0,6);
        board.innerHTML = '';
        sorted.forEach((item, idx) => {
            board.innerHTML += `
                <li>
                    <div class="k-country">
                        <span class="k-rank">${idx+1}</span>
                        ${item[0]}
                    </div>
                    <span class="k-score">${item[1].toLocaleString()}</span>
                </li>
            `;
        });
    }

    updateLeaderboard();

    // Time logic
    setInterval(() => {
        const t = document.getElementById('k-time');
        if(t) {
            const timeString = new Date().toLocaleTimeString('en-IN', {
                timeZone: 'Asia/Kolkata',
                hour12: true,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
            t.innerText = timeString + ' IST';
        }
    }, 1000);

    // Attack simulation loop
    let totalDetections = 28401933;

    function simulateKasperskyAttack() {
        const src = kCities[Math.floor(Math.random() * kCities.length)];
        let tgt = kCities[Math.floor(Math.random() * kCities.length)];
        while (src.name === tgt.name) {
            tgt = kCities[Math.floor(Math.random() * kCities.length)];
        }

        const type = threatTypes[Math.floor(Math.random() * threatTypes.length)];
        const color = threatColors[type];

        // Add Arc
        const arc = {
            startLat: src.lat, startLng: src.lng,
            endLat: tgt.lat, endLng: tgt.lng,
            color: [color, color]
        };
        kArcsData.push(arc);
        
        // Remove arc after animation
        setTimeout(() => {
            kArcsData = kArcsData.filter(a => a !== arc);
            kGlobe.arcsData(kArcsData);
        }, 2600); // Increased lifetime to match slower animation

        // Add Ring on impact
        setTimeout(() => {
            const ring = { lat: tgt.lat, lng: tgt.lng, color: color };
            kRingsData.push(ring);
            kGlobe.ringsData(kRingsData);
            
            setTimeout(() => {
                kRingsData = kRingsData.filter(r => r !== ring);
                kGlobe.ringsData(kRingsData);
            }, 800);
        }, 2200); // Delayed ring appearance to match slower animation

        kGlobe.arcsData(kArcsData);

        // Update stats
        totalDetections += Math.floor(Math.random() * 10) + 1;
        const totalEl = document.getElementById('k-total-attacks');
        if (totalEl) totalEl.innerText = totalDetections.toLocaleString();

        // Update leaderboard randomly
        const countryKeys = Object.keys(leaderboard);
        const randomCountry = countryKeys[Math.floor(Math.random() * countryKeys.length)];
        leaderboard[randomCountry] += Math.floor(Math.random() * 5);
        if (Math.random() > 0.8) updateLeaderboard();
    }

    // Real-time UI Panel Fluctuation
    const statBars = ['bar-oas', 'bar-ods', 'bar-mav', 'bar-wav', 'bar-ids', 'bar-vuln'];
    setInterval(() => {
        statBars.forEach(id => {
            const bar = document.getElementById(id);
            if (bar) {
                // Fluctuate randomly to simulate live bandwidth/traffic
                const newWidth = Math.floor(Math.random() * 70) + 25;
                bar.style.width = newWidth + '%';
            }
        });
    }, 1200);

    // Launch heavy attacks to simulate real-time map
    setInterval(simulateKasperskyAttack, 300);
    setInterval(simulateKasperskyAttack, 500);

    // Global exposed functions for highlighting
    window.highlightThreat = function(type) {
        // Change arc colors to highlight specific threat
        kArcsData.forEach(arc => {
            arc.color = [threatColors[type], threatColors[type]];
        });
        kGlobe.arcsData(kArcsData);
        kGlobe.atmosphereColor(threatColors[type]);
        kGlobe.hexPolygonColor(() => `${threatColors[type]}66`); // 40% opacity hex
    };

    window.resetThreat = function() {
        kGlobe.atmosphereColor('#ff0000');
        kGlobe.hexPolygonColor(() => 'rgba(255, 0, 0, 0.4)');
    };

    window.addEventListener('resize', () => {
        kGlobe.width(window.innerWidth);
        kGlobe.height(window.innerHeight);
    });
});
