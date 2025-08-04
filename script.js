// Sample image data with categories and additional details
const images = [
    // Nature Images
    { 
        src: 'src/images/mountain-lake.jpg',
        category: 'nature',
        title: 'Mountain Lake',
        description: 'Serene mountain lake reflecting the surrounding peaks.'
    },
    { 
        src: 'src/images/sunset-beach.jpg',
        category: 'nature',
        title: 'Sunset Beach',
        description: 'Golden hour by the ocean waves.'
    },
    { 
        src: 'src/images/waterfall-wonder.jpg',
        category: 'nature',
        title: 'Waterfall Wonder',
        description: 'Majestic waterfall cascading down mossy rocks.'
    },
    { 
        src: 'src/images/enchanted-forest.jpg',
        category: 'nature',
        title: 'Enchanted Forest',
        description: 'Sunlight filtering through ancient trees.'
    },
    
    // Animal Images
    { 
        src: 'src/images/majestic-fox.jpg',
        category: 'animals',
        title: 'Majestic Fox',
        description: 'Beautiful fox in its natural habitat.'
    },
    { 
        src: 'src/images/Gentle.webp',
        category: 'animals',
        title: 'Gentle Deer',
        description: 'Deer in a peaceful forest setting.'
    },
    { 
        src: 'src/images/playful-dogs.jpg',
        category: 'animals',
        title: 'Playful Dogs',
        description: 'Dogs playing in the park.'
    },
    { 
        src: 'src/images/Fox.jpg',
        category: 'animals',
        title: 'Arctic Fox',
        description: 'Beautiful fox in its snowy habitat.'
    },
    { 
        src: 'src/images/cheetah-in-motion.jpg',
        category: 'animals',
        title: 'Cheetah in Action',
        description: 'Graceful cheetah sprinting across the savanna.'
    },
    { 
        src: 'src/images/cheetah-family.jpg',
        category: 'animals',
        title: 'Cheetah Family',
        description: 'Mother cheetah with her cubs in the wild.'
    },
    
    // Architecture Images
    { 
        src: 'src/images/modern-skyscraper.jpg',
        category: 'architecture',
        title: 'Modern Skyscraper',
        description: 'Glass and steel reaching for the clouds.'
    },
    { 
        src: 'src/images/interior.webp',
        category: 'architecture',
        title: 'Luxury Interior',
        description: 'Elegant modern living space design.'
    },
    { 
        src: 'src/images/urban-skyline.jpg',
        category: 'architecture',
        title: 'Urban Skyline',
        description: 'City lights and towering architecture.'
    },
    { 
        src: 'src/images/iconic-bridge.jpg',
        category: 'architecture',
        title: 'Iconic Bridge',
        description: 'Engineering marvel spanning the waters.'
    },
    
    // Travel Images
    { 
        src: 'src/images/paris.jpg',
        category: 'travel',
        title: 'Paris at Night',
        description: 'The city of lights in all its glory.'
    },
    { 
        src: 'src/images/beautiful-beach.jpg',
        category: 'travel',
        title: 'Beautiful Beach',
        description: 'Sunset at a beautiful beach.'
    },
    { 
        src: 'src/images/waterfall.jpg',
        category: 'travel',
        title: 'Waterfall',
        description: 'Beautiful waterfall in the forest.'
    }
];

