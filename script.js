// Data storage
let patients = JSON.parse(localStorage.getItem('patients')) || [];
let appointments = JSON.parse(localStorage.getItem('appointments')) || [];
let tests = JSON.parse(localStorage.getItem('tests')) || [];
let settings = JSON.parse(localStorage.getItem('settings')) || {
    systemName: 'سیستەمی بەڕێوەبردنی نەخۆشخانە',
    hospitalName: '',
    hospitalAddress: '',
    hospitalPhone: '',
    hospitalEmail: ''
};

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    updateStats();
    updatePatientsList();
    updateAppointmentsList();
    updateTestsList();
    updateDashboard();
    updateSelects();
    loadSettings();

    // Add delete functionality to doctor name
    const doctorName = document.querySelector('.doctor-name');
    if (doctorName) {
        doctorName.addEventListener('click', function(e) {
            if (e.target.classList.contains('delete-btn')) {
                deleteDoctor();
            }
        });

        // Create delete button
        const deleteBtn = document.createElement('span');
        deleteBtn.className = 'delete-btn';
        deleteBtn.innerHTML = '';
        doctorName.appendChild(deleteBtn);
    }
});

// Delete doctor function
function deleteDoctor() {
    if (confirm('ئایا دڵنیای لە سڕینەوەی ناوی دکتۆر؟')) {
        const doctorValue = document.querySelector('.doctor-value');
        if (doctorValue) {
            doctorValue.textContent = '';
            showNotification('ناوی دکتۆر سڕایەوە');
        }
    }
}

// Navigation
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });

    // Remove active class from all menu buttons
    document.querySelectorAll('.menu-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show selected section
    document.getElementById(sectionId).classList.add('active');

    // Add active class to clicked button
    event.target.classList.add('active');
}

// Notification system
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.style.background = type === 'success' ? '#4caf50' : '#f44336';
    notification.style.display = 'block';

    setTimeout(() => {
        notification.style.display = 'none';
    }, 3000);
}

// Patient management
document.getElementById('patientForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const patient = {
        id: Date.now(),
        name: document.getElementById('patientName').value,
        age: parseInt(document.getElementById('patientAge').value),
        bloodType: document.getElementById('patientBloodType').value,
        address: document.getElementById('patientAddress').value,
        phone: document.getElementById('patientPhone').value,
        email: document.getElementById('patientEmail').value,
        createdAt: new Date().toLocaleDateString('ku-IQ')
    };

    patients.push(patient);
    localStorage.setItem('patients', JSON.stringify(patients));

    this.reset();
    updatePatientsList();
    updateStats();
    updateDashboard();
    updateSelects();
    showNotification('نەخۆش بە سەرکەوتووی زیاد کرا');
});

function updatePatientsList() {
    const tbody = document.getElementById('patientsList');

    if (patients.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6">هیچ نەخۆشێک نییە</td></tr>';
        return;
    }

    tbody.innerHTML = patients.map(patient => `
                <tr>
                    <td>${patient.name}</td>
                    <td>${patient.age}</td>
                    <td>${patient.bloodType}</td>
                    <td>${patient.phone || '-'}</td>
                    <td>${patient.createdAt}</td>
                    <td>
                        <button class="delete-patient-btn" onclick="deletePatient(${patient.id})" style="background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%); color: white; border: none; padding: 8px 12px; border-radius: 6px; cursor: pointer; font-size: 0.9rem;">
                            سڕینەوە
                        </button>
                    </td>
                </tr>
            `).join('');
}

function deletePatient(patientId) {
    if (confirm('ئایا دڵنیای لە سڕینەوەی ئەم نەخۆشە؟')) {
        patients = patients.filter(patient => patient.id !== patientId);
        localStorage.setItem('patients', JSON.stringify(patients));
        updatePatientsList();
        updateStats();
        updateDashboard();
        updateSelects();
        showNotification('نەخۆش بە سەرکەوتووی سڕایەوە');
    }
}

