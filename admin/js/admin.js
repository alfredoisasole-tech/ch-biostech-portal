// ====================================================================
//  ADMINISTRATION CH BIOSTECH (NKOLO MBOKA) — JAVASCRIPT
// ====================================================================

// --- Authentication Guard ---
const token = localStorage.getItem('ch_admin_token');
const userEmail = localStorage.getItem('ch_admin_email') || 'admin@chbiostech.cd';

if (!token) {
  window.location.href = '/nkolo-mboka/login';
}

document.getElementById('user-display').textContent = userEmail;

// --- State Cache ---
let allProducts = [];
let allCategories = [];
let allSettings = {};

// ====================================================================
//  API HELPER WITH AUTH
// ====================================================================
async function api(endpoint, options = {}) {
  const headers = options.headers || {};
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }
  headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(endpoint, { ...options, headers });
  if (res.status === 401) {
    localStorage.removeItem('ch_admin_token');
    localStorage.removeItem('ch_admin_email');
    window.location.href = '/nkolo-mboka/login';
    return null;
  }
  return res;
}

// ====================================================================
//  TOAST NOTIFICATIONS
// ====================================================================
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type === 'error' ? 'error' : ''}`;
  toast.innerHTML = `
    <span class="material-symbols-outlined text-lg ${type === 'error' ? 'text-rose-400' : 'text-emerald-400'}">
      ${type === 'error' ? 'error' : 'check_circle'}
    </span>
    <span class="text-xs md:text-sm font-medium">${message}</span>
  `;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ====================================================================
//  LOGOUT
// ====================================================================
document.getElementById('logout-btn').addEventListener('click', () => {
  if (confirm('Voulez-vous vraiment vous déconnecter ?')) {
    localStorage.removeItem('ch_admin_token');
    localStorage.removeItem('ch_admin_email');
    window.location.href = '/nkolo-mboka/login';
  }
});

// ====================================================================
//  TAB NAVIGATION
// ====================================================================
const tabs = document.querySelectorAll('.admin-tab');
const contents = document.querySelectorAll('.tab-content');

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.tab;
    tabs.forEach(t => t.classList.remove('active'));
    contents.forEach(c => c.classList.add('hidden'));

    tab.classList.add('active');
    document.getElementById(`tab-${target}`).classList.remove('hidden');
  });
});

// ====================================================================
//  INITIAL DATA LOAD
// ====================================================================
async function loadAll() {
  await Promise.all([loadCategories(), loadProducts(), loadSettings()]);
  updateKPIs();
}

function updateKPIs() {
  document.getElementById('stat-total-products').textContent = allProducts.length;
  document.getElementById('stat-active-products').textContent = allProducts.filter(p => p.isActive).length;
  document.getElementById('stat-categories').textContent = allCategories.length;
}

// ====================================================================
//  CATEGORIES
// ====================================================================
async function loadCategories() {
  try {
    const res = await api('/api/admin/categories');
    if (!res || !res.ok) return;
    allCategories = await res.json();

    renderCategoriesTable();
    populateCategoryDropdowns();
  } catch (err) {
    showToast('Erreur lors du chargement des catégories', 'error');
  }
}

function populateCategoryDropdowns() {
  const filterSelect = document.getElementById('filter-category');
  const modalSelect = document.getElementById('product-category');

  // Filter dropdown
  const currentFilter = filterSelect.value;
  filterSelect.innerHTML = '<option value="">Toutes catégories</option>';
  allCategories.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = c.name;
    filterSelect.appendChild(opt);
  });
  filterSelect.value = currentFilter;

  // Modal dropdown
  modalSelect.innerHTML = '<option value="">Sélectionner une catégorie</option>';
  allCategories.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = c.name;
    modalSelect.appendChild(opt);
  });
}

function renderCategoriesTable() {
  const tbody = document.getElementById('categories-table-body');
  if (allCategories.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="p-8 text-center text-slate-500">Aucune catégorie trouvée</td></tr>';
    return;
  }

  tbody.innerHTML = allCategories.map(c => `
    <tr class="hover:bg-white/[0.02] transition-colors">
      <td class="p-4 font-medium text-slate-200">${escapeHtml(c.name)}</td>
      <td class="p-4 text-center">
        <span class="px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-mono">
          ${c._count?.products || 0}
        </span>
      </td>
      <td class="p-4 text-center text-slate-400 font-mono text-xs">${c.sortOrder}</td>
      <td class="p-4 text-center">
        <button onclick="toggleCategoryStatus(${c.id}, ${c.isActive})" class="${c.isActive ? 'badge-active' : 'badge-inactive'} cursor-pointer hover:opacity-80 transition-opacity">
          ${c.isActive ? 'Actif' : 'Inactif'}
        </button>
      </td>
      <td class="p-4 text-right">
        <button onclick="deleteCategory(${c.id}, '${escapeHtml(c.name)}', ${c._count?.products || 0})" class="text-rose-400 hover:text-rose-300 p-1 rounded hover:bg-rose-500/10 transition-colors" title="Supprimer">
          <span class="material-symbols-outlined text-lg">delete</span>
        </button>
      </td>
    </tr>
  `).join('');
}

// Add category form
document.getElementById('category-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('category-name').value.trim();
  const sortOrder = parseInt(document.getElementById('category-sort').value, 10) || 0;

  try {
    const res = await api('/api/admin/categories', {
      method: 'POST',
      body: JSON.stringify({ name, sortOrder }),
    });
    if (!res || !res.ok) throw new Error('Erreur lors de la création');

    showToast('Catégorie ajoutée avec succès !');
    document.getElementById('category-name').value = '';
    document.getElementById('category-sort').value = '0';
    await loadCategories();
    updateKPIs();
  } catch (err) {
    showToast(err.message, 'error');
  }
});

async function toggleCategoryStatus(id, currentStatus) {
  try {
    const res = await api(`/api/admin/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ isActive: !currentStatus }),
    });
    if (!res || !res.ok) throw new Error('Erreur lors de la mise à jour');
    showToast('Statut mis à jour');
    await loadCategories();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function deleteCategory(id, name, productCount) {
  if (productCount > 0) {
    alert(`Impossible de supprimer la catégorie "${name}" car elle contient ${productCount} produit(s). Veuillez d'abord supprimer ou réassigner ces produits.`);
    return;
  }
  if (!confirm(`Confirmer la suppression de la catégorie "${name}" ?`)) return;

  try {
    const res = await api(`/api/admin/categories/${id}`, { method: 'DELETE' });
    if (!res || !res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Erreur lors de la suppression');
    }
    showToast('Catégorie supprimée');
    await loadCategories();
    updateKPIs();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ====================================================================
//  PRODUCTS
// ====================================================================
async function loadProducts() {
  try {
    const res = await api('/api/admin/products');
    if (!res || !res.ok) return;
    allProducts = await res.json();
    renderProductsTable();
  } catch (err) {
    showToast('Erreur lors du chargement des produits', 'error');
  }
}

function renderProductsTable() {
  const tbody = document.getElementById('products-table-body');
  const search = document.getElementById('search-product').value.toLowerCase().trim();
  const categoryFilter = document.getElementById('filter-category').value;

  const filtered = allProducts.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search) || (p.description && p.description.toLowerCase().includes(search));
    const matchCategory = !categoryFilter || p.categoryId === parseInt(categoryFilter, 10);
    return matchSearch && matchCategory;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="p-8 text-center text-slate-500">Aucun produit ne correspond à la recherche</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map(p => `
    <tr class="hover:bg-white/[0.02] transition-colors">
      <td class="p-4">
        <div class="w-12 h-12 rounded-lg bg-slate-900 border border-white/10 overflow-hidden flex items-center justify-center">
          ${p.imageUrl ? `<img src="${p.imageUrl}" alt="${escapeHtml(p.name)}" class="w-full h-full object-cover">` : `<span class="material-symbols-outlined text-slate-600">image</span>`}
        </div>
      </td>
      <td class="p-4">
        <div class="font-semibold text-slate-200">${escapeHtml(p.name)}</div>
        <div class="text-xs text-slate-400 line-clamp-1 max-w-xs">${escapeHtml(p.description || 'Aucune description')}</div>
      </td>
      <td class="p-4">
        <span class="px-2.5 py-1 rounded bg-white/5 border border-white/10 text-xs text-slate-300">
          ${escapeHtml(p.category?.name || 'Inconnue')}
        </span>
      </td>
      <td class="p-4 text-center font-mono text-xs text-slate-400">${p.sortOrder}</td>
      <td class="p-4 text-center">
        <button onclick="toggleProductStatus(${p.id}, ${p.isActive})" class="${p.isActive ? 'badge-active' : 'badge-inactive'} cursor-pointer hover:opacity-80 transition-opacity">
          ${p.isActive ? 'Actif' : 'Inactif'}
        </button>
      </td>
      <td class="p-4 text-right">
        <div class="inline-flex items-center gap-1">
          <button onclick="openEditProductModal(${p.id})" class="text-cyan-400 hover:text-cyan-300 p-1.5 rounded hover:bg-cyan-500/10 transition-colors" title="Modifier">
            <span class="material-symbols-outlined text-lg">edit</span>
          </button>
          <button onclick="deleteProduct(${p.id}, '${escapeHtml(p.name)}')" class="text-rose-400 hover:text-rose-300 p-1.5 rounded hover:bg-rose-500/10 transition-colors" title="Supprimer">
            <span class="material-symbols-outlined text-lg">delete</span>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

// Search and filter listeners
document.getElementById('search-product').addEventListener('input', renderProductsTable);
document.getElementById('filter-category').addEventListener('change', renderProductsTable);

async function toggleProductStatus(id, currentStatus) {
  try {
    const res = await api(`/api/admin/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ isActive: !currentStatus }),
    });
    if (!res || !res.ok) throw new Error('Erreur lors de la mise à jour');
    showToast('Statut du produit mis à jour');
    await loadProducts();
    updateKPIs();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function deleteProduct(id, name) {
  if (!confirm(`Voulez-vous vraiment supprimer le produit "${name}" ?`)) return;

  try {
    const res = await api(`/api/admin/products/${id}`, { method: 'DELETE' });
    if (!res || !res.ok) throw new Error('Erreur lors de la suppression');
    showToast('Produit supprimé');
    await loadProducts();
    updateKPIs();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ====================================================================
//  PRODUCT MODAL (CREATE / EDIT)
// ====================================================================
const productModal = document.getElementById('product-modal');
const productForm = document.getElementById('product-form');
const modalTitle = document.getElementById('modal-title');
const productFileInput = document.getElementById('product-file');
const fileNameDisplay = document.getElementById('file-name-display');
const imageUrlInput = document.getElementById('product-image-url');
const imagePreviewContainer = document.getElementById('image-preview-container');
const imagePreview = document.getElementById('image-preview');

document.getElementById('btn-add-product').addEventListener('click', () => {
  openCreateProductModal();
});

document.getElementById('modal-close').addEventListener('click', closeProductModal);
document.getElementById('modal-cancel').addEventListener('click', closeProductModal);

function openCreateProductModal() {
  productForm.reset();
  document.getElementById('product-id').value = '';
  document.getElementById('product-active').checked = true;
  document.getElementById('product-sort').value = '0';
  fileNameDisplay.textContent = 'Aucun fichier sélectionné';
  imagePreviewContainer.classList.add('hidden');
  modalTitle.textContent = 'Nouveau Produit';
  productModal.classList.remove('hidden');
}

function openEditProductModal(id) {
  const prod = allProducts.find(p => p.id === id);
  if (!prod) return;

  document.getElementById('product-id').value = prod.id;
  document.getElementById('product-name').value = prod.name;
  document.getElementById('product-category').value = prod.categoryId;
  document.getElementById('product-desc').value = prod.description || '';
  document.getElementById('product-sort').value = prod.sortOrder;
  document.getElementById('product-active').checked = prod.isActive;
  imageUrlInput.value = prod.imageUrl || '';
  fileNameDisplay.textContent = 'Aucun nouveau fichier';

  if (prod.imageUrl) {
    imagePreview.src = prod.imageUrl;
    imagePreviewContainer.classList.remove('hidden');
  } else {
    imagePreviewContainer.classList.add('hidden');
  }

  modalTitle.textContent = 'Modifier le Produit';
  productModal.classList.remove('hidden');
}

function closeProductModal() {
  productModal.classList.add('hidden');
}

// File input change preview
productFileInput.addEventListener('change', () => {
  if (productFileInput.files && productFileInput.files[0]) {
    const file = productFileInput.files[0];
    fileNameDisplay.textContent = file.name;
    const reader = new FileReader();
    reader.onload = (e) => {
      imagePreview.src = e.target.result;
      imagePreviewContainer.classList.remove('hidden');
    };
    reader.readAsDataURL(file);
  }
});

// URL input change preview
imageUrlInput.addEventListener('input', () => {
  const val = imageUrlInput.value.trim();
  if (val) {
    imagePreview.src = val;
    imagePreviewContainer.classList.remove('hidden');
  }
});

// Form Submit (Multipart / Form-Data)
productForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const saveBtn = document.getElementById('product-save-btn');
  saveBtn.disabled = true;
  saveBtn.classList.add('opacity-75');

  const id = document.getElementById('product-id').value;
  const name = document.getElementById('product-name').value.trim();
  const categoryId = document.getElementById('product-category').value;
  const description = document.getElementById('product-desc').value.trim();
  const sortOrder = document.getElementById('product-sort').value;
  const isActive = document.getElementById('product-active').checked;
  const imageUrl = imageUrlInput.value.trim();

  const formData = new FormData();
  formData.append('name', name);
  formData.append('categoryId', categoryId);
  formData.append('description', description);
  formData.append('sortOrder', sortOrder);
  formData.append('isActive', isActive);
  if (imageUrl) formData.append('imageUrl', imageUrl);

  if (productFileInput.files && productFileInput.files[0]) {
    formData.append('image', productFileInput.files[0]);
  }

  try {
    const url = id ? `/api/admin/products/${id}` : '/api/admin/products';
    const method = id ? 'PUT' : 'POST';

    const res = await api(url, { method, body: formData });
    if (!res || !res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Erreur lors de l\'enregistrement');
    }

    showToast(id ? 'Produit mis à jour avec succès !' : 'Produit créé avec succès !');
    closeProductModal();
    await loadProducts();
    updateKPIs();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    saveBtn.disabled = false;
    saveBtn.classList.remove('opacity-75');
  }
});

