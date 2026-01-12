// ====== ملف JavaScript لإدارة نظام صلحلي ======
// إصدار 1.0 - لوحة تحكم نظام إدارة الخدمات

// =========== إعدادات النظام ===========
const SYSTEM_CONFIG = {
    // بيانات المستخدمين
    USERS: [
        {
            id: 1,
            username: 'Abdo',
            password: 'Abdo2024',
            name: 'المدير العام',
            role: 'admin',
            permissions: ['all'],
            avatar: '👑'
        },
        {
            id: 2,
            username: 'فني',
            password: 'فني123',
            name: 'فني محترف',
            role: 'technician',
            permissions: ['view_orders', 'update_status'],
            avatar: '🔧'
        },
        {
            id: 3,
            username: 'محاسب',
            password: 'محاسب456',
            name: 'محاسب النظام',
            role: 'accountant',
            permissions: ['view_reports', 'view_financial'],
            avatar: '💰'
        }
    ],
    
    // إعدادات النظام
    SETTINGS: {
        companyName: 'صلحلي',
        companyPhone: '01234567890',
        companyEmail: 'info@صلحلي.com',
        companyAddress: 'شارع الصيانة، الحي التجاري، القاهرة',
        inspectionPrice: 50,
        responseTime: 30,
        workingHours: '24 ساعة / 7 أيام',
        currency: 'ج.م',
        taxRate: 14,
        notificationSound: true,
        autoBackup: true,
        backupInterval: 24 // ساعات
    },
    
    // خيارات النظام
    STATUS_OPTIONS: [
        { value: 'pending', label: '⏳ قيد الانتظار', color: '#FF9800' },
        { value: 'in-progress', label: '🔧 قيد التنفيذ', color: '#2196F3' },
        { value: 'completed', label: '✅ مكتمل', color: '#4CAF50' },
        { value: 'cancelled', label: '❌ ملغي', color: '#F44336' }
    ],
    
    SERVICE_TYPES: [
        '⚡ كهرباء',
        '🚰 سباكة',
        '🏠 أجهزة منزلية',
        '❄️ تكييفات',
        '🔨 نجارة ودهانات',
        '🔧 خدمة أخرى'
    ],
    
    CITIES: [
        'القاهرة', 'الجيزة', 'الإسكندرية', 'المنصورة', 'طنطا',
        'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان',
        'بورسعيد', 'السويس', 'الإسماعيلية', 'دمياط'
    ]
};

// متغيرات النظام
let CURRENT_USER = null;
let SYSTEM_STATS = {
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    totalRevenue: 0,
    totalCustomers: 0,
    totalTechnicians: 0,
    monthlyGrowth: 0
};

// =========== تهيئة النظام ===========

// عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    console.log('🔧 نظام إدارة صلحلي جاهز');
    
    // تهيئة النظام
    initializeSystem();
    
    // التحقق من تسجيل الدخول
    checkLoginStatus();
    
    // إعداد المستمعين للأحداث
    setupAdminEventListeners();
    
    // تحميل الإحصائيات
    loadSystemStats();
    
    // بدء مؤقتات النظام
    startSystemTimers();
});

// تهيئة النظام
function initializeSystem() {
    // تهيئة التخزين المحلي
    initializeLocalStorage();
    
    // تحميل الإعدادات
    loadSystemSettings();
    
    // تحديث التاريخ والوقت
    updateDateTime();
    
    // تحميل الإشعارات
    loadNotifications();
    
    console.log('✅ تم تهيئة النظام');
}

// تهيئة التخزين المحلي
function initializeLocalStorage() {
    const storageItems = [
        'salahly_services',
        'salahly_customers', 
        'salahly_technicians',
        'salahly_notifications',
        'salahly_activities',
        'salahly_settings'
    ];
    
    storageItems.forEach(item => {
        if (!localStorage.getItem(item)) {
            localStorage.setItem(item, '[]');
        }
    });
    
    // بيانات الفنيين الافتراضية
    if (getTechnicians().length === 0) {
        const defaultTechs = [
            {
                id: 1,
                name: 'أحمد محمود',
                phone: '01012345678',
                specialty: '⚡ كهرباء',
                city: 'القاهرة',
                salary: 5000,
                status: 'active',
                hireDate: '2023-01-15',
                completedTasks: 45,
                rating: 4.8,
                notes: 'فني ممتاز في الأعمال الكهربائية'
            },
            {
                id: 2,
                name: 'محمد علي',
                phone: '01198765432',
                specialty: '🚰 سباكة',
                city: 'الجيزة',
                salary: 4500,
                status: 'active',
                hireDate: '2023-02-20',
                completedTasks: 38,
                rating: 4.6,
                notes: 'متخصص في إصلاح التسربات'
            },
            {
                id: 3,
                name: 'خالد السيد',
                phone: '01234567890',
                specialty: '🏠 أجهزة منزلية',
                city: 'القاهرة',
                salary: 5500,
                status: 'active',
                hireDate: '2023-03-10',
                completedTasks: 52,
                rating: 4.9,
                notes: 'خبير في صيانة الأجهزة'
            }
        ];
        
        localStorage.setItem('salahly_technicians', JSON.stringify(defaultTechs));
    }
}

// =========== نظام تسجيل الدخول ===========

// التحقق من حالة تسجيل الدخول
function checkLoginStatus() {
    const userData = localStorage.getItem('currentUser');
    const loginTime = localStorage.getItem('loginTime');
    const currentTime = Date.now();
    
    if (userData && loginTime) {
        const sessionDuration = 8 * 60 * 60 * 1000; // 8 ساعات
        
        if (currentTime - parseInt(loginTime) < sessionDuration) {
            CURRENT_USER = JSON.parse(userData);
            showAdminPanel();
            updateUserInterface();
            return;
        }
    }
    
    // إذا لم يكن مسجلاً دخول
    showLoginScreen();
}

// تسجيل الدخول
function login() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    const messageDiv = document.getElementById('loginMessage');
    
    // البحث عن المستخدم
    const user = SYSTEM_CONFIG.USERS.find(u => 
        u.username === username && u.password === password
    );
    
    if (user) {
        // حفظ بيانات المستخدم
        CURRENT_USER = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        localStorage.setItem('loginTime', Date.now().toString());
        
        // تسجيل النشاط
        logActivity('تسجيل دخول', `المستخدم ${user.name} سجل دخول`);
        
        // عرض لوحة التحكم
        showAdminPanel();
        updateUserInterface();
        
        // تحميل البيانات
        loadDashboard();
        
        // عرض رسالة الترحيب
        showAdminMessage(`مرحباً ${user.name}!`, 'success');
        
    } else {
        showAdminMessage('❌ اسم المستخدم أو كلمة المرور غير صحيحة', 'error', messageDiv);
    }
}

// تسجيل الخروج
function logout() {
    if (confirm('هل تريد تسجيل الخروج من النظام؟')) {
        // تسجيل النشاط
        if (CURRENT_USER) {
            logActivity('تسجيل خروج', `المستخدم ${CURRENT_USER.name} سجل خروج`);
        }
        
        // مسح بيانات الجلسة
        localStorage.removeItem('currentUser');
        localStorage.removeItem('loginTime');
        CURRENT_USER = null;
        
        // إعادة التوجيه لشاشة الدخول
        showLoginScreen();
        
        // إعادة تعيين النموذج
        document.getElementById('username').value = '';
        document.getElementById('password').value = '';
    }
}