function updateProductsList() {
    const tbody = document.getElementById('productsList');

    if (products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5">هیچ کاڵایەک نییە</td></tr>';
        return;
    }

    tbody.innerHTML = products.map(product => `
                <tr>
                    <td>${product.name}</td>
                    <td>${getCategoryName(product.category)}</td>
                    <td>${product.price} دینار</td>
                    <td>${product.quantity}</td>
                    <td>${product.createdAt}</td>
                </tr>
            `).join('');
}

function getCategoryName(category) {
    const categories = {
        'electronics': 'ئەلەکترۆنیات',
        'clothing': 'جلوبەرگ',
        'food': 'خواردن',
        'other': 'هیتر'
    };
    return categories[category] || category;
}

// Appointment management
document.getElementById('appointmentForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const patientId = parseInt(document.getElementById('appointmentPatient').value);
    const patient = patients.find(p => p.id === patientId);

    if (!patient) {
        showNotification('تکایە نەخۆش هەڵبژێرە', 'error');
        return;
    }

    const appointment = {
        id: Date.now(),
        patientId: patientId,
        patientName: patient.name,
        date: document.getElementById('appointmentDate').value,
        time: document.getElementById('appointmentTime').value,
        doctor: document.getElementById('appointmentDoctor').value,
        status: document.getElementById('appointmentStatus').value,
        notes: document.getElementById('appointmentNotes').value,
        createdAt: new Date().toLocaleDateString('ku-IQ')
    };

    appointments.push(appointment);
    localStorage.setItem('appointments', JSON.stringify(appointments));

    this.reset();
    updateAppointmentsList();
    updateStats();
    updateDashboard();
    showNotification('دەستنیشانکردن بە سەرکەوتووی زیاد کرا');
});

function updateAppointmentsList() {
    const tbody = document.getElementById('appointmentsList');

    if (appointments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5">هیچ دەستنیشانکردنێک نییە</td></tr>';
        return;
    }

    tbody.innerHTML = appointments.map(appointment => `
                <tr>
                    <td>${appointment.patientName}</td>
                    <td>${appointment.date}</td>
                    <td>${appointment.time}</td>
                    <td>${appointment.doctor}</td>
                    <td>${getStatusName(appointment.status)}</td>
                </tr>
            `).join('');
}

function getStatusName(status) {
    const statuses = {
        'scheduled': 'داخراو',
        'completed': 'تەواوبوو',
        'cancelled': 'هەڵوەشاوە'
    };
    return statuses[status] || status;
}

// Medical tests management
document.getElementById('testForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const patientId = parseInt(document.getElementById('testPatient').value);
    const patient = patients.find(p => p.id === patientId);

    if (!patient) {
        showNotification('تکایە نەخۆش هەڵبژێرە', 'error');
        return;
    }

    const test = {
        id: Date.now(),
        patientId: patientId,
        patientName: patient.name,
        type: document.getElementById('testType').value,
        bloodType: document.getElementById('testBloodType').value,
        diseaseType: document.getElementById('testDiseaseType').value,
        date: document.getElementById('testDate').value,
        result: document.getElementById('testResult').value,
        doctor: document.getElementById('testDoctor').value,
        createdAt: new Date().toLocaleDateString('ku-IQ')
    };

    tests.push(test);
    localStorage.setItem('tests', JSON.stringify(tests));

    this.reset();
    updateTestsList();
    updateStats();
    updateDashboard();
    showNotification('پشکنین بە سەرکەوتووی زیاد کرا');
});

