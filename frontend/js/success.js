// Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// DOM Elements
let paymentData = null;

// Format Rupiah
function formatRupiah(angka) {
    return angka.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// Get query parameter
function getQueryParam(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
}

// Show loading overlay
function showLoading() {
    document.getElementById('loadingOverlay').classList.remove('hidden');
}

// Hide loading overlay
function hideLoading() {
    document.getElementById('loadingOverlay').classList.add('hidden');
}

// Show toast notification
function showToast(message, type = 'success') {
    const toast = document.getElementById('copyToast');
    const toastMessage = toast.querySelector('.toast-message');
    
    toastMessage.textContent = message;
    
    // Set toast color based on type
    if (type === 'error') {
        toast.className = 'toast error-toast';
    } else {
        toast.className = 'toast success-toast';
    }
    
    toast.classList.remove('hidden');
    
    // Hide toast after 3 seconds
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

// Update payment status display
function updateStatusDisplay(status) {
    const statusElement = document.getElementById('paymentStatusBadge');
    
    let badgeClass = '';
    let badgeText = '';
    
    switch (status) {
        case 'email_sent':
            badgeClass = 'bg-green-100 text-green-800';
            badgeText = 'Email Terkirim';
            break;
        case 'pending':
            badgeClass = 'bg-yellow-100 text-yellow-800';
            badgeText = 'Menunggu';
            break;
        case 'email_failed':
            badgeClass = 'bg-red-100 text-red-800';
            badgeText = 'Email Gagal';
            break;
        default:
            badgeClass = 'bg-gray-100 text-gray-800';
            badgeText = 'Diterima';
    }
    
    statusElement.className = `px-4 py-2 rounded-full text-sm font-medium ${badgeClass}`;
    statusElement.textContent = badgeText;
    
    // Update email status card
    const emailCard = document.getElementById('emailStatusCard');
    const emailTitle = document.getElementById('emailStatusTitle');
    const emailMessage = document.getElementById('emailStatusMessage');
    
    if (status === 'email_sent') {
        emailTitle.textContent = 'Email Konfirmasi Terkirim';
        emailMessage.textContent = 'Konfirmasi pembayaran telah dikirim ke email Anda. Silakan periksa inbox atau folder spam.';
        emailCard.className = 'bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl shadow-xl p-8 mb-8 transform transition-all duration-300 hover:scale-[1.01]';
    } else if (status === 'email_failed') {
        emailTitle.textContent = 'Email Gagal Dikirim';
        emailMessage.textContent = 'Konfirmasi email gagal dikirim. Mohon hubungi administrasi untuk verifikasi manual.';
        emailCard.className = 'bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-2xl shadow-xl p-8 mb-8 transform transition-all duration-300 hover:scale-[1.01]';
    } else {
        emailTitle.textContent = 'Email Sedang Diproses';
        emailMessage.textContent = 'Konfirmasi email sedang diproses. Silakan tunggu beberapa saat.';
        emailCard.className = 'bg-gradient-to-r from-yellow-500 to-amber-600 text-white rounded-2xl shadow-xl p-8 mb-8 transform transition-all duration-300 hover:scale-[1.01]';
    }
}

// Load payment data
async function loadPaymentData() {
    const paymentId = getQueryParam('payment_id');
    
    if (!paymentId) {
        document.getElementById('emailStatusTitle').textContent = 'ID Pembayaran Tidak Valid';
        document.getElementById('emailStatusMessage').textContent = 'Silakan kembali ke halaman formulir dan buat pembayaran baru.';
        document.getElementById('emailStatusCard').className = 'bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-2xl shadow-xl p-8 mb-8';
        return;
    }
    
    showLoading();
    
    try {
        const response = await fetch(`${API_BASE_URL}/payments/${paymentId}`);
        
        if (!response.ok) {
            throw new Error('Data tidak ditemukan');
        }
        
        const result = await response.json();
        
        if (result.success) {
            paymentData = result.data;
            displayPaymentDetails();
        } else {
            throw new Error(result.message);
        }
        
    } catch (error) {
        console.error('Error loading payment data:', error);
        showToast('Gagal memuat data pembayaran', 'error');
        
        // Show error state
        document.getElementById('emailStatusTitle').textContent = 'Gagal Memuat Data';
        document.getElementById('emailStatusMessage').textContent = 'Terjadi kesalahan saat memuat data pembayaran.';
        document.getElementById('emailStatusCard').className = 'bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-2xl shadow-xl p-8 mb-8';
    } finally {
        hideLoading();
    }
}

// Display payment details
function displayPaymentDetails() {
    if (!paymentData) return;
    
    // Student Information
    document.getElementById('detailNama').textContent = paymentData.nama;
    document.getElementById('detailEmail').textContent = paymentData.email;
    document.getElementById('detailNIM').textContent = paymentData.nim;
    document.getElementById('detailProdi').textContent = paymentData.prodi;
    document.getElementById('detailSemester').textContent = `Semester ${paymentData.semester}`;
    
    // Payment Information
    document.getElementById('detailId').textContent = paymentData.id;
    document.getElementById('detailJumlah').textContent = paymentData.jumlah_pembayaran_formatted || `Rp ${formatRupiah(paymentData.jumlah_pembayaran)}`;
    document.getElementById('detailKodeUnik').textContent = paymentData.kode_unik;
    document.getElementById('detailTotal').textContent = paymentData.total_pembayaran_formatted || `Rp ${formatRupiah(paymentData.total_pembayaran)}`;
    document.getElementById('detailTimestamp').textContent = paymentData.timestamp;
    
    // Transfer Information
    document.getElementById('transferAmount').textContent = paymentData.total_pembayaran_formatted || `Rp ${formatRupiah(paymentData.total_pembayaran)}`;
    document.getElementById('transferCode').textContent = `Kode Unik: ${paymentData.kode_unik}`;
    
    // Update status display
    updateStatusDisplay(paymentData.status);
    
    // Update page load time
    document.getElementById('pageLoadTime').textContent = `Halaman dimuat pada: ${new Date().toLocaleString('id-ID')}`;
}

// Copy payment ID to clipboard
async function copyPaymentId() {
    if (!paymentData) return;
    
    try {
        await navigator.clipboard.writeText(paymentData.id);
        showToast('ID Pembayaran berhasil disalin!');
    } catch (error) {
        console.error('Copy failed:', error);
        showToast('Gagal menyalin ID', 'error');
    }
}

// Print page
function printPage() {
    window.print();
}

// Save page as PDF
async function saveAsPDF() {
    showToast('Fitur save as PDF sedang dalam pengembangan', 'warning');
    // In a real implementation, you would use a library like jsPDF or html2pdf.js
}

// Initialize the success page
function initSuccessPage() {
    // Load payment data
    loadPaymentData();
    
    // Set up event listeners
    document.getElementById('copyIdBtn').addEventListener('click', copyPaymentId);
    document.getElementById('printBtn').addEventListener('click', printPage);
    document.getElementById('savePageBtn').addEventListener('click', saveAsPDF);
    
    // Add print styles
    const style = document.createElement('style');
    style.textContent = `
        @media print {
            body * {
                visibility: hidden;
            }
            .container, .container * {
                visibility: visible;
            }
            .no-print {
                display: none !important;
            }
            body {
                background: white !important;
            }
            .bg-gradient-to-br {
                background: white !important;
            }
        }
    `;
    document.head.appendChild(style);
    
    // Mark non-printable elements
    const noPrintElements = document.querySelectorAll('.no-print');
    noPrintElements.forEach(el => {
        el.classList.add('no-print');
    });
}

// Start the success page
document.addEventListener('DOMContentLoaded', initSuccessPage);