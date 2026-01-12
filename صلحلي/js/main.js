// ====== ملف JavaScript الرئيسي لموقع صلحلي ======
// إصدار 1.0 - نظام إدارة خدمات الصيانة المنزلية

// تهيئة النظام عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 موقع صلحلي جاهز للعمل!');
    
    // تهيئة الموقع
    initializeSite();
    
    // إعداد المستمعين للأحداث
    setupEventListeners();
    
    // تحميل البيانات الأولية
    loadInitialData();
    
    // عرض رسالة ترحيبية
    showWelcomeMessage();
});

// =========== دوال التهيئة والإعداد ===========

// تهيئة الموقع
function initializeSite() {
    // تحديث السنة في الفوتر
    updateCurrentYear();
    
    // إعداد الروابط النشطة
    setupActiveLinks();
    
    // إعداد نماذج التاريخ
    setupDateInputs();
    
    // تحميل المدن المحلية
    loadCities();
    
    // التحقق من وجود بيانات سابقة
    checkExistingData();
}

// إعداد المستمعين للأحداث
function setupEventListeners() {
    // نموذج طلب الخدمة
    const serviceForm = document.getElementById('serviceForm');
    if (serviceForm) {
        serviceForm.addEventListener('submit', handleServiceSubmit);
    }
    
    // البحث في المدن
    const citySelect = document.getElementById('city');
    if (citySelect) {
        citySelect.addEventListener('change', handleCityChange);
    }
    
    // زر الواتساب
    const whatsappBtn = document.querySelector('.whatsapp-btn');
    if (whatsappBtn) {
        whatsappBtn.addEventListener('click', handleWhatsAppClick);
    }
    
    // تحديث تلقائي للإحصائيات
    setInterval(updateLiveStats, 30000); // كل 30 ثانية
}

// تحميل البيانات الأولية
function loadInitialData() {
    // تحميل عدد الطلبات من التخزين المحلي
    const services = getServices();
    if (services.length > 0) {
        console.log(`📊 يوجد ${services.length} طلب في النظام`);
    }
    
    // تحديث الإحصائيات
    updateStatsDisplay();
}

// =========== دوال النماذج والبيانات ===========

// معالجة تقديم نموذج الخدمة
function handleServiceSubmit(event) {
    event.preventDefault();
    
    // جمع البيانات من النموذج
    const serviceData = {
        id: generateOrderId(),
        name: document.getElementById('fullName').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        serviceType: document.getElementById('serviceType').value,
        city: document.getElementById('city').value,
        area: document.getElementById('area').value.trim(),
        address: document.getElementById('address').value.trim(),
        time: document.getElementById('time').value,
        problem: document.getElementById('problem').value.trim(),
        status: 'pending',
        date: getCurrentDate(),
        timeStamp: new Date().toISOString(),
        assignedTo: null,
        price: null,
        notes: ''
    };
    
    // التحقق من صحة البيانات
    if (!validateServiceForm(serviceData)) {
        return;
    }
    
    // التحقق من صحة رقم الهاتف
    if (!validatePhoneNumber(serviceData.phone)) {
        showMessage('❌ رقم الهاتف غير صالح. يجب أن يكون 11 رقماً ويبدأ بـ 01', 'error');
        return;
    }
    
    // حفظ الطلب
    const success = saveServiceOrder(serviceData);
    
    if (success) {
        // عرض رسالة النجاح
        showSuccessMessage(serviceData);
        
        // إرسال إشعار للإدارة
        sendAdminNotification(serviceData);
        
        // إرسال رسالة واتساب
        sendWhatsAppMessage(serviceData);
        
        // إعادة تعيين النموذج
        resetServiceForm();
    } else {
        showMessage('❌ حدث خطأ في حفظ الطلب. يرجى المحاولة مرة أخرى', 'error');
    }
}

// التحقق من صحة النموذج
function validateServiceForm(data) {
    const requiredFields = ['name', 'phone', 'serviceType', 'city', 'area', 'address'];
    
    for (const field of requiredFields) {
        if (!data[field]) {
            showMessage(`❌ يرجى ملء حقل ${getFieldName(field)}`, 'error');
            return false;
        }
    }
    
    return true;
}

// الحصول على اسم الحقل بالعربية
function getFieldName(field) {
    const fieldNames = {
        'name': 'الاسم',
        'phone': 'رقم الهاتف',
        'serviceType': 'نوع الخدمة',
        'city': 'المدينة',
        'area': 'المنطقة',
        'address': 'العنوان'
    };
    
    return fieldNames[field] || field;
}

// التحقق من صحة رقم الهاتف المصري
function validatePhoneNumber(phone) {
    const phoneRegex = /^01[0-2,5]{1}[0-9]{8}$/;
    return phoneRegex.test(phone);
}

