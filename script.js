// script.js
let organizations = JSON.parse(localStorage.getItem('engelsOrganizations')) || [];
let currentPage = 1;
const itemsPerPage = 9;
let currentSection = null;
let currentSearchTerm = '';

document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
});

function initializeApp() {
    if (organizations.length === 0) {
        addSampleData();
    }
    
    updateOrganizationCount();
}

function setupEventListeners() {
    // Навигационное меню
    document.querySelectorAll('.nav-menu a').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            showSection(section);
        });
    });

    // Поиск по Enter
    document.getElementById('searchInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            searchOrganizations();
        }
    });

}

function addSampleData() {
    // Примеры организаций для демонстрации
    const sampleData = [
        {
            id: 1,
            name: "Городская больница №1",
            section: "med",
            address: "ул. Ленина, 123",
            phone: "+7 (8453) 55-55-55",
            hours: "Пн-Пт: 8:00-20:00, Сб-Вс: 9:00-18:00",
            website: "https://hospital1.ru",
            description: "Многопрофильная городская больница"
        },
        {
            id: 2,
            name: "Школа №1",
            section: "edu",
            address: "ул. Пушкина, 45",
            phone: "+7 (8453) 66-66-66",
            hours: "Пн-Пт: 8:00-18:00",
            description: "Средняя общеобразовательная школа"
        }
    ];
    
    organizations = sampleData;
    saveToLocalStorage();
}

function showSection(section) {
    currentSection = section;
    currentPage = 1;
    currentSearchTerm = '';
    document.getElementById('searchInput').value = '';
    
    const sectionTitles = {
        'med': '🏥 Медицинские учреждения',
        'edu': '🎓 Образовательные учреждения',
        'shop': '🛒 Магазины и торговые центры',
        'food': '🍕 Кафе и рестораны',
        'culture': '🎭 Культурные учреждения',
        'sport': '⚽ Спорттивные объекты',
        'transport': '🚗 Транспортные услуги',
        'gov': '🏛️ Государственные учреждения',
        'finance': '💰 Финансовые организации',
        'services': '🔧 Бытовые услуги'
    };

    const content = document.getElementById('content');
    content.innerHTML = `
        <div class="section-header">
            <h2 class="section-title">${sectionTitles[section]}</h2>
            <button onclick="showAddOrganizationForm()" class="add-organization-btn">
                ➕ Добавить организацию
            </button>
        </div>
        <div class="organization-grid" id="organizationGrid"></div>
        <div class="pagination-controls" id="pagination"></div>
    `;

    displayOrganizations();
}

