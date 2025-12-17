/**
 * Seres da Floresta - Main Application
 * Reprodução do "Size of Life" de Neal.fun com Vanilla JS + Three.js
 */

class SeresApp {
    constructor() {
        // Estado
        this.currentIndex = 0;
        this.isTransitioning = false;
        this.isTitleCardVisible = true;
        this.isRulerVisible = true;
        this.scrollAccumulator = 0;
        this.scrollThreshold = 100;

        // Elementos DOM
        this.container = document.querySelector('.container');
        this.titleCard = document.querySelector('.title-card');
        this.enterBtn = document.querySelector('.enter');
        this.animalInfo = document.querySelector('.animal-info');
        this.animalName = document.querySelector('.animal-name');
        this.animalDesc = document.querySelector('.animal-desc');
        this.rulerContainer = document.querySelector('.ruler-container');
        this.rulerSize = document.querySelector('.ruler-size');
        this.btnPrev = document.getElementById('btn-prev');
        this.btnNext = document.getElementById('btn-next');
        this.btnInfo = document.getElementById('btn-info');
        this.btnRuler = document.getElementById('btn-ruler');
        this.infoModal = document.getElementById('info-modal');
        this.infoClose = document.getElementById('info-close');
        this.instruction = document.querySelector('.instruction');
        this.canvas = document.getElementById('canvas');
        this.controls = document.querySelector('.controls');
        this.settingsContainer = document.querySelector('.settings-container');

        // Three.js
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.currentMesh = null;
        this.nextMesh = null;
        this.textureLoader = null;
        this.textures = {};

        this.init();
    }

    init() {
        this.setupThreeJS();
        this.preloadTextures();
        this.bindEvents();
        this.updateButtonStates();
    }

    setupThreeJS() {
        // Scene
        this.scene = new THREE.Scene();

        // Camera (Orthographic para 2D)
        const aspect = window.innerWidth / window.innerHeight;
        const frustumSize = 100;
        this.camera = new THREE.OrthographicCamera(
            frustumSize * aspect / -2,
            frustumSize * aspect / 2,
            frustumSize / 2,
            frustumSize / -2,
            0.1,
            1000
        );
        this.camera.position.z = 100;

        // Renderer
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            alpha: true,
            antialias: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setClearColor(0x000000, 0);

        // Texture Loader
        this.textureLoader = new THREE.TextureLoader();

        // Animation loop
        this.animate();
    }

    preloadTextures() {
        SERES_DATA.forEach(item => {
            this.textureLoader.load(item.image, (texture) => {
                texture.minFilter = THREE.LinearFilter;
                texture.magFilter = THREE.LinearFilter;
                this.textures[item.id] = texture;
            });
        });
    }

