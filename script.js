
// ====================================
// 1. PRODUCT DATA
// ====================================

const products = [

    {
        id: 1,
        name: "Notebook",
        price: 120,
        category: "Stationery",
        icon: "📓"
    },

    {
        id: 2,
        name: "Pen Pack",
        price: 80,
        category: "Stationery",
        icon: "🖊️"
    },

    {
        id: 3,
        name: "Desk Lamp",
        price: 650,
        category: "Electronics",
        icon: "💡"
    },

    {
        id: 4,
        name: "Headphones",
        price: 899,
        category: "Electronics",
        icon: "🎧"
    },

    {
        id: 5,
        name: "Water Bottle",
        price: 250,
        category: "Accessories",
        icon: "🥤"
    },

    {
        id: 6,
        name: "Backpack",
        price: 750,
        category: "Accessories",
        icon: "🎒"
    },

    {
        id: 7,
        name: "Wrist Watch",
        price: 1200,
        category: "Fashion",
        icon: "⌚"
    },

    {
        id: 8,
        name: "Mouse",
        price: 450,
        category: "Electronics",
        icon: "🖱️"
    }

];


// ====================================
// 2. SELECT HTML ELEMENTS
// ====================================

const productContainer =
    document.getElementById("products");

const cartItems =
    document.getElementById("cartItems");

const cartCount =
    document.getElementById("cartCount");

const emptyCart =
    document.getElementById("emptyCart");

const cartTableWrapper =
    document.getElementById("cartTableWrapper");

const checkoutDialog =
    document.getElementById("checkoutDialog");


// ====================================
// 3. LOAD CART FROM LOCAL STORAGE
// ====================================

function loadCart() {

    try {

        const saved = JSON.parse(
            localStorage.getItem("tk-cart") || "{}"
        );

        if (
            saved === null ||
            typeof saved !== "object" ||
            Array.isArray(saved)
        ) {
            return {};
        }

        const validCart = {};

        Object.entries(saved).forEach(function([id, quantity]) {

            const product = products.find(
                function(item) {
                    return item.id === Number(id);
                }
            );

            if (
                product &&
                Number.isSafeInteger(quantity) &&
                quantity > 0
            ) {
                validCart[id] = quantity;
            }

        });

        return validCart;

    } catch (error) {

        return {};

    }

}

let cart = loadCart();


// ====================================
// 4. SAVE CART
// ====================================

function saveCart() {

    localStorage.setItem(
        "tk-cart",
        JSON.stringify(cart)
    );

    renderCart();

}


// ====================================
// 5. FORMAT PRICE
// ====================================

function formatMoney(amount) {

    return amount.toLocaleString("en-IN", {

        style: "currency",

        currency: "INR",

        maximumFractionDigits: 0

    });

}


// ====================================
// 6. DISPLAY PRODUCTS
// ====================================

function renderProducts() {

    productContainer.replaceChildren();

    products.forEach(function(product) {

        const card = document.createElement("article");

        card.className = "product-card";


        const icon = document.createElement("div");

        icon.className = "product-icon";

        icon.textContent = product.icon;


        const name = document.createElement("h3");

        name.textContent = product.name;


        const category = document.createElement("p");

        category.className = "category";

        category.textContent = product.category;


        const price = document.createElement("p");

        price.className = "product-price";

        price.textContent = formatMoney(product.price);


        const button = document.createElement("button");

        button.className = "add-btn";

        button.textContent = "Add to Cart";

        button.dataset.id = product.id;


        card.append(
            icon,
            name,
            category,
            price,
            button
        );

        productContainer.append(card);

    });

}


// ====================================
// 7. ADD PRODUCT TO CART
// ====================================

function addToCart(id) {

    const product = products.find(
        function(item) {
            return item.id === id;
        }
    );

    if (!product) {
        return;
    }

    cart[id] = (cart[id] || 0) + 1;

    saveCart();

}


// ====================================
// 8. CHANGE QUANTITY
// ====================================

function changeQuantity(id, delta) {

    if (!cart[id]) {
        return;
    }

    cart[id] += delta;

    if (cart[id] <= 0) {

        delete cart[id];

    }

    saveCart();

}


// ====================================
// 9. REMOVE PRODUCT
// ====================================

function removeItem(id) {

    delete cart[id];

    saveCart();

}


// ====================================
// 10. CALCULATE TOTALS
// ====================================

function calculateTotals() {

    const subtotal = Object.keys(cart).reduce(

        function(sum, id) {

            const product = products.find(
                function(item) {
                    return item.id === Number(id);
                }
            );

            if (!product) {
                return sum;
            }

            return sum + product.price * cart[id];

        },

        0

    );


    const delivery =
        subtotal > 0 && subtotal < 500 ? 40 : 0;


    return {

        subtotal: subtotal,

        delivery: delivery,

        total: subtotal + delivery

    };

}


// ====================================
// 11. DISPLAY SHOPPING CART
// ====================================