function updateTestsList() {
    const tbody = document.getElementById('testsList');

    if (tests.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7">هیچ پشکنینێک نییە</td></tr>';
        return;
    }

    tbody.innerHTML = tests.map(test => `
                <tr>
                    <td>${test.patientName}</td>
                    <td>${getTestTypeName(test.type)}</td>
                    <td>${test.bloodType || '-'}</td>
                    <td>${getDiseaseName(test.diseaseType)}</td>
                    <td>${test.date}</td>
                    <td>${test.doctor}</td>
                    <td>${test.result.substring(0, 50)}${test.result.length > 50 ? '...' : ''}</td>
                </tr>
            `).join('');
}

function getTestTypeName(type) {
    const types = {
        'blood': 'پشکنینی خوێن',
        'urine': 'پشکنینی میز',
        'xray': 'تەشعیری X',
        'ultrasound': 'سۆنۆگرافی',
        'ecg': 'دڵپەیوەیی ECG',
        'mri': 'سکانەری MRI',
        'ct': 'سکانەری CT',
        'blood_sugar': 'شەکری خوێن',
        'cholesterol': 'کۆلێسترۆڵ',
        'blood_pressure': 'فشاری خوێن',
        'liver': 'کاری جگەر',
        'kidney': 'کاری گورچیلە',
        'thyroid': 'کاری تایرۆید',
        'vitamin': 'ڤیتامینەکان',
        'allergy': 'حەساسیەت',
        'covid': 'تەستەی کۆڤید-١٩',
        'hepatitis': 'هەپاتایت',
        'hiv': 'تەستەی HIV',
        'diabetes': 'شەکری',
        'cancer': 'تەستەی شێرپەنجە',
        'other': 'هیتر'
    };
    return types[type] || type;
}

