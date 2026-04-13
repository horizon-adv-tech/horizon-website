/* ================================================================
   HORIZON ADV TECH — "PREMIUM TITANIUM" INTERACTIVITY
   Powered by GSAP & Three.js Raw Primitives
   ================================================================ */

// === 1. LENIS SMOOTH SCROLL ===
const lenis = new Lenis({
    duration: 1.5,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
});
function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}
requestAnimationFrame(raf);
gsap.registerPlugin(ScrollTrigger);

// === 2. MAGNETIC CURSOR ===
const cursorDot = document.getElementById('cursor-dot');
const cursorRing = document.getElementById('cursor-ring');

if (window.innerWidth >= 1025) {
    window.addEventListener('mousemove', (e) => {
        gsap.to(cursorDot, { x: e.clientX, y: e.clientY, duration: 0.1, ease: 'power2.out' });
        gsap.to(cursorRing, { x: e.clientX, y: e.clientY, duration: 0.4, ease: 'power2.out' });
    });

    document.querySelectorAll('.magnetic').forEach(el => {
        el.addEventListener('mouseenter', () => {
            document.body.classList.add('cursor-hover');
        });
        el.addEventListener('mouseleave', () => {
            document.body.classList.remove('cursor-hover');
            gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
        });
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const relX = e.clientX - rect.left - rect.width / 2;
            const relY = e.clientY - rect.top - rect.height / 2;
            gsap.to(el, { x: relX * 0.2, y: relY * 0.2, duration: 0.3, ease: 'power2.out' });
        });
    });
}

