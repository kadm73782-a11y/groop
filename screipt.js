    // مخزن البيانات (محاكاة قاعدة بيانات)
    let products = [];

    // تحميل بيانات تجريبية (اختياري لعرض أولي)
    function loadSampleData() {
        const sample = [
            { id: 1, name: "شاشة 24 بوصة", quantity: 5, price: 750, lastUpdated: new Date().toLocaleDateString('ar-EG') },
            { id: 2, name: "ماوس لاسلكي", quantity: 3, price: 120, lastUpdated: new Date().toLocaleDateString('ar-EG') },
            { id: 3, name: "لوحة مفاتيح ميكانيكية", quantity: 12, price: 250, lastUpdated: new Date().toLocaleDateString('ar-EG') }
        ];
        products = sample;
    }

    // حفظ للذاكرة المحلية (اختياري)
    function saveToLocal() {
        localStorage.setItem("warehouse_products", JSON.stringify(products));
    }

    function loadFromLocal() {
        const stored = localStorage.getItem("warehouse_products");
        if (stored) {
            products = JSON.parse(stored);
        } else {
            loadSampleData();
        }
    }

    // تحديث الاحصائيات
    function updateStats() {
        const totalProducts = products.length;
        const lowStock = products.filter(p => p.quantity < 10).length;
        const totalQuantity = products.reduce((sum, p) => sum + p.quantity, 0);
        const totalValue = products.reduce((sum, p) => sum + (p.quantity * p.price), 0);
        
        document.getElementById("totalProducts").innerText = totalProducts;
        document.getElementById("lowStockCount").innerText = lowStock;
        document.getElementById("totalQuantity").innerText = totalQuantity;
        document.getElementById("totalValue").innerText = totalValue.toFixed(2);
    }

    // عرض الجدول
    function renderTable() {
        const tbody = document.getElementById("productsTableBody");
        if (products.length === 0) {
            tbody.innerHTML = `<tr class="empty-row"><td colspan="7">لا توجد منتجات، أضف منتجاً الآن ➕</td></tr>`;
            updateStats();
            return;
        }

        let html = "";
        products.forEach(product => {
            const totalItemValue = (product.quantity * product.price).toFixed(2);
            const isLowStock = product.quantity < 10;
            const statusClass = isLowStock ? "status-low" : "status-good";
            const statusText = isLowStock ? "⚠️ مخزون منخفض" : "✓ مخزون جيد";
            
            html += `
                <tr>
                    <td><strong>${escapeHtml(product.name)}</strong></td>
                    <td>${product.quantity}</td>
                    <td>${parseFloat(product.price).toFixed(2)}</td>
                    <td>${totalItemValue}</td>
                    <td><span class="product-status ${statusClass}">${statusText}</span></td>
                    <td>${product.lastUpdated || "اليوم"}</td>
                    <td class="action-buttons">
                        <button class="btn btn-sm btn-primary" onclick="editQuantity(${product.id})">✏️ تعديل</button>
                        <button class="btn btn-sm btn-danger" onclick="deleteProduct(${product.id})">🗑️ حذف</button>
                    </td>
                </tr>
            `;
        });
        tbody.innerHTML = html;
        updateStats();
        saveToLocal();
    }

    // هروب النصوص لأمان بسيط
    function escapeHtml(str) {
        if (!str) return '';
        return str.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }

    // إضافة منتج جديد
    function addProduct() {
        const nameInput = document.getElementById("productName");
        const quantityInput = document.getElementById("productQuantity");
        const priceInput = document.getElementById("productPrice");
        
        let name = nameInput.value.trim();
        let quantity = parseInt(quantityInput.value);
        let price = parseFloat(priceInput.value);
        
        if (name === "") {
            alert("يرجى إدخال اسم المنتج");
            return;
        }
        if (isNaN(quantity) || quantity < 0) quantity = 0;
        if (isNaN(price) || price < 0) price = 0;
        
        const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
        const newProduct = {
            id: newId,
            name: name,
            quantity: quantity,
            price: price,
            lastUpdated: new Date().toLocaleDateString('ar-EG')
        };
        products.push(newProduct);
        renderTable();
        
        // تنظيف الحقول
        nameInput.value = "";
        quantityInput.value = "1";
        priceInput.value = "100";
        nameInput.focus();
    }
    
    // تعديل الكمية (عملية دخول أو خروج بسيطة)
    function editQuantity(id) {
        const product = products.find(p => p.id === id);
        if (!product) return;
        const newQuantity = prompt(`تعديل كمية المنتج "${product.name}"\nالكمية الحالية: ${product.quantity}\nأدخل الكمية الجديدة:`, product.quantity);
        if (newQuantity !== null) {
            const qty = parseInt(newQuantity);
            if (!isNaN(qty) && qty >= 0) {
                product.quantity = qty;
                product.lastUpdated = new Date().toLocaleDateString('ar-EG');
                renderTable();
            } else {
                alert("الرجاء إدخال رقم صحيح (0 أو أكثر)");
            }
        }
    }
    
    // حذف منتج
    function deleteProduct(id) {
        if (confirm("هل أنت متأكد من حذف هذا المنتج نهائياً؟")) {
            products = products.filter(p => p.id !== id);
            renderTable();
        }
    }
    
    // ربط الأحداث
    document.getElementById("addBtn").addEventListener("click", addProduct);
    
    // السماح بإضافة المنتج بالضغط على Enter في أي حقل
    const inputs = ["productName", "productQuantity", "productPrice"];
    inputs.forEach(id => {
        document.getElementById(id).addEventListener("keypress", function(e) {
            if (e.key === "Enter") {
                e.preventDefault();
                addProduct();
            }
        });
    });
    
    // تهيئة الصفحة
    loadFromLocal();
    renderTable();