    bindEvents() {
        // Enter button
        this.enterBtn.addEventListener('click', () => this.start());

        // Navigation buttons
        this.btnPrev.addEventListener('click', () => this.goToPrevious());
        this.btnNext.addEventListener('click', () => this.goToNext());

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (this.isTitleCardVisible) return;
            if (e.key === 'ArrowLeft') this.goToPrevious();
            if (e.key === 'ArrowRight') this.goToNext();
        });

        // Scroll/wheel navigation
        document.addEventListener('wheel', (e) => {
            if (this.isTitleCardVisible) return;
            e.preventDefault();
            this.handleScroll(e.deltaY);
        }, { passive: false });

        // Touch support
        let touchStartY = 0;
        document.addEventListener('touchstart', (e) => {
            touchStartY = e.touches[0].clientY;
        }, { passive: true });

        document.addEventListener('touchmove', (e) => {
            if (this.isTitleCardVisible) return;
            const touchY = e.touches[0].clientY;
            const deltaY = touchStartY - touchY;
            if (Math.abs(deltaY) > 50) {
                this.handleScroll(deltaY);
                touchStartY = touchY;
            }
        }, { passive: true });

        // Settings buttons
        this.btnInfo.addEventListener('click', () => this.showInfoModal());
        this.infoClose.addEventListener('click', () => this.hideInfoModal());
        this.infoModal.querySelector('.info-modal-bg').addEventListener('click', () => this.hideInfoModal());
        this.btnRuler.addEventListener('click', () => this.toggleRuler());

        // Window resize
        window.addEventListener('resize', () => this.onWindowResize());
    }

    handleScroll(deltaY) {
        if (this.isTransitioning) return;

        this.scrollAccumulator += deltaY;

        if (Math.abs(this.scrollAccumulator) >= this.scrollThreshold) {
            if (this.scrollAccumulator > 0) {
                this.goToNext();
            } else {
                this.goToPrevious();
            }
            this.scrollAccumulator = 0;
        }
    }

    start() {
        this.isTitleCardVisible = false;
        this.titleCard.classList.remove('show');
        this.container.classList.remove('is-title-card');

        // Show UI elements that were hidden
        setTimeout(() => {
            this.controls.classList.remove('hidden');
            this.controls.classList.add('show-element');
            this.settingsContainer.classList.remove('hidden');
            this.settingsContainer.classList.add('show-element');
            this.animalInfo.classList.remove('hidden');
            this.rulerContainer.classList.remove('hidden');
        }, 300);

        // Hide instruction after entering
        setTimeout(() => {
            if (this.instruction) {
                this.instruction.style.display = 'none';
            }
        }, 4000);

        // Show first animal
        setTimeout(() => {
            this.showAnimal(0);
        }, 500);
    }

    showAnimal(index, direction = 0) {
        if (index < 0 || index >= SERES_DATA.length) return;

        const animal = SERES_DATA[index];
        this.currentIndex = index;

        // Update UI with transition
        this.updateAnimalInfo(animal);
        this.updateRuler(animal);
        this.updateButtonStates();

        // Update Three.js mesh with zoom based on size comparison
        const previousAnimal = direction !== 0 ? SERES_DATA[index - direction] : null;
        this.updateMesh(animal, direction, previousAnimal);
    }

    updateAnimalInfo(animal) {
        // Trigger transition
        this.animalInfo.classList.remove('visible');
        this.animalInfo.classList.add('transitioning');

        setTimeout(() => {
            this.animalName.textContent = animal.name;
            this.animalName.style.setProperty('--char-count', animal.name.length);
            this.animalDesc.textContent = animal.description;

            this.animalInfo.classList.remove('transitioning');
            this.animalInfo.classList.add('visible');
        }, 200);
    }

    updateRuler(animal) {
        // Trigger transition
        this.rulerContainer.classList.remove('visible');
        this.rulerContainer.classList.add('transitioning');

        setTimeout(() => {
            const sizeText = `${animal.sizeDisplay} de ${animal.dimension}`;
            this.rulerSize.textContent = sizeText;

            this.rulerContainer.classList.remove('transitioning');
            this.rulerContainer.classList.add('visible');
        }, 200);
    }

    updateMesh(animal, direction, previousAnimal) {
        if (this.isTransitioning) return;
        this.isTransitioning = true;

        const texture = this.textures[animal.id];
        if (!texture) {
            // Texture not loaded yet, try again
            setTimeout(() => {
                this.isTransitioning = false;
                this.updateMesh(animal, direction, previousAnimal);
            }, 100);
            return;
        }

        // Determine zoom direction based on size comparison
        let zoomType = 'none'; // 'zoom-in', 'zoom-out', or 'none'
        if (previousAnimal && direction !== 0) {
            if (animal.size > previousAnimal.size) {
                zoomType = 'zoom-out'; // Next animal is bigger, zoom out to show it
            } else if (animal.size < previousAnimal.size) {
                zoomType = 'zoom-in'; // Next animal is smaller, zoom in
            }
        }

        // Get texture dimensions
        const imgAspect = texture.image.width / texture.image.height;
        
        // Create geometry maintaining aspect ratio
        const meshHeight = 50; // Base height in Three.js units
        const meshWidth = meshHeight * imgAspect;

        const geometry = new THREE.PlaneGeometry(meshWidth, meshHeight);
        const material = new THREE.MeshBasicMaterial({
            map: texture,
            transparent: true,
            opacity: 0
        });

        const newMesh = new THREE.Mesh(geometry, material);
        
        // Set initial scale based on zoom type
        let startScale = 1;
        if (zoomType === 'zoom-out') {
            // Animal is bigger - start zoomed in (large), end at normal size
            startScale = 2.0;
        } else if (zoomType === 'zoom-in') {
            // Animal is smaller - start zoomed out (small), end at normal size
            startScale = 0.4;
        }
        newMesh.scale.set(startScale, startScale, 1);
        
        // Set initial position - enter from left or right based on direction
        const startX = direction > 0 ? 70 : (direction < 0 ? -70 : 0);
        newMesh.position.set(startX, -10, 0);

        this.scene.add(newMesh);

        // Animate transition with zoom + slide
        this.animateTransition(newMesh, direction, zoomType, startScale);
    }

    animateTransition(newMesh, direction, zoomType, startScale) {
        const duration = CONFIG.TRANSITION_DURATION;
        const startTime = performance.now();

        const oldMesh = this.currentMesh;
        
        // New mesh animation values
        const newStartX = newMesh.position.x;
        const newEndX = 0;
        const newEndScale = 1;
        
        // Old mesh exit animation values
        const oldStartX = oldMesh ? oldMesh.position.x : 0;
        const oldEndX = direction > 0 ? -70 : (direction < 0 ? 70 : 0);
        
        let oldEndScale = 1;
        if (zoomType === 'zoom-out') {
            // We're zooming out to show bigger animal, old one shrinks and exits
            oldEndScale = 0.4;
        } else if (zoomType === 'zoom-in') {
            // We're zooming in to show smaller animal, old one grows and exits
            oldEndScale = 2.0;
        }

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function (ease-out cubic)
            const easeOut = 1 - Math.pow(1 - progress, 3);

            // Animate new mesh - position, scale and opacity (slide in + zoom)
            const currentX = newStartX + (newEndX - newStartX) * easeOut;
            const currentScale = startScale + (newEndScale - startScale) * easeOut;
            newMesh.position.x = currentX;
            newMesh.scale.set(currentScale, currentScale, 1);
            newMesh.material.opacity = easeOut;

            // Animate old mesh out - position, scale and opacity (slide out + zoom)
            if (oldMesh) {
                const oldCurrentX = oldStartX + (oldEndX - oldStartX) * easeOut;
                const oldScale = 1 + (oldEndScale - 1) * easeOut;
                oldMesh.position.x = oldCurrentX;
                oldMesh.scale.set(oldScale, oldScale, 1);
                oldMesh.material.opacity = 1 - easeOut;
            }

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                // Cleanup
                if (oldMesh) {
                    this.scene.remove(oldMesh);
                    oldMesh.geometry.dispose();
                    oldMesh.material.dispose();
                }
                this.currentMesh = newMesh;
                this.isTransitioning = false;
            }
        };

        requestAnimationFrame(animate);
    }

    goToNext() {
        if (this.isTransitioning) return;
        if (this.currentIndex < SERES_DATA.length - 1) {
            this.showAnimal(this.currentIndex + 1, 1);
        }
    }

    goToPrevious() {
        if (this.isTransitioning) return;
        if (this.currentIndex > 0) {
            this.showAnimal(this.currentIndex - 1, -1);
        }
    }

    updateButtonStates() {
        this.btnPrev.disabled = this.currentIndex === 0;
        this.btnNext.disabled = this.currentIndex === SERES_DATA.length - 1;
    }

    showInfoModal() {
        this.infoModal.style.display = 'block';
    }

    hideInfoModal() {
        this.infoModal.style.display = 'none';
    }

    toggleRuler() {
        this.isRulerVisible = !this.isRulerVisible;
        if (this.isRulerVisible) {
            this.rulerContainer.classList.remove('ruler-hidden');
        } else {
            this.rulerContainer.classList.add('ruler-hidden');
        }
    }

    onWindowResize() {
        const aspect = window.innerWidth / window.innerHeight;
        const frustumSize = 100;

        this.camera.left = frustumSize * aspect / -2;
        this.camera.right = frustumSize * aspect / 2;
        this.camera.top = frustumSize / 2;
        this.camera.bottom = frustumSize / -2;
        this.camera.updateProjectionMatrix();

        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new SeresApp();
});