function getDiseaseName(disease) {
    const diseases = {
        'diabetes': 'شەکری',
        'hypertension': 'فشاری بەرز',
        'heart_disease': 'نەخۆشی دڵ',
        'asthma': 'ئازمار',
        'cancer': 'شێرپەنجە',
        'kidney_disease': 'نەخۆشی گورچیلە',
        'liver_disease': 'نەخۆشی جگەر',
        'thyroid_disease': 'نەخۆشی تایرۆید',
        'anemia': 'کەمخوێنی',
        'arthritis': 'هەوکردنی جومگەکان',
        'migraine': 'سەردەرد',
        'depression': 'خەمۆکی',
        'anxiety': 'دەنگۆیی',
        'epilepsy': 'پەرکانی',
        'parkinson': 'پارکینسۆن',
        'alzheimer': 'ئەڵزایمەر',
        'covid19': 'کۆڤید-١٩',
        'flu': 'هەڵامەت',
        'pneumonia': 'هەوکردنی سیەکان',
        'tuberculosis': 'توبەرکولۆز',
        'malaria': 'مالاریا',
        'typhoid': 'تایفۆید',
        'hepatitis_a': 'هەپاتایت A',
        'hepatitis_b': 'هەپاتایت B',
        'hepatitis_c': 'هەپاتایت C',
        'hiv_aids': 'HIV/AIDS',
        'dengue': 'دەنگی',
        'cholera': 'کۆلێرا',
        'leprosy': 'جوزام',
        'measles': 'ئاورێژە',
        'mumps': 'گووشت',
        'rubella': 'سورەبەری ئەڵمانی',
        'chickenpox': 'ئاور',
        'shingles': 'هەڵامەت',
        'herpes': 'هێرپیس',
        'meningitis': 'هەوکردنی مێشک',
        'encephalitis': 'هەوکردنی مێشک',
        'gastroenteritis': 'هەوکردنی گەدەر و ڕیخۆڵە',
        'ulcer': 'برینی گەدەر',
        'gastritis': 'هەوکردنی گەدەر',
        'ibs': 'ناڕێکییەتیی ڕیخۆڵە',
        'crohn': 'نەخۆشی کرۆن',
        'colitis': 'هەوکردنی کۆلۆن',
        'gallstones': 'بەردی زەرداو',
        'kidney_stones': 'بەردی گورچیلە',
        'uti': 'هەوکردنی میزڵێ',
        'prostate': 'نەخۆشی پرۆستات',
        'osteoporosis': 'ئێسقامێنی ئێسک',
        'osteomyelitis': 'هەوکردنی ئێسک',
        'scoliosis': 'کەمئەندەییی بڕبڕە',
        'hernia': 'هێرنیا',
        'cataract': 'ئاوەتەی چاو',
        'glaucoma': 'شاڵاوی چاو',
        'macular': 'نەخۆشی ماکولا',
        'retinopathy': 'نەخۆشی ڕیتنا',
        'conjunctivitis': 'هەوکردنی چاو',
        'sinusitis': 'هەوکردنی سینووس',
        'tonsillitis': 'هەوکردنی گەروو',
        'bronchitis': 'هەوکردنی بڕبڕە',
        'emphysema': 'ئێمفیزێما',
        'copd': 'COPD',
        'sleep_apnea': 'کۆسەی خەو',
        'psoriasis': 'پسۆریاسس',
        'eczema': 'ئێزێما',
        'acne': 'مێشک',
        'rosacea': 'رۆزاسیا',
        'vitiligo': 'ڤیتیلیگۆ',
        'alopecia': 'ڕیشاڵبوونی قژ',
        'fungal_infection': 'هەوکردنی قژچک',
        'bacterial_infection': 'هەوکردنی بەکتریایی',
        'viral_infection': 'هەوکردنی ڤایرۆسی',
        'parasitic_infection': 'هەوکردنی پارازیت',
        'autoimmune': 'نەخۆشی خۆکار',
        'genetic': 'نەخۆشی بۆماوەیی',
        'congenital': 'نەخۆشی لەدایکبوو',
        'nutritional': 'نەخۆشی خۆراک',
        'occupational': 'نەخۆشی کار',
        'environmental': 'نەخۆشی ژینگە',
        'mental_health': 'تەندروستی دەروونی',
        'substance_abuse': 'ماددەی هۆشکەر',
        'eating_disorder': 'نەخۆشی خواردن',
        'sleep_disorder': 'نەخۆشی خەو',
        'chronic_pain': 'ئازاری درێژخایەن',
        'fatigue': 'بێهێزی',
        'obesity': 'قەڵەوی',
        'malnutrition': 'کەمخۆراک',
        'dehydration': 'دەستکردنی ئاو',
        'electrolyte': 'نەھەنگاوی ئەلێکترۆلیتی',
        'metabolic': 'نەخۆشی مێتابۆلیک',
        'endocrine': 'نەخۆشی ئێندۆکرین',
        'immune': 'نەخۆشی بەرگری',
        'lymphatic': 'نەخۆشی لیمف',
        'blood_disorder': 'نەخۆشی خوێن',
        'clotting': 'نەخۆشی لەخۆربوون',
        'vascular': 'نەخۆشی خوێنبەر',
        'circulatory': 'نەخۆشی سوڕانەوە',
        'respiratory': 'نەخۆشی هەناسەدان',
        'digestive': 'نەخۆشی هەضمکردن',
        'urinary': 'نەخۆشی میز',
        'reproductive': 'نەخۆشی زاوزێ',
        'pregnancy': 'نەخۆشی سکپڕی',
        'newborn': 'نەخۆشی منداڵی نوێ',
        'pediatric': 'نەخۆشی منداڵان',
        'geriatric': 'نەخۆشی پیران',
        'sports': 'نەخۆشی وەرزشی',
        'trauma': 'تروما',
        'burn': 'سوتان',
        'poisoning': 'ژەهراوی',
        'overdose': 'زیادەڕۆیی',
        'allergic_reaction': 'کاردانەوەی حەساسی',
        'sepsis': 'سێپسس',
        'shock': 'شۆک',
        'coma': 'کۆما',
        'stroke': 'جەڵتەی مێشک',
        'heart_attack': 'جەڵتەی دڵ',
        'cardiac_arrest': 'وەستانی دڵ',
        'respiratory_failure': 'سەرەکەوتنی هەناسەدان',
        'kidney_failure': 'سەرەکەوتنی گورچیلە',
        'liver_failure': 'سەرەکەوتنی جگەر',
        'multi_organ_failure': 'سەرەکەوتنی فرەئەندام',
        'unknown': 'نەخۆشی نەزانراو',
        'other': 'هیتر'
    };
    return diseases[disease] || disease || '-';
}