// حفظ طلب الخدمة
function saveServiceOrder(order) {
    try {
        // جلب الطلبات الحالية
        let services = getServices();
        
        // إضافة الطلب الجديد
        services.push(order);
        
        // حفظ في التخزين المحلي
        localStorage.setItem('salahly_services', JSON.stringify(services));
        
        // إضافة العميل إلى قاعدة البيانات
        addCustomerToDatabase(order);
        
        // حفظ في سجل النشاط
        logActivity('طلب جديد', `طلب #${order.id} من ${order.name}`);
        
        console.log(`✅ تم حفظ الطلب #${order.id} بنجاح`);
        return true;
        
    } catch (error) {
        console.error('❌ خطأ في حفظ الطلب:', error);
        return false;
    }
}

// إضافة عميل إلى قاعدة البيانات
function addCustomerToDatabase(order) {
    try {
        let customers = getCustomers();
        
        // البحث عن العميل إذا كان موجوداً
        const existingCustomerIndex = customers.findIndex(c => c.phone === order.phone);
        
        if (existingCustomerIndex === -1) {
            // عميل جديد
            customers.push({
                id: customers.length + 1,
                name: order.name,
                phone: order.phone,
                address: `${order.city} - ${order.area}`,
                totalOrders: 1,
                totalSpent: 0,
                firstOrder: new Date().toISOString(),
                lastOrder: new Date().toISOString(),
                notes: '',
                rating: null
            });
        } else {
            // تحديث بيانات العميل الحالي
            customers[existingCustomerIndex].totalOrders += 1;
            customers[existingCustomerIndex].lastOrder = new Date().toISOString();
            customers[existingCustomerIndex].address = `${order.city} - ${order.area}`;
        }
        
        localStorage.setItem('salahly_customers', JSON.stringify(customers));
        console.log('👤 تم تحديث بيانات العميل');
        
    } catch (error) {
        console.error('❌ خطأ في إضافة العميل:', error);
    }
}

// إعادة تعيين نموذج الخدمة
function resetServiceForm() {
    const form = document.getElementById('serviceForm');
    if (form) {
        form.reset();
        
        // إعادة تعيين المدن
        loadCities();
        
        // إخفاء الرسالة بعد 5 ثواني
        setTimeout(() => {
            const messageDiv = document.getElementById('formMessage');
            if (messageDiv) {
                messageDiv.classList.add('hidden');
            }
        }, 5000);
    }
}

// =========== دوال الرسائل والإشعارات ===========

