// Customer view app
let currentLang = 'ko';
let currentBreed = 'ALL';
let cats = [];
let breeds = [];
let searchQuery = '';

// Initialize app
async function init() {
  await loadBreeds();
  await loadCats();
  renderApp();
}

// Load breed list
async function loadBreeds() {
  try {
    const response = await axios.get('/api/breeds');
    if (response.data.success) {
      breeds = response.data.breeds.map(b => b.breed);
    }
  } catch (error) {
    console.error('Error loading breeds:', error);
  }
}

// Load cats with optional breed filter
async function loadCats(breed = 'ALL') {
  try {
    const url = breed === 'ALL' ? '/api/cats' : `/api/cats?breed=${breed}`;
    const response = await axios.get(url);
    if (response.data.success) {
      cats = response.data.cats;
      renderCatGrid();
    }
  } catch (error) {
    console.error('Error loading cats:', error);
  }
}

// Filter cats by search query
function getFilteredCats() {
  if (!searchQuery.trim()) return cats;
  
  const query = searchQuery.toLowerCase();
  return cats.filter(cat => {
    const nameKo = cat.name_ko?.toLowerCase() || '';
    const nameEn = cat.name_en?.toLowerCase() || '';
    const breed = cat.breed?.toLowerCase() || '';
    return nameKo.includes(query) || nameEn.includes(query) || breed.includes(query);
  });
}

// Handle search
function handleSearch(value) {
  searchQuery = value;
  renderCatGrid();
}

