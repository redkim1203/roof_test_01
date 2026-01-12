// Admin Panel
let adminCats = [];
let editingCatId = null;

// Initialize admin panel
async function initAdmin() {
  renderAdminApp();
  await loadAdminCats();
}

// Load all cats for admin
async function loadAdminCats() {
  try {
    const response = await axios.get('/api/cats');
    if (response.data.success) {
      adminCats = response.data.cats;
      renderCatList();
    }
  } catch (error) {
    console.error('Error loading cats:', error);
    alert('고양이 목록을 불러오는데 실패했습니다.');
  }
}

// Render admin app structure
function renderAdminApp() {
  const app = document.getElementById('admin-app');
  app.innerHTML = `
    <div class="min-h-screen bg-gray-100">
      <!-- Header -->
      <header class="bg-indigo-600 text-white py-6 shadow-lg">
        <div class="container mx-auto px-4">
          <div class="flex justify-between items-center">
            <div>
              <h1 class="text-3xl font-bold">
                <i class="fas fa-shield-alt mr-3"></i>
                루프캣미 관리자
              </h1>
              <p class="text-indigo-200 mt-1">고양이 프로필 관리 시스템</p>
            </div>
            <a href="/" class="bg-white text-indigo-600 px-6 py-2 rounded-lg font-bold hover:bg-indigo-50 transition">
              <i class="fas fa-home mr-2"></i>
              고객 페이지
            </a>
          </div>
        </div>
      </header>

      <div class="container mx-auto px-4 py-8">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Cat List -->
          <div class="lg:col-span-1">
            <div class="bg-white rounded-lg shadow-lg p-6">
              <div class="flex justify-between items-center mb-4">
                <h2 class="text-xl font-bold text-gray-800">
                  <i class="fas fa-list mr-2"></i>고양이 목록
                </h2>
                <button onclick="showAddForm()" class="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition">
                  <i class="fas fa-plus mr-1"></i>추가
                </button>
              </div>
              <div id="cat-list" class="space-y-2 max-h-[calc(100vh-250px)] overflow-y-auto">
                <!-- Cat list will be rendered here -->
              </div>
            </div>
          </div>

          <!-- Edit Form -->
          <div class="lg:col-span-2">
            <div class="bg-white rounded-lg shadow-lg p-6">
              <h2 class="text-xl font-bold text-gray-800 mb-6">
                <i class="fas fa-edit mr-2"></i>
                <span id="form-title">고양이 추가</span>
              </h2>
              <form id="cat-form" class="space-y-4">
                <input type="hidden" id="cat-id">

                <!-- Names -->
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-bold text-gray-700 mb-2">이름 (한글) *</label>
                    <input type="text" id="name-ko" required class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
                  </div>
                  <div>
                    <label class="block text-sm font-bold text-gray-700 mb-2">Name (English) *</label>
                    <input type="text" id="name-en" required class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
                  </div>
                </div>

                <!-- Breed, Age, Gender -->
                <div class="grid grid-cols-3 gap-4">
                  <div>
                    <label class="block text-sm font-bold text-gray-700 mb-2">품종 *</label>
                    <input type="text" id="breed" required placeholder="Exotic Short Hair" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
                  </div>
                  <div>
                    <label class="block text-sm font-bold text-gray-700 mb-2">나이 *</label>
                    <input type="number" id="age" required min="0" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
                  </div>
                  <div>
                    <label class="block text-sm font-bold text-gray-700 mb-2">성별 *</label>
                    <select id="gender" required class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                </div>

                <!-- Birth Date -->
                <div>
                  <label class="block text-sm font-bold text-gray-700 mb-2">생년월일</label>
                  <input type="date" id="birth-date" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
                </div>

                <!-- Main Image URL -->
                <div>
                  <label class="block text-sm font-bold text-gray-700 mb-2">메인 이미지 URL *</label>
                  <input type="url" id="main-image" required placeholder="https://..." class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
                </div>

                <!-- Personality -->
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-bold text-gray-700 mb-2">성격 (한글)</label>
                    <textarea id="personality-ko" rows="3" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"></textarea>
                  </div>
                  <div>
                    <label class="block text-sm font-bold text-gray-700 mb-2">Personality (English)</label>
                    <textarea id="personality-en" rows="3" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"></textarea>
                  </div>
                </div>

                <!-- Special Notes -->
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-bold text-gray-700 mb-2">특이사항 (한글)</label>
                    <textarea id="special-notes-ko" rows="3" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"></textarea>
                  </div>
                  <div>
                    <label class="block text-sm font-bold text-gray-700 mb-2">Special Notes (English)</label>
                    <textarea id="special-notes-en" rows="3" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"></textarea>
                  </div>
                </div>

                <!-- Status Toggles -->
                <div class="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                  <div>
                    <label class="flex items-center space-x-3 cursor-pointer">
                      <input type="checkbox" id="is-at-work" checked class="w-5 h-5 text-indigo-600 rounded">
                      <span class="font-bold text-gray-700">
                        <i class="fas fa-check-circle mr-2 text-green-500"></i>출근 상태
                      </span>
                    </label>
                  </div>
                  <div>
                    <label class="flex items-center space-x-3 cursor-pointer">
                      <input type="checkbox" id="snack-available" checked class="w-5 h-5 text-indigo-600 rounded">
                      <span class="font-bold text-gray-700">
                        <i class="fas fa-cookie mr-2 text-blue-500"></i>간식 가능
                      </span>
                    </label>
                  </div>
                </div>

                <!-- Action Buttons -->
                <div class="flex gap-3 pt-4">
                  <button type="submit" class="flex-1 bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 transition">
                    <i class="fas fa-save mr-2"></i>저장
                  </button>
                  <button type="button" onclick="resetForm()" class="px-6 py-3 bg-gray-300 text-gray-700 rounded-lg font-bold hover:bg-gray-400 transition">
                    <i class="fas fa-redo mr-2"></i>초기화
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Form submit handler
  document.getElementById('cat-form').addEventListener('submit', handleFormSubmit);
}

// Render cat list
function renderCatList() {
  const list = document.getElementById('cat-list');
  if (!list) return;

  if (adminCats.length === 0) {
    list.innerHTML = '<p class="text-gray-500 text-center py-4">고양이가 없습니다</p>';
    return;
  }

  list.innerHTML = adminCats.map(cat => `
    <div class="cat-list-item border rounded-lg p-3 hover:bg-gray-50 transition ${editingCatId === cat.id ? 'bg-indigo-50 border-indigo-300' : ''}">
      <div class="flex items-center gap-3">
        <img src="${cat.main_image_url}" alt="${cat.name_ko}" class="w-16 h-16 object-cover rounded-lg">
        <div class="flex-1">
          <p class="font-bold text-gray-800">${cat.name_ko}</p>
          <p class="text-sm text-gray-600">${cat.breed}</p>
          <div class="flex gap-1 mt-1">
            <span class="text-xs px-2 py-0.5 rounded ${cat.is_at_work ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}">
              ${cat.is_at_work ? '출근' : '퇴근'}
            </span>
            <span class="text-xs px-2 py-0.5 rounded ${cat.snack_available ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'}">
              ${cat.snack_available ? '간식O' : '간식X'}
            </span>
          </div>
        </div>
        <div class="flex flex-col gap-1">
          <button onclick="editCat(${cat.id})" class="text-blue-600 hover:text-blue-800" title="수정">
            <i class="fas fa-edit"></i>
          </button>
          <button onclick="toggleStatus(${cat.id}, ${cat.is_at_work}, ${cat.snack_available})" class="text-green-600 hover:text-green-800" title="상태 변경">
            <i class="fas fa-toggle-on"></i>
          </button>
          <button onclick="deleteCat(${cat.id})" class="text-red-600 hover:text-red-800" title="삭제">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

// Show add form
function showAddForm() {
  resetForm();
  document.getElementById('form-title').textContent = '고양이 추가';
}

// Edit cat
async function editCat(catId) {
  try {
    const response = await axios.get(`/api/cats/${catId}`);
    if (response.data.success) {
      const cat = response.data.cat;
      editingCatId = catId;
      
      document.getElementById('form-title').textContent = '고양이 수정';
      document.getElementById('cat-id').value = cat.id;
      document.getElementById('name-ko').value = cat.name_ko;
      document.getElementById('name-en').value = cat.name_en;
      document.getElementById('breed').value = cat.breed;
      document.getElementById('age').value = cat.age;
      document.getElementById('gender').value = cat.gender;
      document.getElementById('birth-date').value = cat.birth_date || '';
      document.getElementById('main-image').value = cat.main_image_url;
      document.getElementById('personality-ko').value = cat.personality_ko || '';
      document.getElementById('personality-en').value = cat.personality_en || '';
      document.getElementById('special-notes-ko').value = cat.special_notes_ko || '';
      document.getElementById('special-notes-en').value = cat.special_notes_en || '';
      document.getElementById('is-at-work').checked = cat.is_at_work;
      document.getElementById('snack-available').checked = cat.snack_available;
      
      renderCatList(); // Re-render to highlight selected cat
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  } catch (error) {
    console.error('Error loading cat:', error);
    alert('고양이 정보를 불러오는데 실패했습니다.');
  }
}

// Toggle cat status (quick toggle)
async function toggleStatus(catId, currentWorkStatus, currentSnackStatus) {
  const options = `
    <div class="space-y-4">
      <label class="flex items-center space-x-3 cursor-pointer">
        <input type="checkbox" id="quick-work" ${currentWorkStatus ? 'checked' : ''} class="w-5 h-5">
        <span class="font-bold">출근 상태</span>
      </label>
      <label class="flex items-center space-x-3 cursor-pointer">
        <input type="checkbox" id="quick-snack" ${currentSnackStatus ? 'checked' : ''} class="w-5 h-5">
        <span class="font-bold">간식 가능</span>
      </label>
    </div>
  `;

  const confirmed = confirm('상태를 변경하시겠습니까?');
  if (!confirmed) return;

  try {
    const isAtWork = document.getElementById('quick-work')?.checked ?? !currentWorkStatus;
    const snackAvailable = document.getElementById('quick-snack')?.checked ?? !currentSnackStatus;
    
    await axios.patch(`/api/cats/${catId}/status`, {
      is_at_work: isAtWork ? 1 : 0,
      snack_available: snackAvailable ? 1 : 0
    });
    
    alert('상태가 변경되었습니다.');
    await loadAdminCats();
  } catch (error) {
    console.error('Error updating status:', error);
    alert('상태 변경에 실패했습니다.');
  }
}

// Delete cat
async function deleteCat(catId) {
  const confirmed = confirm('정말로 이 고양이를 삭제하시겠습니까?\n이 작업은 되돌릴 수 없습니다.');
  if (!confirmed) return;

  try {
    await axios.delete(`/api/cats/${catId}`);
    alert('삭제되었습니다.');
    await loadAdminCats();
    if (editingCatId === catId) {
      resetForm();
    }
  } catch (error) {
    console.error('Error deleting cat:', error);
    alert('삭제에 실패했습니다.');
  }
}

// Handle form submit
async function handleFormSubmit(e) {
  e.preventDefault();
  
  const catId = document.getElementById('cat-id').value;
  const data = {
    name_ko: document.getElementById('name-ko').value,
    name_en: document.getElementById('name-en').value,
    breed: document.getElementById('breed').value,
    age: parseInt(document.getElementById('age').value),
    gender: document.getElementById('gender').value,
    birth_date: document.getElementById('birth-date').value,
    main_image_url: document.getElementById('main-image').value,
    personality_ko: document.getElementById('personality-ko').value,
    personality_en: document.getElementById('personality-en').value,
    special_notes_ko: document.getElementById('special-notes-ko').value,
    special_notes_en: document.getElementById('special-notes-en').value,
    is_at_work: document.getElementById('is-at-work').checked ? 1 : 0,
    snack_available: document.getElementById('snack-available').checked ? 1 : 0
  };

  try {
    if (catId) {
      // Update existing cat
      await axios.put(`/api/cats/${catId}`, data);
      alert('수정되었습니다.');
    } else {
      // Create new cat
      await axios.post('/api/cats', data);
      alert('추가되었습니다.');
    }
    
    await loadAdminCats();
    resetForm();
  } catch (error) {
    console.error('Error saving cat:', error);
    alert('저장에 실패했습니다.');
  }
}

// Reset form
function resetForm() {
  editingCatId = null;
  document.getElementById('form-title').textContent = '고양이 추가';
  document.getElementById('cat-form').reset();
  document.getElementById('cat-id').value = '';
  document.getElementById('is-at-work').checked = true;
  document.getElementById('snack-available').checked = true;
  renderCatList();
}

// Start the admin app
initAdmin();