function renderCart() {

    cartItems.replaceChildren();


    const entries = Object.entries(cart).filter(

        function([id, quantity]) {

            return products.some(
                function(product) {
                    return product.id === Number(id);
                }
            ) && quantity > 0;

        }

    );


    const itemCount = entries.reduce(

        function(sum, entry) {

            return sum + entry[1];

        },

        0

    );

    cartCount.textContent = itemCount;


    // EMPTY CART

    if (entries.length === 0) {

        emptyCart.hidden = false;

        cartTableWrapper.hidden = true;

        document.getElementById("subtotal").textContent =
            formatMoney(0);

        document.getElementById("delivery").textContent =
            formatMoney(0);

        document.getElementById("total").textContent =
            formatMoney(0);

        document.getElementById("deliveryMessage").textContent =
            "";

        return;

    }


    emptyCart.hidden = true;

    cartTableWrapper.hidden = false;


    // DISPLAY EACH CART ITEM

    entries.forEach(function([id, quantity]) {

        const product = products.find(
            function(item) {
                return item.id === Number(id);
            }
        );

        const row = document.createElement("tr");


        // PRODUCT NAME

        const nameCell = document.createElement("td");

        nameCell.textContent = product.name;


        // PRICE

        const priceCell = document.createElement("td");

        priceCell.textContent =
            formatMoney(product.price);


        // QUANTITY

        const quantityCell = document.createElement("td");

        const control = document.createElement("div");

        control.className = "quantity-control";


        const decrease = document.createElement("button");

        decrease.textContent = "-";

        decrease.dataset.action = "decrease";

        decrease.dataset.id = id;

        decrease.setAttribute(
            "aria-label",
            "Decrease quantity of " + product.name
        );


        const quantityText = document.createElement("span");

        quantityText.textContent = quantity;


        const increase = document.createElement("button");

        increase.textContent = "+";

        increase.dataset.action = "increase";

        increase.dataset.id = id;

        increase.setAttribute(
            "aria-label",
            "Increase quantity of " + product.name
        );


        control.append(
            decrease,
            quantityText,
            increase
        );

        quantityCell.append(control);


        // LINE TOTAL

        const lineTotal = document.createElement("td");

        lineTotal.textContent =
            formatMoney(product.price * quantity);


        // REMOVE BUTTON

        const actionCell = document.createElement("td");

        const remove = document.createElement("button");

        remove.textContent = "Remove";

        remove.className = "remove-btn";

        remove.dataset.action = "remove";

        remove.dataset.id = id;

        actionCell.append(remove);


        row.append(
            nameCell,
            priceCell,
            quantityCell,
            lineTotal,
            actionCell
        );

        cartItems.append(row);

    });


    // UPDATE TOTALS

    const totals = calculateTotals();

    document.getElementById("subtotal").textContent =
        formatMoney(totals.subtotal);

    document.getElementById("delivery").textContent =
        formatMoney(totals.delivery);

    document.getElementById("total").textContent =
        formatMoney(totals.total);


    document.getElementById("deliveryMessage").textContent =

        totals.delivery === 0
        ? "You qualify for free delivery!"
        : "Add ₹" + (500 - totals.subtotal) +
          " more for free delivery.";

}


// ====================================
// 12. PRODUCT BUTTON EVENTS
// ====================================

productContainer.addEventListener("click", function(event) {

    const button = event.target.closest(
        "button[data-id]"
    );

    if (!button) {
        return;
    }

    addToCart(Number(button.dataset.id));

});


// ====================================
// 13. CART BUTTON EVENTS
// ====================================

cartItems.addEventListener("click", function(event) {

    const button = event.target.closest(
        "button[data-action]"
    );

    if (!button) {
        return;
    }

    const id = Number(button.dataset.id);

    const action = button.dataset.action;


    if (action === "increase") {

        changeQuantity(id, 1);

    }

    else if (action === "decrease") {

        changeQuantity(id, -1);

    }

    else if (action === "remove") {

        removeItem(id);

    }

});


// ====================================
// 14. CHECKOUT PREVIEW
// ====================================

document.getElementById("checkoutBtn")
.addEventListener("click", function() {

    const orderSummary =
        document.getElementById("orderSummary");

    orderSummary.replaceChildren();


    Object.entries(cart).forEach(function([id, quantity]) {

        const product = products.find(
            function(item) {
                return item.id === Number(id);
            }
        );

        if (!product || quantity <= 0) {
            return;
        }

        const line = document.createElement("p");

        line.textContent =
            product.name +
            " × " + quantity +
            " = " +
            formatMoney(product.price * quantity);

        orderSummary.append(line);

    });


    const totals = calculateTotals();

    document.getElementById("dialogTotal").textContent =
        formatMoney(totals.total);


    checkoutDialog.showModal();

});


// ====================================
// 15. CLOSE CHECKOUT
// ====================================

document.getElementById("closeDialog")
.addEventListener("click", function() {

    checkoutDialog.close();

});


// ====================================
// 16. INITIAL DISPLAY
// ====================================

renderProducts();

renderCart();