// عرض رسالة النجاح
function showSuccessMessage(order) {
    const messageDiv = document.getElementById('formMessage');
    if (messageDiv) {
        const message = `
            <div class="success-message">
                <h4>🎉 تم استلام طلبك بنجاح!</h4>
                <p><strong>رقم الطلب:</strong> #${order.id}</p>
                <p><strong>الاسم:</strong> ${order.name}</p>
                <p><strong>الخدمة:</strong> ${getServiceName(order.serviceType)}</p>
                <p><strong>المدينة:</strong> ${order.city}</p>
                <p>📞 سنتصل بك على رقم ${order.phone} خلال 30 دقيقة</p>
                <p>⏰ وقت تقديم الطلب: ${getCurrentTime()}</p>
            </div>
        `;
        
        messageDiv.innerHTML = message;
        messageDiv.className = 'message success';
        messageDiv.classList.remove('hidden');
        
        // تمرير إلى الرسالة
        messageDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

// عرض رسالة
function showMessage(text, type = 'info') {
    const messageDiv = document.getElementById('formMessage');
    if (messageDiv) {
        messageDiv.textContent = text;
        messageDiv.className = `message ${type}`;
        messageDiv.classList.remove('hidden');
        
        // إخفاء الرسالة بعد 5 ثواني
        setTimeout(() => {
            messageDiv.classList.add('hidden');
        }, 5000);
    } else {
        // إذا لم يكن هناك عنصر رسالة، استخدم alert
        alert(text);
    }
}

// الحصول على اسم الخدمة
function getServiceName(type) {
    const serviceNames = {
        'كهرباء': 'صيانة كهربائية',
        'سباكة': 'صيانة سباكة',
        'أجهزة': 'صيانة أجهزة منزلية',
        'تكييف': 'صيانة تكييفات',
        'نجارة': 'نجارة ودهانات',
        'أخرى': 'خدمة أخرى'
    };
    
    return serviceNames[type] || type;
}

// عرض رسالة ترحيبية
function showWelcomeMessage() {
    // التحقق من آخر زيارة
    const lastVisit = localStorage.getItem('lastVisit');
    const today = new Date().toDateString();
    
    if (lastVisit !== today) {
        setTimeout(() => {
            showMessage('🔧 مرحباً بك في صلحلي! نحن هنا لخدمتك طوال اليوم', 'info');
        }, 1500);
        
        localStorage.setItem('lastVisit', today);
    }
}

// =========== دوال التواصل ===========

// فتح واتساب
function openWhatsApp() {
    const name = document.getElementById('fullName').value || 'عميل';
    const phone = document.getElementById('phone').value || '';
    const service = document.getElementById('serviceType').value || 'خدمة';
    
    const message = `مرحباً، أريد ${getServiceName(service)} من صلحلي.
    
الاسم: ${name}
${phone ? `الهاتف: ${phone}` : ''}

يرجى الاتصال بي للتفاصيل.`;
    
    const whatsappUrl = `https://wa.me/201234567890?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
}

// معالجة نقرة زر واتساب
function handleWhatsAppClick(event) {
    event.preventDefault();
    openWhatsApp();
}

// إرسال رسالة واتساب
function sendWhatsAppMessage(order) {
    const message = `طلب خدمة جديدة من صلحلي 🛠️

📋 رقم الطلب: #${order.id}
👤 الاسم: ${order.name}
📞 الهاتف: ${order.phone}
🔧 الخدمة: ${getServiceName(order.serviceType)}
📍 العنوان: ${order.city} - ${order.area}
⏰ الوقت المفضل: ${order.time}

${order.problem ? `📝 المشكلة: ${order.problem}` : ''}

🕐 وقت الطلب: ${getCurrentTime()}`;
    
    const whatsappUrl = `https://wa.me/201234567890?text=${encodeURIComponent(message)}`;
    
    // فتح واتساب في نافذة جديدة بعد ثانيتين
    setTimeout(() => {
        window.open(whatsappUrl, '_blank');
    }, 2000);
}

// إجراء مكالمة هاتفية
function callPhone() {
    const phoneNumber = 'tel:01234567890';
    window.location.href = phoneNumber;
}

// =========== دوال البيانات والتخزين ===========

// الحصول على الطلبات من التخزين المحلي
function getServices() {
    try {
        return JSON.parse(localStorage.getItem('salahly_services') || '[]');
    } catch (error) {
        console.error('❌ خطأ في قراءة الطلبات:', error);
        return [];
    }
}

// الحصول على العملاء من التخزين المحلي
function getCustomers() {
    try {
        return JSON.parse(localStorage.getItem('salahly_customers') || '[]');
    } catch (error) {
        console.error('❌ خطأ في قراءة العملاء:', error);
        return [];
    }
}

// إنشاء معرف فريد للطلب
function generateOrderId() {
    return 'SL' + Date.now().toString().slice(-8);
}

// الحصول على التاريخ الحالي
function getCurrentDate() {
    const now = new Date();
    const options = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        timeZone: 'Africa/Cairo'
    };
    return now.toLocaleDateString('ar-EG', options);
}

// الحصول على الوقت الحالي
function getCurrentTime() {
    const now = new Date();
    const options = { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true,
        timeZone: 'Africa/Cairo'
    };
    return now.toLocaleTimeString('ar-EG', options);
}

// تحديث السنة الحالية في الفوتر
function updateCurrentYear() {
    const yearSpan = document.getElementById('currentYear');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
}

// =========== دوال المساعدة ===========

// تمرير إلى قسم طلب الخدمة
function scrollToOrder() {
    const orderSection = document.getElementById('order');
    if (orderSection) {
        orderSection.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
        
        // إضافة فاعلية للرابط
        setActiveLink('order');
    }
}

// تمرير إلى الأعلى
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// إعداد الروابط النشطة
function setupActiveLinks() {
    const links = document.querySelectorAll('.nav-link');
    const currentHash = window.location.hash || '#home';
    
    links.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === currentHash) {
            link.classList.add('active');
        }
    });
}

// تعيين الرابط النشط
function setActiveLink(sectionId) {
    const links = document.querySelectorAll('.nav-link');
    
    links.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
        }
    });
}

// إعداد حقول التاريخ
function setupDateInputs() {
    const today = new Date().toISOString().split('T')[0];
    const dateInputs = document.querySelectorAll('input[type="date"]');
    
    dateInputs.forEach(input => {
        input.value = today;
        input.min = today;
    });
}

// تحميل قائمة المدن
function loadCities() {
    const cities = [
        'القاهرة', 'الجيزة', 'الإسكندرية', 'المنصورة', 'طنطا',
        'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان',
        'بورسعيد', 'السويس', 'الإسماعيلية', 'دمياط', 'الغربية',
        'كفر الشيخ', 'الدقهلية', 'الشرقية', 'بني سويف', 'الفيوم'
    ];
    
    const citySelect = document.getElementById('city');
    if (citySelect) {
        // حفظ القيمة المختارة الحالية
        const currentValue = citySelect.value;
        
        // مسح الخيارات الحالية
        citySelect.innerHTML = '<option value="">-- اختر المدينة --</option>';
        
        // إضافة المدن
        cities.forEach(city => {
            const option = document.createElement('option');
            option.value = city;
            option.textContent = city;
            citySelect.appendChild(option);
        });
        
        // استعادة القيمة المختارة
        if (currentValue && cities.includes(currentValue)) {
            citySelect.value = currentValue;
        }
    }
}