// DOM Elements
const gallery = document.querySelector('.gallery');
const filterButtons = document.querySelectorAll('.filter-btn');
const lightbox = document.querySelector('.lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const closeBtn = document.querySelector('.close-btn');
const prevBtn = document.querySelector('.prev-btn');
const nextBtn = document.querySelector('.next-btn');
const currentImgSpan = document.getElementById('current-img');
const totalImgsSpan = document.getElementById('total-imgs');

let currentImageIndex = 0;
let filteredImages = [];
let isTransitioning = false;
let currentRequestId = null; // Track the current image load request

// Initialize the gallery
function initGallery() {
    // Preload all images first
    preloadImages(images).then(() => {
        // Display all images after preloading
        displayImages(images);
        
        // Set up event listeners
        setupEventListeners();
        
        // Update image counter
        updateImageCounter();
        
        // Add loaded class to body when everything is ready
        document.body.classList.add('loaded');
    }).catch(error => {
        console.error('Error preloading images:', error);
        // Still try to display images even if preloading fails
        displayImages(images);
        setupEventListeners();
        updateImageCounter();
        document.body.classList.add('loaded');
    });
}

// Function to preload images with better local file handling
function preloadImages(images) {
    return new Promise((resolve, reject) => {
        let loaded = 0;
        let hasErrors = false;
        const total = images.length;
        
        if (total === 0) {
            resolve();
            return;
        }
        
        images.forEach((imageData, index) => {
            const img = new Image();
            
            // Convert relative paths to absolute URLs for consistency
            let imgSrc = imageData.src;
            if (!imgSrc.startsWith('http') && !imgSrc.startsWith('data:')) {
                // Handle local file paths
                if (!imgSrc.startsWith('/') && !imgSrc.startsWith('./') && !imgSrc.startsWith('../')) {
                    // Ensure the path is relative to the current directory
                    imgSrc = imgSrc.startsWith('src/') ? imgSrc : `src/images/${imgSrc}`;
                }
            }
            
            // Add cache-busting parameter
            const cacheBuster = `?v=${Date.now() + index}`;
            img.src = imgSrc.includes('?') ? `${imgSrc}&${cacheBuster}` : `${imgSrc}${cacheBuster}`;
            
            img.onload = () => {
                console.log(`Successfully loaded: ${imageData.src}`);
                loaded++;
                if (loaded === total) {
                    if (hasErrors) {
                        console.warn('Some images failed to load. Check the console for details.');
                    }
                    resolve();
                }
            };
            
            img.onerror = (e) => {
                hasErrors = true;
                console.error(`Failed to load image: ${imageData.src}`, e);
                loaded++;
                
                // Attempt to load a fallback image if available
                if (imageData.fallbackSrc) {
                    console.log(`Trying fallback image for: ${imageData.src}`);
                    const fallbackImg = new Image();
                    fallbackImg.src = imageData.fallbackSrc;
                    fallbackImg.onload = () => {
                        // Update the original image source to use the fallback
                        const originalImg = document.querySelector(`[data-src*="${imageData.src}"]`);
                        if (originalImg) {
                            originalImg.src = imageData.fallbackSrc;
                        }
                    };
                }
                
                if (loaded === total) {
                    if (hasErrors) {
                        console.warn('Some images failed to load. Check the console for details.');
                    }
                    resolve();
                }
            };
        });
    });
}

// Display images in the gallery with 3D effect
function displayImages(imagesToShow) {
    gallery.innerHTML = '';
    filteredImages = [...imagesToShow];
    
    if (imagesToShow.length === 0) {
        // Show a message when no images match the filter
        const noResults = document.createElement('div');
        noResults.className = 'no-results';
        noResults.innerHTML = 'No images found. Try a different filter.';
        gallery.appendChild(noResults);
        return;
    }
    
    // Log the images being displayed for debugging
    console.log('Displaying images:', imagesToShow.map(img => ({
        src: img.src,
        title: img.title,
        category: img.category
    })));
    
    imagesToShow.forEach((image, index) => {
        const imgElement = document.createElement('div');
        imgElement.className = 'gallery-item';
        imgElement.dataset.index = index;
        imgElement.dataset.category = image.category;
        
        // Add 3D tilt effect
        imgElement.addEventListener('mousemove', (e) => {
            const rect = imgElement.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateY = (x - centerX) / 25;
            const rotateX = (centerY - y) / 25;
            
            imgElement.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(20px)`;
        });
        
        imgElement.addEventListener('mouseleave', () => {
            imgElement.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateZ(0)';
        });
        
        const imgContainer = document.createElement('div');
        imgContainer.className = 'image-container';
        
        const img = new Image();
        img.src = image.src;
        img.alt = image.title || `Image ${index + 1}`;
        img.loading = 'lazy';
        
        // Add loading state
        const loader = document.createElement('div');
        loader.className = 'image-loader';
        
        img.onload = () => {
            img.style.opacity = '1';
            if (loader.parentNode) {
                loader.style.opacity = '0';
                setTimeout(() => {
                    if (loader.parentNode) {
                        imgContainer.removeChild(loader);
                    }
                }, 300);
            }
        };
        
        img.onerror = () => {
            console.error('Failed to load image:', image.src);
            if (loader.parentNode) {
                loader.textContent = 'Failed to load';
                setTimeout(() => {
                    if (loader.parentNode) {
                        loader.style.opacity = '0';
                        setTimeout(() => {
                            if (loader.parentNode) {
                                imgContainer.removeChild(loader);
                            }
                        }, 300);
                    }
                }, 1000);
            }
        };
        
        // Add card content overlay
        const cardContent = document.createElement('div');
        cardContent.className = 'card-content';
        cardContent.innerHTML = `
            <h3>${image.title || `Image ${index + 1}`}</h3>
            <p>${image.description || ''}</p>
        `;
        
        imgContainer.appendChild(loader);
        imgContainer.appendChild(img);
        imgElement.appendChild(imgContainer);
        imgElement.appendChild(cardContent);
        gallery.appendChild(imgElement);
    });
    
    // Add staggered animation to gallery items
    const items = document.querySelectorAll('.gallery-item');
    items.forEach((item, i) => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(30px) rotateX(20deg)';
        item.style.transition = `all 0.6s cubic-bezier(0.23, 1, 0.32, 1) ${i * 0.05}s`;
        
        // Trigger reflow
        void item.offsetWidth;
        
        item.style.opacity = '1';
        item.style.transform = 'translateY(0) rotateX(0)';
    });
}

// Filter images by category
function filterImages(category) {
    if (category === 'all') {
        displayImages(images);
    } else {
        const filtered = images.filter(img => img.category === category);
        displayImages(filtered);
    }
    
    // Update active filter button
    filterButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === category);
    });
}

// Open lightbox with selected image and 3D effect
function openLightbox(index) {
    // Ensure we have a valid index
    if (index < 0 || index >= images.length) {
        console.error('Invalid image index:', index);
        return;
    }
    
    if (isTransitioning) return;
    isTransitioning = true;
    
    currentImageIndex = index;
    filteredImages = [...images]; // Reset filtered images to include all
    
    const lightbox = document.getElementById('lightbox');
    const lightboxContent = document.querySelector('.lightbox-content');
    
    // Reset lightbox styles
    lightbox.style.display = 'flex';
    lightbox.style.opacity = '0';
    lightboxContent.style.transform = 'translateY(20px) scale(0.98)';
    lightboxContent.style.opacity = '0';
    
    // Force reflow
    void lightbox.offsetWidth;
    
    // Show lightbox with animation
    lightbox.classList.add('show');
    
    // Prevent scrolling on body when lightbox is open
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.width = '100%';
    
    // Add event listeners
    document.addEventListener('keydown', handleKeyDown);
    
    // Focus the lightbox for keyboard navigation
    lightbox.setAttribute('tabindex', '-1');
    lightbox.focus();
    
    // Update the lightbox content
    updateLightboxImage();
    
    // Set up touch events
    setupTouchEvents();
    
    // Set a small delay before allowing transitions
    setTimeout(() => {
        lightbox.style.opacity = '1';
        lightboxContent.style.opacity = '1';
        lightboxContent.style.transform = 'translateY(0) scale(1)';
        
        setTimeout(() => {
            isTransitioning = false;
        }, 300);
    }, 10);
}

// Navigate to previous image with animation
function showPrevImage() {
    if (isTransitioning || filteredImages.length <= 1) return;
    isTransitioning = true;
    
    // Add slide animation class
    lightboxImg.classList.add('slide-out-right');
    
    // After animation completes
    setTimeout(() => {
        const previousIndex = (currentImageIndex - 1 + filteredImages.length) % filteredImages.length;
        if (previousIndex === currentImageIndex) {
            isTransitioning = false;
            lightboxImg.classList.remove('slide-out-right');
            return;
        }
        
        currentImageIndex = previousIndex;
        lightboxImg.classList.remove('slide-out-right');
        updateLightboxImage();
    }, 300);
}

// Navigate to next image with animation
function showNextImage() {
    if (isTransitioning || filteredImages.length <= 1) return;
    isTransitioning = true;
    
    // Add slide animation class
    lightboxImg.classList.add('slide-out-left');
    
    // After animation completes
    setTimeout(() => {
        const nextIndex = (currentImageIndex + 1) % filteredImages.length;
        if (nextIndex === currentImageIndex) {
            isTransitioning = false;
            lightboxImg.classList.remove('slide-out-left');
            return;
        }
        
        currentImageIndex = nextIndex;
        lightboxImg.classList.remove('slide-out-left');
        updateLightboxImage();
    }, 300);
}

// Close lightbox
function closeLightbox() {
    if (isTransitioning) return;
    isTransitioning = true;
    
    const lightbox = document.getElementById('lightbox');
    const lightboxContent = document.querySelector('.lightbox-content');
    const lightboxImg = document.getElementById('lightbox-img');
    
    if (!lightbox || !lightboxContent) {
        isTransitioning = false;
        return;
    }
    
    // Fade out the lightbox
    lightbox.style.opacity = '0';
    lightboxContent.style.opacity = '0';
    lightboxContent.style.transform = 'translateY(20px) scale(0.98)';
    
    // Re-enable body scrolling
    document.body.style.overflow = '';
    document.body.style.position = '';
    document.body.style.width = '';
    
    // Remove event listeners
    document.removeEventListener('keydown', handleKeyDown);
    
    // Wait for the animation to complete before hiding the lightbox
    setTimeout(() => {
        lightbox.classList.remove('show');
        lightbox.style.display = 'none';
        isTransitioning = false;
        
        // Reset the image transform for the next open
        if (lightboxImg) {
            lightboxImg.style.transform = 'translateZ(50px) scale(0.9)';
            lightboxImg.style.opacity = '0';
        }
    }, 300);
}

// Set up touch events for swipe gestures
function setupTouchEvents() {
    let touchStartX = 0;
    let touchEndX = 0;
    const swipeThreshold = 50;
    
    const handleTouchStart = (e) => {
        touchStartX = e.touches[0].clientX;
    };
    
    const handleTouchMove = (e) => {
        if (!touchStartX) return;
        touchEndX = e.touches[0].clientX;
        
        // Prevent scrolling while swiping
        const swipeDistance = Math.abs(touchStartX - touchEndX);
        if (swipeDistance > 10) {
            e.preventDefault();
        }
    };
    
    const handleTouchEnd = () => {
        if (!touchStartX || !touchEndX) return;
        
        const swipeDistance = touchStartX - touchEndX;
        
        if (Math.abs(swipeDistance) > swipeThreshold) {
            if (swipeDistance > 0) {
                showNextImage();
            } else {
                showPrevImage();
            }
        }
        
        touchStartX = 0;
        touchEndX = 0;
    };
    
    // Add event listeners
    lightbox.addEventListener('touchstart', handleTouchStart, { passive: true });
    lightbox.addEventListener('touchmove', handleTouchMove, { passive: false });
    lightbox.addEventListener('touchend', handleTouchEnd, { passive: true });
    
    // Return cleanup function
    return () => {
        lightbox.removeEventListener('touchstart', handleTouchStart);
        lightbox.removeEventListener('touchmove', handleTouchMove);
        lightbox.removeEventListener('touchend', handleTouchEnd);
    };
}

// Update lightbox image with animation
function updateLightboxImage() {
    if (isTransitioning) return;
    isTransitioning = true;
    
    const currentImage = filteredImages[currentImageIndex];
    if (!currentImage) {
        console.error('No image found at index:', currentImageIndex);
        isTransitioning = false;
        return;
    }
    
    // Store the current request ID for cancellation
    const requestId = Math.random().toString(36).substr(2, 9);
    currentRequestId = requestId;
    
    // Get or create loading element
    let loading = document.querySelector('.loading');
    if (!loading) {
        loading = document.createElement('div');
        loading.className = 'loading';
        loading.innerHTML = `
            <div class="spinner"></div>
            <p class="loading-text">Loading...</p>
        `;
        document.body.appendChild(loading);
    } else {
        loading.style.display = 'flex';
        loading.style.opacity = '1';
    }
    
    // Fade out current image and info
    lightboxImg.style.opacity = '0';
    lightboxImg.style.transform = 'translateZ(50px) scale(0.95)';
    lightboxImg.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    
    // Update image info
    let info = document.querySelector('.image-info');
    if (!info) {
        info = document.createElement('div');
        info.className = 'image-info';
        document.querySelector('.lightbox-content').appendChild(info);
    }
    
    // Update info content
    info.innerHTML = `
        <h3>${currentImage.title || 'Untitled'}</h3>
        ${currentImage.description ? `<p>${currentImage.description}</p>` : ''}
        <div class="image-meta">
            <span class="image-category">${currentImage.category || 'Uncategorized'}</span>
            <button class="download-btn" title="Download Image">
                <i class="fas fa-download"></i>
            </button>
        </div>
    `;
    
    // Add download button event
    const downloadBtn = info.querySelector('.download-btn');
    if (downloadBtn) {
        downloadBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            downloadImage(currentImage.src, currentImage.title || 'image');
        });
    }
    
    info.style.opacity = '0';
    info.style.transform = 'translateX(-50%) translateZ(30px)';
    info.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    
    // Update image counter
    updateImageCounter();
    
    // Set up a timeout for the image load
    const loadTimeout = setTimeout(() => {
        if (loading && loading.parentNode && currentRequestId === requestId) {
            const loadingText = loading.querySelector('.loading-text');
            if (loadingText) {
                loadingText.textContent = 'Still loading...';
            }
        }
    }, 2000);
    
    // Create a new image to preload
    const img = new Image();
    
    img.onload = () => {
        if (currentRequestId !== requestId) return; // Skip if this is not the most recent request
        clearTimeout(loadTimeout);
        
        // Set the new image source
        lightboxImg.src = currentImage.src;
        lightboxImg.alt = currentImage.title || `Image ${currentImageIndex + 1}`;
        
        // Update the lightbox image
        lightboxImg.onload = () => {
            if (currentRequestId !== requestId) return; // Skip if this is not the most recent request
            
            // Update info with title and description
            info.innerHTML = `
                <h3>${currentImage.title || `Image ${currentImageIndex + 1}`}</h3>
                <p>${currentImage.description || ''}</p>
            `;
            
            // Add download button if not present
            if (!info.querySelector('.download-btn')) {
                info.appendChild(createDownloadButton());
            }
            
            // Fade in the info
            requestAnimationFrame(() => {
                info.style.opacity = '1';
                info.style.transform = 'translateX(-50%) translateZ(70px)';
            });
            
            // Fade in the new image
            requestAnimationFrame(() => {
                lightboxImg.style.opacity = '1';
                lightboxImg.style.transform = 'translateZ(50px) scale(1)';
                
                // Hide loading
                if (loading && loading.parentNode) {
                    loading.style.opacity = '0';
                    setTimeout(() => {
                        if (loading && loading.parentNode) {
                            document.body.removeChild(loading);
                        }
                        isTransitioning = false;
                    }, 300);
                } else {
                    isTransitioning = false;
                }
            });
        };
    };
    
    img.onerror = () => {
        if (currentRequestId !== requestId) return; // Skip if this is not the most recent request
        
        clearTimeout(loadTimeout);
        console.error('Failed to load image:', currentImage.src);
        
        // Show error message
        if (loading && loading.parentNode) {
            loading.innerHTML = 'Error loading image';
            loading.style.color = '#ff6b6b';
            
            // Hide loading after delay
            setTimeout(() => {
                if (loading && loading.parentNode) {
                    loading.style.opacity = '0';
                    setTimeout(() => {
                        if (loading && loading.parentNode) {
                            document.body.removeChild(loading);
                        }
                        isTransitioning = false;
                    }, 300);
                } else {
                    isTransitioning = false;
                }
            }, 2000);
        } else {
            isTransitioning = false;
        }
    };
    
    // Start loading the image
    img.src = currentImage.src;
}

// Update image counter
function updateImageCounter() {
    currentImgSpan.textContent = currentImageIndex + 1;
    totalImgsSpan.textContent = filteredImages.length;
}

// Handle keyboard navigation
function handleKeyDown(e) {
    if (!lightbox.classList.contains('show')) return;
    
    // Prevent default for arrow keys and escape
    if (['ArrowLeft', 'ArrowRight', 'Escape', ' '].includes(e.key)) {
        e.preventDefault();
    }
    
    switch (e.key) {
        case 'Escape':
            closeLightbox();
            break;
        case 'ArrowLeft':
        case 'ArrowUp':
            showPrevImage();
            break;
        case 'ArrowRight':
        case 'ArrowDown':
        case ' ':
            showNextImage();
            break;
    }
}

// Set up event listeners
function setupEventListeners() {
    // Filter buttons
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Add click animation
            button.style.transform = 'translateY(2px) translateZ(5px)';
            setTimeout(() => {
                button.style.transform = 'translateY(-3px) translateZ(10px)';
                setTimeout(() => {
                    filterImages(button.dataset.filter);
                }, 150);
            }, 100);
        });
    });
    
    // Gallery item click
    gallery.addEventListener('click', (e) => {
        const galleryItem = e.target.closest('.gallery-item');
        if (galleryItem) {
            const index = parseInt(galleryItem.dataset.index);
            
            // Prevent multiple clicks while loading
            if (isTransitioning) return;
            
            // Add click animation
            galleryItem.style.transform = 'scale(0.95) translateZ(10px)';
            
            // Small delay for better UX
            setTimeout(() => {
                openLightbox(index);
                galleryItem.style.transform = 'translateY(-10px) translateZ(20px) rotateX(5deg) rotateY(5deg)';
            }, 100);
        }
    });
    
    // Close lightbox when clicking outside the image
    const lightbox = document.getElementById('lightbox');
    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });
    }
    
    // Lightbox controls
    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', showPrevImage);
    if (nextBtn) nextBtn.addEventListener('click', showNextImage);
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (!lightbox || !lightbox.classList.contains('show')) return;
        
        switch(e.key) {
            case 'Escape':
                closeLightbox();
                break;
            case 'ArrowLeft':
                showPrevImage();
                break;
            case 'ArrowRight':
                showNextImage();
                break;
        }
    });
    
    // Haptic feedback for mobile
    if ('vibrate' in navigator) {
        // Add haptic feedback for lightbox controls
        [closeBtn, prevBtn, nextBtn].filter(Boolean).forEach(btn => {
            btn.addEventListener('click', () => {
                navigator.vibrate(10);
            });
        });
    }
    
    // Swipe support for touch devices
    let touchStartX = 0;
    let touchEndX = 0;
    
    lightbox.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    
    lightbox.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });
    
    function handleSwipe() {
        const swipeThreshold = 50;
        const swipeDiff = touchStartX - touchEndX;
        
        if (Math.abs(swipeDiff) > swipeThreshold) {
            if (swipeDiff > 0) {
                showNextImage();
            } else {
                showPrevImage();
            }
        }
    }
    
    // Keyboard navigation
    document.addEventListener('keydown', handleKeyDown);
    
    // Lazy loading for better performance
    if ('IntersectionObserver' in window) {
        const lazyImages = document.querySelectorAll('.gallery-item img');
        
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                        img.removeAttribute('data-src');
                    }
                    img.style.opacity = '0';
                    setTimeout(() => {
                        img.style.opacity = '1';
                    }, 10);
                    imageObserver.unobserve(img);
                }
            });
        }, {
            rootMargin: '200px 0px',
            threshold: 0.01
        });
        
        lazyImages.forEach(img => {
            if (img.dataset.src) {
                imageObserver.observe(img);
            }
        });
    }
    
    // Add smooth scroll behavior for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Initialize the gallery when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', initGallery);
