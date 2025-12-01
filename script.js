document.addEventListener('DOMContentLoaded', function () {
  // Fade-in animations on scroll
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, observerOptions);

  // Add fade-in class to sections
  const sections = document.querySelectorAll('section');
  sections.forEach(section => {
    section.classList.add('fade-in');
    observer.observe(section);
  });

  // Enhanced Hero Slider Logic with indicators and pause on hover
  const slides = document.querySelectorAll('.slide');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const sliderContainer = document.querySelector('.slider-container');
  let currentSlide = 0;
  let slideInterval;

  // Create slider indicators
  const indicatorsContainer = document.createElement('div');
  indicatorsContainer.className = 'slider-indicators';
  sliderContainer.appendChild(indicatorsContainer);

  slides.forEach((_, index) => {
    const indicator = document.createElement('div');
    indicator.className = 'slider-indicator';
    indicator.addEventListener('click', () => goToSlide(index));
    indicatorsContainer.appendChild(indicator);
  });

  function showSlide(index) {
    slides.forEach((slide, i) => {
      slide.classList.remove('active');
      indicatorsContainer.children[i].classList.remove('active');
      if (i === index) {
        slide.classList.add('active');
        indicatorsContainer.children[i].classList.add('active');
      }
    });
  }

  function nextSlide() {
    currentSlide = (currentSlide + 1) % slides.length;
    showSlide(currentSlide);
  }

  function prevSlide() {
    currentSlide = (currentSlide - 1 + slides.length) % slides.length;
    showSlide(currentSlide);
  }

  function goToSlide(index) {
    currentSlide = index;
    showSlide(currentSlide);
    resetSlideShow();
  }

  function startSlideShow() {
    slideInterval = setInterval(nextSlide, 5000);
  }

  function stopSlideShow() {
    clearInterval(slideInterval);
  }

  function resetSlideShow() {
    stopSlideShow();
    startSlideShow();
  }

  // Pause on hover
  sliderContainer.addEventListener('mouseenter', stopSlideShow);
  sliderContainer.addEventListener('mouseleave', startSlideShow);

  nextBtn.addEventListener('click', () => {
    nextSlide();
    resetSlideShow();
  });

  prevBtn.addEventListener('click', () => {
    prevSlide();
    resetSlideShow();
  });

  showSlide(currentSlide);
  startSlideShow();

  // Cart functionality
  let cartCount = 0;
  let cartItems = [];
  const cartIcon = document.querySelector('.fa-shopping-cart').parentElement;
  const cartCounter = document.createElement('div');
  cartCounter.className = 'cart-counter';
  cartCounter.textContent = cartCount;
  cartIcon.style.position = 'relative';
  cartIcon.appendChild(cartCounter);

  function updateCartCount() {
    cartCounter.textContent = cartCount;
    cartCounter.style.display = cartCount > 0 ? 'flex' : 'none';
  }

  // Make cart button clickable
  cartIcon.style.cursor = 'pointer';
  cartIcon.addEventListener('click', openCartModal);

  function addToCart(productName, productImage) {
    cartCount++;
    cartItems.push({ name: productName, image: productImage });
    updateCartCount();
    showNotification('Item added to cart!');
  }

  function removeFromCart(index) {
    cartItems.splice(index, 1);
    cartCount--;
    updateCartCount();
  }

  function openCartModal() {
    const cartModal = document.createElement('div');
    cartModal.className = 'modal';
    cartModal.innerHTML = `
      <div class="modal-content" style="max-width: 600px;">
        <span class="close">&times;</span>
        <h2 class="text-2xl font-bold mb-4">Shopping Cart (${cartCount} items)</h2>
        <div id="cartItems" class="max-h-96 overflow-y-auto">
          ${cartItems.length > 0 ? cartItems.map((item, index) => `
            <div class="flex items-center border-b py-4">
              <img src="${item.image}" alt="${item.name}" class="w-16 h-16 object-cover rounded mr-4">
              <div class="flex-grow">
                <p class="font-semibold">${item.name}</p>
              </div>
              <button class="text-red-500 hover:text-red-700 ml-4" onclick="removeItem(${index})">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          `).join('') : '<p class="text-center py-8">Your cart is empty</p>'}
        </div>
        ${cartItems.length > 0 ? `
          <div class="mt-4 pt-4 border-t">
            <button class="bg-yellow-400 hover:bg-yellow-500 w-full p-3 rounded-lg font-semibold">Proceed to Checkout</button>
          </div>
        ` : ''}
      </div>
    `;
    document.body.appendChild(cartModal);
    cartModal.style.display = 'block';

    cartModal.querySelector('.close').addEventListener('click', () => {
      cartModal.remove();
    });

    window.addEventListener('click', (event) => {
      if (event.target === cartModal) {
        cartModal.remove();
      }
    });

    // Make removeItem function global for onclick
    window.removeItem = function(index) {
      removeFromCart(index);
      cartModal.remove();
      openCartModal(); // Reopen modal with updated cart
    };
  }

  // Add to cart buttons
  const productCards = document.querySelectorAll('.bg-white.p-4.rounded-md.shadow-md');
  productCards.forEach(card => {
    card.classList.add('product-card');
    const addToCartBtn = document.createElement('button');
    addToCartBtn.innerHTML = '<i class="fas fa-cart-plus"></i> Add to Cart';
    addToCartBtn.className = 'bg-yellow-400 hover:bg-yellow-500 w-full p-2 rounded-lg mt-4 font-semibold text-sm';
    addToCartBtn.addEventListener('click', () => {
      const productName = card.querySelector('h2') ? card.querySelector('h2').textContent : 'Product';
      const productImage = card.querySelector('img') ? card.querySelector('img').src : '';
      addToCart(productName, productImage);
    });
    card.appendChild(addToCartBtn);
  });

  // Wishlist functionality
  productCards.forEach(card => {
    const wishlistBtn = document.createElement('button');
    wishlistBtn.className = 'wishlist-btn';
    wishlistBtn.innerHTML = '<i class="far fa-heart"></i>';
    wishlistBtn.addEventListener('click', function() {
      this.classList.toggle('active');
      const icon = this.querySelector('i');
      if (this.classList.contains('active')) {
        icon.className = 'fas fa-heart';
        showNotification('Added to wishlist!');
      } else {
        icon.className = 'far fa-heart';
        showNotification('Removed from wishlist!');
      }
    });
    card.style.position = 'relative';
    card.appendChild(wishlistBtn);
  });

  // Notification system
  function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
    notification.textContent = message;
    document.body.appendChild(notification);
    setTimeout(() => {
      notification.remove();
    }, 3000);
  }

  // Sign-in modal
  const signInBtn = document.querySelector('.p-2.nav-link-border');
  const signInModal = document.createElement('div');
  signInModal.className = 'modal';
  signInModal.innerHTML = `
    <div class="modal-content">
      <span class="close">&times;</span>
      <h2 class="text-2xl font-bold mb-4">Sign in</h2>
      <form>
        <input type="email" placeholder="Email" class="w-full p-2 border rounded mb-4" required>
        <input type="password" placeholder="Password" class="w-full p-2 border rounded mb-4" required>
        <button type="submit" class="bg-yellow-400 hover:bg-yellow-500 w-full p-2 rounded-lg font-semibold">Sign in</button>
      </form>
      <p class="mt-4 text-sm">New to Amazon? <a href="#" class="text-blue-600 hover:underline">Create your Amazon account</a></p>
    </div>
  `;
  document.body.appendChild(signInModal);

  signInBtn.addEventListener('click', () => {
    signInModal.style.display = 'block';
  });

  signInModal.querySelector('.close').addEventListener('click', () => {
    signInModal.style.display = 'none';
  });

  window.addEventListener('click', (event) => {
    if (event.target === signInModal) {
      signInModal.style.display = 'none';
    }
  });

  // Product detail modal
  const productLinks = document.querySelectorAll('a[href="#"]');
  productLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const productCard = this.closest('.product-card') || this.closest('div');
      const productName = productCard.querySelector('p') ? productCard.querySelector('p').textContent : 'Product';
      const productImage = productCard.querySelector('img') ? productCard.querySelector('img').src : '';

      const productModal = document.createElement('div');
      productModal.className = 'modal';
      productModal.innerHTML = `
        <div class="modal-content">
          <span class="close">&times;</span>
          <h2 class="text-2xl font-bold mb-4">${productName}</h2>
          <img src="${productImage}" alt="${productName}" class="w-full h-64 object-cover rounded mb-4">
          <p class="mb-4">Detailed product information would go here.</p>
          <button class="bg-yellow-400 hover:bg-yellow-500 w-full p-2 rounded-lg font-semibold">Add to Cart</button>
        </div>
      `;
      document.body.appendChild(productModal);
      productModal.style.display = 'block';

      productModal.querySelector('.close').addEventListener('click', () => {
        productModal.remove();
      });

      productModal.querySelector('button').addEventListener('click', () => {
        addToCart(productName, productImage);
        productModal.remove();
      });

      window.addEventListener('click', (event) => {
        if (event.target === productModal) {
          productModal.remove();
        }
      });
    });
  });

  // Interactive search bar
  const searchInput = document.querySelector('input[placeholder="Search Amazon.in"]');
  const searchContainer = searchInput.parentElement;
  const searchSuggestions = document.createElement('div');
  searchSuggestions.className = 'search-suggestions';
  searchContainer.appendChild(searchSuggestions);

  const suggestions = [
    'laptop', 'phone', 'headphones', 'books', 'clothing', 'electronics',
    'home appliances', 'sports', 'beauty', 'toys', 'furniture'
  ];

  searchInput.addEventListener('input', function() {
    const query = this.value.toLowerCase();
    searchSuggestions.innerHTML = '';
    if (query.length > 0) {
      const filteredSuggestions = suggestions.filter(item => item.includes(query));
      filteredSuggestions.forEach(suggestion => {
        const suggestionElement = document.createElement('div');
        suggestionElement.className = 'search-suggestion';
        suggestionElement.textContent = suggestion;
        suggestionElement.addEventListener('click', () => {
          searchInput.value = suggestion;
          searchSuggestions.style.display = 'none';
        });
        searchSuggestions.appendChild(suggestionElement);
      });
      searchSuggestions.style.display = filteredSuggestions.length > 0 ? 'block' : 'none';
    } else {
      searchSuggestions.style.display = 'none';
    }
  });

  document.addEventListener('click', (e) => {
    if (!searchContainer.contains(e.target)) {
      searchSuggestions.style.display = 'none';
    }
  });

  // Smooth scroll for navigation links
  const navLinks = document.querySelectorAll('a[href^="#"]');
  navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId !== '#') {
        e.preventDefault();
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          targetElement.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  });

  // Back to Top button
  const backToTopBtn = document.getElementById('backToTopBtn');
  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  });

  // Show/hide back to top button based on scroll
  window.addEventListener('scroll', () => {
    if (window.pageYOffset > 300) {
      backToTopBtn.style.display = 'block';
    } else {
      backToTopBtn.style.display = 'none';
    }
  });
});
