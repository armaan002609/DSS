// Global Cart Management System
const Cart = {
    key: 'dss_cart',

    // Get all items from cart
    getItems() {
        const data = localStorage.getItem(this.key);
        return data ? JSON.parse(data) : [];
    },

    // Save cart to storage
    save(items) {
        localStorage.setItem(this.key, JSON.stringify(items));
        // Dispatch custom event for UI updates
        window.dispatchEvent(new CustomEvent('cartUpdated', { detail: { items, count: items.length } }));
    },

    // Add item to cart
    add(item) {
        let items = this.getItems();
        // Check if already exists
        const index = items.findIndex(i => i.id === item.id);
        
        const itemData = {
            id: item.id || Date.now().toString(),
            name: item.name,
            price: parseFloat(item.price),
            originalPrice: item.originalPrice ? parseFloat(item.originalPrice) : null,
            type: item.type || 'Program',
            image: item.image || '../images/logo.png',
            addedAt: new Date().toISOString()
        };

        if (index > -1) {
            // Update existing item (e.g. if offer data changed)
            items[index] = itemData;
        } else {
            // Add new item
            items.push(itemData);
        }
        
        this.save(items);
        return true;
    },

    // Remove item from cart
    remove(id) {
        let items = this.getItems();
        items = items.filter(i => i.id !== id);
        this.save(items);
    },

    // Clear entire cart
    clear() {
        this.save([]);
    },

    // Get total price
    getTotal() {
        return this.getItems().reduce((sum, item) => sum + item.price, 0);
    },

    // Get item count
    getCount() {
        return this.getItems().length;
    }
};

// Expose to window
window.Cart = Cart;

// UI Helper for "Add to Cart" buttons
window.addToCartUI = (e, name, price, type, id, originalPrice = null) => {
    if (e) e.preventDefault();
    const success = Cart.add({ name, price, type, id, originalPrice });
    if (success) {
        // Automatically open cart drawer to show feedback
        const trigger = document.getElementById('cartTrigger');
        if (trigger) trigger.click();
    }
};
