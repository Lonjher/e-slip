const API_BASE_URL = 'http://localhost:3000/api';
const form = document.getElementById('paymentForm');
const submitBtn = document.getElementById('submitBtn');
const spinner = submitBtn.querySelector('.loading-spinner');
const submitText = submitBtn.querySelector('.submit-text');

let currentUniqueCode = '000';
let isSubmitting = false;

/* ================= UTIL ================= */

function formatRupiah(num) {
    if (!num) return '0';
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function unformatRupiah(str) {
    return parseInt(str.replace(/\./g, '')) || 0;
}

/* ================= AMOUNT ================= */

function setupAmountInput() {
    const input = document.getElementById('amountInput');
    if (!input) return;

    input.addEventListener('input', () => {
        const value = unformatRupiah(input.value);
        input.value = value ? formatRupiah(value) : '';
        calculateTotal();
    });

    input.addEventListener('blur', () => {
        let value = unformatRupiah(input.value);
        if (value < 100000) {
            value = 100000;
            showToast('Jumlah minimum Rp 100.000', 'warning');
        }
        input.value = formatRupiah(value);
        calculateTotal();
    });

    input.addEventListener('focus', () => input.select());
}

/* ================= TOTAL ================= */

function calculateTotal() {
    const amount = unformatRupiah(document.getElementById('amountInput').value);
    const unique = parseInt(currentUniqueCode) || 0;
    const total = amount + unique;

    document.getElementById('displayAmount').textContent = formatRupiah(amount);
    document.getElementById('displayUniqueCode').textContent = currentUniqueCode;
    document.getElementById('displayTotal').textContent = formatRupiah(total);
    document.getElementById('totalAmount').textContent = formatRupiah(total);
}

/* ================= UNIQUE CODE ================= */

async function generateNewCode() {
    try {
        const res = await fetch(`${API_BASE_URL}/generate-code`);
        const json = await res.json();

        if (json.success) {
            currentUniqueCode = json.data.kode_unik;
        } else {
            throw new Error();
        }
    } catch {}

    document.getElementById('kode_unik').value = currentUniqueCode;
    document.getElementById('timestamp').textContent = formatTimestamp();
    calculateTotal();
}

function formatTimestamp(date = new Date()) {
    return date.toLocaleString('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Asia/Jakarta'
    });
}

/* ================= FORM ================= */

// async function submitPayment() {
//     if (isSubmitting) return;
//     isSubmitting = true;

//     try {
//         const form = document.getElementById('paymentForm');

//         const rawData = Object.fromEntries(new FormData(form).entries());

//         const payload = {
//             nama: rawData.nama,
//             email: rawData.email,
//             nim: rawData.nim,
//             prodi: rawData.prodi,
//             semester: parseInt(rawData.semester), // ⬅️ FIX
//             kode_unik: rawData.kode_unik,  // ⬅️ FIX
//             jumlah_pembayaran: parseInt(
//                 unformatRupiah(document.getElementById('amountInput').value)
//             )
//         };

//         const res = await fetch(`${API_BASE_URL}/payments`, {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify(payload)
//         });

//         const result = await res.json();

//         if (!res.ok) {
//             throw new Error(result.errors?.join(', ') || result.message);
//         }

//         showModal('success', {
//             message: 'Pembayaran berhasil direkam'
//         });

//         window.location.href = result.redirect_url;

//     } catch (e) {
//         showModal('error', {
//             message: e.message || 'Gagal mengirim pembayaran'
//         });
//     } finally {
//         isSubmitting = false;
//     }
// }
form.addEventListener('submitPayment', async (e) => {
    e.preventDefault();

    // === UI: loading ON ===
    submitBtn.disabled = true;
    spinner.style.display = 'inline-block';
    submitText.textContent = 'Mengirim...';

    try {
        const formData = new FormData(form);

        const payload = {
            nama: formData.get('nama'),
            email: formData.get('email'),
            nim: formData.get('nim'),
            prodi: formData.get('prodi'),
            semester: Number(formData.get('semester')),
            jumlah_pembayaran: Number(formData.get('amount')),
            kode_unik: formData.get('kode_unik')
        };

        const response = await fetch('http://localhost:3000/api/payments', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Gagal mengirim pembayaran');
        }

        // === MODAL SUKSES ===
        showModal('success', {
            message: result.message || 'Pembayaran berhasil direkam'
        });

        // === REDIRECT dari backend ===
        setTimeout(() => {
            window.location.href = result.redirect_url;
        }, 2000);

    } catch (err) {
        showModal('error', {
            message: err.message
        });
    } finally {
        // === UI reset (jaga-jaga kalau error) ===
        submitBtn.disabled = false;
        spinner.style.display = 'none';
        submitText.textContent = 'Kirim Pembayaran';
    }
});


/* ================= INIT ================= */

function init() {
    setupAmountInput();
    generateNewCode();
    calculateTotal();

    document.getElementById('generateCodeBtn')
        .addEventListener('click', generateNewCode);

    document.getElementById('paymentForm')
        .addEventListener('submit', (e) => {
            e.preventDefault();
            submitPayment({
                nama: nama.value,
                email: email.value,
                nim: nim.value,
                prodi: prodi.value,
                semester: semester.value
            });
        });
}

document.addEventListener('DOMContentLoaded', init);