// Update select elements
function updateSelects() {
    const patientSelects = ['appointmentPatient', 'testPatient'];

    patientSelects.forEach(selectId => {
        const select = document.getElementById(selectId);
        if (select) {
            select.innerHTML = '<option value="">هەڵبژێرە نەخۆش</option>' +
                patients.map(patient => `<option value="${patient.id}">${patient.name} (${patient.age} ساڵ)</option>`).join('');
        }
    });
}

// Dashboard updates
function updateStats() {
    document.getElementById('totalPatients').textContent = patients.length;
    document.getElementById('totalAppointments').textContent = appointments.length;
    document.getElementById('totalTests').textContent = tests.length;

    const today = new Date().toISOString().split('T')[0];
    const todayPatients = appointments.filter(apt => apt.date === today).length;
    document.getElementById('todayPatients').textContent = todayPatients;
}

function updateDashboard() {
    // Recent patients
    const recentPatientsTbody = document.getElementById('recentPatients');
    const recentPatients = patients.slice(-5).reverse();

    if (recentPatients.length === 0) {
        recentPatientsTbody.innerHTML = '<tr><td colspan="4">هیچ نەخۆشێک نییە</td></tr>';
    } else {
        recentPatientsTbody.innerHTML = recentPatients.map(patient => `
                    <tr>
                        <td>${patient.name}</td>
                        <td>${patient.age}</td>
                        <td>${patient.bloodType}</td>
                        <td>${patient.createdAt}</td>
                    </tr>
                `).join('');
    }

    // Today's appointments
    const todayAppointmentsTbody = document.getElementById('todayAppointments');
    const today = new Date().toISOString().split('T')[0];
    const todayApts = appointments.filter(apt => apt.date === today);

    if (todayApts.length === 0) {
        todayAppointmentsTbody.innerHTML = '<tr><td colspan="4">هیچ دەستنیشانکردنێک نییە</td></tr>';
    } else {
        todayAppointmentsTbody.innerHTML = todayApts.map(apt => `
                    <tr>
                        <td>${apt.patientName}</td>
                        <td>${apt.time}</td>
                        <td>${apt.doctor}</td>
                        <td>${getStatusName(apt.status)}</td>
                    </tr>
                `).join('');
    }
}

// Settings
document.getElementById('settingsForm').addEventListener('submit', function(e) {
    e.preventDefault();

    settings = {
        systemName: document.getElementById('systemName').value,
        hospitalName: document.getElementById('hospitalName').value,
        hospitalAddress: document.getElementById('hospitalAddress').value,
        hospitalPhone: document.getElementById('hospitalPhone').value,
        hospitalEmail: document.getElementById('hospitalEmail').value
    };

    localStorage.setItem('settings', JSON.stringify(settings));
    showNotification('ڕێکخستنەکان بە سەرکەوتووی پاشەکەوت کران');
});

function loadSettings() {
    if (settings.systemName) {
        document.getElementById('systemName').value = settings.systemName;
    }
    if (settings.hospitalName) {
        document.getElementById('hospitalName').value = settings.hospitalName;
    }
    if (settings.hospitalAddress) {
        document.getElementById('hospitalAddress').value = settings.hospitalAddress;
    }
    if (settings.hospitalPhone) {
        document.getElementById('hospitalPhone').value = settings.hospitalPhone;
    }
    if (settings.hospitalEmail) {
        document.getElementById('hospitalEmail').value = settings.hospitalEmail;
    }
}