// === 3. HERO FLUID SIMULATION (Raw Three.js) ===
function initHeroFluid() {
    const canvas = document.getElementById('hero-fluid-canvas');
    if(!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 100);
    camera.position.set(0, 5, 5);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0x0066cc, 2);
    dirLight.position.set(10, 10, 5);
    scene.add(dirLight);

    // Fluid Mesh
    const geometry = new THREE.PlaneGeometry(50, 50, 60, 60);
    const material = new THREE.MeshPhysicalMaterial({
        color: 0xe0e5ed,
        roughness: 0.1,
        metalness: 0.1,
        transmission: 0.9,
        opacity: 1,
        transparent: true,
        clearcoat: 1
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = -Math.PI / 2 + 0.2;
    mesh.position.set(0, -2, -5);
    scene.add(mesh);

    const positions = geometry.attributes.position;
    const initialZ = [];
    for(let i=0; i<positions.count; i++) {
        initialZ.push(positions.getZ(i));
    }

    let mouse = new THREE.Vector2(0,0);
    let targetMouse = new THREE.Vector2(0,0);
    window.addEventListener('mousemove', (e) => {
        targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        targetMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    const clock = new THREE.Clock();
    
    function animateFluid() {
        requestAnimationFrame(animateFluid);
        const t = clock.getElapsedTime();
        
        mouse.lerp(targetMouse, 0.05);

        for (let i = 0; i < positions.count; i++) {
            const x = positions.getX(i);
            const y = positions.getY(i);
            
            const wave = Math.sin(x * 0.1 + t) * 0.5 + Math.cos(y * 0.1 + t) * 0.5;
            const dist = Math.hypot(x - mouse.x * 20, y - mouse.y * 20);
            const ripple = Math.max(0, 1 - dist / 5) * Math.sin(t * 5 - dist);
            
            positions.setZ(i, wave + ripple);
        }
        positions.needsUpdate = true;
        renderer.render(scene, camera);
    }
    animateFluid();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}
initHeroFluid();

// === 4. TELEMETRY COUNTERS GSAP ===
function initCounters() {
    const counters = document.querySelectorAll('.counter');
    counters.forEach(counter => {
        const target = parseFloat(counter.getAttribute('data-target'));
        const decimals = parseInt(counter.getAttribute('data-decimals')) || 0;
        
        ScrollTrigger.create({
            trigger: counter,
            start: "top 85%",
            once: true,
            onEnter: () => {
                let startValue = 0;
                // Special case for PUE
                if(target === 1.05) startValue = 2.0;

                let val = { num: startValue };
                gsap.to(val, {
                    num: target,
                    duration: 2.5,
                    ease: "power2.out",
                    onUpdate: () => {
                        counter.innerHTML = val.num.toFixed(decimals);
                    }
                });
            }
        });
    });
}
initCounters();

// === 5. PROCEDURAL EXPLODING 3D TANK MODEL ===
function init3DTank() {
    const container = document.querySelector('.tank-3d-container');
    const canvas = document.getElementById('tank-canvas');
    if(!canvas || !container) return;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    
    // Setup Camera
    const camera = new THREE.PerspectiveCamera(40, container.clientWidth / container.clientHeight, 1, 100);
    camera.position.set(20, 15, 25);
    camera.lookAt(0, 0, 0);

    // Setup Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
    scene.add(ambientLight);
    const dirLight1 = new THREE.DirectionalLight(0xffffff, 2);
    dirLight1.position.set(10, 20, 15);
    scene.add(dirLight1);
    const dirLight2 = new THREE.DirectionalLight(0x0066cc, 1);
    dirLight2.position.set(-10, -10, -10);
    scene.add(dirLight2);
    
    // Inner glow
    const innerLight = new THREE.PointLight(0x00aaff, 2, 20);
    innerLight.position.set(0, 0, 0);
    scene.add(innerLight);

    // Setup Premium Materials (Gunmetal/Dark Slate with Glowing Blue Fluid)
    const titaniumMat = new THREE.MeshStandardMaterial({ color: 0x1e2229, metalness: 0.8, roughness: 0.2 });
    const slateMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5, roughness: 0.4 });
    const copperMat = new THREE.MeshStandardMaterial({ color: 0xc27a47, metalness: 1.0, roughness: 0.1 });
    const fluidGlassMat = new THREE.MeshPhysicalMaterial({
        color: 0x0ea5e9, metalness: 0.1, roughness: 0.1,
        transmission: 0.9, thickness: 2, transparent: true, opacity: 0.8,
        emissive: 0x0284c7, emissiveIntensity: 0.4
    });

    // Main Group
    const engineGroup = new THREE.Group();
    scene.add(engineGroup);

    // 1. Top Cover
    const topCover = new THREE.Group();
    topCover.position.set(0, 4.25, 0);
    const coverMesh = new THREE.Mesh(new THREE.BoxGeometry(14, 0.5, 8), titaniumMat);
    const hingeMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 12), slateMat);
    hingeMesh.position.set(0, 0, -4.1);
    hingeMesh.rotation.z = Math.PI / 2;
    topCover.add(coverMesh, hingeMesh);
    engineGroup.add(topCover);

    // 2. Server Basket
    const serverBasket = new THREE.Group();
    const basketMesh = new THREE.Mesh(new THREE.BoxGeometry(12.5, 7.5, 6.5), slateMat);
    serverBasket.add(basketMesh);
    for(let i=0; i<6; i++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.8, 7, 6), copperMat);
        blade.position.set(-4.5 + i * 1.8, 0, 0);
        serverBasket.add(blade);
    }
    engineGroup.add(serverBasket);

    // 3. Exoskeleton Chassis
    const chassis = new THREE.Group();
    const mainBox = new THREE.Mesh(new THREE.BoxGeometry(13, 8, 7), fluidGlassMat);
    
    // Add blue wireframe edges to glass box
    const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(13, 8, 7));
    const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x0066cc, transparent: true, opacity: 0.3 }));
    mainBox.add(line);
    
    const rib1 = new THREE.Mesh(new THREE.BoxGeometry(14, 0.4, 8), titaniumMat);
    rib1.position.set(0, -3.8, 0);
    const rib2 = new THREE.Mesh(new THREE.BoxGeometry(14, 0.4, 8), titaniumMat);
    rib2.position.set(0, 3.8, 0);
    chassis.add(mainBox, rib1, rib2);
    engineGroup.add(chassis);

    // 4. Pipes
    const pipes = new THREE.Group();
    pipes.position.set(0, 0, 3.8);
    const pipe1 = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 8), copperMat);
    pipe1.position.set(-4, 0, 0);
    const pipe2 = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 4), copperMat);
    pipe2.position.set(-2.5, -2, 0);
    const pump = new THREE.Mesh(new THREE.BoxGeometry(3, 1.5, 2), slateMat);
    pump.position.set(-3.25, -4, 0);
    pipes.add(pipe1, pipe2, pump);
    engineGroup.add(pipes);

    // Resize Handler
    function resize() {
        if(!container) return;
        renderer.setSize(container.clientWidth, container.clientHeight);
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
    }
    window.addEventListener('resize', resize);
    resize();

    // Interaction & Animation Loop
    let isDragging = false, previousMousePosition = { x: 0, y: 0 };
    container.addEventListener('mousedown', () => isDragging = true);
    document.addEventListener('mouseup', () => isDragging = false);
    document.addEventListener('mousemove', (e) => {
        if (isDragging) {
            const deltaX = e.offsetX - previousMousePosition.x;
            engineGroup.rotation.y += deltaX * 0.01;
        }
        previousMousePosition = { x: e.offsetX, y: e.offsetY };
    });

    // Expose explosion progress state
    let explProgress = 0;
    
    function animateTank() {
        requestAnimationFrame(animateTank);
        if (!isDragging) {
            engineGroup.rotation.y += 0.002;
        }

        // Apply explosion
        topCover.position.y = 4.25 + (explProgress * 6);
        serverBasket.position.y = explProgress * 3;
        pipes.position.y = -explProgress * 2;

        renderer.render(scene, camera);
    }
    animateTank();

    // GSAP ScrollTrigger for Explosion
    const steps = gsap.utils.toArray('.anatomy-step');
    
    ScrollTrigger.create({
        trigger: ".anatomy-section",
        start: "top 20%",
        end: "bottom 80%",
        scrub: true,
        onUpdate: (self) => {
            explProgress = self.progress;

            // Highlight Steps
            steps.forEach((step, i) => {
                const threshold = (i + 1) / steps.length;
                if (explProgress > threshold - 0.25 && explProgress < threshold + 0.1) {
                    step.classList.add('active');
                } else {
                    step.classList.remove('active');
                }
            });
        }
    });
}
init3DTank();

// === 6. UI REVEALS & FORM ===
gsap.utils.toArray('.reveal').forEach(elem => {
    ScrollTrigger.create({
        trigger: elem,
        start: 'top 85%',
        once: true,
        onEnter: () => elem.classList.add('active')
    });
});

// === 7. NAVBAR GLASSMORPHISM SCROLL ===
const navbar = document.getElementById('navbar');
if(navbar) {
    window.addEventListener('scroll', () => {
        if(window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}