// ====================================================================
//  CATALOG SETTINGS
// ====================================================================
async function loadSettings() {
  try {
    const res = await api('/api/admin/settings');
    if (!res || !res.ok) return;
    const settings = await res.json();
    settings.forEach(s => { allSettings[s.settingKey] = s.settingValue; });

    if (allSettings['catalog_title']) document.getElementById('setting-title').value = allSettings['catalog_title'];
    if (allSettings['catalog_subtitle']) document.getElementById('setting-subtitle').value = allSettings['catalog_subtitle'];
    if (allSettings['catalog_intro']) document.getElementById('setting-intro').value = allSettings['catalog_intro'];
  } catch (err) {
    showToast('Erreur lors du chargement des paramètres', 'error');
  }
}

document.getElementById('settings-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.getElementById('setting-title').value.trim();
  const subtitle = document.getElementById('setting-subtitle').value.trim();
  const intro = document.getElementById('setting-intro').value.trim();

  const settingsPayload = [
    { settingKey: 'catalog_title', settingValue: title },
    { settingKey: 'catalog_subtitle', settingValue: subtitle },
    { settingKey: 'catalog_intro', settingValue: intro },
  ];

  try {
    const res = await api('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify({ settings: settingsPayload }),
    });
    if (!res || !res.ok) throw new Error('Erreur lors de la sauvegarde');

    showToast('Paramètres du catalogue enregistrés !');
    await loadSettings();
  } catch (err) {
    showToast(err.message, 'error');
  }
});

// ====================================================================
//  UTILITY FUNCTIONS
// ====================================================================
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Initial load
loadAll();
