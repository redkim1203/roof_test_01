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
    <div class="min-h-screen">
      <!-- Header -->
      <header class="bg-gradient-to-r from-amber-500 to-orange-500 text-white py-6 shadow-lg">
        <div class="container mx-auto px-4">
          <div class="flex justify-between items-center">
            <div>
              <h1 class="text-4xl font-bold mb-2">
                <i class="fas fa-cat mr-3"></i>
                ${currentLang === 'ko' ? '루프캣미' : 'Roof Cat Me'}
              </h1>
              <p class="text-amber-100">
                ${currentLang === 'ko' ? '우리 고양이들을 만나보세요' : 'Meet Our Cats'}
              </p>
            </div>
            <button onclick="toggleLang()" class="bg-white text-amber-600 px-6 py-2 rounded-full font-bold hover:bg-amber-50 transition">
              <i class="fas fa-globe mr-2"></i>
              ${currentLang === 'ko' ? 'ENG' : '한국어'}
            </button>
          </div>
        </div>
      </header>

      <div class="container mx-auto px-4 py-8">
        <!-- Filter Tabs -->
        <div class="flex flex-wrap gap-2 mb-8 justify-center">
          <button onclick="filterBreed('ALL')" 
            class="filter-btn ${currentBreed === 'ALL' ? 'active' : ''} px-6 py-3 rounded-full font-bold transition shadow-md">
            ${currentLang === 'ko' ? '전체' : 'ALL'}
          </button>
          ${breeds.map(breed => `
            <button onclick="filterBreed('${breed}')" 
              class="filter-btn ${currentBreed === breed ? 'active' : ''} px-6 py-3 rounded-full font-bold transition shadow-md">
              ${breed}
            </button>
          `).join('')}
        </div>

        <!-- Cat Grid -->
        <div id="cat-grid" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          <!-- Cats will be rendered here -->
        </div>

        <!-- Modal for cat detail -->
        <div id="cat-modal" class="hidden fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onclick="closeModal(event)">
          <div class="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto" onclick="event.stopPropagation()">
            <div id="modal-content"></div>
          </div>
        </div>
      </div>
    </div>

    <style>
      .filter-btn {
        background: white;
        color: #f59e0b;
        border: 2px solid #f59e0b;
      }
      .filter-btn:hover {
        background: #fef3c7;
      }
      .filter-btn.active {
        background: #f59e0b;
        color: white;
      }
    </style>
  `;

  renderCatGrid();
}

// Render cat grid
function renderCatGrid() {
  const grid = document.getElementById('cat-grid');
  if (!grid) return;

  if (cats.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full text-center py-12 text-gray-500">
        <i class="fas fa-cat text-6xl mb-4"></i>
        <p class="text-xl">${currentLang === 'ko' ? '고양이가 없습니다' : 'No cats found'}</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = cats.map(cat => {
    const name = currentLang === 'ko' ? cat.name_ko : cat.name_en;
    const workStatus = cat.is_at_work ? 
      (currentLang === 'ko' ? '출근' : 'At Work') : 
      (currentLang === 'ko' ? '퇴근' : 'Off Work');
    const snackStatus = cat.snack_available ? 
      (currentLang === 'ko' ? '간식 가능' : 'Snack OK') : 
      (currentLang === 'ko' ? '간식 불가' : 'No Snack');
    
    return `
      <div class="cat-card bg-white rounded-lg shadow-lg cursor-pointer overflow-hidden" onclick="showCatDetail(${cat.id})">
        <div class="relative">
          <img src="${cat.main_image_url}" alt="${name}" class="w-full h-48 object-cover">
          
          <!-- Status badges -->
          <div class="absolute top-2 right-2 space-y-1">
            <div class="status-badge ${cat.is_at_work ? 'bg-green-600' : 'bg-gray-600'} text-white text-xs px-2 py-1 rounded">
              <i class="fas fa-${cat.is_at_work ? 'check-circle' : 'times-circle'} mr-1"></i>
              ${workStatus}
            </div>
            <div class="status-badge ${cat.snack_available ? 'bg-blue-600' : 'bg-red-600'} text-white text-xs px-2 py-1 rounded">
              <i class="fas fa-${cat.snack_available ? 'cookie' : 'ban'} mr-1"></i>
              ${snackStatus}
            </div>
          </div>
        </div>
        
        <div class="p-4">
          <h3 class="text-lg font-bold text-gray-800 mb-1">${name}</h3>
          <p class="text-sm text-gray-600">
            <i class="fas fa-paw mr-1"></i>${cat.breed}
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
          <button onclick="closeModal()" class="absolute top-4 right-4 bg-white rounded-full w-10 h-10 flex items-center justify-center shadow-lg hover:bg-gray-100 z-10">
            <i class="fas fa-times text-gray-600"></i>
          </button>
          
          <img src="${cat.main_image_url}" alt="${name}" class="w-full h-64 object-cover">
          
          <div class="p-6">
            <div class="flex justify-between items-start mb-4">
              <div>
                <h2 class="text-3xl font-bold text-gray-800 mb-2">${name}</h2>
                <p class="text-gray-600">
                  <i class="fas fa-paw mr-2"></i>${cat.breed}
                </p>
              </div>
              ${cat.qr_code_url ? `<img src="${cat.qr_code_url}" class="w-20 h-20" alt="QR Code">` : ''}
            </div>

            <!-- Status indicators -->
            <div class="flex gap-2 mb-4">
              <span class="px-3 py-1 rounded-full text-sm ${cat.is_at_work ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}">
                <i class="fas fa-${cat.is_at_work ? 'check-circle' : 'times-circle'} mr-1"></i>
                ${cat.is_at_work ? (currentLang === 'ko' ? '출근' : 'At Work') : (currentLang === 'ko' ? '퇴근' : 'Off Work')}
              </span>
              <span class="px-3 py-1 rounded-full text-sm ${cat.snack_available ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'}">
                <i class="fas fa-${cat.snack_available ? 'cookie' : 'ban'} mr-1"></i>
                ${cat.snack_available ? (currentLang === 'ko' ? '간식 가능' : 'Snack OK') : (currentLang === 'ko' ? '간식 불가' : 'No Snack')}
              </span>
            </div>

            <!-- Info Grid -->
            <div class="grid grid-cols-2 gap-4 mb-4 bg-gray-50 p-4 rounded-lg">
              <div>
                <p class="text-sm text-gray-600">${currentLang === 'ko' ? '생년월일' : 'Birth Date'}</p>
                <p class="font-bold">${cat.birth_date || 'N/A'}</p>
              </div>
              <div>
                <p class="text-sm text-gray-600">${currentLang === 'ko' ? '나이' : 'Age'}</p>
                <p class="font-bold">${cat.age} ${currentLang === 'ko' ? '살' : 'years'}</p>
              </div>
              <div>
                <p class="text-sm text-gray-600">${currentLang === 'ko' ? '성별' : 'Gender'}</p>
                <p class="font-bold">${cat.gender}</p>
              </div>
            </div>

            <!-- Personality -->
            <div class="mb-4">
              <h3 class="font-bold text-gray-800 mb-2">
                <i class="fas fa-heart mr-2 text-pink-500"></i>
                ${currentLang === 'ko' ? '성격' : 'Personality'}
              </h3>
              <p class="text-gray-700">${personality || 'N/A'}</p>
            </div>

            <!-- Special Notes -->
            <div class="mb-6">
              <h3 class="font-bold text-gray-800 mb-2">
                <i class="fas fa-star mr-2 text-yellow-500"></i>
                ${currentLang === 'ko' ? '특이사항' : 'Special Notes'}
              </h3>
              <p class="text-gray-700">${specialNotes || 'N/A'}</p>
            </div>

            <!-- Gallery -->
            ${gallery.length > 0 ? `
              <div>
                <h3 class="font-bold text-gray-800 mb-3">
                  <i class="fas fa-images mr-2 text-purple-500"></i>
                  ${currentLang === 'ko' ? '갤러리' : 'Gallery'}
                </h3>
                <div class="grid grid-cols-4 gap-2">
                  ${gallery.map(img => `
                    <img src="${img.image_url}" alt="Gallery" class="w-full h-24 object-cover rounded hover:opacity-75 cursor-pointer" onclick="window.open('${img.image_url}', '_blank')">
                  `).join('')}
                </div>
              </div>
            ` : ''}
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