// معالجة تغيير المدينة
function handleCityChange() {
    const city = this.value;
    const areaInput = document.getElementById('area');
    
    if (areaInput && city) {
        areaInput.placeholder = `أدخل اسم الحي في ${city}`;
        areaInput.focus();
    }
}

// التحقق من وجود بيانات سابقة
function checkExistingData() {
    const services = getServices();
    const customers = getCustomers();
    
    if (services.length > 0 || customers.length > 0) {
        console.log('📊 تم تحميل البيانات السابقة');
        console.log(`- الطلبات: ${services.length}`);
        console.log(`- العملاء: ${customers.length}`);
    }
}

// تحديث الإحصائيات الحية
function updateLiveStats() {
    const services = getServices();
    const pending = services.filter(s => s.status === 'pending').length;
    
    // يمكنك تحديث أي إحصائيات تظهر في الواجهة
    console.log(`🔄 تحديث الإحصائيات: ${pending} طلب قيد الانتظار`);
}

// تحديث عرض الإحصائيات
function updateStatsDisplay() {
    // يمكنك إضافة تحديث للإحصائيات في الواجهة هنا
}

// إرسال إشعار للإدارة
function sendAdminNotification(order) {
    try {
        let notifications = JSON.parse(localStorage.getItem('salahly_notifications') || '[]');
        
        notifications.push({
            id: Date.now(),
            type: 'new_order',
            title: `طلب جديد #${order.id}`,
            message: `طلب ${getServiceName(order.serviceType)} من ${order.name}`,
            orderId: order.id,
            time: new Date().toISOString(),
            read: false
        });
        
        localStorage.setItem('salahly_notifications', JSON.stringify(notifications));
        console.log('🔔 تم إرسال إشعار للإدارة');
        
    } catch (error) {
        console.error('❌ خطأ في إرسال الإشعار:', error);
    }
}

// تسجيل النشاط
function logActivity(action, details) {
    try {
        let activities = JSON.parse(localStorage.getItem('salahly_activities') || '[]');
        
        activities.push({
            action: action,
            details: details,
            timestamp: new Date().toISOString(),
            user: 'موقع الزبون'
        });
        
        // الاحتفاظ بآخر 100 نشاط فقط
        if (activities.length > 100) {
            activities = activities.slice(-100);
        }
        
        localStorage.setItem('salahly_activities', JSON.stringify(activities));
        
    } catch (error) {
        console.error('❌ خطأ في تسجيل النشاط:', error);
    }
}

// =========== المستمعين للأحداث العامة ===========

// التنقل السلس
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        
        if (href !== '#') {
            e.preventDefault();
            const targetId = href.substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                // تعيين الرابط النشط
                setActiveLink(targetId);
                
                // التنقل السلس
                window.scrollTo({
                    top: targetElement.offsetTop - 100,
                    behavior: 'smooth'
                });
            }
        }
    });
});

// تحديث الروابط النشطة عند التمرير
window.addEventListener('scroll', function() {
    const sections = document.querySelectorAll('section[id]');
    const scrollPos = window.scrollY + 150;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        const sectionId = section.getAttribute('id');
        
        if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
            setActiveLink(sectionId);
        }
    });
});

// =========== التصدير للاستخدام العام ===========

// جعل الدوال متاحة للاستخدام من وحدة التحكم
window.Salahly = {
    // دوال النماذج
    submitOrder: handleServiceSubmit,
    validatePhone: validatePhoneNumber,
    resetForm: resetServiceForm,
    
    // دوال البيانات
    getOrders: getServices,
    getCustomers: getCustomers,
    saveOrder: saveServiceOrder,
    
    // دوال المساعدة
    scrollToOrder: scrollToOrder,
    openWhatsApp: openWhatsApp,
    callPhone: callPhone,
    
    // دوال الرسائل
    showMessage: showMessage,
    
    // معلومات النظام
    version: '1.0',
    lastUpdate: '2024'
};

// تسجيل معلومات النظام
console.log(`
╔══════════════════════════════════════════╗
║         صلحلي - نظام إدارة الخدمات       ║
║                الإصدار 1.0               ║
║                                          ║
║ 📞 للدعم: 0123-456-7890                 ║
║ 📧 البريد: support@صلحلي.com            ║
║ 🕒 24 ساعة / 7 أيام                     ║
╚══════════════════════════════════════════╝
`);