// Render main app structure
function renderApp() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="min-h-screen bg-white">
      <!-- Header - Reduced height -->
      <header class="text-white py-3 shadow-xl sticky top-0 z-40" style="background: linear-gradient(135deg, #FF5A00 0%, #FF7A30 100%);">
        <div class="max-w-screen-2xl mx-auto px-3 sm:px-4">
          <div class="flex justify-between items-center gap-3">
            <div class="flex items-center gap-3 flex-1">
              <h1 class="text-xl sm:text-2xl md:text-3xl font-black tracking-tight whitespace-nowrap">
                <i class="fas fa-cat mr-1 sm:mr-2"></i>
                ${currentLang === 'ko' ? '루프캣미' : 'Roof Cat Me'}
              </h1>
              
              <!-- Search bar -->
              <div class="hidden sm:flex flex-1 max-w-md">
                <div class="relative w-full">
                  <input 
                    type="text" 
                    placeholder="${currentLang === 'ko' ? '고양이 검색...' : 'Search cats...'}"
                    value="${searchQuery}"
                    oninput="handleSearch(this.value)"
                    class="w-full px-4 py-2 rounded-full text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-300"
                  >
                  <i class="fas fa-search absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                </div>
              </div>
            </div>
            
            <button onclick="toggleLang()" class="bg-white px-4 sm:px-6 py-2 rounded-full sm:rounded-2xl font-bold hover:bg-orange-50 transition shadow-lg hover:shadow-xl transform hover:scale-105 text-sm sm:text-base whitespace-nowrap" style="color: #FF5A00;">
              <i class="fas fa-globe mr-1 sm:mr-2"></i>
              ${currentLang === 'ko' ? 'EN' : '한'}
            </button>
          </div>
          
          <!-- Mobile search -->
          <div class="sm:hidden mt-3">
            <div class="relative w-full">
              <input 
                type="text" 
                placeholder="${currentLang === 'ko' ? '고양이 검색...' : 'Search cats...'}"
                value="${searchQuery}"
                oninput="handleSearch(this.value)"
                class="w-full px-4 py-2 rounded-full text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-300"
              >
              <i class="fas fa-search absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
            </div>
          </div>
        </div>
      </header>

      <!-- Filter Tabs -->
      <div class="sticky top-[60px] sm:top-[56px] z-30 bg-white shadow-md py-3 sm:py-4">
        <div class="max-w-screen-2xl mx-auto px-3 sm:px-4">
          <div class="flex flex-wrap gap-2 justify-center">
            <button onclick="filterBreed('ALL')" 
              class="filter-btn ${currentBreed === 'ALL' ? 'active' : ''} px-4 sm:px-6 py-1.5 sm:py-2 rounded-full font-bold transition shadow-md hover:shadow-lg transform hover:scale-105 text-sm sm:text-base">
              ${currentLang === 'ko' ? '전체' : 'ALL'}
            </button>
            ${breeds.map(breed => `
              <button onclick="filterBreed('${breed}')" 
                class="filter-btn ${currentBreed === breed ? 'active' : ''} px-4 sm:px-6 py-1.5 sm:py-2 rounded-full font-bold transition shadow-md hover:shadow-lg transform hover:scale-105 text-sm sm:text-base">
                ${breed}
              </button>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="max-w-screen-2xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
        <!-- Grid Layout -->
        <div id="cat-grid" class="grid-layout">
          <!-- Cats will be rendered here -->
        </div>

        <!-- Modal for cat detail -->
        <div id="cat-modal" class="hidden fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-3 sm:p-4" onclick="closeModal(event)">
          <div class="bg-white rounded-2xl sm:rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl modal-content-scroll" onclick="event.stopPropagation()">
            <div id="modal-content"></div>
          </div>
        </div>

        <!-- Gallery Lightbox -->
        <div id="gallery-lightbox" class="hidden" onclick="closeLightbox(event)">
          <div class="lightbox-close" onclick="event.stopPropagation(); closeLightbox()">
            <i class="fas fa-times"></i>
          </div>
          <img id="lightbox-image" src="" alt="Gallery" onclick="event.stopPropagation()">
        </div>
      </div>
    </div>

    <style>
      /* Filter buttons */
      .filter-btn {
        background: white;
        color: #FF5A00;
        border: 2px solid #FF5A00;
      }
      .filter-btn:hover {
        background: #FFF5F0;
      }
      .filter-btn.active {
        background: #FF5A00;
        color: white;
        border-color: #FF5A00;
      }

      /* Grid layout - horizontal wrapping */
      .grid-layout {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
      }
      
      @media (min-width: 640px) {
        .grid-layout {
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }
      }
      
      @media (min-width: 1024px) {
        .grid-layout {
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
        }
      }
      
      @media (min-width: 1280px) {
        .grid-layout {
          grid-template-columns: repeat(5, 1fr);
          gap: 20px;
        }
      }

      @media (min-width: 1536px) {
        .grid-layout {
          grid-template-columns: repeat(6, 1fr);
          gap: 24px;
        }
      }

      /* Cat card styles */
      .cat-card {
        position: relative;
        overflow: hidden;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        border: 3px solid transparent;
        cursor: pointer;
        display: flex;
        flex-direction: column;
      }
      
      .cat-card:hover {
        transform: translateY(-4px);
        box-shadow: 0 20px 40px -12px rgba(255, 90, 0, 0.3);
        border-color: #FF5A00;
      }

      /* Fixed aspect ratio for mobile thumbnails */
      .cat-image-container {
        width: 100%;
        padding-top: 100%; /* 1:1 aspect ratio */
        position: relative;
        overflow: hidden;
      }

      .cat-image {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      /* Status badges */
      .status-badge {
        backdrop-filter: blur(10px);
        font-weight: 700;
        letter-spacing: 0.025em;
      }

      /* Modal styles */
      .modal-image-container {
        width: 100%;
        aspect-ratio: 1 / 1;
        overflow: hidden;
        background: #f3f4f6;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .modal-image-container img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      /* Gallery grid */
      .gallery-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
      }

      @media (min-width: 640px) {
        .gallery-grid {
          grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
          gap: 12px;
        }
      }

      .gallery-item {
        aspect-ratio: 1 / 1;
        overflow: hidden;
        border-radius: 12px;
        cursor: pointer;
        transition: all 0.3s ease;
        border: 3px solid transparent;
      }

      .gallery-item:hover {
        transform: scale(1.05);
        box-shadow: 0 10px 25px -5px rgba(255, 90, 0, 0.4);
        border-color: #FF5A00;
      }

      .gallery-item img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      /* Custom scrollbar - auto hide */
      .modal-content-scroll {
        scrollbar-width: thin;
        scrollbar-color: rgba(255, 90, 0, 0.3) transparent;
      }

      .modal-content-scroll::-webkit-scrollbar {
        width: 8px;
      }

      .modal-content-scroll::-webkit-scrollbar-track {
        background: transparent;
      }

      .modal-content-scroll::-webkit-scrollbar-thumb {
        background-color: rgba(255, 90, 0, 0.3);
        border-radius: 10px;
        transition: background-color 0.3s;
      }

      .modal-content-scroll::-webkit-scrollbar-thumb:hover {
        background-color: rgba(255, 90, 0, 0.6);
      }

      /* Hide scrollbar when not scrolling */
      .modal-content-scroll:not(:hover)::-webkit-scrollbar-thumb {
        background-color: transparent;
      }

      /* Gallery lightbox */
      .gallery-lightbox {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.95);
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
      }

      .gallery-lightbox img {
        max-width: 100%;
        max-height: 100%;
        object-fit: contain;
        border-radius: 8px;
      }

      .lightbox-close {
        position: absolute;
        top: 20px;
        right: 20px;
        width: 50px;
        height: 50px;
        background: white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        font-size: 24px;
        color: #333;
        transition: all 0.3s ease;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      }

      .lightbox-close:hover {
        transform: scale(1.1);
        background: #FF5A00;
        color: white;
      }
    </style>
  `;

  renderCatGrid();
}

// Render cat grid with horizontal wrapping layout
function renderCatGrid() {
  const grid = document.getElementById('cat-grid');
  if (!grid) return;

  const filteredCats = getFilteredCats();

  if (filteredCats.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full text-center py-16 text-gray-400">
        <i class="fas fa-cat text-6xl mb-4"></i>
        <p class="text-xl font-bold">${currentLang === 'ko' ? '고양이가 없습니다' : 'No cats found'}</p>
      </div>
    `;
    return;
  }
  
  grid.innerHTML = filteredCats.map((cat) => {
    const name = currentLang === 'ko' ? cat.name_ko : cat.name_en;
    const workStatus = cat.is_at_work ? 
      (currentLang === 'ko' ? '출근' : 'Work') : 
      (currentLang === 'ko' ? '퇴근' : 'Off');
    const snackStatus = cat.snack_available ? 
      (currentLang === 'ko' ? '간식O' : 'Snack') : 
      (currentLang === 'ko' ? '간식X' : 'No');
    
    return `
      <div class="cat-card bg-white rounded-2xl shadow-lg overflow-hidden" onclick="showCatDetail(${cat.id})">
        <div class="cat-image-container">
          <img src="${cat.main_image_url}" alt="${name}" class="cat-image">
          
          <!-- Snack badge only -->
          <div class="absolute top-2 right-2">
            <div class="status-badge ${cat.snack_available ? 'bg-blue-500/95' : 'bg-red-500/95'} text-white text-xs px-2.5 py-1 rounded-full shadow-lg">
              <i class="fas fa-${cat.snack_available ? 'cookie' : 'ban'} mr-1"></i>
              ${snackStatus}
            </div>
          </div>
        </div>
        
        <div class="p-3 sm:p-4 bg-gradient-to-b from-orange-50/30 to-white">
          <div class="flex items-center justify-between gap-2 mb-1">
            <h3 class="text-base sm:text-lg font-black text-gray-800 truncate flex-1">${name}</h3>
            <span class="flex-shrink-0 ${cat.is_at_work ? 'text-green-500' : 'text-gray-400'}" title="${workStatus}">
              <i class="fas fa-${cat.is_at_work ? 'check-circle' : 'times-circle'} text-lg sm:text-xl"></i>
            </span>
          </div>
          <p class="text-xs sm:text-sm text-gray-600 font-semibold truncate">
            <i class="fas fa-paw mr-1" style="color: #FF5A00;"></i>${cat.breed}
          </p>
        </div>
      </div>
    `;
  }).join('');
}

// Show cat detail modal
async function showCatDetail(catId) {
  try {
    const response = await axios.get(`/api/cats/${catId}`);
    if (response.data.success) {
      const cat = response.data.cat;
      const gallery = response.data.gallery;
      
      const name = currentLang === 'ko' ? cat.name_ko : cat.name_en;
      const personality = currentLang === 'ko' ? cat.personality_ko : cat.personality_en;
      const specialNotes = currentLang === 'ko' ? cat.special_notes_ko : cat.special_notes_en;
      
      const modalContent = document.getElementById('modal-content');
      modalContent.innerHTML = `
        <div class="relative">
          <button onclick="closeModal()" class="absolute top-4 right-4 sm:top-6 sm:right-6 bg-white/95 backdrop-blur rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center shadow-2xl hover:bg-white z-10 transition transform hover:scale-110">
            <i class="fas fa-times text-gray-700 text-lg sm:text-xl"></i>
          </button>
          
          <!-- Square main image -->
          <div class="modal-image-container">
            <img src="${cat.main_image_url}" alt="${name}">
          </div>
          
          <div class="p-4 sm:p-6 md:p-8">
            <div class="flex justify-between items-start mb-4 sm:mb-6">
              <div class="flex-1 pr-4">
                <h2 class="text-2xl sm:text-3xl md:text-4xl font-black text-gray-800 mb-2 sm:mb-3">${name}</h2>
                <p class="text-gray-600 text-base sm:text-lg font-semibold">
                  <i class="fas fa-paw mr-2" style="color: #FF5A00;"></i>${cat.breed}
                </p>
              </div>
              ${cat.qr_code_url ? `<img src="${cat.qr_code_url}" class="w-16 h-16 sm:w-20 sm:h-20 rounded-xl shadow-lg flex-shrink-0" alt="QR Code">` : ''}
            </div>

            <!-- Status indicators -->
            <div class="flex flex-wrap gap-2 sm:gap-3 mb-4 sm:mb-6">
              <span class="px-3 sm:px-4 py-1.5 sm:py-2 rounded-2xl text-xs sm:text-sm font-bold shadow-md ${cat.is_at_work ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}">
                <i class="fas fa-${cat.is_at_work ? 'check-circle' : 'times-circle'} mr-1 sm:mr-2"></i>
                ${cat.is_at_work ? (currentLang === 'ko' ? '출근' : 'At Work') : (currentLang === 'ko' ? '퇴근' : 'Off Work')}
              </span>
              <span class="px-3 sm:px-4 py-1.5 sm:py-2 rounded-2xl text-xs sm:text-sm font-bold shadow-md ${cat.snack_available ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'}">
                <i class="fas fa-${cat.snack_available ? 'cookie' : 'ban'} mr-1 sm:mr-2"></i>
                ${cat.snack_available ? (currentLang === 'ko' ? '간식 가능' : 'Snack OK') : (currentLang === 'ko' ? '간식 불가' : 'No Snack')}
              </span>
            </div>

            <!-- Info Grid -->
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-6 p-3 sm:p-4 md:p-6 rounded-2xl shadow-md" style="background: linear-gradient(135deg, #FFF5F0, #FFE5D9);">
              <div>
                <p class="text-xs sm:text-sm text-gray-600 font-semibold mb-1">${currentLang === 'ko' ? '생년월일' : 'Birth'}</p>
                <p class="font-black text-gray-800 text-xs sm:text-sm md:text-base truncate">${cat.birth_date || 'N/A'}</p>
              </div>
              <div>
                <p class="text-xs sm:text-sm text-gray-600 font-semibold mb-1">${currentLang === 'ko' ? '나이' : 'Age'}</p>
                <p class="font-black text-gray-800 text-xs sm:text-sm md:text-base">${cat.age} ${currentLang === 'ko' ? '살' : 'yrs'}</p>
              </div>
              <div>
                <p class="text-xs sm:text-sm text-gray-600 font-semibold mb-1">${currentLang === 'ko' ? '성별' : 'Gender'}</p>
                <p class="font-black text-gray-800 text-xs sm:text-sm md:text-base">${cat.gender}</p>
              </div>
            </div>

            <!-- Personality -->
            <div class="mb-4 sm:mb-6 bg-pink-50 p-3 sm:p-4 md:p-5 rounded-2xl border-2 border-pink-200">
              <h3 class="font-black text-gray-800 mb-2 sm:mb-3 text-sm sm:text-base md:text-lg">
                <i class="fas fa-heart mr-2 text-pink-500"></i>
                ${currentLang === 'ko' ? '성격' : 'Personality'}
              </h3>
              <p class="text-gray-700 leading-relaxed text-xs sm:text-sm md:text-base">${personality || 'N/A'}</p>
            </div>

            <!-- Special Notes -->
            <div class="mb-6 sm:mb-8 p-3 sm:p-4 md:p-5 rounded-2xl border-2 shadow-md" style="background: #FFF5F0; border-color: #FF5A00;">
              <h3 class="font-black text-gray-800 mb-2 sm:mb-3 text-sm sm:text-base md:text-lg">
                <i class="fas fa-star mr-2" style="color: #FF5A00;"></i>
                ${currentLang === 'ko' ? '특이사항' : 'Special Notes'}
              </h3>
              <p class="text-gray-700 leading-relaxed text-xs sm:text-sm md:text-base">${specialNotes || 'N/A'}</p>
            </div>

            <!-- Gallery -->
            ${gallery.length > 0 ? `
              <div>
                <h3 class="font-black text-gray-800 mb-3 sm:mb-4 text-base sm:text-lg md:text-xl">
                  <i class="fas fa-images mr-2" style="color: #FF5A00;"></i>
                  ${currentLang === 'ko' ? '갤러리' : 'Gallery'}
                  <span class="text-xs sm:text-sm font-normal text-gray-500 ml-2">(${gallery.length}/10)</span>
                </h3>
                <div class="gallery-grid">
                  ${gallery.slice(0, 10).map(img => `
                    <div class="gallery-item">
                      <img src="${img.image_url}" alt="Gallery" onclick="event.stopPropagation(); openLightbox('${img.image_url}')">
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : `
              <div class="text-center py-6 sm:py-8 text-gray-400">
                <i class="fas fa-images text-4xl sm:text-5xl mb-3"></i>
                <p class="text-xs sm:text-sm md:text-base">${currentLang === 'ko' ? '갤러리 이미지가 없습니다' : 'No gallery images'}</p>
              </div>
            `}
          </div>
        </div>
      `;
      
      document.getElementById('cat-modal').classList.remove('hidden');
    }
  } catch (error) {
    console.error('Error loading cat detail:', error);
  }
}

// Close modal
function closeModal(event) {
  if (!event || event.target.id === 'cat-modal') {
    document.getElementById('cat-modal').classList.add('hidden');
  }
}

// Open lightbox
function openLightbox(imageUrl) {
  const lightbox = document.getElementById('gallery-lightbox');
  const lightboxImage = document.getElementById('lightbox-image');
  lightboxImage.src = imageUrl;
  lightbox.classList.remove('hidden');
  lightbox.classList.add('gallery-lightbox');
}

// Close lightbox
function closeLightbox(event) {
  // Stop event propagation if event exists
  if (event) {
    event.stopPropagation();
  }
  const lightbox = document.getElementById('gallery-lightbox');
  if (lightbox) {
    lightbox.classList.add('hidden');
    lightbox.classList.remove('gallery-lightbox');
  }
}

// Toggle language
function toggleLang() {
  currentLang = currentLang === 'ko' ? 'en' : 'ko';
  renderApp();
}

// Filter by breed
function filterBreed(breed) {
  currentBreed = breed;
  loadCats(breed);
  renderApp();
}

// Start the app
init();