// تبديل عرض كلمة المرور
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const toggleBtn = document.querySelector('.password-toggle');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleBtn.textContent = '👁️‍🗨️';
    } else {
        passwordInput.type = 'password';
        toggleBtn.textContent = '👁️';
    }
}

// =========== واجهة المستخدم ===========

// عرض شاشة تسجيل الدخول
function showLoginScreen() {
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('adminPanel').style.display = 'none';
}

// عرض لوحة التحكم
function showAdminPanel() {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('adminPanel').style.display = 'block';
}

// تحديث واجهة المستخدم
function updateUserInterface() {
    if (CURRENT_USER) {
        // تحديث معلومات المستخدم
        const userSpan = document.getElementById('currentAdmin');
        if (userSpan) {
            userSpan.textContent = CURRENT_USER.name;
        }
        
        // تحديث الأذونات
        updateUserPermissions();
        
        // تحديث التاريخ والوقت
        updateDateTime();
    }
}

// تحديث أذونات المستخدم
function updateUserPermissions() {
    if (!CURRENT_USER) return;
    
    // إخفاء/إظهار العناصر حسب الصلاحيات
    const adminOnly = document.querySelectorAll('.admin-only');
    const technicianOnly = document.querySelectorAll('.technician-only');
    
    if (CURRENT_USER.role === 'admin') {
        adminOnly.forEach(el => el.style.display = '');
        technicianOnly.forEach(el => el.style.display = '');
    } else if (CURRENT_USER.role === 'technician') {
        adminOnly.forEach(el => el.style.display = 'none');
        technicianOnly.forEach(el => el.style.display = '');
    } else {
        adminOnly.forEach(el => el.style.display = 'none');
        technicianOnly.forEach(el => el.style.display = 'none');
    }
}

// تبديل القائمة الجانبية
function toggleSidebar() {
    const sidebar = document.getElementById('adminSidebar');
    sidebar.classList.toggle('open');
}