function displayOrganizations() {
    const grid = document.getElementById('organizationGrid');
    const pagination = document.getElementById('pagination');
    
    if (!grid) return;

    // Фильтрация организаций
    let filteredOrgs = organizations;
    
    if (currentSection) {
        filteredOrgs = filteredOrgs.filter(org => org.section === currentSection);
    }
    
    if (currentSearchTerm) {
        const searchTerm = currentSearchTerm.toLowerCase();
        filteredOrgs = filteredOrgs.filter(org => 
            org.name.toLowerCase().includes(searchTerm) ||
            org.address.toLowerCase().includes(searchTerm) ||
            (org.description && org.description.toLowerCase().includes(searchTerm))
        );
    }

    // Пагинация
    const totalPages = Math.ceil(filteredOrgs.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedOrgs = filteredOrgs.slice(startIndex, startIndex + itemsPerPage);

    // Отображение организаций
    if (paginatedOrgs.length === 0) {
        grid.innerHTML = `
            <div class="no-results">
                <h3>Организации не найдены</h3>
                <p>Попробуйте изменить параметры поиска или</p>
                <button onclick="showAddOrganizationForm()" class="add-organization-btn">
                    ➕ Добавить первую организацию в этом разделе
                </button>
            </div>
        `;
    } else {
        grid.innerHTML = paginatedOrgs.map(org => `
            <div class="organization-card">
                <span class="section-badge">${getSectionName(org.section)}</span>
                <h3>${org.name}</h3>
                <div class="contact-info">
                    <p>📍 ${org.address}</p>
                    ${org.phone ? `<p>📞 ${org.phone}</p>` : ''}
                    ${org.website ? `<p>🌐 <a href="${org.website}" target="_blank">${org.website}</a></p>` : ''}
                </div>
                ${org.hours ? `
                <div class="work-hours">
                    <p><strong>Часы работы:</strong></p>
                    <p>${org.hours}</p>
                </div>` : ''}
                ${org.description ? `<p>${org.description}</p>` : ''}
                <div class="card-actions">
                    <button onclick="editOrganization(${org.id})" class="edit-btn">✏️ Редактировать</button>
                    <button onclick="deleteOrganization(${org.id})" class="delete-btn">🗑️ Удалить</button>
                </div>
            </div>
        `).join('');
    }

    // Отображение пагинации
    if (filteredOrgs.length > itemsPerPage) {
        pagination.innerHTML = `
            <button onclick="changePage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''} class="pagination-btn">
                ← Назад
            </button>
            <span>Страница ${currentPage} из ${totalPages}</span>
            <button onclick="changePage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''} class="pagination-btn">
                Вперед →
            </button>
        `;
    } else {
        pagination.innerHTML = '';
    }
}

function getSectionName(sectionCode) {
    const sections = {
        'med': 'Медицина',
        'edu': 'Образование',
        'shop': 'Торговля',
        'food': 'Общепит',
        'culture': 'Культура',
        'sport': 'Спорт',
        'transport': 'Транспорт',
        'gov': 'Власть',
        'finance': 'Финансы',
        'services': 'Услуги'
    };
    return sections[sectionCode] || 'Другое';
}

function changePage(page) {
    const totalPages = Math.ceil(
        (currentSearchTerm ? organizations.filter(org => 
            org.name.toLowerCase().includes(currentSearchTerm) ||
            org.address.toLowerCase().includes(currentSearchTerm)
        ) : organizations).length / itemsPerPage
    );
    
    if (page >= 1 && page <= totalPages) {
        currentPage = page;
        displayOrganizations();
    }
}

function searchOrganizations() {
    const searchInput = document.getElementById('searchInput');
    currentSearchTerm = searchInput.value.trim().toLowerCase();
    currentPage = 1;
    
    if (currentSection) {
        displayOrganizations();
    } else {
        const content = document.getElementById('content');
        content.innerHTML = `
            <div class="section-header">
                <h2 class="section-title">Результаты поиска: "${currentSearchTerm}"</h2>
                <button onclick="showWelcome()" class="back-button">← Назад</button>
            </div>
            <div class="organization-grid" id="organizationGrid"></div>
            <div class="pagination-controls" id="pagination"></div>
        `;
        displayOrganizations();
    }
}

function showWelcome() {
    currentSection = null;
    currentSearchTerm = '';
    document.getElementById('searchInput').value = '';
    
    const content = document.getElementById('content');
    content.innerHTML = `
        <div class="welcome-message">
            <h2>Добро пожаловать в справочник Энгельса!</h2>
            <p>В базе данных: <strong>${organizations.length}</strong> организаций города</p>
            <p>Выберите раздел в меню для просмотра организаций</p>
            <div class="stats-grid">
                <div class="stat-item">
                    <h3>🏥 Медицина</h3>
                    <p>${organizations.filter(org => org.section === 'med').length} организаций</p>
                </div>
                <div class="stat-item">
                    <h3>🎓 Образование</h3>
                    <p>${organizations.filter(org => org.section === 'edu').length} организаций</p>
                </div>
                <div class="stat-item">
                    <h3>🛒 Торговля</h3>
                    <p>${organizations.filter(org => org.section === 'shop').length} организаций</p>
                </div>
                <div class="stat-item">
                    <h3>🍕 Общепит</h3>
                    <p>${organizations.filter(org => org.section === 'food').length} организаций</p>
                </div>
                <div class="stat-item">
                    <h3>🎭 Культура</h3>
                    <p>${organizations.filter(org => org.section === 'foculture').length} организаций</p>
                </div>
                <div class="stat-item">
                    <h3>⚽ Спорт</h3>
                    <p>${organizations.filter(org => org.section === 'sport').length} организаций</p>
                </div>
                <div class="stat-item">
                    <h3>🚗 Транспорт</h3>
                    <p>${organizations.filter(org => org.section === 'transport').length} организаций</p>
                </div>
                <div class="stat-item">
                    <h3>🏛️ Власть</h3>
                    <p>${organizations.filter(org => org.section === 'gov').length} организаций</p>
                </div>
                <div class="stat-item">
                    <h3>💰 Финансы</h3>
                    <p>${organizations.filter(org => org.section === 'finance').length} организаций</p>
                </div>
                <div class="stat-item">
                    <h3>🔧 Услуги</h3>
                    <p>${organizations.filter(org => org.section === 'services').length} организаций</p>
                </div>
            </div>
            <button onclick="showAddOrganizationForm()" class="add-organization-btn main-add-btn">
                ➕ Добавить организацию
            </button>
        </div>
    `;
}

function showAddOrganizationForm(editId = null) {
    const organization = editId ? organizations.find(org => org.id === editId) : null;
    
    const content = document.getElementById('content');
    content.innerHTML = `
        <div class="form-container">
            <h2 class="section-title">${editId ? 'Редактирование организации' : 'Добавление новой организации'}</h2>
            <form id="organizationForm" class="organization-form">
                <input type="hidden" id="orgId" value="${editId || ''}">
                
                <div class="form-group">
                    <label for="orgName">Название организации *</label>
                    <input type="text" id="orgName" required value="${organization ? organization.name : ''}">
                </div>
                
                <div class="form-group">
                    <label for="orgSection">Раздел *</label>
                    <select id="orgSection" required>
                        <option value="">Выберите раздел</option>
                        <option value="med" ${organization && organization.section === 'med' ? 'selected' : ''}>🏥 Медицина</option>
                        <option value="edu" ${organization && organization.section === 'edu' ? 'selected' : ''}>🎓 Образование</option>
                        <option value="shop" ${organization && organization.section === 'shop' ? 'selected' : ''}>🛒 Торговля</option>
                        <option value="food" ${organization && organization.section === 'food' ? 'selected' : ''}>🍕 Общепит</option>
                        <option value="culture" ${organization && organization.section === 'culture' ? 'selected' : ''}>🎭 Культура</option>
                        <option value="sport" ${organization && organization.section === 'sport' ? 'selected' : ''}>⚽ Спорт</option>
                        <option value="transport" ${organization && organization.section === 'transport' ? 'selected' : ''}>🚗 Транспорт</option>
                        <option value="gov" ${organization && organization.section === 'gov' ? 'selected' : ''}>🏛️ Власть</option>
                        <option value="finance" ${organization && organization.section === 'finance' ? 'selected' : ''}>💰 Финансы</option>
                        <option value="services" ${organization && organization.section === 'services' ? 'selected' : ''}>🔧 Услуги</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label for="orgAddress">Адрес *</label>
                    <input type="text" id="orgAddress" required value="${organization ? organization.address : ''}">
                </div>
                
                <div class="form-group">
                    <label for="orgPhone">Телефон</label>
                    <input type="tel" id="orgPhone" value="${organization ? organization.phone : ''}">
                </div>
                
                <div class="form-group">
                    <label for="orgWebsite">Веб-сайт</label>
                    <input type="url" id="orgWebsite" value="${organization ? organization.website : ''}">
                </div>
                
                <div class="form-group">
                    <label for="orgHours">Часы работы</label>
                    <textarea id="orgHours" rows="2">${organization ? organization.hours : ''}</textarea>
                </div>
                
                <div class="form-group">
                    <label for="orgDescription">Описание</label>
                    <textarea id="orgDescription" rows="4">${organization ? organization.description : ''}</textarea>
                </div>
                
                <div class="form-buttons">
                    <button type="button" onclick="${organization ? 'showSection(currentSection)' : 'showWelcome()'}" class="cancel-btn">
                        Отмена
                    </button>
                    <button type="submit" class="submit-btn">
                        ${editId ? 'Сохранить изменения' : 'Добавить организацию'}
                    </button>
                </div>
            </form>
        </div>
    `;

    document.getElementById('organizationForm').addEventListener('submit', function(e) {
        e.preventDefault();
        saveOrganization(editId);
    });
}

function saveOrganization(editId) {
    const formData = {
        id: editId || Date.now(),
        name: document.getElementById('orgName').value.trim(),
        section: document.getElementById('orgSection').value,
        address: document.getElementById('orgAddress').value.trim(),
        phone: document.getElementById('orgPhone').value.trim(),
        website: document.getElementById('orgWebsite').value.trim(),
        hours: document.getElementById('orgHours').value.trim(),
        description: document.getElementById('orgDescription').value.trim()
    };

    // Валидация
    if (!formData.name || !formData.section || !formData.address) {
        alert('Пожалуйста, заполните обязательные поля (отмечены *)');
        return;
    }

    if (editId) {
        // Редактирование существующей организации
        const index = organizations.findIndex(org => org.id === editId);
        if (index !== -1) {
            organizations[index] = formData;
        }
    } else {
        // Добавление новой организации
        organizations.push(formData);
    }

    saveToLocalStorage();
    updateOrganizationCount();
    
    if (currentSection) {
        showSection(currentSection);
    } else {
        showWelcome();
    }
    
    alert(editId ? 'Организация успешно обновлена!' : 'Организация успешно добавлена!');
}

function editOrganization(id) {
    showAddOrganizationForm(id);
}

function deleteOrganization(id) {
    if (confirm('Вы уверены, что хотите удалить эту организацию?')) {
        organizations = organizations.filter(org => org.id !== id);
        saveToLocalStorage();
        updateOrganizationCount();
        displayOrganizations();
        alert('Организация успешно удалена!');
    }
}

function saveToLocalStorage() {
    localStorage.setItem('engelsOrganizations', JSON.stringify(organizations));
}

function updateOrganizationCount() {
    const countElements = document.querySelectorAll('strong');
    countElements.forEach(el => {
        if (el.textContent.includes('100') || el.textContent.includes('500')) {
            el.textContent = organizations.length;
        }
    });
    
    const footerText = document.querySelector('footer p');
    if (footerText) {
        footerText.textContent = `© 2025 Фармаси. База данных: ${organizations.length} организаций.`;
    }
}

showWelcome();