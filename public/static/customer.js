// Customer view app
let currentLang = 'ko';
let currentBreed = 'ALL';
let cats = [];
let breeds = [];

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

// Render main app structure
function renderApp() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="min-h-screen" style="background: linear-gradient(to bottom, #FFF5F0, #FFFFFF);">
      <!-- Header - Reduced height -->
      <header class="text-white py-3 shadow-xl sticky top-0 z-40" style="background: linear-gradient(135deg, #FF5A00 0%, #FF7A30 100%);">
        <div class="max-w-screen-2xl mx-auto px-4">
          <div class="flex justify-between items-center">
            <div>
              <h1 class="text-3xl font-black tracking-tight">
                <i class="fas fa-cat mr-2"></i>
                ${currentLang === 'ko' ? '루프캣미' : 'Roof Cat Me'}
              </h1>
            </div>
            <button onclick="toggleLang()" class="bg-white px-6 py-2 rounded-2xl font-bold hover:bg-orange-50 transition shadow-lg hover:shadow-xl transform hover:scale-105" style="color: #FF5A00;">
              <i class="fas fa-globe mr-2"></i>
              ${currentLang === 'ko' ? 'ENG' : '한국어'}
            </button>
          </div>
        </div>
      </header>

      <!-- Filter Tabs -->
      <div class="sticky top-[60px] z-30 bg-white/95 backdrop-blur-lg shadow-md py-4">
        <div class="max-w-screen-2xl mx-auto px-4">
          <div class="flex flex-wrap gap-2 justify-center">
            <button onclick="filterBreed('ALL')" 
              class="filter-btn ${currentBreed === 'ALL' ? 'active' : ''} px-6 py-2 rounded-full font-bold transition shadow-md hover:shadow-lg transform hover:scale-105">
              ${currentLang === 'ko' ? '전체' : 'ALL'}
            </button>
            ${breeds.map(breed => `
              <button onclick="filterBreed('${breed}')" 
                class="filter-btn ${currentBreed === breed ? 'active' : ''} px-6 py-2 rounded-full font-bold transition shadow-md hover:shadow-lg transform hover:scale-105">
                ${breed}
              </button>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="max-w-screen-2xl mx-auto px-4 py-6">
        <!-- Pinterest-style Masonry Grid -->
        <div id="cat-grid" class="masonry-grid">
          <!-- Cats will be rendered here -->
        </div>

        <!-- Modal for cat detail -->
        <div id="cat-modal" class="hidden fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4" onclick="closeModal(event)">
          <div class="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl" onclick="event.stopPropagation()">
            <div id="modal-content"></div>
          </div>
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

      /* Pinterest-style Masonry grid layout */
      .masonry-grid {
        column-count: 2;
        column-gap: 16px;
      }
      
      @media (min-width: 640px) {
        .masonry-grid {
          column-count: 3;
          column-gap: 20px;
        }
      }
      
      @media (min-width: 1024px) {
        .masonry-grid {
          column-count: 4;
          column-gap: 24px;
        }
      }
      
      @media (min-width: 1280px) {
        .masonry-grid {
          column-count: 5;
          column-gap: 24px;
        }
      }

      @media (min-width: 1536px) {
        .masonry-grid {
          column-count: 6;
          column-gap: 24px;
        }
      }

      .masonry-item {
        break-inside: avoid;
        margin-bottom: 16px;
        display: inline-block;
        width: 100%;
      }

      @media (min-width: 640px) {
        .masonry-item {
          margin-bottom: 20px;
        }
      }

      @media (min-width: 1024px) {
        .masonry-item {
          margin-bottom: 24px;
        }
      }

      /* Cat card styles */
      .cat-card {
        position: relative;
        overflow: hidden;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        border: 3px solid transparent;
        cursor: pointer;
      }
      
      .cat-card:hover {
        transform: translateY(-4px);
        box-shadow: 0 20px 40px -12px rgba(255, 90, 0, 0.3);
        border-color: #FF5A00;
      }

      .cat-image {
        width: 100%;
        height: auto;
        display: block;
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
        grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
        gap: 12px;
      }

      @media (max-width: 640px) {
        .gallery-grid {
          grid-template-columns: repeat(3, 1fr);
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
    </style>
  `;

  renderCatGrid();
}

// Render cat grid with Pinterest-style masonry layout
function renderCatGrid() {
  const grid = document.getElementById('cat-grid');
  if (!grid) return;

  if (cats.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full text-center py-16 text-gray-400">
        <i class="fas fa-cat text-6xl mb-4"></i>
        <p class="text-xl font-bold">${currentLang === 'ko' ? '고양이가 없습니다' : 'No cats found'}</p>
      </div>
    `;
    return;
  }
  
  grid.innerHTML = cats.map((cat) => {
    const name = currentLang === 'ko' ? cat.name_ko : cat.name_en;
    const workStatus = cat.is_at_work ? 
      (currentLang === 'ko' ? '출근' : 'At Work') : 
      (currentLang === 'ko' ? '퇴근' : 'Off Work');
    const snackStatus = cat.snack_available ? 
      (currentLang === 'ko' ? '간식 가능' : 'Snack OK') : 
      (currentLang === 'ko' ? '간식 불가' : 'No Snack');
    
    return `
      <div class="masonry-item">
        <div class="cat-card bg-white rounded-2xl shadow-lg overflow-hidden" onclick="showCatDetail(${cat.id})">
          <div class="relative">
            <img src="${cat.main_image_url}" alt="${name}" class="cat-image">
            
            <!-- Status badges -->
            <div class="absolute top-3 right-3 space-y-2">
              <div class="status-badge ${cat.is_at_work ? 'bg-green-500/95' : 'bg-gray-700/95'} text-white text-xs px-3 py-1.5 rounded-full shadow-lg">
                <i class="fas fa-${cat.is_at_work ? 'check-circle' : 'times-circle'} mr-1"></i>
                ${workStatus}
              </div>
              <div class="status-badge ${cat.snack_available ? 'bg-blue-500/95' : 'bg-red-500/95'} text-white text-xs px-3 py-1.5 rounded-full shadow-lg">
                <i class="fas fa-${cat.snack_available ? 'cookie' : 'ban'} mr-1"></i>
                ${snackStatus}
              </div>
            </div>
          </div>
          
          <div class="p-4" style="background: linear-gradient(to bottom, #FFF5F0, #FFFFFF);">
            <h3 class="text-lg font-black text-gray-800 mb-1">${name}</h3>
            <p class="text-sm text-gray-600 font-semibold">
              <i class="fas fa-paw mr-1" style="color: #FF5A00;"></i>${cat.breed}
            </p>
          </div>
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
          <button onclick="closeModal()" class="absolute top-6 right-6 bg-white/95 backdrop-blur rounded-full w-12 h-12 flex items-center justify-center shadow-2xl hover:bg-white z-10 transition transform hover:scale-110">
            <i class="fas fa-times text-gray-700 text-xl"></i>
          </button>
          
          <!-- Square main image -->
          <div class="modal-image-container">
            <img src="${cat.main_image_url}" alt="${name}">
          </div>
          
          <div class="p-6 md:p-8">
            <div class="flex justify-between items-start mb-6">
              <div>
                <h2 class="text-3xl md:text-4xl font-black text-gray-800 mb-3">${name}</h2>
                <p class="text-gray-600 text-lg font-semibold">
                  <i class="fas fa-paw mr-2" style="color: #FF5A00;"></i>${cat.breed}
                </p>
              </div>
              ${cat.qr_code_url ? `<img src="${cat.qr_code_url}" class="w-20 h-20 md:w-24 md:h-24 rounded-xl shadow-lg" alt="QR Code">` : ''}
            </div>

            <!-- Status indicators -->
            <div class="flex flex-wrap gap-3 mb-6">
              <span class="px-4 py-2 rounded-2xl text-sm font-bold shadow-md ${cat.is_at_work ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}">
                <i class="fas fa-${cat.is_at_work ? 'check-circle' : 'times-circle'} mr-2"></i>
                ${cat.is_at_work ? (currentLang === 'ko' ? '출근' : 'At Work') : (currentLang === 'ko' ? '퇴근' : 'Off Work')}
              </span>
              <span class="px-4 py-2 rounded-2xl text-sm font-bold shadow-md ${cat.snack_available ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'}">
                <i class="fas fa-${cat.snack_available ? 'cookie' : 'ban'} mr-2"></i>
                ${cat.snack_available ? (currentLang === 'ko' ? '간식 가능' : 'Snack OK') : (currentLang === 'ko' ? '간식 불가' : 'No Snack')}
              </span>
            </div>

            <!-- Info Grid -->
            <div class="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6 p-4 md:p-6 rounded-2xl shadow-md" style="background: linear-gradient(135deg, #FFF5F0, #FFE5D9);">
              <div>
                <p class="text-sm text-gray-600 font-semibold mb-1">${currentLang === 'ko' ? '생년월일' : 'Birth Date'}</p>
                <p class="font-black text-gray-800 text-sm md:text-base">${cat.birth_date || 'N/A'}</p>
              </div>
              <div>
                <p class="text-sm text-gray-600 font-semibold mb-1">${currentLang === 'ko' ? '나이' : 'Age'}</p>
                <p class="font-black text-gray-800 text-sm md:text-base">${cat.age} ${currentLang === 'ko' ? '살' : 'years'}</p>
              </div>
              <div>
                <p class="text-sm text-gray-600 font-semibold mb-1">${currentLang === 'ko' ? '성별' : 'Gender'}</p>
                <p class="font-black text-gray-800 text-sm md:text-base">${cat.gender}</p>
              </div>
            </div>

            <!-- Personality -->
            <div class="mb-6 bg-pink-50 p-4 md:p-5 rounded-2xl border-2 border-pink-200">
              <h3 class="font-black text-gray-800 mb-3 text-base md:text-lg">
                <i class="fas fa-heart mr-2 text-pink-500"></i>
                ${currentLang === 'ko' ? '성격' : 'Personality'}
              </h3>
              <p class="text-gray-700 leading-relaxed text-sm md:text-base">${personality || 'N/A'}</p>
            </div>

            <!-- Special Notes -->
            <div class="mb-8 p-4 md:p-5 rounded-2xl border-2 shadow-md" style="background: #FFF5F0; border-color: #FF5A00;">
              <h3 class="font-black text-gray-800 mb-3 text-base md:text-lg">
                <i class="fas fa-star mr-2" style="color: #FF5A00;"></i>
                ${currentLang === 'ko' ? '특이사항' : 'Special Notes'}
              </h3>
              <p class="text-gray-700 leading-relaxed text-sm md:text-base">${specialNotes || 'N/A'}</p>
            </div>

            <!-- Gallery -->
            ${gallery.length > 0 ? `
              <div>
                <h3 class="font-black text-gray-800 mb-4 text-lg md:text-xl">
                  <i class="fas fa-images mr-2" style="color: #FF5A00;"></i>
                  ${currentLang === 'ko' ? '갤러리' : 'Gallery'}
                  <span class="text-sm font-normal text-gray-500 ml-2">(${gallery.length}/10)</span>
                </h3>
                <div class="gallery-grid">
                  ${gallery.slice(0, 10).map(img => `
                    <div class="gallery-item">
                      <img src="${img.image_url}" alt="Gallery" onclick="window.open('${img.image_url}', '_blank')">
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : `
              <div class="text-center py-8 text-gray-400">
                <i class="fas fa-images text-5xl mb-3"></i>
                <p class="text-sm md:text-base">${currentLang === 'ko' ? '갤러리 이미지가 없습니다' : 'No gallery images'}</p>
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