// عرض التبويب
function showTab(tabId) {
    // إخفاء جميع التبويبات
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // إزالة النشاط من جميع الروابط
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // عرض التبويب المحدد
    const tabContent = document.getElementById(tabId);
    if (tabContent) {
        tabContent.classList.add('active');
    }
    
    // تفعيل الرابط
    const activeLink = document.querySelector(`[onclick="showTab('${tabId}')"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
    
    // تحميل محتوى التبويب
    loadTabContent(tabId);
}

// تحميل محتوى التبويب
function loadTabContent(tabId) {
    switch(tabId) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'orders':
            loadOrdersTable();
            break;
        case 'newOrder':
            loadNewOrderForm();
            break;
        case 'pending':
            loadPendingOrders();
            break;
        case 'customers':
            loadCustomersTable();
            break;
        case 'reports':
            loadReports();
            break;
        case 'technicians':
            loadTechniciansTable();
            break;
        case 'addTech':
            loadAddTechnicianForm();
            break;
        case 'settings':
            loadSettingsForm();
            break;
        case 'backup':
            loadBackupSection();
            break;
        case 'logs':
            loadSystemLogs();
            break;
    }
}

// =========== لوحة التحكم ===========

// تحميل لوحة التحكم
function loadDashboard() {
    // تحديث الإحصائيات
    updateDashboardStats();
    
    // تحميل آخر الطلبات
    loadRecentOrders();
    
    // تحديث المخططات
    updateCharts();
    
    // تحديث الإشعارات
    updateNotificationsBadge();
}

// تحديث إحصائيات لوحة التحكم
function updateDashboardStats() {
    const services = getServices();
    const customers = getCustomers();
    const technicians = getTechnicians();
    
    // حساب الإحصائيات
    SYSTEM_STATS = {
        totalOrders: services.length,
        pendingOrders: services.filter(s => s.status === 'pending').length,
        completedOrders: services.filter(s => s.status === 'completed').length,
        totalRevenue: calculateTotalRevenue(),
        totalCustomers: customers.length,
        totalTechnicians: technicians.filter(t => t.status === 'active').length,
        monthlyGrowth: calculateMonthlyGrowth()
    };
    
    // تحديث الواجهة
    document.getElementById('totalOrdersStat').textContent = SYSTEM_STATS.totalOrders;
    document.getElementById('pendingOrdersStat').textContent = SYSTEM_STATS.pendingOrders;
    document.getElementById('completedOrdersStat').textContent = SYSTEM_STATS.completedOrders;
    document.getElementById('totalRevenue').textContent = `${SYSTEM_STATS.totalRevenue.toLocaleString()} ج.م`;
    document.getElementById('totalCustomers').textContent = SYSTEM_STATS.totalCustomers;
    document.getElementById('totalTechnicians').textContent = SYSTEM_STATS.totalTechnicians;
    
    // تحديث اتجاه النمو
    const trendElement = document.getElementById('ordersTrend');
    if (trendElement) {
        if (SYSTEM_STATS.monthlyGrowth > 0) {
            trendElement.innerHTML = `<span class="trend-up">📈</span> +${SYSTEM_STATS.monthlyGrowth}%`;
        } else if (SYSTEM_STATS.monthlyGrowth < 0) {
            trendElement.innerHTML = `<span class="trend-down">📉</span> ${SYSTEM_STATS.monthlyGrowth}%`;
        } else {
            trendElement.innerHTML = `<span>➡️</span> 0%`;
        }
    }
}

// تحميل آخر الطلبات
function loadRecentOrders() {
    const services = getServices();
    const recentOrders = services.slice(-10).reverse();
    const container = document.getElementById('recentOrdersTable');
    
    if (!container) return;
    
    if (recentOrders.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📭</div>
                <h4>لا توجد طلبات</h4>
                <p>لم يتم تقديم أي طلبات بعد</p>
            </div>
        `;
        return;
    }
    
    let html = `
        <table>
            <thead>
                <tr>
                    <th>رقم الطلب</th>
                    <th>العميل</th>
                    <th>الخدمة</th>
                    <th>التاريخ</th>
                    <th>الحالة</th>
                    <th>الإجراءات</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    recentOrders.forEach(order => {
        const status = getStatusInfo(order.status);
        
        html += `
            <tr>
                <td><strong>#${order.id}</strong></td>
                <td>${order.name}</td>
                <td>${getServiceLabel(order.serviceType)}</td>
                <td>${formatDate(order.date)}</td>
                <td><span class="status-badge ${status.class}">${status.label}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn view" onclick="viewOrder('${order.id}')" title="عرض التفاصيل">
                            👁️
                        </button>
                        ${CURRENT_USER?.permissions?.includes('update_status') ? `
                        <button class="action-btn edit" onclick="changeOrderStatus('${order.id}')" title="تغيير الحالة">
                            🔄
                        </button>
                        ` : ''}
                    </div>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

// تحديث المخططات
function updateCharts() {
    // يمكن إضافة Chart.js هنا
    console.log('📈 تحديث المخططات');
}

// =========== إدارة الطلبات ===========

// تحميل جدول الطلبات
function loadOrdersTable() {
    const services = getServices();
    const container = document.getElementById('ordersTable');
    
    if (!container) return;
    
    if (services.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📭</div>
                <h4>لا توجد طلبات</h4>
                <p>لم يتم تقديم أي طلبات بعد</p>
                <button class="btn-primary" onclick="showTab('newOrder')">
                    ➕ إضافة طلب جديد
                </button>
            </div>
        `;
        return;
    }
    
    let html = `
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>رقم</th>
                        <th>العميل</th>
                        <th>الهاتف</th>
                        <th>الخدمة</th>
                        <th>المدينة</th>
                        <th>التاريخ</th>
                        <th>الحالة</th>
                        <th>السعر</th>
                        <th>الإجراءات</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    services.reverse().forEach(order => {
        const status = getStatusInfo(order.status);
        
        html += `
            <tr>
                <td><strong>#${order.id}</strong></td>
                <td>${order.name}</td>
                <td>${order.phone}</td>
                <td>${getServiceLabel(order.serviceType)}</td>
                <td>${order.city}</td>
                <td>${formatDate(order.date)}</td>
                <td><span class="status-badge ${status.class}">${status.label}</span></td>
                <td>${order.price ? `${order.price} ج.م` : 'غير محدد'}</td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn view" onclick="viewOrder('${order.id}')" title="عرض التفاصيل">
                            👁️
                        </button>
                        ${CURRENT_USER?.permissions?.includes('update_status') ? `
                        <button class="action-btn edit" onclick="changeOrderStatus('${order.id}')" title="تغيير الحالة">
                            🔄
                        </button>
                        ` : ''}
                        ${CURRENT_USER?.role === 'admin' ? `
                        <button class="action-btn delete" onclick="deleteOrder('${order.id}')" title="حذف الطلب">
                            🗑️
                        </button>
                        ` : ''}
                    </div>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table></div>';
    container.innerHTML = html;
}

// فلترة الطلبات
function filterOrders() {
    const statusFilter = document.getElementById('filterStatus').value;
    const dateFilter = document.getElementById('filterDate').value;
    
    let filteredServices = getServices();
    
    // تطبيق فلتر الحالة
    if (statusFilter) {
        filteredServices = filteredServices.filter(order => order.status === statusFilter);
    }
    
    // تطبيق فلتر التاريخ
    if (dateFilter) {
        filteredServices = filteredServices.filter(order => {
            const orderDate = new Date(order.date).toISOString().split('T')[0];
            return orderDate === dateFilter;
        });
    }
    
    displayFilteredOrders(filteredServices);
}

// عرض الطلبات بعد الفلترة
function displayFilteredOrders(orders) {
    const container = document.getElementById('ordersTable');
    
    if (orders.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🔍</div>
                <h4>لا توجد نتائج</h4>
                <p>لم يتم العثور على طلبات تطابق معايير البحث</p>
            </div>
        `;
        return;
    }
    
    let html = `
        <div class="table-container">
            <div class="filter-info">
                <span>📊 عرض ${orders.length} من ${getServices().length} طلب</span>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>رقم</th>
                        <th>العميل</th>
                        <th>الهاتف</th>
                        <th>الخدمة</th>
                        <th>المدينة</th>
                        <th>التاريخ</th>
                        <th>الحالة</th>
                        <th>السعر</th>
                        <th>الإجراءات</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    orders.reverse().forEach(order => {
        const status = getStatusInfo(order.status);
        
        html += `
            <tr>
                <td><strong>#${order.id}</strong></td>
                <td>${order.name}</td>
                <td>${order.phone}</td>
                <td>${getServiceLabel(order.serviceType)}</td>
                <td>${order.city}</td>
                <td>${formatDate(order.date)}</td>
                <td><span class="status-badge ${status.class}">${status.label}</span></td>
                <td>${order.price ? `${order.price} ج.م` : 'غير محدد'}</td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn view" onclick="viewOrder('${order.id}')">
                            👁️
                        </button>
                        ${CURRENT_USER?.permissions?.includes('update_status') ? `
                        <button class="action-btn edit" onclick="changeOrderStatus('${order.id}')">
                            🔄
                        </button>
                        ` : ''}
                    </div>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table></div>';
    container.innerHTML = html;
}

// تحميل طلبات قيد الانتظار
function loadPendingOrders() {
    const pendingOrders = getServices().filter(order => order.status === 'pending');
    const container = document.getElementById('ordersTable');
    
    if (!container) return;
    
    if (pendingOrders.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🎉</div>
                <h4>لا توجد طلبات قيد الانتظار</h4>
                <p>جميع الطلبات تم معالجتها</p>
            </div>
        `;
        return;
    }
    
    let html = `
        <div class="table-container">
            <div class="filter-info">
                <span>⏳ ${pendingOrders.length} طلب قيد الانتظار</span>
                <button class="btn-primary" onclick="assignAllPending()">
                    🔧 تعيين الكل للفنيين
                </button>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>رقم</th>
                        <th>العميل</th>
                        <th>الهاتف</th>
                        <th>الخدمة</th>
                        <th>المدينة</th>
                        <th>التاريخ</th>
                        <th>الإجراءات</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    pendingOrders.reverse().forEach(order => {
        html += `
            <tr>
                <td><strong>#${order.id}</strong></td>
                <td>${order.name}</td>
                <td>${order.phone}</td>
                <td>${getServiceLabel(order.serviceType)}</td>
                <td>${order.city}</td>
                <td>${formatDate(order.date)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn view" onclick="viewOrder('${order.id}')">
                            👁️
                        </button>
                        <button class="action-btn edit" onclick="assignOrder('${order.id}')">
                            👷 تعيين لفني
                        </button>
                        <button class="action-btn complete" onclick="completeOrder('${order.id}')">
                            ✅ إكمال
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table></div>';
    container.innerHTML = html;
}

// عرض تفاصيل الطلب
function viewOrder(orderId) {
    const services = getServices();
    const order = services.find(s => s.id === orderId);
    
    if (!order) {
        showAdminMessage('❌ الطلب غير موجود', 'error');
        return;
    }
    
    const status = getStatusInfo(order.status);
    const technicians = getTechnicians();
    const assignedTech = technicians.find(t => t.id === order.assignedTo);
    
    const modalContent = `
        <div class="order-details">
            <div class="detail-header">
                <h3>📋 تفاصيل الطلب #${order.id}</h3>
                <span class="status-badge ${status.class}">${status.label}</span>
            </div>
            
            <div class="detail-grid">
                <div class="detail-section">
                    <h4>👤 معلومات العميل</h4>
                    <p><strong>الاسم:</strong> ${order.name}</p>
                    <p><strong>الهاتف:</strong> ${order.phone}</p>
                    <p><strong>المدينة:</strong> ${order.city}</p>
                    <p><strong>المنطقة:</strong> ${order.area}</p>
                    <p><strong>العنوان:</strong> ${order.address}</p>
                </div>
                
                <div class="detail-section">
                    <h4>🔧 معلومات الخدمة</h4>
                    <p><strong>نوع الخدمة:</strong> ${getServiceLabel(order.serviceType)}</p>
                    <p><strong>التاريخ:</strong> ${order.date}</p>
                    <p><strong>الوقت المفضل:</strong> ${order.time || 'غير محدد'}</p>
                    <p><strong>السعر:</strong> ${order.price ? `${order.price} ج.م` : 'غير محدد'}</p>
                    ${assignedTech ? `<p><strong>الفني المكلف:</strong> ${assignedTech.name}</p>` : ''}
                </div>
            </div>
            
            ${order.problem ? `
            <div class="detail-section">
                <h4>📝 وصف المشكلة</h4>
                <p>${order.problem}</p>
            </div>
            ` : ''}
            
            ${order.notes ? `
            <div class="detail-section">
                <h4>📌 ملاحظات إضافية</h4>
                <p>${order.notes}</p>
            </div>
            ` : ''}
            
            <div class="detail-actions">
                <button class="btn-primary" onclick="callCustomer('${order.phone}')">
                    📞 الاتصال بالعميل
                </button>
                <button class="btn-secondary" onclick="changeOrderStatus('${order.id}')">
                    🔄 تغيير الحالة
                </button>
                ${!order.assignedTo ? `
                <button class="btn-success" onclick="assignOrder('${order.id}')">
                    👷 تعيين لفني
                </button>
                ` : ''}
            </div>
        </div>
    `;
    
    document.getElementById('orderDetails').innerHTML = modalContent;
    openModal('orderModal');
}

// تغيير حالة الطلب
function changeOrderStatus(orderId) {
    const services = getServices();
    const orderIndex = services.findIndex(s => s.id === orderId);
    
    if (orderIndex === -1) {
        showAdminMessage('❌ الطلب غير موجود', 'error');
        return;
    }
    
    const currentStatus = services[orderIndex].status;
    const statusOptions = SYSTEM_CONFIG.STATUS_OPTIONS;
    const currentIndex = statusOptions.findIndex(s => s.value === currentStatus);
    const nextIndex = (currentIndex + 1) % statusOptions.length;
    const newStatus = statusOptions[nextIndex].value;
    
    // تحديث حالة الطلب
    services[orderIndex].status = newStatus;
    
    // إذا تم الإكمال، إضافة تاريخ الإكمال
    if (newStatus === 'completed') {
        services[orderIndex].completedAt = new Date().toISOString();
    }
    
    localStorage.setItem('salahly_services', JSON.stringify(services));
    
    // تسجيل النشاط
    logActivity('تغيير حالة الطلب', `تم تغيير حالة الطلب #${orderId} إلى ${newStatus}`);
    
    // تحديث الواجهة
    loadDashboard();
    loadOrdersTable();
    
    showAdminMessage(`✅ تم تغيير حالة الطلب #${orderId}`, 'success');
}

// إكمال الطلب
function completeOrder(orderId) {
    if (!confirm('هل تريد إكمال هذا الطلب؟')) return;
    
    const services = getServices();
    const orderIndex = services.findIndex(s => s.id === orderId);
    
    if (orderIndex === -1) return;
    
    services[orderIndex].status = 'completed';
    services[orderIndex].completedAt = new Date().toISOString();
    
    // إذا كان هناك فني مكلف، زيادة عدد مهامه المكتملة
    if (services[orderIndex].assignedTo) {
        const technicians = getTechnicians();
        const techIndex = technicians.findIndex(t => t.id === services[orderIndex].assignedTo);
        
        if (techIndex !== -1) {
            technicians[techIndex].completedTasks = (technicians[techIndex].completedTasks || 0) + 1;
            localStorage.setItem('salahly_technicians', JSON.stringify(technicians));
        }
    }
    
    localStorage.setItem('salahly_services', JSON.stringify(services));
    
    // تسجيل النشاط
    logActivity('إكمال الطلب', `تم إكمال الطلب #${orderId}`);
    
    // تحديث الواجهة
    loadDashboard();
    loadPendingOrders();
    
    showAdminMessage(`✅ تم إكمال الطلب #${orderId}`, 'success');
}

// تعيين الطلب لفني
function assignOrder(orderId) {
    const technicians = getTechnicians().filter(t => t.status === 'active');
    
    if (technicians.length === 0) {
        showAdminMessage('❌ لا يوجد فنيون متاحون', 'error');
        return;
    }
    
    let optionsHtml = '<option value="">اختر الفني</option>';
    technicians.forEach(tech => {
        optionsHtml += `<option value="${tech.id}">${tech.name} - ${tech.specialty}</option>`;
    });
    
    const techId = prompt(`اختر الفني للطلب #${orderId}:\n${optionsHtml}`);
    
    if (!techId) return;
    
    const services = getServices();
    const orderIndex = services.findIndex(s => s.id === orderId);
    
    if (orderIndex === -1) return;
    
    services[orderIndex].assignedTo = techId;
    services[orderIndex].status = 'in-progress';
    
    localStorage.setItem('salahly_services', JSON.stringify(services));
    
    // تسجيل النشاط
    logActivity('تعيين طلب لفني', `تم تعيين الطلب #${orderId} للفني ${techId}`);
    
    // تحديث الواجهة
    loadDashboard();
    loadPendingOrders();
    
    showAdminMessage(`✅ تم تعيين الطلب #${orderId} للفني`, 'success');
}

// تعيين جميع الطلبات المعلقة
function assignAllPending() {
    const pendingOrders = getServices().filter(order => order.status === 'pending');
    const technicians = getTechnicians().filter(t => t.status === 'active');
    
    if (technicians.length === 0) {
        showAdminMessage('❌ لا يوجد فنيون متاحون', 'error');
        return;
    }
    
    if (pendingOrders.length === 0) {
        showAdminMessage('✅ لا توجد طلبات قيد الانتظار', 'info');
        return;
    }
    
    let techIndex = 0;
    pendingOrders.forEach(order => {
        const services = getServices();
        const orderIndex = services.findIndex(s => s.id === order.id);
        
        if (orderIndex !== -1) {
            services[orderIndex].assignedTo = technicians[techIndex].id;
            services[orderIndex].status = 'in-progress';
            
            techIndex = (techIndex + 1) % technicians.length;
            localStorage.setItem('salahly_services', JSON.stringify(services));
        }
    });
    
    // تسجيل النشاط
    logActivity('تعيين جماعي', `تم تعيين ${pendingOrders.length} طلب للفنيين`);
    
    // تحديث الواجهة
    loadDashboard();
    loadPendingOrders();
    
    showAdminMessage(`✅ تم تعيين ${pendingOrders.length} طلب للفنيين`, 'success');
}

// حذف الطلب
function deleteOrder(orderId) {
    if (!confirm('هل أنت متأكد من حذف هذا الطلب؟ لا يمكن التراجع عن هذا الإجراء.')) {
        return;
    }
    
    let services = getServices();
    services = services.filter(s => s.id !== orderId);
    
    localStorage.setItem('salahly_services', JSON.stringify(services));
    
    // تسجيل النشاط
    logActivity('حذف طلب', `تم حذف الطلب #${orderId}`);
    
    // تحديث الواجهة
    loadDashboard();
    loadOrdersTable();
    
    showAdminMessage(`🗑️ تم حذف الطلب #${orderId}`, 'success');
}

// الاتصال بالعميل
function callCustomer(phoneNumber) {
    window.location.href = `tel:${phoneNumber}`;
}

// =========== إدارة العملاء ===========

// تحميل جدول العملاء
function loadCustomersTable() {
    const customers = getCustomers();
    const container = document.getElementById('customersTable');
    
    if (!container) return;
    
    if (customers.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">👤</div>
                <h4>لا توجد بيانات عملاء</h4>
                <p>لم يتم تسجيل أي عملاء بعد</p>
            </div>
        `;
        return;
    }
    
    let html = `
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>رقم</th>
                        <th>الاسم</th>
                        <th>الهاتف</th>
                        <th>العنوان</th>
                        <th>عدد الطلبات</th>
                        <th>مجموع المشتريات</th>
                        <th>آخر طلب</th>
                        <th>الإجراءات</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    customers.forEach(customer => {
        html += `
            <tr>
                <td>#${customer.id}</td>
                <td><strong>${customer.name}</strong></td>
                <td>${customer.phone}</td>
                <td>${customer.address}</td>
                <td>${customer.totalOrders}</td>
                <td>${customer.totalSpent || 0} ج.م</td>
                <td>${formatDate(customer.lastOrder)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn view" onclick="viewCustomer(${customer.id})">
                            👁️
                        </button>
                        <button class="action-btn edit" onclick="editCustomer(${customer.id})">
                            ✏️
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table></div>';
    container.innerHTML = html;
}

// البحث في العملاء
function searchCustomers() {
    const searchTerm = document.getElementById('searchCustomer').value.toLowerCase();
    const customers = getCustomers();
    
    if (!searchTerm) {
        loadCustomersTable();
        return;
    }
    
    const filteredCustomers = customers.filter(customer =>
        customer.name.toLowerCase().includes(searchTerm) ||
        customer.phone.includes(searchTerm) ||
        customer.address.toLowerCase().includes(searchTerm)
    );
    
    displayFilteredCustomers(filteredCustomers);
}

// عرض العملاء بعد البحث
function displayFilteredCustomers(customers) {
    const container = document.getElementById('customersTable');
    
    if (customers.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🔍</div>
                <h4>لا توجد نتائج</h4>
                <p>لم يتم العثور على عملاء تطابق معايير البحث</p>
            </div>
        `;
        return;
    }
    
    let html = `
        <div class="table-container">
            <div class="filter-info">
                <span>🔍 ${customers.length} نتيجة للبحث</span>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>رقم</th>
                        <th>الاسم</th>
                        <th>الهاتف</th>
                        <th>العنوان</th>
                        <th>عدد الطلبات</th>
                        <th>مجموع المشتريات</th>
                        <th>آخر طلب</th>
                        <th>الإجراءات</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    customers.forEach(customer => {
        html += `
            <tr>
                <td>#${customer.id}</td>
                <td><strong>${customer.name}</strong></td>
                <td>${customer.phone}</td>
                <td>${customer.address}</td>
                <td>${customer.totalOrders}</td>
                <td>${customer.totalSpent || 0} ج.م</td>
                <td>${formatDate(customer.lastOrder)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn view" onclick="viewCustomer(${customer.id})">
                            👁️
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table></div>';
    container.innerHTML = html;
}

// عرض تفاصيل العميل
function viewCustomer(customerId) {
    const customers = getCustomers();
    const customer = customers.find(c => c.id === customerId);
    
    if (!customer) return;
    
    // الحصول على طلبات العميل
    const services = getServices();
    const customerOrders = services.filter(s => s.phone === customer.phone);
    
    let ordersHtml = '<h4>📋 طلبات العميل</h4>';
    
    if (customerOrders.length === 0) {
        ordersHtml += '<p class="no-data">لا توجد طلبات</p>';
    } else {
        ordersHtml += '<div class="orders-list">';
        customerOrders.forEach(order => {
            const status = getStatusInfo(order.status);
            ordersHtml += `
                <div class="order-item">
                    <div class="order-header">
                        <span>#${order.id}</span>
                        <span class="status-badge ${status.class}">${status.label}</span>
                    </div>
                    <div class="order-details">
                        <span>${getServiceLabel(order.serviceType)}</span>
                        <span>${formatDate(order.date)}</span>
                    </div>
                </div>
            `;
        });
        ordersHtml += '</div>';
    }
    
    const modalContent = `
        <div class="customer-details">
            <div class="detail-header">
                <h3>👤 تفاصيل العميل</h3>
            </div>
            
            <div class="detail-grid">
                <div class="detail-section">
                    <h4>معلومات الأساسية</h4>
                    <p><strong>الاسم:</strong> ${customer.name}</p>
                    <p><strong>الهاتف:</strong> ${customer.phone}</p>
                    <p><strong>العنوان:</strong> ${customer.address}</p>
                    <p><strong>عدد الطلبات:</strong> ${customer.totalOrders}</p>
                    <p><strong>مجموع المشتريات:</strong> ${customer.totalSpent || 0} ج.م</p>
                </div>
                
                <div class="detail-section">
                    <h4>معلومات الاتصال</h4>
                    <p><strong>أول طلب:</strong> ${formatDate(customer.firstOrder)}</p>
                    <p><strong>آخر طلب:</strong> ${formatDate(customer.lastOrder)}</p>
                    ${customer.notes ? `<p><strong>ملاحظات:</strong> ${customer.notes}</p>` : ''}
                </div>
            </div>
            
            ${ordersHtml}
            
            <div class="detail-actions">
                <button class="btn-primary" onclick="callCustomer('${customer.phone}')">
                    📞 الاتصال
                </button>
                <button class="btn-secondary" onclick="editCustomer(${customer.id})">
                    ✏️ تعديل البيانات
                </button>
            </div>
        </div>
    `;
    
    document.getElementById('orderDetails').innerHTML = modalContent;
    openModal('orderModal');
}

// تحرير بيانات العميل
function editCustomer(customerId) {
    const customers = getCustomers();
    const customerIndex = customers.findIndex(c => c.id === customerId);
    
    if (customerIndex === -1) return;
    
    const newName = prompt('الاسم الجديد:', customers[customerIndex].name);
    if (!newName) return;
    
    const newPhone = prompt('الهاتف الجديد:', customers[customerIndex].phone);
    if (!newPhone) return;
    
    customers[customerIndex].name = newName;
    customers[customerIndex].phone = newPhone;
    
    // تحديث الطلبات المرتبطة
    const services = getServices();
    services.forEach((service, index) => {
        if (service.phone === customers[customerIndex].phone) {
            services[index].name = newName;
            services[index].phone = newPhone;
        }
    });
    
    localStorage.setItem('salahly_customers', JSON.stringify(customers));
    localStorage.setItem('salahly_services', JSON.stringify(services));
    
    // تسجيل النشاط
    logActivity('تعديل بيانات عميل', `تم تعديل بيانات العميل ${customerId}`);
    
    // تحديث الواجهة
    loadCustomersTable();
    
    showAdminMessage('✅ تم تحديث بيانات العميل', 'success');
}

// =========== إدارة الفنيين ===========

// تحميل جدول الفنيين
function loadTechniciansTable() {
    const technicians = getTechnicians();
    const container = document.getElementById('techniciansTable');
    
    if (!container) return;
    
    if (technicians.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">👷</div>
                <h4>لا توجد بيانات فنيين</h4>
                <p>لم يتم إضافة أي فنيين بعد</p>
                <button class="btn-primary" onclick="showTab('addTech')">
                    ➕ إضافة فني جديد
                </button>
            </div>
        `;
        return;
    }
    
    let html = `
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>رقم</th>
                        <th>الاسم</th>
                        <th>الهاتف</th>
                        <th>التخصص</th>
                        <th>المدينة</th>
                        <th>الحالة</th>
                        <th>المهام المكتملة</th>
                        <th>الإجراءات</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    technicians.forEach(tech => {
        const statusBadge = tech.status === 'active' 
            ? '<span class="status-badge active">نشط</span>'
            : '<span class="status-badge inactive">غير نشط</span>';
        
        html += `
            <tr>
                <td>#${tech.id}</td>
                <td><strong>${tech.name}</strong></td>
                <td>${tech.phone}</td>
                <td>${tech.specialty}</td>
                <td>${tech.city}</td>
                <td>${statusBadge}</td>
                <td>${tech.completedTasks || 0}</td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn view" onclick="viewTechnician(${tech.id})">
                            👁️
                        </button>
                        <button class="action-btn edit" onclick="editTechnician(${tech.id})">
                            ✏️
                        </button>
                        <button class="action-btn delete" onclick="deleteTechnician(${tech.id})">
                            🗑️
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table></div>';
    container.innerHTML = html;
}

// تحميل نموذج إضافة فني
function loadAddTechnicianForm() {
    const modalContent = `
        <div class="modal-body">
            <form id="techForm" onsubmit="addTechnician(event)">
                <div class="form-group">
                    <label>👤 اسم الفني *</label>
                    <input type="text" id="techName" required placeholder="أدخل اسم الفني">
                </div>
                
                <div class="form-group">
                    <label>📞 رقم الهاتف *</label>
                    <input type="tel" id="techPhone" required placeholder="مثال: 01012345678">
                </div>
                
                <div class="form-group">
                    <label>🔧 التخصص *</label>
                    <select id="techSpecialty" required>
                        <option value="">-- اختر التخصص --</option>
                        <option value="⚡ كهرباء">⚡ كهرباء</option>
                        <option value="🚰 سباكة">🚰 سباكة</option>
                        <option value="🏠 أجهزة منزلية">🏠 أجهزة منزلية</option>
                        <option value="❄️ تكييفات">❄️ تكييفات</option>
                        <option value="🔨 نجارة ودهانات">🔨 نجارة ودهانات</option>
                        <option value="🔧 متعدد المهارات">🔧 متعدد المهارات</option>
                    </select>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label>🏙️ المدينة</label>
                        <input type="text" id="techCity" placeholder="المدينة">
                    </div>
                    
                    <div class="form-group">
                        <label>💰 الراتب الشهري (ج.م)</label>
                        <input type="number" id="techSalary" placeholder="الراتب">
                    </div>
                </div>
                
                <div class="form-group">
                    <label>📝 ملاحظات</label>
                    <textarea id="techNotes" rows="3" placeholder="ملاحظات عن الفني..."></textarea>
                </div>
                
                <button type="submit" class="btn-submit">
                    💾 حفظ الفني
                </button>
            </form>
        </div>
    `;
    
    document.getElementById('addTechModal').querySelector('.modal-body').innerHTML = modalContent;
    openModal('addTechModal');
}

// إضافة فني جديد
function addTechnician(event) {
    event.preventDefault();
    
    const technicians = getTechnicians();
    const newTech = {
        id: technicians.length > 0 ? Math.max(...technicians.map(t => t.id)) + 1 : 1,
        name: document.getElementById('techName').value,
        phone: document.getElementById('techPhone').value,
        specialty: document.getElementById('techSpecialty').value,
        city: document.getElementById('techCity').value || 'غير محدد',
        salary: parseInt(document.getElementById('techSalary').value) || 0,
        status: 'active',
        hireDate: new Date().toISOString().split('T')[0],
        completedTasks: 0,
        rating: 0,
        notes: document.getElementById('techNotes').value || ''
    };
    
    technicians.push(newTech);
    localStorage.setItem('salahly_technicians', JSON.stringify(technicians));
    
    // تسجيل النشاط
    logActivity('إضافة فني', `تم إضافة الفني ${newTech.name}`);
    
    // إغلاق النافذة
    closeModal();
    
    // تحديث الواجهة
    loadTechniciansTable();
    updateDashboardStats();
    
    showAdminMessage(`✅ تم إضافة الفني ${newTech.name}`, 'success');
}

// عرض تفاصيل الفني
function viewTechnician(techId) {
    const technicians = getTechnicians();
    const tech = technicians.find(t => t.id === techId);
    
    if (!tech) return;
    
    // الحصول على طلبات الفني
    const services = getServices();
    const techOrders = services.filter(s => s.assignedTo === techId);
    const completedOrders = techOrders.filter(o => o.status === 'completed').length;
    
    const modalContent = `
        <div class="technician-details">
            <div class="detail-header">
                <h3>👷 تفاصيل الفني</h3>
                <span class="status-badge ${tech.status === 'active' ? 'active' : 'inactive'}">
                    ${tech.status === 'active' ? 'نشط' : 'غير نشط'}
                </span>
            </div>
            
            <div class="detail-grid">
                <div class="detail-section">
                    <h4>معلومات الشخصية</h4>
                    <p><strong>الاسم:</strong> ${tech.name}</p>
                    <p><strong>الهاتف:</strong> ${tech.phone}</p>
                    <p><strong>التخصص:</strong> ${tech.specialty}</p>
                    <p><strong>المدينة:</strong> ${tech.city}</p>
                    <p><strong>تاريخ التعيين:</strong> ${formatDate(tech.hireDate)}</p>
                </div>
                
                <div class="detail-section">
                    <h4>معلومات العمل</h4>
                    <p><strong>الراتب:</strong> ${tech.salary} ج.م</p>
                    <p><strong>المهام المكتملة:</strong> ${tech.completedTasks}</p>
                    <p><strong>التقييم:</strong> ${tech.rating || 'غير متوفر'}</p>
                    <p><strong>عدد الطلبات الحالية:</strong> ${techOrders.length}</p>
                    <p><strong>المكتملة:</strong> ${completedOrders}</p>
                </div>
            </div>
            
            ${tech.notes ? `
            <div class="detail-section">
                <h4>📝 ملاحظات</h4>
                <p>${tech.notes}</p>
            </div>
            ` : ''}
            
            <div class="detail-actions">
                <button class="btn-primary" onclick="callCustomer('${tech.phone}')">
                    📞 الاتصال
                </button>
                <button class="btn-secondary" onclick="editTechnician(${tech.id})">
                    ✏️ تعديل البيانات
                </button>
                <button class="btn-warning" onclick="toggleTechnicianStatus(${tech.id})">
                    🔄 ${tech.status === 'active' ? 'تعطيل' : 'تفعيل'}
                </button>
            </div>
        </div>
    `;
    
    document.getElementById('orderDetails').innerHTML = modalContent;
    openModal('orderModal');
}

// تحرير بيانات الفني
function editTechnician(techId) {
    const technicians = getTechnicians();
    const techIndex = technicians.findIndex(t => t.id === techId);
    
    if (techIndex === -1) return;
    
    const newName = prompt('الاسم الجديد:', technicians[techIndex].name);
    if (!newName) return;
    
    const newPhone = prompt('الهاتف الجديد:', technicians[techIndex].phone);
    if (!newPhone) return;
    
    const newSalary = prompt('الراتب الجديد:', technicians[techIndex].salary);
    
    technicians[techIndex].name = newName;
    technicians[techIndex].phone = newPhone;
    if (newSalary) technicians[techIndex].salary = parseInt(newSalary);
    
    localStorage.setItem('salahly_technicians', JSON.stringify(technicians));
    
    // تسجيل النشاط
    logActivity('تعديل بيانات فني', `تم تعديل بيانات الفني ${techId}`);
    
    // تحديث الواجهة
    loadTechniciansTable();
    
    showAdminMessage('✅ تم تحديث بيانات الفني', 'success');
}

// تبديل حالة الفني
function toggleTechnicianStatus(techId) {
    const technicians = getTechnicians();
    const techIndex = technicians.findIndex(t => t.id === techId);
    
    if (techIndex === -1) return;
    
    const currentStatus = technicians[techIndex].status;
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    const statusText = newStatus === 'active' ? 'تفعيل' : 'تعطيل';
    
    if (!confirm(`هل تريد ${statusText} الفني ${technicians[techIndex].name}؟`)) {
        return;
    }
    
    technicians[techIndex].status = newStatus;
    localStorage.setItem('salahly_technicians', JSON.stringify(technicians));
    
    // تسجيل النشاط
    logActivity('تغيير حالة فني', `تم ${statusText} الفني ${technicians[techIndex].name}`);
    
    // تحديث الواجهة
    loadTechniciansTable();
    
    showAdminMessage(`✅ تم ${statusText} الفني`, 'success');
}

// حذف الفني
function deleteTechnician(techId) {
    const technicians = getTechnicians();
    const techIndex = technicians.findIndex(t => t.id === techId);
    
    if (techIndex === -1) return;
    
    const techName = technicians[techIndex].name;
    
    if (!confirm(`هل أنت متأكد من حذف الفني ${techName}؟ لا يمكن التراجع عن هذا الإجراء.`)) {
        return;
    }
    
    technicians.splice(techIndex, 1);
    localStorage.setItem('salahly_technicians', JSON.stringify(technicians));
    
    // تسجيل النشاط
    logActivity('حذف فني', `تم حذف الفني ${techName}`);
    
    // تحديث الواجهة
    loadTechniciansTable();
    updateDashboardStats();
    
    showAdminMessage(`🗑️ تم حذف الفني ${techName}`, 'success');
}

// =========== إعدادات النظام ===========

// تحميل نموذج الإعدادات
function loadSettingsForm() {
    const settings = getSystemSettings();
    
    document.getElementById('companyName').value = settings.companyName || '';
    document.getElementById('companyPhone').value = settings.companyPhone || '';
    document.getElementById('inspectionPrice').value = settings.inspectionPrice || 50;
    document.getElementById('currentUser').value = CURRENT_USER?.username || '';
}

// حفظ الإعدادات
function saveSettings() {
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    // التحقق من كلمة المرور
    if (newPassword || confirmPassword) {
        if (newPassword !== confirmPassword) {
            showAdminMessage('❌ كلمات المرور غير متطابقة', 'error');
            return;
        }
        
        if (newPassword.length < 6) {
            showAdminMessage('❌ كلمة المرور يجب أن تكون 6 أحرف على الأقل', 'error');
            return;
        }
        
        // تحديث كلمة المرور
        const userIndex = SYSTEM_CONFIG.USERS.findIndex(u => u.username === CURRENT_USER.username);
        if (userIndex !== -1) {
            SYSTEM_CONFIG.USERS[userIndex].password = newPassword;
            CURRENT_USER.password = newPassword;
            localStorage.setItem('currentUser', JSON.stringify(CURRENT_USER));
            
            showAdminMessage('✅ تم تحديث كلمة المرور', 'success');
        }
    }
    
    // تحديث إعدادات النظام
    const settings = getSystemSettings();
    
    settings.companyName = document.getElementById('companyName').value;
    settings.companyPhone = document.getElementById('companyPhone').value;
    settings.inspectionPrice = parseInt(document.getElementById('inspectionPrice').value) || 50;
    
    localStorage.setItem('salahly_settings', JSON.stringify(settings));
    
    // تسجيل النشاط
    logActivity('تحديث الإعدادات', 'تم تحديث إعدادات النظام');
    
    showAdminMessage('✅ تم حفظ الإعدادات بنجاح', 'success');
}

// =========== دوال مساعدة ===========

// الحصول على الخدمات
function getServices() {
    try {
        return JSON.parse(localStorage.getItem('salahly_services') || '[]');
    } catch (error) {
        console.error('❌ خطأ في قراءة الطلبات:', error);
        return [];
    }
}

// الحصول على العملاء
function getCustomers() {
    try {
        return JSON.parse(localStorage.getItem('salahly_customers') || '[]');
    } catch (error) {
        console.error('❌ خطأ في قراءة العملاء:', error);
        return [];
    }
}

// الحصول على الفنيين
function getTechnicians() {
    try {
        return JSON.parse(localStorage.getItem('salahly_technicians') || '[]');
    } catch (error) {
        console.error('❌ خطأ في قراءة الفنيين:', error);
        return [];
    }
}

// الحصول على إعدادات النظام
function getSystemSettings() {
    try {
        return JSON.parse(localStorage.getItem('salahly_settings') || '{}');
    } catch (error) {
        console.error('❌ خطأ في قراءة الإعدادات:', error);
        return SYSTEM_CONFIG.SETTINGS;
    }
}

// تحميل إعدادات النظام
function loadSystemSettings() {
    const savedSettings = getSystemSettings();
    Object.assign(SYSTEM_CONFIG.SETTINGS, savedSettings);
}

// الحصول على معلومات الحالة
function getStatusInfo(status) {
    const statusInfo = SYSTEM_CONFIG.STATUS_OPTIONS.find(s => s.value === status) || 
                      SYSTEM_CONFIG.STATUS_OPTIONS[0];
    
    return {
        label: statusInfo.label,
        class: `status-${statusInfo.value.replace('-', '')}`
    };
}

// الحصول على تسمية الخدمة
function getServiceLabel(serviceType) {
    return SYSTEM_CONFIG.SERVICE_TYPES.find(s => s.includes(serviceType)) || serviceType;
}

// تنسيق التاريخ
function formatDate(dateString) {
    if (!dateString) return 'غير محدد';
    
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-EG', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    } catch (error) {
        return dateString;
    }
}

// تحديث التاريخ والوقت
function updateDateTime() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        timeZone: 'Africa/Cairo'
    };
    
    const dateString = now.toLocaleDateString('ar-EG', options);
    const timeString = now.toLocaleTimeString('ar-EG', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
    
    const dateElement = document.getElementById('currentDate');
    if (dateElement) {
        dateElement.textContent = `${dateString} - ${timeString}`;
    }
}

// حساب إجمالي الإيرادات
function calculateTotalRevenue() {
    const services = getServices();
    return services
        .filter(s => s.status === 'completed' && s.price)
        .reduce((total, service) => total + (parseFloat(service.price) || 0), 0);
}

// حساب النمو الشهري
function calculateMonthlyGrowth() {
    const services = getServices();
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const currentMonthServices = services.filter(s => {
        const serviceDate = new Date(s.date);
        return serviceDate.getMonth() === currentMonth && 
               serviceDate.getFullYear() === currentYear;
    });
    
    const lastMonthServices = services.filter(s => {
        const serviceDate = new Date(s.date);
        const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
        const year = currentMonth === 0 ? currentYear - 1 : currentYear;
        return serviceDate.getMonth() === lastMonth && 
               serviceDate.getFullYear() === year;
    });
    
    if (lastMonthServices.length === 0) return 100;
    
    const growth = ((currentMonthServices.length - lastMonthServices.length) / lastMonthServices.length) * 100;
    return Math.round(growth);
}

// تسجيل النشاط
function logActivity(action, details) {
    try {
        let activities = JSON.parse(localStorage.getItem('salahly_activities') || '[]');
        
        activities.push({
            id: Date.now(),
            action: action,
            details: details,
            user: CURRENT_USER?.name || 'نظام',
            timestamp: new Date().toISOString(),
            ip: '127.0.0.1'
        });
        
        // الاحتفاظ بآخر 500 نشاط فقط
        if (activities.length > 500) {
            activities = activities.slice(-500);
        }
        
        localStorage.setItem('salahly_activities', JSON.stringify(activities));
        
    } catch (error) {
        console.error('❌ خطأ في تسجيل النشاط:', error);
    }
}

// تحميل الإشعارات
function loadNotifications() {
    try {
        const notifications = JSON.parse(localStorage.getItem('salahly_notifications') || '[]');
        const unreadCount = notifications.filter(n => !n.read).length;
        
        // تحديث شارة الإشعارات
        const ordersBadge = document.getElementById('ordersBadge');
        const pendingBadge = document.getElementById('pendingBadge');
        
        if (ordersBadge) ordersBadge.textContent = unreadCount;
        if (pendingBadge) pendingBadge.textContent = unreadCount;
        
    } catch (error) {
        console.error('❌ خطأ في تحميل الإشعارات:', error);
    }
}

// تحديث شارة الإشعارات
function updateNotificationsBadge() {
    loadNotifications();
}

// عرض رسالة في الإدارة
function showAdminMessage(text, type = 'info', element = null) {
    if (!element) {
        const messageDiv = document.getElementById('formMessage') || 
                          document.getElementById('loginMessage');
        if (messageDiv) {
            element = messageDiv;
        }
    }
    
    if (element) {
        element.textContent = text;
        element.className = `message ${type}`;
        element.classList.remove('hidden');
        
        setTimeout(() => {
            element.classList.add('hidden');
        }, 5000);
    } else {
        alert(text);
    }
}

// فتح نافذة منبثقة
function openModal(modalId) {
    document.getElementById('modalOverlay').style.display = 'block';
    document.getElementById(modalId).style.display = 'block';
}

// إغلاق النوافذ المنبثقة
function closeModal() {
    document.getElementById('modalOverlay').style.display = 'none';
    document.querySelectorAll('.modal').forEach(modal => {
        modal.style.display = 'none';
    });
}

// تحديث لوحة الإحصائيات
function refreshDashboard() {
    loadDashboard();
    showAdminMessage('🔄 تم تحديث البيانات', 'success');
}

// تصدير البيانات
function exportData() {
    const data = {
        exportDate: new Date().toISOString(),
        services: getServices(),
        customers: getCustomers(),
        technicians: getTechnicians(),
        settings: getSystemSettings()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    
    const exportFileName = `صلحلي_بيانات_${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileName);
    linkElement.click();
    
    logActivity('تصدير البيانات', 'تم تصدير بيانات النظام');
    showAdminMessage('✅ تم تصدير البيانات بنجاح', 'success');
}

// طباعة تقرير
function printReport() {
    window.print();
}

// تنظيف ذاكرة التخزين
function clearCache() {
    if (confirm('هل تريد تنظيف ذاكرة التخزين المؤقت؟ هذا سيحذف بعض البيانات المؤقتة.')) {
        localStorage.removeItem('salahly_notifications');
        localStorage.removeItem('salahly_activities');
        
        showAdminMessage('🧹 تم تنظيف ذاكرة التخزين', 'success');
    }
}

// تحميل إحصائيات النظام
function loadSystemStats() {
    updateDashboardStats();
}

// بدء مؤقتات النظام
function startSystemTimers() {
    // تحديث التاريخ والوقت كل دقيقة
    setInterval(updateDateTime, 60000);
    
    // تحديث الإحصائيات كل 5 دقائق
    setInterval(loadSystemStats, 300000);
    
    // النسخ الاحتياطي التلقائي
    if (SYSTEM_CONFIG.SETTINGS.autoBackup) {
        setInterval(autoBackup, SYSTEM_CONFIG.SETTINGS.backupInterval * 60 * 60 * 1000);
    }
}

// النسخ الاحتياطي التلقائي
function autoBackup() {
    const lastBackup = localStorage.getItem('lastBackup');
    const now = Date.now();
    
    if (!lastBackup || (now - parseInt(lastBackup)) > (SYSTEM_CONFIG.SETTINGS.backupInterval * 60 * 60 * 1000)) {
        exportData();
        localStorage.setItem('lastBackup', now.toString());
        logActivity('نسخ احتياطي تلقائي', 'تم إنشاء نسخة احتياطية تلقائية');
    }
}

// إعداد المستمعين للأحداث
function setupAdminEventListeners() {
    // البحث العام
    const searchInput = document.getElementById('globalSearch');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const query = this.value.toLowerCase();
            if (query.length > 2) {
                performGlobalSearch(query);
            }
        });
    }
    
    // إغلاق النوافذ المنبثقة بالنقر خارجها
    document.getElementById('modalOverlay').addEventListener('click', closeModal);
    
    // منع إغلاق النوافذ بالنقر داخلها
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            e.stopPropagation();
        });
    });
    
    // البحث في الطلبات
    const orderSearch = document.getElementById('searchOrder');
    if (orderSearch) {
        orderSearch.addEventListener('input', function() {
            filterOrders();
        });
    }
}

// البحث العام في النظام
function performGlobalSearch(query) {
    const results = [];
    
    // البحث في الطلبات
    const services = getServices();
    services.forEach(service => {
        if (service.name.toLowerCase().includes(query) || 
            service.phone.includes(query) || 
            service.id.toLowerCase().includes(query)) {
            results.push({
                type: 'طلب',
                title: `طلب #${service.id}`,
                description: `${service.name} - ${getServiceLabel(service.serviceType)}`,
                action: () => viewOrder(service.id)
            });
        }
    });
    
    // البحث في العملاء
    const customers = getCustomers();
    customers.forEach(customer => {
        if (customer.name.toLowerCase().includes(query) || 
            customer.phone.includes(query)) {
            results.push({
                type: 'عميل',
                title: customer.name,
                description: customer.phone,
                action: () => viewCustomer(customer.id)
            });
        }
    });
    
    // البحث في الفنيين
    const technicians = getTechnicians();
    technicians.forEach(tech => {
        if (tech.name.toLowerCase().includes(query) || 
            tech.phone.includes(query)) {
            results.push({
                type: 'فني',
                title: tech.name,
                description: tech.specialty,
                action: () => viewTechnician(tech.id)
            });
        }
    });
    
    // عرض نتائج البحث
    if (results.length > 0) {
        console.log(`🔍 ${results.length} نتيجة للبحث`);
        // يمكنك عرض النتائج في واجهة مخصصة
    }
}

// =========== التصدير للاستخدام العام ===========

// جعل الدوال متاحة للاستخدام من وحدة التحكم
window.AdminSystem = {
    // دوال النظام
    login: login,
    logout: logout,
    showTab: showTab,
    refreshDashboard: refreshDashboard,
    
    // دوال البيانات
    getOrders: getServices,
    getCustomers: getCustomers,
    getTechnicians: getTechnicians,
    
    // دوال الطلبات
    viewOrder: viewOrder,
    changeOrderStatus: changeOrderStatus,
    deleteOrder: deleteOrder,
    assignOrder: assignOrder,
    
    // دوال الفنيين
    addTechnician: addTechnician,
    editTechnician: editTechnician,
    deleteTechnician: deleteTechnician,
    
    // دوال النظام
    exportData: exportData,
    saveSettings: saveSettings,
    
    // معلومات النظام
    version: '1.0',
    config: SYSTEM_CONFIG,
    currentUser: () => CURRENT_USER
};

// تسجيل معلومات النظام
console.log(`
╔══════════════════════════════════════════╗
║     نظام إدارة صلحلي - لوحة التحكم      ║
║                الإصدار 1.0               ║
║                                          ║
║ 👤 المستخدم: ${CURRENT_USER?.name || 'غير مسجل'}
║ 🔧 الصلاحيات: ${CURRENT_USER?.role || 'زائر'}
║ 📊 الطلبات: ${getServices().length}
║ 👥 العملاء: ${getCustomers().length}
║ 👷 الفنيين: ${getTechnicians().length}
╚══════════════════════════════════════════╝
`);